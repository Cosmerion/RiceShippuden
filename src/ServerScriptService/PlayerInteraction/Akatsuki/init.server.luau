local CanHunt = false
local WhitelistedAkats = {
	[115587414] = true -- elek
}

game.Players.PlayerAdded:Connect(function(Player)
	local stats = game.ServerStorage.PlayerData:WaitForChild(Player.Name)
	if stats.Title.Value == "Akatsuki" then
		--script.DoorWhitelist:Clone().Parent = Player.Backpack
		script.AkatTarget:Clone().Parent = Player.PlayerGui
	end
	if stats and stats.Title.Value == "Akatsuki" and WhitelistedAkats[Player.UserId] then 
		script.Hunt:Clone().Parent = Player:WaitForChild("PlayerGui")
	end
end)
