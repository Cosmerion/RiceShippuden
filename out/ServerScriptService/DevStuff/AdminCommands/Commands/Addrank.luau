local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		local plrStats = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
		plrStats.Rank.Value += 1
		require(game.ServerScriptService.WebHookModule).fireWebhook(plr,"addrank",v,plrStats.Rank.Value)
	end
	return true
end

return module
