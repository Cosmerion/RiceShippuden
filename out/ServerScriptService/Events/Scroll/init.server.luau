local WebhookService = require(game:GetService('ServerScriptService').WebhookService)
local Hook = "https://discord.com/api/webhooks/1239107297511477269/X-dsvTwuJIxVEUXjfa98yeRgrrmepT4W327xThFAxQCEbEjmsp3N2jx_BOmNw4C9HijO"
local SpawnTime = 1500
local Spawnfolder = workspace.ScrollEvent
local TS = game:GetService('TweenService')
local Players = 0
local RequiredPlayers = 1

local Spawns = {}

for i,v in pairs(workspace.ScrollEventSpawns:GetChildren()) do
	table.insert(Spawns,v)
end

local function Startevent()
	local SpawnPoint = Spawns[math.random(1,#Spawns)]

	task.spawn(function()
		for i,player in pairs(game:GetService('Players'):GetPlayers()) do
			player:RequestStreamAroundAsync(SpawnPoint.Position)
		end
	end)

	local Scroll = script.EventScroll:Clone()
	Scroll.Parent = Spawnfolder
	Scroll.CFrame = SpawnPoint.CFrame * CFrame.new(0,300,0)
	TS:Create(Scroll,TweenInfo.new(5),{CFrame = SpawnPoint.CFrame}):Play()
	task.wait(5)
	workspace.EventScroll:Play()
end

repeat task.wait(SpawnTime)
	if Spawnfolder:FindFirstChild('EventScroll') then repeat task.wait(.1) until not Spawnfolder:FindFirstChild('EventScroll') end
	if not Spawnfolder:FindFirstChild('EventScroll') then
		for i,v in pairs(game:GetService('Players'):GetPlayers()) do
			Players += 1
		end

		if Players >= RequiredPlayers then
			Startevent()
			--WebhookService:createEmbed(Hook, 'A Massive Scroll event has started in a server with ' .. Players .. ' Players')
		end
		task.wait(.1)
		Players = 0
	end
until nil