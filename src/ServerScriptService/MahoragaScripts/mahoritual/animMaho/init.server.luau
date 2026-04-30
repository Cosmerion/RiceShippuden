-- Get services
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")

-- Assume you have a RemoteEvent named "AnimationTrigger" in ReplicatedStorage
local animationTrigger = ReplicatedStorage:WaitForChild("MahoSummon")

-- Function to handle when the RemoteEvent is triggered
local function onRemoteEventTriggered(player)
	-- Get the player's character
	local character = game.ServerScriptService["NPC Handler"].NewMaho
	if character then
		-- Find the humanoid
		local humanoid = character:FindFirstChildOfClass("Humanoid")
		if humanoid then
			-- Play the animation
			humanoid:LoadAnimation(script.Animation):Play()
		end
	end
end

-- Connect the function to the RemoteEvent's OnServerEvent event
animationTrigger.OnServerEvent:Connect(onRemoteEventTriggered)


