local ReplicatedStorage = game:GetService("ReplicatedStorage")
local toolRemoveEvent = ReplicatedStorage:WaitForChild("MahoRitual")
local Players = game:GetService("Players")

-- Define the name of the tool to remove
local toolNameToRemove = "Mahoraga Summon"

-- Function to remove the tool from the player's backpack
local function removeTool(player)
	local character = player.Character
	if character then
		local humanoid = character:FindFirstChildOfClass("Humanoid")
		if humanoid then
			humanoid:UnequipTools() -- Unequip all tools from the player
			print(player.Name .. "'s tools were temporarily removed.")

			-- Coroutine to re-equip the tool after 30 seconds
			coroutine.wrap(function()
				wait(30)
				humanoid:EquipTool(player.Backpack:FindFirstChild(toolNameToRemove)) -- Re-equip the tool
				print(player.Name .. "'s tools were added back.")
			end)()
		else
			print(player.Name .. " doesn't have a humanoid.")
		end
	else
		print(player.Name .. " doesn't have a character.")
	end
end

-- Connect the removeTool function to the RemoteEvent
toolRemoveEvent.OnServerEvent:Connect(function(player)
	removeTool(player)
end)
