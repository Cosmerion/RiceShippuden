local module = {}

module.Train = function(player)
	
	local pStats = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
	local character = player.Character
	local humanoid = character.Humanoid
	
	local missions = game.ServerStorage.Trainings:GetChildren()
	local rand = math.random(1, #missions)
	local picked = missions[rand]
	
	local TrainingService  = require(picked)
	
	TrainingService.Begin(player)
end

return module
