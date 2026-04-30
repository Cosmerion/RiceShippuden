-- Assuming you have already created the RemoteEvent
local remoteEvent = game.ReplicatedStorage:WaitForChild("MahoRitual")

-- Function to handle when the RemoteEvent is triggered
local function onRemoteEventTriggered(player)
	-- Check if the player's Character exists
	if player.Character then
		-- Get the ColorCorrectionEffect named "Black" from the player's Camera
		local colorCorrectionEffect = game.StarterGui.cutsceneui
		
		-- Enable the ColorCorrectionEffect
		colorCorrectionEffect.Enabled = true
		wait(7)
		colorCorrectionEffect.Enabled = false
	else
		warn("Player's character not found!")
	end
end

-- Connect the function to the RemoteEvent's OnServerEvent event
remoteEvent.OnServerEvent:Connect(onRemoteEventTriggered)

