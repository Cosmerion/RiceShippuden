local getProportions = function(player)
	local ageValue = require(game.ServerScriptService.Functions).GetStat(player,"Age")
	local heightValue = require(game.ServerScriptService.Functions).GetStat(player,"Height")
	local genderValue = require(game.ServerScriptService.Functions).GetStat(player,"Gender")
	
	if ageValue then
		local thickness = 1
		if genderValue and genderValue.Value == "Female" then
			thickness = 0.95
		end
		local age = ageValue.Value
		local minHeight,maxHeight = .9,1.05
		local minAge,maxAge = 8,20
		local increment = (maxHeight - minHeight)/(maxAge - minAge)
		
		local yHeight = (minHeight + ((math.clamp(age,minAge,maxAge) - minAge) * increment))
		return Vector3.new(thickness,yHeight*heightValue.Value*.1,1)
	end
	return Vector3.new(1,1,1)
end

return getProportions