local heal = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then
		plr.Character.Humanoid.Health = plr.Character.Humanoid.MaxHealth
	else
		for _,v in pairs(targets) do
			if value ~= nil then
				v.Character.Humanoid.Health = v.Character.Humanoid.Health + value
			else
				v.Character.Humanoid.Health = v.Character.Humanoid.MaxHealth
			end
		end
	end
	return true
end
	

return heal
