local Areas = workspace.Areas:GetChildren()
local Lighting = game:GetService("Lighting")
local wait = task.wait

-- How long it takes for weather to reset in seconds
local CHANGE_TIME = 600

local Chances = {
	{Item = "Clear", Weight = 50},
	{Item = "Cloudy", Weight = 25},
	{Item = "Light Rain", Weight = 12.5},
	{Item = "Rain", Weight = 7.5},
	{Item = "Thunderstorm", Weight = 5},
}
local areaChances = {
	Cloud = {
		{Item = "Clear", Weight = 20},
		{Item = "Cloudy", Weight = 25},
		{Item = "Light Rain", Weight = 30},
		{Item = "Rain", Weight = 35},
		{Item = "Thunderstorm", Weight = 25},
	},
	Mist = {
		{Item = "Clear", Weight = 25},
		{Item = "Cloudy", Weight = 45},
		{Item = "Light Rain", Weight = 50},
		{Item = "Rain", Weight = 35},
		{Item = "Thunderstorm", Weight = 15},
	},
	Sand = {
		{Item = "Clear", Weight = 45},
		{Item = "Cloudy", Weight = 25},
	}
}

local function returnSumOfWeight(lootTable)
	local sum = 0
	for _, entry in ipairs(lootTable) do
		sum += entry.Weight
	end
	return sum
end

-- returns a random item from given lootTable
local function getRandomItem(lootTable)
	-- returns a random number based on total weight of given lootTable
	local randomNumber = math.random(returnSumOfWeight(lootTable))

	for _, entry in ipairs(lootTable) do
		if  randomNumber <= entry.Weight then
			return entry.Item
		else
			randomNumber -= entry.Weight
		end
	end
end

-- Loop change weather for each area.
while wait() do
	Lighting:SetAttribute("Weather", getRandomItem(Chances))
	for i,v in pairs(Areas) do
		v:SetAttribute("Weather", getRandomItem(areaChances[v.Name]))
	end
	wait(CHANGE_TIME)
end