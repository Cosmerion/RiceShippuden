local module = function(plr, targets, target)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	if target == nil then return end
	for _,v in pairs(targets) do
		v.Character.HumanoidRootPart.CFrame = target.Character.HumanoidRootPart.CFrame
	end
	return true
end

return module
