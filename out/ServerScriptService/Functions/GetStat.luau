local getStat = function(player,statName)
	local statFolder = game.ServerStorage.PlayerData:WaitForChild(player.Name,60)
	if statFolder then
		local statValue = statFolder:WaitForChild(statName)
		if statValue then
			return statValue
		end
	end
end

return getStat