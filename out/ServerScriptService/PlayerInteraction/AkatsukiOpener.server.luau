-- print("Sound opener started")
local function playerAdded(player)
	--	print("Player has been added")
	player.Chatted:Connect(function(msg)
		--	print(msg)
		if msg == "/e DuhBoss" then
			local part = workspace.Map:FindFirstChild("Akatsuki 1")
			if part.CanCollide == true then
				part.CanCollide = false
				wait(60)
				part.CanCollide = true
			end
		elseif msg == "/e Akat5" then
			local part = workspace.Map:FindFirstChild("Akatsuki 2")
			if part.CanCollide == true then
				part.CanCollide = false
				wait(60)
				part.CanCollide = true
			end
		elseif msg == "/e WaterAkat" then
			local part = workspace.Map:FindFirstChild("Akatsuki 3")
			if part.CanCollide == true then
				part.CanCollide = false
				wait(60)
				part.CanCollide = true
			end
		end
	end)
end
game.Players.PlayerAdded:Connect(playerAdded)
for _, player in next, game.Players:GetPlayers() do
	playerAdded(player)
end