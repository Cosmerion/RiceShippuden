local module = function(plr, targets, reason)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		if v.Character.Effects:FindFirstChild("Combat") then
			v.Character.Effects.Combat:Destroy()
			game.ServerStorage.PlayerData:FindFirstChild(v.Name).CombatLog.Value = false
		end
		wait(.5)
		v:Kick(reason)
	end
	return true
end

return module
