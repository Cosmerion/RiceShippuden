local module = function(plr, targets, place)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	if place == nil then return end
	local foundPlace = false
	
	local placeList = require(script.Places)
	
	if placeList[place] then
		foundPlace = true	
	end
	
	if not foundPlace then return end
	game:GetService("TeleportService"):TeleportPartyAsync(placeList[place],targets)
	return true
end

return module
