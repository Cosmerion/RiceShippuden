local module = function(plr, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if value == nil then return end
	game.Lighting.ClockTime = value
	return true
end

return module
