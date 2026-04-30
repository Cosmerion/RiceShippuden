local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")

local player = Players.LocalPlayer
local gui = player:WaitForChild("PlayerGui")
local deathUI = ReplicatedStorage:WaitForChild("DeathUI")



deathUI.OnClientEvent:Connect(function(killerName)
	local screen = gui:WaitForChild("DeathScreen", 2)
	if not screen then
		warn("? DeathScreen not found in PlayerGui")
		return
	end

	screen.Enabled = true

	local label = screen:FindFirstDescendant("DeathMessage")
	if label then
		label.Text = "You died by the hands of " .. killerName
	end

	local countdownLabel = screen:FindFirstDescendant("RespawnTimer")
	if countdownLabel then
		for i = 5, 1, -1 do
			countdownLabel.Text = tostring(i)
			task.wait(1)
		end
		countdownLabel.Text = ""
	end

	screen.Enabled = false
end)
