local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	if value == nil then return end
	for _,v in pairs(targets) do
		local plrStats = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
		plrStats.Shirt.Value = ""
	end
	return true
end

return module
