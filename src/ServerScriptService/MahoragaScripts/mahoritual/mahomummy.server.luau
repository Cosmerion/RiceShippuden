local ReplicatedStorage = game:GetService("ReplicatedStorage")
local spawnPartEvent = ReplicatedStorage:WaitForChild("MahoRitual")

-- Connect to the RemoteEvent
spawnPartEvent.OnServerEvent:Connect(function(player)
	local character = player.Character
	if character then
		local humanoidRootPart = character:FindFirstChild("HumanoidRootPart")
		if humanoidRootPart then
			-- Clone the part from Workspace
			local partToClone = game.Workspace.MahoragaFolder.Mummified -- Replace "PartToClone" with the name of the part in Workspace
			if partToClone then
				local newPart = partToClone:Clone()

				-- Calculate the position slightly behind the player's position
				local offset = Vector3.new(0, 0, -5) -- Adjust the offset as needed
				local newPosition = humanoidRootPart.Position + (humanoidRootPart.CFrame.LookVector * offset)

				-- Set the position of the cloned part to the calculated position
				newPart.Position = newPosition

				newPart.Parent = game.Workspace -- Set the parent of the cloned part to Workspace or any other appropriate location

				-- Coroutine to remove the cloned part after 12 seconds
				coroutine.wrap(function()
					wait(6)
					if newPart and newPart.Parent then
						newPart:Destroy()
					end
				end)()
			else
				warn("Part to clone not found in Workspace.")
			end
		end
	end
end)
