local Players = game:GetService("Players")
local ServerStorage = game:GetService("ServerStorage")

local UNLOCK_RANKS = {2, 4, 8, 10, 12 , 13, 14 , 15}

local PlayerDataFolder = ServerStorage:WaitForChild("PlayerData")

local ClanSkillRoot = ServerStorage:WaitForChild("JutsusScolls"):WaitForChild("SkillTree")

local function getOrderedClanSkills(clanFolder)
	local items = clanFolder:GetChildren()

	table.sort(items, function(a, b)
		local ao = a:FindFirstChild("Order")
		local bo = b:FindFirstChild("Order")
		local av = (ao and ao:IsA("IntValue")) and ao.Value or nil
		local bv = (bo and bo:IsA("IntValue")) and bo.Value or nil

		if av and bv then
			return av < bv
		elseif av and not bv then
			return true
		elseif bv and not av then
			return false
		else
			return a.Name < b.Name
		end
	end)

	return items
end

local function addSkillToPlayerSkills(skillsFolder, skillName)
	if skillsFolder:FindFirstChild(skillName) then
		return false
	end

	local skillFolder = Instance.new("Folder")
	skillFolder.Name = skillName

	local bodyLinked = Instance.new("BoolValue")
	bodyLinked.Name = "BodyLinked"
	bodyLinked.Value = false
	bodyLinked.Parent = skillFolder

	skillFolder.Parent = skillsFolder
	return true
end

local function applyClanUnlocks(player)
	local pdata = PlayerDataFolder:FindFirstChild(player.Name)
	if not pdata then return end

	local clanVal = pdata:FindFirstChild("Clan")
	local rankVal = pdata:FindFirstChild("Rank")
	local skillsFolder = pdata:FindFirstChild("Skills")

	if not clanVal or not rankVal or not skillsFolder then return end

	local clanName = tostring(clanVal.Value)
	local rank = tonumber(rankVal.Value)

	if not rank or clanName == "" then return end

	local clanFolder = ClanSkillRoot:FindFirstChild(clanName)
	if not clanFolder then
		warn("[ClanUnlock] Missing clan folder:", ClanSkillRoot:GetFullName() .. "." .. clanName)
		return
	end

	local clanSkills = getOrderedClanSkills(clanFolder)

	for i, reqRank in ipairs(UNLOCK_RANKS) do
		if rank >= reqRank then
			local skillObj = clanSkills[i]
			if skillObj then
				addSkillToPlayerSkills(skillsFolder, skillObj.Name)
			end
		end
	end
end

local function hookPlayer(player)
	local pdata = PlayerDataFolder:WaitForChild(player.Name, 60)
	if not pdata then return end

	local clanVal = pdata:WaitForChild("Clan", 60)
	local rankVal = pdata:WaitForChild("Rank", 60)
	local skillsFolder = pdata:WaitForChild("Skills", 60)
	if not clanVal or not rankVal or not skillsFolder then return end

	task.wait(0.2)
	applyClanUnlocks(player)

	rankVal:GetPropertyChangedSignal("Value"):Connect(function()
		applyClanUnlocks(player)
	end)

	clanVal:GetPropertyChangedSignal("Value"):Connect(function()
		applyClanUnlocks(player)
	end)
end

Players.PlayerAdded:Connect(hookPlayer)
for _, p in ipairs(Players:GetPlayers()) do
	task.spawn(hookPlayer, p)
end
