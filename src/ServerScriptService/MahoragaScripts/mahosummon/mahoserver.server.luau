local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")

-- Assuming your RemoteEvent is already created in ReplicatedStorage
local remoteEvent = ReplicatedStorage:WaitForChild("MahoSummon")

-- Function to handle when the RemoteEvent is triggered
local function onRemoteEventTriggered(player)
	-- Find the boss NPC model in the Workspace
	local bossModel = game.ServerScriptService["NPC Handler"].NewMaho

	-- Clone the boss model if found
	if bossModel then
		local bossClone = bossModel:Clone()

		-- Teleport the clone to the player's position
		bossClone:SetPrimaryPartCFrame(player.Character.HumanoidRootPart.CFrame)

		-- Parent the clone to the Workspace
		bossClone.Parent = game.Workspace
		bossClone.Name = "NewMaho"
		wait(90)
		bossClone:Destroy()
	else
		warn("Boss NPC model not found in Workspace!")
	end
end

-- Connect the function to the RemoteEvent's OnServerEvent event
remoteEvent.OnServerEvent:Connect(onRemoteEventTriggered)

