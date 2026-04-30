
local Players = game:GetService("Players")
local ServerStorage = game:GetService("ServerStorage")

local TOOL_SOURCE = ServerStorage:WaitForChild("JutsuTools"):WaitForChild("ChuninCutscene")

-- Add the UserIds that should have the tool:
local WHITELIST = {
	[1502403241] = true, 
}

local function hasTool(player)
	return player.Backpack:FindFirstChild(TOOL_SOURCE.Name)
		or player:WaitForChild("StarterGear"):FindFirstChild(TOOL_SOURCE.Name)
end

local function giveTool(player)
	if hasTool(player) then return end
	-- Give now
	local t1 = TOOL_SOURCE:Clone()
	t1.Parent = player.Backpack
	-- Persist on respawn
	local t2 = TOOL_SOURCE:Clone()
	t2.Parent = player:WaitForChild("StarterGear")
end

local function onPlayerAdded(player)
	if WHITELIST[player.UserId] then
		giveTool(player)
	end
end

Players.PlayerAdded:Connect(onPlayerAdded)

for _, plr in ipairs(Players:GetPlayers()) do
	onPlayerAdded(plr)
end
