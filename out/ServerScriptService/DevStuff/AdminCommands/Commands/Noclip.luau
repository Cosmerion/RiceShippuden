local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		if v.Character:FindFirstChild("FlyAdmin") then return end
		if v.Character:FindFirstChild("NoclipAdmin") then 
			game.ReplicatedStorage.AdminRemotes:FindFirstChild("NoclipRemote"):FireClient(plr)
			wait(.1)
			v.Character:FindFirstChild("NoclipAdmin"):Destroy()
			local charChildren = v.Character:GetChildren()
			for i=1, #charChildren do
				local part = charChildren[i]
				if part:IsA("BasePart") then
					game:GetService("PhysicsService"):SetPartCollisionGroup(part, "Default")
				end
			end
		else
			local flyScript = game:GetService("ServerStorage").AdminStuff:FindFirstChild("NoclipAdmin"):Clone()
			flyScript.Parent = v.Character
			flyScript.Disabled = false
			local charChildren = v.Character:GetChildren()
			for i=1, #charChildren do
				local part = charChildren[i]
				if part:IsA("BasePart") then
					game:GetService("PhysicsService"):SetPartCollisionGroup(part, "Admin")
				end
			end
		end		
	end
	return true
end

return module
