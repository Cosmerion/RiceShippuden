local ReplicatedStorage = game:GetService("ReplicatedStorage")
local spawnPartEvent = ReplicatedStorage:WaitForChild("MahoRitual")

-- Connect to the RemoteEvent
spawnPartEvent.OnServerEvent:Connect(function(player)
	local character = player.Character
	if character then
		local humanoidRootPart = character:FindFirstChild("HumanoidRootPart")
		if humanoidRootPart then
			-- Clone the part from Workspace
			local partToClone = game.Workspace.MahoragaFolder.mahoritual.Part -- Replace "PartToClone" with the name of the part in Workspace
			if partToClone then
				local newPart = partToClone:Clone()

				-- Calculate the position slightly below the player's position
				local lowerPosition = humanoidRootPart.Position - Vector3.new(0, 3, 0) -- Adjust the Y coordinate as needed

				-- Set the position of the cloned part to the calculated position
				newPart.Position = lowerPosition

				newPart.Parent = game.Workspace -- Set the parent of the cloned part to Workspace or any other appropriate location

				-- Coroutine to remove the cloned part after 12 seconds
				coroutine.wrap(function()
					wait(7)
					newPart:Destroy()
				end)()
			else
				warn("Part to clone not found in Workspace.")
			end
		end
	end
end)

