-- game.ReplicatedStorage.RaidEventActive.Value = true

local Players = game:GetService("Players")
local ServerStorage = game:GetService("ServerStorage")
local Workspace = game:GetService("Workspace")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local captureMax = 100
local globalWinTotal = 150
local roundTime = 1800

local eventTemplate = ServerStorage:WaitForChild("Louispoo Event")
local updateUIRemote = ReplicatedStorage:WaitForChild("UpdateCaptureUI")
local messageRemote = ReplicatedStorage:WaitForChild("MessageText")

local spawnParts = {
	Workspace.Missions.Raid.LouispooSpawnEvent1,
	Workspace.Missions.Raid.LouispooSpawnEvent2,
	Workspace.Missions.Raid.LouispooSpawnEvent3
}

local pointSpawn = {
	Workspace.Missions.PointCapture.Spawn
}

local fallbackTools = { "Katana", "Flak" }
local toolDrops = {
	{ toolName = "Common Scroll", chance = 5 },
	{ toolName = "Rare Scroll", chance = 2 }
}

local globalVillageProgress = {}
local eventEnded = false
local capturedVillages = {}

local function getVillage(player)
	local dataFolder = ServerStorage:FindFirstChild("PlayerData")
	local playerData = dataFolder and dataFolder:FindFirstChild(player.Name)
	return playerData and playerData:FindFirstChild("Village") and playerData.Village.Value or nil
end

local function hasTool(player, toolName)
	for _, container in ipairs({player.Backpack, player.Character, player.StarterGear}) do
		if container:FindFirstChild(toolName) then
			return true
		end
	end
	return false
end

local function getTool(name)
	local tools = ServerStorage:FindFirstChild("Tools")
	return tools and (tools:FindFirstChild(name) or (tools.Equippables and tools.Equippables:FindFirstChild(name)))
end

local function getRandomToolName()
	local roll = math.random(1, 100)
	local cumulative = 0
	for _, drop in ipairs(toolDrops) do
		cumulative += drop.chance
		if roll <= cumulative then
			return drop.toolName
		end
	end
	return fallbackTools[math.random(1, #fallbackTools)]
end

local function rewardVillage(village)
	for _, player in pairs(Players:GetPlayers()) do
		if getVillage(player) == village then

			local dataFolder = ServerStorage:FindFirstChild("PlayerData")
			local playerData = dataFolder and dataFolder:FindFirstChild(player.Name)
			if playerData and playerData:FindFirstChild("Experience") then
				local exp = math.random(150, 300)
				playerData.Experience.Value = math.clamp(playerData.Experience.Value + exp, 0, 2000)
			end


			local toolName = getRandomToolName()
			if not hasTool(player, toolName) then
				local tool = getTool(toolName)
				if tool then
					tool:Clone().Parent = player.Backpack
				end
			end
		end
	end
end

local function updateClients()
	for village, value in pairs(globalVillageProgress) do
		updateUIRemote:FireAllClients("VILLAGE_PROGRESS", village, math.floor(value))
	end
end

local function spawnCapturePoint(part, index)
	local event = eventTemplate:Clone()
	event.Name = "CapturePoint_" .. index
	event:SetPrimaryPartCFrame(part.CFrame)
	event.Parent = Workspace.ActiveEvents

	local zone = event.LouispooZone
	local playerNameLabel = zone.EventMarker.Marker.Capturing

	local playersInZone = {}
	local playerProgress = {}
	local lastCapturedPoint = {}

	zone.Touched:Connect(function(hit)
		local player = Players:GetPlayerFromCharacter(hit.Parent)
		if player and getVillage(player) then
			playersInZone[player] = true
		end
	end)

	zone.TouchEnded:Connect(function(hit)
		local player = Players:GetPlayerFromCharacter(hit.Parent)
		if player then
			playersInZone[player] = nil
		end
	end)

	task.spawn(function()
		while not eventEnded do
			task.wait(0.5)
			local validPlayers = {}
			for player in pairs(playersInZone) do
				if getVillage(player) then
					table.insert(validPlayers, player)
				end
			end

			if #validPlayers == 1 then
				local player = validPlayers[1]
				local village = getVillage(player)

				if lastCapturedPoint[player] == event.Name then
					playerNameLabel.Text = village .. " - Already Captured"
					continue
				end

				playerProgress[player] = math.min((playerProgress[player] or 0) + 0.29, captureMax)
				globalVillageProgress[village] = (globalVillageProgress[village] or 0) + 0.29

				playerNameLabel.Text = village .. " - " .. math.floor(playerProgress[player]) .. "%"
				updateClients()

				if playerProgress[player] >= captureMax and not capturedVillages[village] then
					playerNameLabel.Text = "[" .. village .. "] captured!"
					capturedVillages[village] = true
					lastCapturedPoint[player] = event.Name
					if globalVillageProgress[village] >= globalWinTotal then
						eventEnded = true
						updateUIRemote:FireAllClients("WINNER", village)
						rewardVillage(village)
					end
				end
			elseif #validPlayers > 1 then
				playerNameLabel.Text = "Multiple players - paused"
			else
				playerNameLabel.Text = "Not Capturing - 0%"
			end
		end
	end)
end

local function startRaid()
	for _, player in pairs(Players:GetPlayers()) do
		local gui = ServerStorage.RaidEvent:Clone()
		gui.Parent = player.PlayerGui
		gui.Enabled = true
		messageRemote:FireClient(player, "A Raid has started.", 2, true)
	end
	Players.PlayerAdded:Connect(function(player)
		local gui = ServerStorage.RaidEvent:Clone()
		gui.Parent = player.PlayerGui
		gui.Enabled = true
		messageRemote:FireClient(player, "A Raid has started.", 2, true)
	end)
	for i, part in ipairs(spawnParts) do
		spawnCapturePoint(part, i)
	end
end

local function startCapturePoint()
	for _, player in pairs(Players:GetPlayers()) do
		messageRemote:FireClient(player, "A Point Capture event has started", 2, true)
	end
	for i, part in ipairs(pointSpawn) do
		spawnCapturePoint(part, i)
	end
end

ReplicatedStorage.Remotes.StartRaid.OnServerEvent:Connect(startRaid)
ReplicatedStorage.Remotes.StartCapturePoint.OnServerEvent:Connect(startCapturePoint)

ReplicatedStorage.RaidEventActive.Changed:Connect(function()
	if ReplicatedStorage.RaidEventActive.Value and not eventEnded then
		startRaid()
	end
end)

ReplicatedStorage.PointCaptureActive.Changed:Connect(function()
	if ReplicatedStorage.PointCaptureActive.Value and not eventEnded then
		startCapturePoint()
	end
end)

spawn(function()
	for timeLeft = roundTime, 0, -1 do
		if eventEnded then return end
		updateUIRemote:FireAllClients("TIMER", timeLeft)
		task.wait(1)
	end
	updateUIRemote:FireAllClients("TIMEUP")
end)
