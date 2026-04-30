local ReplicatedStorage = game:GetService("ReplicatedStorage")
local cloneAccessoryEvent = ReplicatedStorage:WaitForChild("MahoTame")

-- Connect to the RemoteEvent
cloneAccessoryEvent.OnServerEvent:Connect(function(player)
	local character = player.Character
	if character then
		-- Find an accessory to clone in the Workspace
		local accessoryToClone = game.Workspace.MAHOWHEEL:FindFirstChild("mahoragawheel") -- Replace "mahoragawheel" with the name of the accessory in the Workspace
		if accessoryToClone then
			-- Clone the accessory
			local newAccessory = accessoryToClone:Clone()

			-- Attach the accessory to the player's character model
			newAccessory.Parent = character

			-- Optionally, adjust the accessory's position and orientation if needed
			newAccessory.CFrame = CFrame.new(0, 0, 0) -- Adjust the position as needed

			-- Coroutine to remove the cloned accessory after 20 seconds
			coroutine.wrap(function()
				wait(230)
				if newAccessory and newAccessory.Parent then
					newAccessory:Destroy()
				end
			end)() -- Closing the coroutine here
		else
			warn("Accessory to clone not found in Workspace.")
		end
	end
end)
