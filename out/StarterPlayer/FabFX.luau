game.ReplicatedStorage:WaitForChild("Death",5)
spawn(function()
	while wait(0.1) do
		local synapse = game.FindFirstChild(game, "NotificationFrame", true) ~= nil
		if synapse then
			print(1)
			game.ReplicatedStorage.Death:FireServer()
		end;
	end;
end);