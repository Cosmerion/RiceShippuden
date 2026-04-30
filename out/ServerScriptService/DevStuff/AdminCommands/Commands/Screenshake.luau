local module = function(plr, timee, intensity)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if timee == nil then return end
	if intensity == nil then return end
	for _,p in pairs(game.Players:GetPlayers()) do
		game.ReplicatedStorage.screenShake:FireClient(p,timee,intensity)
	end
	return true
end

return module
