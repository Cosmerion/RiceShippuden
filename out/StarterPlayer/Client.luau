--[[
	
	Documentation:
	>	This is used to create
	
	Functions:
	>	WindService.new(SettingsTable) -- Creates an object with it's own functions like :Start and :Stop.
	
	Methods:
	>	Wind:Start() -- Will run using a localized object and create wind based on the settings.
	>	Wind:Stop() -- Will stop the wind and it's connections.
	
	Settings:
	>	Location: Where to parent the wind parts.
	>	Randomized: Will allow it to go in random directions.
	>	Velocity: The direction the wind is headed at using velocity.
	>	Amount: How many wind object the game should have active all the time.
	>	Frequency: The frequency rate of which the wind object goes up and down.
	>	Lifetime: How long a wind object will stay active.
	>	Amplitude: The wind object's equilibrium position. Basically 1/4 of the wave.
	>	Range: The maximum distance from your character's body which the wind objects spawn at.
	>	Time: Spawn a wind object every x amount of time. Using this might prevent the expected "Amount" from reaching it's potentional.
	
--]]

-- CLASS
local WindService = require(script:WaitForChild("WindService"))

-- VARIABLES
local RNG = Random.new()

-- HOW TO USE
local Wind = WindService.new(
	{
		Location = game.Workspace.Camera,
		Randomized = false,
		Velocity = Vector3.new(0.45, 0, 0),
		Amount = 5,
		Frequency = 0.5,
		Lifetime = 2,
		Amplitude = 0.35,
	}
)

Wind:Start()