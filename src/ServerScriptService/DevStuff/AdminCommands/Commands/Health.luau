local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		local hpBoost = Instance.new("NumberValue")
		hpBoost.Value = value
		hpBoost.Name = "HealthBoost"
		hpBoost.Parent = v.Character.Effects
		game.ReplicatedStorage.AdminRemotes.StatsUpdateEvent:Fire(v)
	end
	return true
end

return module
