game.Players.PlayerAdded:Connect(function(player)
	local PlayerData = game.ServerStorage.PlayerData:WaitForChild(player.Name, 30)
	
	local loop = nil
	task.spawn(function()
		local LastRankUpValue = PlayerData:WaitForChild("LastRankUp")
		
		loop = game["Run Service"].Heartbeat:Connect(function()
			if LastRankUpValue and LastRankUpValue.Value > 0 then
				repeat wait(1500)
					LastRankUpValue.Value = (LastRankUpValue.Value - (30 * 30))
				until LastRankUpValue.Value <= 0
				if LastRankUpValue.Value < 0 then
					LastRankUpValue.Value = 0
				end
				return
			end
			game["Run Service"].Heartbeat:Wait()
		end)
	end)
	
end)