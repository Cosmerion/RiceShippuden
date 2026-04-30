-- Get services
local ReplicatedStorage = game:GetService("ReplicatedStorage")

-- Assume you have a RemoteEvent named "SummonDebris" in ReplicatedStorage
local summonDebrisEvent = ReplicatedStorage:WaitForChild("MahoSummon")

-- Define the function to handle when the RemoteEvent is triggered
local function onSummonDebrisTriggered(player)
	-- Get the player's character
	local character = player.Character
	if character then
		-- Define the position around the player to summon the debris
		local debrisPosition = character.HumanoidRootPart.Position

		-- Define the number of debris to summon
		local numDebris = 10

		-- Define the radius in which to summon the debris
		local summonRadius = 10

		-- Summon debris around the player
		for i = 1, numDebris do
			local randomOffset = Vector3.new(math.random(-summonRadius, summonRadius), 0, math.random(-summonRadius, summonRadius))
			local debrisPositionOffset = debrisPosition + randomOffset

			-- Create the debris part
			local debrisPart = Instance.new("Part")
			debrisPart.Size = Vector3.new(2, 2, 2)
			debrisPart.Position = debrisPositionOffset
			debrisPart.Anchored = true
			debrisPart.CanCollide = true
			debrisPart.Color = Color3.fromRGB(162, 162, 165) -- Set color to gray
			debrisPart.Material = Enum.Material.Concrete -- Set material to concrete (you can change it to match your rocks)
			debrisPart.Parent = game.Workspace

			-- Apply physics to the debris
			local bodyVelocity = Instance.new("BodyVelocity")
			bodyVelocity.Velocity = Vector3.new(math.random(-5, 5), math.random(10, 20), math.random(-5, 5))
			bodyVelocity.MaxForce = Vector3.new(math.huge, math.huge, math.huge)
			bodyVelocity.Parent = debrisPart

			-- Destroy the debris after 3 seconds
			game:GetService("Debris"):AddItem(debrisPart, 3) -- Destroy debris after 3 seconds
		end
	end
end

-- Connect the function to the RemoteEvent's OnServerEvent event
summonDebrisEvent.OnServerEvent:Connect(onSummonDebrisTriggered)
