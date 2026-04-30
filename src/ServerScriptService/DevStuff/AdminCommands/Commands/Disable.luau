local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for i,v in pairs(targets) do
		if v.Character.Effects:FindFirstChild("FreezeInput") then
			v.Character.Effects:FindFirstChild("FreezeInput"):Destroy()
		else
			local disabler = Instance.new("BoolValue")
			disabler.Name = "FreezeInput"
			disabler.Parent = v.Character.Effects
		end
	end
	return true
end

return module
