local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerAccumulated = 0

local ServerTimeRate = 60
local ServerTimeAccumulated = 0
game["Run Service"].Heartbeat:Connect(function(DeltaTime)
	ServerAccumulated += DeltaTime
	ServerTimeAccumulated += DeltaTime
	
	if ServerTimeAccumulated > ServerTimeRate then
		ServerTimeAccumulated -= ServerTimeRate

		local ServerUptime = ReplicatedStorage.ServerTime.Value
		ServerUptime += ServerTimeRate
		ReplicatedStorage.ServerTime.Value = ServerUptime
	end
	
end)