local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for i,v in pairs(targets) do
		for i,v in pairs(v.Character.Effects:GetChildren()) do
			if v.Name == "AdminSpeed" then
				v:Destroy()
			end
		end
	end
	return true
end

return module
