local module = function(plr, targetString)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if plr.Character.Effects:FindFirstChild("Combat") then return end
	game:GetService("TeleportService"):TeleportAsync(6885784521,{plr})
	return true
end
return module
