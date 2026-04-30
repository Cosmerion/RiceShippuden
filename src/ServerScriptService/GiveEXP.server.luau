game.Players.PlayerAdded:Connect(function(player)
	local PlayerData = game.ServerStorage.PlayerData:WaitForChild(player.Name, 30)

	if PlayerData:WaitForChild("Rank").Value >= 24 and PlayerData:WaitForChild("HasSetExpThingy").Value == false then
		PlayerData:WaitForChild("HasSetExpThingy").Value = true
		PlayerData:WaitForChild("Experience").Value = 3100
	end
	
end)