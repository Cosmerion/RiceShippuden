local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	if #targets > 1 then return end
	for _,v in pairs(targets) do
		print(v.Character.Torso.CFrame)
		plr.Character.HumanoidRootPart.CFrame = v.Character.HumanoidRootPart.CFrame
	end
	return true
end

return module
