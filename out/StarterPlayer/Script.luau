game.Players.PlayerAdded:Connect(function(player)
	player.CharacterAdded:Connect(function(character)
		local StatsFolder = game.ServerStorage.PlayerData:WaitForChild(player.Name, 30)
		if StatsFolder then
			character:SetAttribute("Village", StatsFolder.Village.Value)
		end
	end)
end)