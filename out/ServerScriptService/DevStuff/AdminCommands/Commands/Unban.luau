local module = function(plr, target)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if target == nil then return end
	local banVal = Instance.new("StringValue")
	banVal.Value = game.Players:GetUserIdFromNameAsync(target)
	banVal.Name = plr.Name
	banVal:SetAttribute("Which", "UNBAN")
	banVal.Parent = game.ServerStorage.BansData
	game.Debris:AddItem(banVal,6)
	return true
end

return module
