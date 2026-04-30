local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		local ff = Instance.new("ForceField")
		ff.Name = "AdminFF"
		ff.Visible = false
		ff.Parent = v.Character
	end
	return true
end 

return module
