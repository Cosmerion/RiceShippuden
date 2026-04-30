local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then 
		plr.Character.Humanoid.Health = plr.Character.Humanoid.MaxHealth
		plr.Character.Effects.Chakra.Value = plr.Character.Effects.Chakra.MaxValue
		plr.Character.Effects.Hunger.Value = plr.Character.Effects.Hunger.MaxValue
	else
		for _,v in pairs(targets) do
			v.Character.Humanoid.Health = v.Character.Humanoid.MaxHealth
			v.Character.Effects.Chakra.Value = v.Character.Effects.Chakra.MaxValue
			v.Character.Effects.Hunger.Value = v.Character.Effects.Hunger.MaxValue
		end
	end
	return true
end

return module
