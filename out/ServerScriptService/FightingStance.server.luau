local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")

local sync = ReplicatedStorage:WaitForChild("FightingStyleSync")

local function sendStyle(plr)
	local folder = game.ServerStorage.PlayerData:FindFirstChild(plr.Name)
	if not folder then return end
	local v = folder:FindFirstChild("FightingStyle")
	if not v then return end
	sync:FireClient(plr, v.Value)
end

sync.OnServerEvent:Connect(function(plr)
	sendStyle(plr)
end)

Players.PlayerAdded:Connect(function(plr)
	plr.CharacterAdded:Connect(function()
		task.delay(0.25, function()
			sendStyle(plr)
		end)
	end)
end)
