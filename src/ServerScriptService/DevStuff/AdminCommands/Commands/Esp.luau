local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return print(1) end
	if targets == nil then return print(11) end
	for _,v in pairs(targets) do
		
		if v.Character.Effects:FindFirstChild("AdminESP") or v.Character:FindFirstChild("AdminESP") then
			v.Character.Effects:FindFirstChild("AdminESP"):Destroy()
		else
			local ESPValue = Instance.new("BoolValue")
			ESPValue.Name = "AdminESP"
			ESPValue.Parent = v.Character.Effects

			local AdminESP = game:GetService("ServerStorage").AdminStuff.AdminESP:Clone()
			AdminESP.Parent = v.Character
			AdminESP.Disabled = false
		end
	end
	return true
end

return module
