local event = game:GetService('ReplicatedStorage').RemoteEvent

game.Players.PlayerAdded:Connect(function(ply)
	ply.CharacterAdded:Connect(function(char)
		event:FireAllClients(ply)
	end)
end)