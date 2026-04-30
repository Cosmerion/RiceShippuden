if game.ReplicatedStorage:FindFirstChild("IsChuninExams") then
	script:Destroy()
end

-- dayLength defines how long, in minutes, a day in your game is. Feel free to alter it.
local dayLength = 45

local cycleTime = dayLength*60
local minutesInADay = 24*60

local lighting = game:GetService("Lighting")

local startTime = tick() - (lighting:getMinutesAfterMidnight() / minutesInADay)*cycleTime
local endTime = startTime + cycleTime

local timeRatio = minutesInADay / cycleTime

if dayLength == 0 then
	dayLength = 1
end

repeat
	local currentTime = tick()
	local isNight = (lighting.ClockTime < 6 and lighting.ClockTime > 0) or (lighting.ClockTime > 18 and lighting.ClockTime < 24)
	if isNight and dayLength ~= 20 then
		dayLength = 20
		cycleTime = dayLength*60
		timeRatio = minutesInADay / cycleTime
		startTime = tick() - (lighting:getMinutesAfterMidnight() / minutesInADay)*cycleTime
		endTime = startTime + cycleTime
	elseif not isNight and dayLength ~= 30 then
		dayLength = 30
		cycleTime = dayLength*60
		timeRatio = minutesInADay / cycleTime
		startTime = tick() - (lighting:getMinutesAfterMidnight() / minutesInADay)*cycleTime
		endTime = startTime + cycleTime
	end
	
	if currentTime > endTime then
		startTime = endTime
		endTime = startTime + cycleTime
	end
	
	lighting:setMinutesAfterMidnight((currentTime - startTime)*timeRatio)
	wait(1/15)
until false