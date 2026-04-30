local module = function(plr, setting)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	print(setting)
	setting = string.lower(setting)
	if setting == "on" then
		game.Lighting.Raining.Value = true
	elseif setting == "off" then
		game.Lighting.Raining.Value = false
	end
	return true
end

return module
