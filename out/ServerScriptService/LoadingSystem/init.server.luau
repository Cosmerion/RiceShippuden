local load = script.Load:Clone()
game.Players.PlayerAdded:Connect(function(Player)
	load.Parent = Player:WaitForChild("PlayerGui")
	task.delay(180, function()
		if not workspace.Alive:FindFirstChild(Player.Name) then
			Player:Kick("No camping server menu")
		end
	end)
end)