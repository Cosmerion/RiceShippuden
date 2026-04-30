local module = function(plr, targetString)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if plr.Character.Effects:FindFirstChild("Combat") then return end
	local targetString = targetString[1]
	local targetId = game.Players:GetUserIdFromNameAsync(targetString)
	local currentInstance, _, placeId, jobId = game:GetService("TeleportService"):GetPlayerPlaceInstanceAsync(targetId)
	game:GetService("TeleportService"):TeleportToPlaceInstance(placeId,jobId,plr)
	return true
end
return module
