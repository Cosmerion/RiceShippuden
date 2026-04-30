local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	if value == nil then return end
	for _,v in pairs(targets) do
		if game.ReplicatedStorage.EconomyInfo.Villages:FindFirstChild(v) then
			game.ReplicatedStorage.EconomyInfo.Villages:FindFirstChild(v).Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages:FindFirstChild(v).Bank.Value - value
		end
	end
	return true
end

return module
