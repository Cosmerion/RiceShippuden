local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		game.ReplicatedStorage.AdminRemotes.CameraRemote:FireClient(v)
		wait(.05)
		--if v.Character:FindFirstChild("CameraManip") then
		--	v.Character:FindFirstChild("CameraManip"):Destroy()
		--end
	end
	return true
end

return module
