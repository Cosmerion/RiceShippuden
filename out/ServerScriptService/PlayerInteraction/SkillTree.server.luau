local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")

local skillTree = ReplicatedStorage:WaitForChild("SkillTreea")
local remotesFolder = ReplicatedStorage:FindFirstChild("Remotes")
local skillLearnedClient = remotesFolder and remotesFolder:FindFirstChild("SkillLearnedClient")
local statChanged = remotesFolder and remotesFolder:FindFirstChild("StatChanged")

local function getPlayerData(player)
	local pd = ServerStorage:FindFirstChild("PlayerData")
	if not pd then return nil end
	return pd:FindFirstChild(player.Name)
end

local function getSkillsFolder(pstats)
	if not pstats then return nil end
	return pstats:FindFirstChild("Skills", true)
end

local function getSkillPointsValue(pstats)
	if not pstats then return nil end
	local sp = pstats:FindFirstChild("SkillPoints", true)
	if sp and sp:IsA("IntValue") then return sp end
	return nil
end

local function ownsSkill(skillsFolder, skillName)
	return skillsFolder and skillsFolder:FindFirstChild(skillName) ~= nil
end

local function readRequirements(reqFolder)
	local spCost = 0
	local subNodes = 0
	local prereqSkills = {}

	if reqFolder and reqFolder:IsA("Folder") then
		local spv = reqFolder:FindFirstChild("SP")
		if spv and spv:IsA("IntValue") then spCost = spv.Value end

		local sn = reqFolder:FindFirstChild("Sub Nodes")
		if sn and sn:IsA("IntValue") then subNodes = sn.Value end

		local unlocks = reqFolder:FindFirstChild("Unlocks") or reqFolder:FindFirstChild("Requires") or reqFolder:FindFirstChild("Unlock")
		if unlocks and unlocks:IsA("Folder") then
			for _, c in ipairs(unlocks:GetChildren()) do
				if c:IsA("StringValue") then
					table.insert(prereqSkills, c.Value)
				else
					table.insert(prereqSkills, c.Name)
				end
			end
		end
	end

	return spCost, subNodes, prereqSkills
end

local function countOwnedInSameNode(skillsFolder, nodeModel, excludeName)
	if not (skillsFolder and nodeModel and nodeModel:IsA("Instance")) then return 0 end
	local count = 0
	for _, child in ipairs(nodeModel:GetChildren()) do
		if child:IsA("Model") and child.Name ~= excludeName then
			if skillsFolder:FindFirstChild(child.Name) then
				count += 1
			end
		end
	end
	return count
end

local function grantSkill(player, pstats, skillsFolder, skillName, newSPValue)
	if not skillsFolder:FindFirstChild(skillName) then
		local f = Instance.new("Folder")
		f.Name = skillName
		f.Parent = skillsFolder
	end

	if skillLearnedClient and skillLearnedClient:IsA("RemoteEvent") then
		skillLearnedClient:FireClient(player, skillName, true)
	end

	if statChanged and statChanged:IsA("RemoteEvent") and newSPValue ~= nil then
		statChanged:FireClient(player, "SkillPoints", newSPValue)
	end
end

local function handleUnlockRequest(player, jutsuModel)
	if not player or not player:IsA("Player") then return end
	if not jutsuModel or not jutsuModel:IsA("Model") then return end

	local pstats = getPlayerData(player)
	if not pstats then return end

	local skillsFolder = getSkillsFolder(pstats)
	if not skillsFolder then return end

	local spVal = getSkillPointsValue(pstats)
	if not spVal then return end

	local jutsuName = jutsuModel.Name
	if ownsSkill(skillsFolder, jutsuName) then return end

	local reqFolder = jutsuModel:FindFirstChild("JutsuRequirements")
	if not reqFolder then
		reqFolder = jutsuModel:FindFirstChild("JutsuRequirements", true)
	end

	local spCost, subNodesReq, prereqSkills = readRequirements(reqFolder)

	if spVal.Value < spCost then return end

	if prereqSkills and #prereqSkills > 0 then
		for _, reqName in ipairs(prereqSkills) do
			if reqName and reqName ~= "" then
				if not ownsSkill(skillsFolder, reqName) then
					return
				end
			end
		end
	end

	if subNodesReq and subNodesReq > 0 then
		local nodeModel = jutsuModel.Parent
		local ownedCount = countOwnedInSameNode(skillsFolder, nodeModel, jutsuName)
		if ownedCount < subNodesReq then
			return
		end
	end

	spVal.Value = math.max(spVal.Value - spCost, 0)
	grantSkill(player, pstats, skillsFolder, jutsuName, spVal.Value)
end

local function bindAllJutsuRemotes()
	local jutsusRoot = skillTree:WaitForChild("Jutsus")
	for _, inst in ipairs(jutsusRoot:GetDescendants()) do
		if inst:IsA("Model") then
			local req = inst:FindFirstChild("JutsuRequirements")
			if not req then
				req = inst:FindFirstChild("JutsuRequirements", true)
			end

			local re = inst:FindFirstChildWhichIsA("RemoteEvent", true)
			if re and req and req:IsA("Folder") then
				re.OnServerEvent:Connect(function(player)
					handleUnlockRequest(player, inst)
				end)
			end
		end
	end
end

bindAllJutsuRemotes()

Players.PlayerAdded:Connect(function(player)
	local pstats = getPlayerData(player)
	if not pstats then
		pstats = ServerStorage:WaitForChild("PlayerData"):WaitForChild(player.Name, 30)
	end
	if not pstats then return end

	local skillsFolder = getSkillsFolder(pstats)
	if not skillsFolder then return end

	task.wait()
	for _, v in ipairs(skillsFolder:GetChildren()) do
		if skillLearnedClient and skillLearnedClient:IsA("RemoteEvent") then
			skillLearnedClient:FireClient(player, v.Name, true)
		end
	end

	skillsFolder.ChildAdded:Connect(function(ch)
		task.wait()
		if skillLearnedClient and skillLearnedClient:IsA("RemoteEvent") then
			skillLearnedClient:FireClient(player, ch.Name, true)
		end
	end)

	skillsFolder.ChildRemoved:Connect(function(ch)
		task.wait()
		if skillLearnedClient and skillLearnedClient:IsA("RemoteEvent") then
			skillLearnedClient:FireClient(player, ch.Name, false)
		end
	end)
end)
