local module = {}

module.AttackPlayer = function(bot)
	local function FindNearest(position)
		local lowest = math.huge -- infinity
		local NearestPlayer = nil
		for i,v in pairs(game.Workspace.Alive:GetChildren()) do
			if v and v ~= bot and v.Name ~= bot.Name and v:FindFirstChild("HumanoidRootPart") then
				local distance = (bot.HumanoidRootPart.Position - v.HumanoidRootPart.Position).magnitude
				if distance < lowest and distance < math.huge then
					lowest = distance
					NearestPlayer = v
				end
			end
		end
		return NearestPlayer
	end
	
	local nearest = FindNearest(bot.HumanoidRootPart.Position)
	return nearest.HumanoidRootPart.CFrame, nearest.HumanoidRootPart.Position, nearest.HumanoidRootPart
	
end

module.GetStats = function()
	return script.Stats
end

return module
