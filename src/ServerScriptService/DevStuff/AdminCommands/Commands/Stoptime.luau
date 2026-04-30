local module = function(plr)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	--Write command here
	if game.ReplicatedStorage:FindFirstChild("StopTime") then
		game.ReplicatedStorage:FindFirstChild("StopTime"):Destroy()
	else
		local timeStop = Instance.new("BoolValue")
		timeStop.Name = "StopTime"
		timeStop.Parent = game.ReplicatedStorage
	end
	
	return true
end

return module
