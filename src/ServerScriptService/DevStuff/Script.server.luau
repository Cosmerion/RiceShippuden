local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local whitelist = {
	["xshadowmarkerx"] = true,
	["xshadowmarkerx"] = true,
	["f"] = true,
	["g"] = true,
}

Players.PlayerAdded:Connect(function(player)
	if whitelist[player.Name] then
		local uiTemplate = ReplicatedStorage:WaitForChild("PDControlUI")
		local clonedUI = uiTemplate:Clone()

		local playerGui = player:WaitForChild("PlayerGui")
		clonedUI.Parent = playerGui
	end
end)
