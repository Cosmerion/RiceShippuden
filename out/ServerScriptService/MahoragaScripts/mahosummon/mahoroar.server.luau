-- Get services
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local soundService = game:GetService("SoundService")

-- Assume you have a RemoteEvent named "SoundTrigger" in ReplicatedStorage
local soundTrigger = ReplicatedStorage:WaitForChild("MahoSummon")

-- Function to handle when the RemoteEvent is triggered
local function onRemoteEventTriggered()
	-- Load and play the sound
	local sound = Instance.new("Sound")
	sound.SoundId = "rbxassetid://165969964" -- Replace with the SoundId of your audio asset
	sound.Parent = soundService
	sound:Play()

	-- Destroy the sound object after it finishes playing
	sound.Ended:Connect(function()
		sound:Destroy()
	end)
end

-- Connect the function to the RemoteEvent's OnServerEvent event
soundTrigger.OnServerEvent:Connect(onRemoteEventTriggered)

