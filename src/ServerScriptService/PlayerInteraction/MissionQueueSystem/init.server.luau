local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")
local Players = game:GetService("Players")

local PartySystem = ReplicatedStorage:WaitForChild("PartySystem")
local Parties = PartySystem:WaitForChild("Parties")

local ContractsFolder = ServerStorage:WaitForChild("Contracts")
local MissionsFolder = ServerStorage:WaitForChild("Missions")

local PlaysCoolEffect = ReplicatedStorage:FindFirstChild("PlaysCoolEffect")
local FX_LEAD_TIME = 0.75

local ContractInfo = ReplicatedStorage:FindFirstChild("ContractInfo")
if not ContractInfo then
	ContractInfo = Instance.new("Folder")
	ContractInfo.Name = "ContractInfo"
	ContractInfo.Parent = ReplicatedStorage
end

local GlobalInfo = ContractInfo:FindFirstChild("Global")
if not GlobalInfo then
	GlobalInfo = Instance.new("Folder")
	GlobalInfo.Name = "Global"
	GlobalInfo.Parent = ContractInfo
end

local VillageInfo = ContractInfo:FindFirstChild("Village")
if not VillageInfo then
	VillageInfo = Instance.new("Folder")
	VillageInfo.Name = "Village"
	VillageInfo.Parent = ContractInfo
end

local ContractFunction = ContractInfo:FindFirstChild("ContractFunction")
if not ContractFunction then
	ContractFunction = Instance.new("RemoteFunction")
	ContractFunction.Name = "ContractFunction"
	ContractFunction.Parent = ContractInfo
end

local ActiveContracts = {}

local function ensureValue(parent, className, name, value)
	local obj = parent:FindFirstChild(name)
	if not obj then
		obj = Instance.new(className)
		obj.Name = name
		obj.Parent = parent
	end
	if obj:IsA("ValueBase") then
		obj.Value = value
	end
	return obj
end

local function getParty(player)
	for _, party in ipairs(Parties:GetChildren()) do
		local members = party:FindFirstChild("Members")
		if members and members:FindFirstChild(player.Name) then
			return party
		end
	end
	return nil
end

local function isLeader(player, party)
	if not party then return false end
	local members = party:FindFirstChild("Members")
	if not members then return false end
	local member = members:FindFirstChild(player.Name)
	if not member then return false end
	local leaderFlag = member:FindFirstChild("IsLeader")
	return leaderFlag and leaderFlag:IsA("BoolValue") and leaderFlag.Value == true
end

local function partyHasInMission(party)
	if not party then return false end
	local members = party:FindFirstChild("Members")
	if not members then return false end
	for _, m in ipairs(members:GetChildren()) do
		local plr = Players:FindFirstChild(m.Name)
		if plr and plr.Character then
			local fx = plr.Character:FindFirstChild("Effects")
			if fx and fx:FindFirstChild("InMission") then
				return true
			end
		end
	end
	return false
end

local function partyMissionFlagOn(party)
	if not party then return false end
	local m = party:FindFirstChild("Mission")
	return m and m:IsA("StringValue") and m.Value == "true"
end

local function setPartyMissionFlag(party, on)
	if not party then return end
	local m = party:FindFirstChild("Mission")
	if not m then
		m = Instance.new("StringValue")
		m.Name = "Mission"
		m.Value = "false"
		m.Parent = party
	end
	m.Value = on and "true" or "false"
end

local function playCoolFXForParty(party)
	if not PlaysCoolEffect then return end
	if not party then return end
	local members = party:FindFirstChild("Members")
	if not members then return end
	for _, m in ipairs(members:GetChildren()) do
		local plr = Players:FindFirstChild(m.Name)
		if plr then
			PlaysCoolEffect:FireClient(plr)
		end
	end
end

local IncomingChat = ReplicatedStorage:WaitForChild("IncomingChat")

local function broadcastSystemChat(text, kind)
	local data = {
		Sender = "System",
		SenderColor = "System",
		MessageColor = "Kage",
		Time = os.date("%H:%M:%S"),
		Channel = (kind == "Hint" and "Hint" or "System"),
		Order = tick(),
		Message = text,
	}
	for _, plr in ipairs(Players:GetPlayers()) do
		IncomingChat:FireClient(plr, data)
	end
end

local function mapRankToGrade(rank)
	local r = tonumber(rank) or 1
	if r == 1 then return "F"
	elseif r == 2 then return "F+"
	elseif r == 3 then return "E-"
	elseif r == 4 then return "E"
	elseif r == 5 then return "E+"
	elseif r == 6 then return "D-"
	elseif r == 7 then return "D"
	elseif r == 8 then return "D+"
	elseif r == 9 then return "C-"
	elseif r == 10 then return "C"
	elseif r == 11 then return "C+"
	elseif r == 12 then return "B-"
	elseif r == 13 then return "B"
	elseif r == 14 then return "B+"
	elseif r == 15 then return "A-"
	elseif r == 16 then return "A"
	elseif r == 17 then return "A+"
	elseif r == 18 then return "S-"
	elseif r == 19 then return "S"
	elseif r == 20 then return "S+"
	elseif r == 21 then return "SS-"
	elseif r == 22 then return "SS"
	elseif r == 23 then return "SS+"
	elseif r == 24 then return "SS++"
	end
	return "F"
