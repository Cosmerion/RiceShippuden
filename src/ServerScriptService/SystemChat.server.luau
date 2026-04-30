local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")
local TextService = game:GetService("TextService")
local Players = game:GetService("Players")

local SystemChat = ReplicatedStorage:WaitForChild("SystemChat")
local IncomingChat = ReplicatedStorage:WaitForChild("IncomingChat")
local BubbleChat = ReplicatedStorage:WaitForChild("BubbleChat")

local EconomyInfo = ReplicatedStorage:WaitForChild("EconomyInfo")
local VillagesFolder = EconomyInfo:WaitForChild("Villages")

local function getAllies(villageName)
	local villageFolder = VillagesFolder:FindFirstChild(villageName)
	if not villageFolder then return {} end

	local alliesValue = villageFolder:FindFirstChild("Allies")
	if not alliesValue then return {} end

	local alliesStr = alliesValue.Value
	local alliesList = {}

	for ally in string.gmatch(alliesStr, "[^,%s]+") do
		table.insert(alliesList, ally)
	end

	return alliesList
end

local function isAlly(senderVillage, receiverVillage)
	if senderVillage == receiverVillage then return true end
	local allies = getAllies(senderVillage)
	for _, ally in ipairs(allies) do
		if ally == receiverVillage then
			return true
		end
	end
	return false
end

local function getPlayerDataFolder()
	local playerDataFolder = ServerStorage:FindFirstChild("PlayerData")
	if not playerDataFolder then
		warn("PlayerData folder not found")
	end
	return playerDataFolder
end

local function getPartyId(player)
	local playerDataFolder = getPlayerDataFolder()
	if playerDataFolder then
		local userFolder = playerDataFolder:FindFirstChild(player.Name)
		if userFolder then
			local partyVal = userFolder:FindFirstChild("PartyId")
			if partyVal and partyVal.Value ~= nil and tostring(partyVal.Value) ~= "" then
				return tostring(partyVal.Value)
			end
		end
	end

	local attr = player:GetAttribute("PartyId")
	if attr ~= nil and tostring(attr) ~= "" then
		return tostring(attr)
	end

	return nil
end

local function filterForUser(fromPlayer, toUserId, text)
	local success, filtered = pcall(function()
		local result = TextService:FilterStringAsync(text, fromPlayer.UserId)
		return result:GetNonChatStringForUserAsync(toUserId)
	end)
	if not success then
		return "[Message could not be filtered]"
	end
	return filtered
end

local function fireIncoming(toPlayer, baseData, message)
	local data = {}
	for k, v in pairs(baseData) do data[k] = v end
	data.Message = message
	IncomingChat:FireClient(toPlayer, data)
end

local function fireBubble(toPlayer, character, msg)
	BubbleChat:FireClient(toPlayer, character, msg)
end

local function broadcastSystem(text, kind)
	local time = os.date("%H:%M:%S")
	local base = {
		Sender = "System",
		SenderColor = "System",
		Time = time,
		Channel = (kind == "Hint" and "Hint" or "System"),
		Order = tick(),
		MessageColor = "Kage",
	}

	for _, plr in ipairs(Players:GetPlayers()) do
		fireIncoming(plr, base, text)
	end
end

SystemChat.OnServerInvoke = function(player, text, channel)
	channel = channel or "All"
	local time = os.date("%H:%M:%S")

	local playerDataFolder = getPlayerDataFolder()
	if not playerDataFolder then return end

	local userFolder = playerDataFolder:FindFirstChild(player.Name)
	if not userFolder then
		warn("User folder for player " .. player.Name .. " not found")
		return
	end

	local rankValue = userFolder:FindFirstChild("Title")
	local villageValue = userFolder:FindFirstChild("Village")
	local nameValue = userFolder:FindFirstChild("Name")
	local clanValue = userFolder:FindFirstChild("Clan")

	local rank = rankValue and rankValue.Value or "Genin"
	local village = villageValue and villageValue.Value or "Leaf"
	local playerName = nameValue and nameValue.Value or player.Name
	local clan = clanValue and clanValue.Value or ""

	local senderDisplayName = clan ~= "" and (playerName .. " " .. clan) or playerName

	local chatBaseData = {
		Sender = senderDisplayName,
		SenderColor = village,
		Time = time,
		Channel = channel, -- All / Ally / Party
		Order = tick(),
		MessageColor = rank,
	}

	local recipients = {}

	if channel == "Ally" then
		for _, plr in ipairs(Players:GetPlayers()) do
			local plrUserFolder = playerDataFolder:FindFirstChild(plr.Name)
			if plrUserFolder then
				local plrVillageVal = plrUserFolder:FindFirstChild("Village")
				local plrVillage = plrVillageVal and plrVillageVal.Value or ""
				if isAlly(village, plrVillage) then
					table.insert(recipients, plr)
				end
			end
		end

	elseif channel == "Party" then
		local partyId = getPartyId(player)
		if not partyId then
			-- Tell only sender
			local sysBase = {
				Sender = "System",
				SenderColor = "System",
				Time = time,
				Channel = "System",
				Order = tick(),
				MessageColor = "Kage",
			}
			fireIncoming(player, sysBase, "You are not in a party.")
			return
		end

		for _, plr in ipairs(Players:GetPlayers()) do
			if getPartyId(plr) == partyId then
				table.insert(recipients, plr)
			end
		end

	else
		recipients = Players:GetPlayers()
	end

	local character = player.Character

	for _, plr in ipairs(recipients) do
		local filteredMsg = filterForUser(player, plr.UserId, text)
		fireIncoming(plr, chatBaseData, filteredMsg)

		if character then
			local filteredBubbleMsg = filterForUser(player, plr.UserId, text)
			fireBubble(plr, character, filteredBubbleMsg)
		end
	end
end

local HINT_EVERY = 120
local hints = {
	"Press 'P' to switch chat modes.",
	"Use Ally chat to talk to allied villages.",
	"Party chat only goes to your party members.",
	"Press '/' to focus chat quickly.",
}

task.spawn(function()
	while task.wait(HINT_EVERY) do
		if #hints > 0 then
			broadcastSystem("[HINT] " .. hints[math.random(#hints)], "Hint")
		end
	end
end)
