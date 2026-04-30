local module = function(plr, message)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	local plrs = game.Players:GetPlayers()
	local shutdownMessage = "Server shutting down!"
	if message then
		shutdownMessage = shutdownMessage .." Reason: ".. message
	end
	for _,v in pairs(plrs) do
		local plrEffects = v.Character:FindFirstChild("Effects")
		if plrEffects then
			if plrEffects:FindFirstChild("Combat") then
				plrEffects.Combat:Destroy()
				game.ServerStorage.PlayerData:FindFirstChild(v.Name).CombatLog.Value = false
			end
		else
			local plrStats = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
			if plrStats then
				plrStats.CombatLog.Value = false
			end
		end
		wait(.2)
		v:Kick(shutdownMessage)
	end
	return true
end

return module
