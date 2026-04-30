local shared = require(game.ReplicatedStorage:WaitForChild("Shared"))

game.Players.PlayerAdded:Connect(function(player)
	local character = player.Character or player.CharacterAdded:Wait()
	local stats = game.ServerStorage.PlayerData:WaitForChild(player.Name,30)
	wait(1+4)

	if stats then
		game.ReplicatedStorage.Remotes.LeaderboardHandler:FireAllClients("Add",player.Name,stats.Village.Value,stats.Clan.Value,shared.GetName(player),stats.Title.Value)

		local function onUpdate()
			game.ReplicatedStorage.Remotes.LeaderboardHandler:FireAllClients("Update",player.Name,stats.Village.Value,stats.Clan.Value,shared.GetName(player),stats.Title.Value,player:FindFirstChild("OnDuty"))
		end

		stats.Village:GetPropertyChangedSignal("Value"):Connect(onUpdate)
		stats.Rank:GetPropertyChangedSignal("Value"):Connect(onUpdate)
		stats.Clan:GetPropertyChangedSignal("Value"):Connect(onUpdate)
		stats.Title:GetPropertyChangedSignal("Value"):Connect(onUpdate)
		stats:FindFirstChild("Name"):GetPropertyChangedSignal("Value"):Connect(onUpdate)
		
		player.ChildAdded:Connect(function(ch)
			if ch.Name == "OnDuty" then
				onUpdate()
			end
		end)
		player.ChildRemoved:Connect(function(ch)
			if ch.Name == "OnDuty" then
				onUpdate()
			end
		end)

		for i,v in pairs(game.Players:GetPlayers()) do
			if v ~= player then
				local plrStats = game.ServerStorage.PlayerData:WaitForChild(v.Name,5)
				if plrStats then
					game.ReplicatedStorage.Remotes.LeaderboardHandler:FireClient(player,"Add",v.Name,plrStats.Village.Value,plrStats.Clan.Value,shared.GetName(v),plrStats.Title.Value,v:FindFirstChild("OnDuty"))
				end
			end
		end
	else
		--print(script.Name,"No Stats")
	end
end)

game.Players.PlayerRemoving:Connect(function(player)
	game.ReplicatedStorage.Remotes.LeaderboardHandler:FireAllClients("Delete",player.Name)
end)