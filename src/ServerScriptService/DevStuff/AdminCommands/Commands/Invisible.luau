local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		for _,p in pairs(v.Character:GetDescendants()) do
			if p:IsA("BasePart") and p.Name ~= "HumanoidRootPart" and p.Name ~= "Grip" and p.Name ~= "LeftGrip" and p.Parent.Parent.Name ~= "FamilyTitle" then
				game.TweenService:Create(p,TweenInfo.new(.5),{Transparency = 1}):Play()
			elseif p:IsA("Decal") then
				game.TweenService:Create(p,TweenInfo.new(.5),{Transparency = 1}):Play()
			end
		end
	end
	return true
end

return module
