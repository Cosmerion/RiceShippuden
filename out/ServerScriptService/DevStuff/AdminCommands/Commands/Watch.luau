local function getPlayerFromString(inputString)
	for _,v in pairs(game.Players:GetPlayers()) do
		if inputString:lower() == string.sub(v.Name:lower(),1,string.len(inputString)) then
			return v
		end
	end
end

local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	if value == nil then
		if #targets > 1 then return end
		if not plr.Character:FindFirstChild("CameraManip") then
			local cameraScript = game:GetService("ServerStorage").AdminStuff:FindFirstChild("CameraManip"):Clone()
			cameraScript.Parent = plr.Character
			cameraScript.Disabled = false
			wait(.05)
		end
		print(targets)
		game.ReplicatedStorage.AdminRemotes.CameraRemote:FireClient(plr, targets[1])
	else
		value = getPlayerFromString(value)
		for _,v in pairs(targets) do
			if not v.Character:FindFirstChild("CameraManip") then
				local cameraScript = game:GetService("ServerStorage").AdminStuff:FindFirstChild("CameraManip"):Clone()
				cameraScript.Parent = v.Character
				cameraScript.Disabled = false
				wait(.05)
			end
			game.ReplicatedStorage.AdminRemotes.CameraRemote:FireClient(v, value)
		end
	end
	return true
end

return module
