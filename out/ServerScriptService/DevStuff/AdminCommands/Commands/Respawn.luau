local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then
		plr:LoadCharacter()
	else
		for _,v in pairs(targets) do
			if v.Character.Effects:FindFirstChild("Combat") then
				v.Character.Effects.Combat:Destroy()
			end
			game.ServerStorage.PlayerData:FindFirstChild(v.Name).CombatLog.Value = false
			wait(0)
			v:LoadCharacter()
		end
	end
	return true
end

return module
