local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for i,v in pairs(targets) do
		local ForceBeserk = Instance.new("BoolValue")
		ForceBeserk.Name = "ForceBeserk"
		ForceBeserk.Parent = v.Character.Effects
		game.Debris:AddItem(ForceBeserk, 1)
		v.Character.Humanoid:TakeDamage(500)
	end
	return true
end

return module