end

local function getRankStatNumber(player)
	local pd = ServerStorage:FindFirstChild("PlayerData")
	local data = pd and pd:FindFirstChild(player.Name)
	if not data then return 1 end

	local rankObj = data:FindFirstChild("Rank") or data:FindFirstChild("NinjaRank") or data:FindFirstChild("RankStat")
	if rankObj and rankObj:IsA("ValueBase") then
		return tonumber(rankObj.Value) or 1
	end
	return 1
end

local function getPlayerVillage(plr)
	local pd = ServerStorage:FindFirstChild("PlayerData")
	local data = pd and pd:FindFirstChild(plr.Name)
	local v = data and data:FindFirstChild("Village")
	return v and tostring(v.Value) or nil
end

local function getPartyVillage(party)
	local members = party and party:FindFirstChild("Members")
	if not members then return nil end
	for _, m in ipairs(members:GetChildren()) do
		local plr = Players:FindFirstChild(m.Name)
		if plr then
			local v = getPlayerVillage(plr)
			if v and v ~= "" then
				return v
			end
		end
	end
	return nil
end

local function getLocationFolder(contractType, locationName)
	local root = workspace:FindFirstChild("Contracts")
	local typeFolder = root and root:FindFirstChild(contractType)
	local locFolder = typeFolder and typeFolder:FindFirstChild(locationName)
	return locFolder
end

local function canUseLocation(contractType, locationName)
	local locFolder = getLocationFolder(contractType, locationName)
	if not locFolder then
		return false, "Location not found"
	end
	if locFolder:GetAttribute("Active") then
		return false, "Location is already active"
	end
	return true, nil
end

local function setLocationActive(contractType, locationName, on)
	local locFolder = getLocationFolder(contractType, locationName)
	if locFolder then
		locFolder:SetAttribute("Active", on and true or false)
	end
end

local function createGlobalContract(player, payload)
	if typeof(payload) ~= "table" then
		return nil, "Invalid payload"
	end

	local party = getParty(player)
	if not party then return nil, "Not in a party" end
	if not isLeader(player, party) then return nil, "Not the party leader" end
	if partyMissionFlagOn(party) then return nil, "Cooldown" end
	if partyHasInMission(party) then return nil, "Someone is already in a mission" end

	local contractType = tostring(payload.Type or "")
	local locationName = tostring(payload.Location or "")
	local conditions = payload.Conditions or {}

	if contractType == "" or locationName == "" then
		return nil, "Missing type or location"
	end
	if typeof(conditions) ~= "table" or #conditions < 2 then
		return nil, "Pick 2 conditions"
	end

	local mod = ContractsFolder:FindFirstChild(contractType)
	if not (mod and mod:IsA("ModuleScript")) then
		return nil, "Missing ServerStorage.Contracts module: " .. contractType
	end

	local okLoc, errLoc = canUseLocation(contractType, locationName)
	if not okLoc then
		return nil, errLoc
	end

	local contractName = contractType .. " - " .. locationName
	if GlobalInfo:FindFirstChild(contractName) then
		return nil, "Contract already exists"
	end

	local gradeStr = mapRankToGrade(getRankStatNumber(player))

	local folder = Instance.new("Folder")
	folder.Name = contractName
	folder.Parent = GlobalInfo

	ensureValue(folder, "StringValue", "Type", contractType)
	ensureValue(folder, "StringValue", "Location", locationName)
	ensureValue(folder, "StringValue", "Grade", gradeStr)
	ensureValue(folder, "StringValue", "Party", party.Name)
	ensureValue(folder, "StringValue", "Contractor", player.Name)
	ensureValue(folder, "StringValue", "Description", "A contract is available.")
	ensureValue(folder, "StringValue", "Objective", "Complete the objective.")

	local condFolder = Instance.new("Folder")
	condFolder.Name = "Conditions"
	condFolder.Parent = folder
	for i, cName in ipairs(conditions) do
		ensureValue(condFolder, "StringValue", "C" .. i, tostring(cName))
	end

	setLocationActive(contractType, locationName, true)
	folder:SetAttribute("Start", os.time() + 500)
	folder:SetAttribute("Running", false)

	return folder, nil
end

local function getContractModule(contractFolder)
	local typeVal = contractFolder:FindFirstChild("Type")
	if not typeVal then return nil, "Contract missing Type" end
	local mod = ContractsFolder:FindFirstChild(typeVal.Value)
	if not (mod and mod:IsA("ModuleScript")) then
		return nil, "Contract module not found: " .. tostring(typeVal.Value)
	end
	local ok, missionModule = pcall(require, mod)
	if not ok then
		warn("Require failed:", typeVal.Value, missionModule)
		return nil, "Contract failed to load"
	end
	return missionModule, nil
