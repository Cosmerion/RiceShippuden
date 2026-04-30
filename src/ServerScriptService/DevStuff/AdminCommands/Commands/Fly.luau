local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		if v.Character:FindFirstChild("NoclipAdmin") then return end
		if v.Character:FindFirstChild("FlyAdmin") then
			game.ReplicatedStorage.AdminRemotes:FindFirstChild("FlyRemote"):FireClient(plr)
			wait(.1)
			v.Character:FindFirstChild("FlyAdmin"):Destroy()
			if v.Character.Effects:FindFirstChild("NoFall") then
				v.Character.Effects:FindFirstChild("NoFall"):Destroy()
			end
		else
			local flyScript = game:GetService("ServerStorage").AdminStuff:FindFirstChild("FlyAdmin"):Clone()
			flyScript.Parent = v.Character
			flyScript.Disabled = false
			local NoFall = Instance.new("BoolValue")
			NoFall.Name = "NoFall"
			NoFall.Parent = v.Character.Effects
		end
	end
	return true
end

return module
