---- print("Sound opener started")
--local function playerAdded(player)
----	print("Player has been added")
--	player.Chatted:Connect(function(msg)
--	--	print(msg)
--		if msg == "/e Fishsticks" then
--			local part = workspace.Map:FindFirstChild("OrochiGate")
--			if part.CanCollide == true then
--				part.CanCollide = false
--				wait(60)
--				part.CanCollide = true
--			end
--		elseif msg == "/e SounD5" then
--			local part = workspace.Map:FindFirstChild("OrochiGate2")
--			if part.CanCollide == true then
--				part.CanCollide = false
--				wait(60)
--				part.CanCollide = true
--			end
--		elseif msg == "/e Fishsticks" then
--			local part = workspace.Map:FindFirstChild("OrochiGate3")
--			if part.CanCollide == true then
--				part.CanCollide = false
--				wait(60)
--				part.CanCollide = true
--			end
--		end
--	end)
--end
--game.Players.PlayerAdded:Connect(playerAdded)
--for _, player in next, game.Players:GetPlayers() do
--	playerAdded(player)
--end

game.ServerStorage.OpenGate.Event:Connect(function(part)
	if part.CanCollide == true then
		part.CanCollide = false
		wait(60)
		part.CanCollide = true
	end
end)