end

local function startOrJoinGlobal(player, contractFolder, callerIsInterceptor)
	local callerParty = getParty(player)
	if not callerParty then return "Not in a party" end
	if not isLeader(player, callerParty) then return "Not the party leader" end
	if partyMissionFlagOn(callerParty) then return "Cooldown" end
	if partyHasInMission(callerParty) then return "Someone is already in a mission" end

	if not (contractFolder and contractFolder:IsA("Folder")) then
		return "Invalid contract"
	end

	local partyVal = contractFolder:FindFirstChild("Party")
	if not partyVal then
		return "Contract missing Party"
	end

	local ownerParty = Parties:FindFirstChild(partyVal.Value)
	if not ownerParty then
		return "Owner party not found"
	end

	if callerIsInterceptor then
		if callerParty.Name == ownerParty.Name then
			return "You cannot intercept your own contract"
		end

		local ownerVillage = getPartyVillage(ownerParty)
		local callerVillage = getPartyVillage(callerParty)
		if ownerVillage and callerVillage and ownerVillage == callerVillage then
			return "You cannot intercept contracts from your own village"
		end
	else
		if callerParty.Name ~= ownerParty.Name then
			return "Only the contractor party can start this"
		end
	end

	local running = contractFolder:GetAttribute("Running") == true
	local entry = ActiveContracts[contractFolder]

	if running and entry then
		if not callerIsInterceptor then
			return "Already started"
		end

		if entry.interceptorParty and entry.interceptorParty ~= callerParty then
			return "An interceptor party is already assigned"
		end
		entry.interceptorParty = callerParty

		local missionModule = entry.module

		setPartyMissionFlag(callerParty, true)
		playCoolFXForParty(callerParty)

		task.spawn(function()
			task.wait(FX_LEAD_TIME)
			if typeof(missionModule.JoinInterceptor) == "function" then
				missionModule.JoinInterceptor(entry.ownerParty, callerParty, contractFolder)
			end
		end)

		return nil
	end

	if callerIsInterceptor then
		if partyMissionFlagOn(ownerParty) or partyHasInMission(ownerParty) then
			return "Contractor party is busy"
		end
	end

	local missionModule, modErr = getContractModule(contractFolder)
	if modErr then return modErr end

	contractFolder:SetAttribute("Running", true)
	ActiveContracts[contractFolder] = {
		module = missionModule,
		ownerParty = ownerParty,
		interceptorParty = nil,
	}

	if callerIsInterceptor then
		ActiveContracts[contractFolder].interceptorParty = callerParty
	end

	setPartyMissionFlag(ownerParty, true)
	if callerIsInterceptor then
		setPartyMissionFlag(callerParty, true)
	end

	if callerIsInterceptor then
		playCoolFXForParty(ownerParty)
		playCoolFXForParty(callerParty)
	else
		playCoolFXForParty(ownerParty)
	end

	task.spawn(function()
		task.wait(FX_LEAD_TIME)

		if not callerIsInterceptor then
			broadcastSystemChat("A contract has started", "System")
		end

		if callerIsInterceptor then
			missionModule.Mission(ownerParty, true, callerParty, contractFolder)
		else
			missionModule.Mission(ownerParty, false, nil, contractFolder)
		end

		ActiveContracts[contractFolder] = nil
	end)

	return nil
end

local function startVillageMission(player, missionName)
	local party = getParty(player)
	if not party then return "Not in a party" end
	if not isLeader(player, party) then return "Not the party leader" end
	if partyMissionFlagOn(party) then return "Cooldown" end
	if partyHasInMission(party) then return "Someone is already in a mission" end

	local mod = MissionsFolder:FindFirstChild(missionName)
	if not (mod and mod:IsA("ModuleScript")) then
		return "Mission not found"
	end

	local ok, missionModule = pcall(require, mod)
	if not ok then
		warn("Require failed for mission:", missionName, missionModule)
		return "Mission failed to load"
	end

	setPartyMissionFlag(party, true)

	task.spawn(function()
		missionModule.Mission(party)
	end)

	return nil
end

ContractFunction.OnServerInvoke = function(player, action, payload)
	if action == "Check" then
		local contractFolder, err = createGlobalContract(player, payload)
		if err then
			return err
		end
		return startOrJoinGlobal(player, contractFolder, false)
	end

	if action == "Start" then
		if typeof(payload) ~= "Instance" then return "Invalid contract" end
		return startOrJoinGlobal(player, payload, false)
	end

	if action == "InterceptCheck" then
		if typeof(payload) ~= "Instance" then return "Invalid contract" end
		return startOrJoinGlobal(player, payload, true)
	end

	if action == "JobCheck" then
		if typeof(payload) ~= "Instance" then return "Invalid mission" end
		return startVillageMission(player, payload.Name)
	end

	return "Unknown action"
end
