local module = function(plr, targets, text)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if text == nil then return end
	local textObject
	local filteredMessage

	textObject = game:GetService("TextService"):FilterStringAsync(text, plr.UserId)
	filteredMessage = textObject:GetChatForUserAsync(plr.UserId)

	if filteredMessage == nil then
		filteredMessage = "API EXPERIENCING PROBLEMSD"
	end
	for i,v in pairs(targets) do
		game.ReplicatedStorage.AdminRemotes.ServerMessageEvent:FireClient(v, filteredMessage, plr, true)
	end
	return true
end

return module
