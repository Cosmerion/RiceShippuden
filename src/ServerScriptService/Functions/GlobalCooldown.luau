local serverFunctions = require(game.ServerScriptService.Functions)
local sharedFunctions = require(game.ReplicatedStorage.Shared)

function GlobalCooldown(player,action,moveName,cooldown)
	local statFolder = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
	local cooldowns = statFolder:FindFirstChild("Cooldowns")
	local hasCooldown = cooldowns:FindFirstChild(moveName)
	if action == "Get" then
		if not hasCooldown then
			return false
		else
			local timePassed = tick() - hasCooldown.Value
			print(cooldown - timePassed) -- debug
			if timePassed > cooldown then
				hasCooldown:Destroy()
				return false
			else
				return true
			end
		end
	elseif action == "Set" then
		if hasCooldown then
			hasCooldown.Value = tick()
		else
			local newCooldownValue = Instance.new("NumberValue")
			newCooldownValue.Name = moveName
			newCooldownValue.Value = tick()
			newCooldownValue.Parent = cooldowns
		end
	end
end

return GlobalCooldown