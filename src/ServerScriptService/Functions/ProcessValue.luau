function processValue(value)
	
	local valueToReturn = value
	
	if typeof(value) == "table" then
		
		if value["Type"] then
			
			local dataType = value["Type"]
			
			if dataType == "RaritySet" then
				
				local chosenValue = require(script.Parent).ChooseRarity(value["Values"])
				
				valueToReturn = processValue(chosenValue)
				
			elseif dataType == "ColorRange" then
				
				local color1,color2 = value["Values"][1],value["Values"][2]
				local min,max = value["Range"][1],value["Range"][2]
				local chosenNumber = math.random(min*100,max*100)/100
				local chosenColor = color1:lerp(color2,chosenNumber)
				
				valueToReturn = processValue(chosenColor)
				
			end
			
		end
		
	end
	
	if valueToReturn == "nil" then
		valueToReturn = nil
	elseif valueToReturn == "false" then
		valueToReturn = false
	end
	
	return valueToReturn
	
end

return processValue