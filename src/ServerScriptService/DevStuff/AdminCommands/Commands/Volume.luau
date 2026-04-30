local module = function(plr, volume)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if volume == nil then return end
	if game:GetService("SoundService"):FindFirstChild("AdminSound") then
		game:GetService("SoundService"):FindFirstChild("AdminSound").Volume = volume
	end
	return true
end

return module
