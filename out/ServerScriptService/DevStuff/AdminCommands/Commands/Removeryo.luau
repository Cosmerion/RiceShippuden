local module = function(plr, targets, amount)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		local plrStats = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
		plrStats.Currency.Value = plrStats.Currency.Value - amount
	end
	return true
end

return module
