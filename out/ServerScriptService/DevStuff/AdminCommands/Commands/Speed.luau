local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		if value == nil then
			if v.Character.Effects:FindFirstChild("AdminSpeed") then
				v.Character.Effects.AdminSpeed:Destroy()
			end
		else
			local speed = Instance.new("IntValue")
			speed.Name = "AdminSpeed"
			speed.Value = value
			speed.Parent = v.Character.Effects
		end
	end
	return true
end

return module
