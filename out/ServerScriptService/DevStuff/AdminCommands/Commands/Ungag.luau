local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		if v.Character.Effects:FindFirstChild("Gagged") then
			v.Character.Effects.Gagged:Destroy()
		end
	end
	
	return true
end

return module
