game.ReplicatedStorage.placeTarget.OnClientEvent:Connect(function(target, show)
	if show then
		print("Displaying target at:", target.Position or target.CFrame.Position)
		
	else
		print("Hiding target")
	
	end
end)
