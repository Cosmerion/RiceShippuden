local module = function(plr, loreCharacterName, text)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if text == nil then return end
	local textObject
	local filteredMessage

	textObject = game:GetService("TextService"):FilterStringAsync(text, plr.UserId)
	filteredMessage = textObject:GetChatForUserAsync(plr.UserId)

	if filteredMessage == nil then
		filteredMessage = "API EXPERIENCING PROBLEMSD"
	end
	game.ReplicatedStorage.AdminRemotes.CustomMessageEvent:FireAllClients(filteredMessage,loreCharacterName)
	return true
end

return module
