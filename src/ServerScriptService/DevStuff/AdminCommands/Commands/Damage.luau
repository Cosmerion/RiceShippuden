local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		if value ~= nil then
			v.Character.Humanoid.Health = v.Character.Humanoid.Health - value 
		else
			v.Character.Humanoid.Health = v.Character.Humanoid.Health - (v.Character.Humanoid.Health - 1)
		end
	end	
	return true
end

return module
