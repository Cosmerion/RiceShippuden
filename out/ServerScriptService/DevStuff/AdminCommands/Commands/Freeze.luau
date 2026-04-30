local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for i,v in pairs(targets) do
		local speed = Instance.new("IntValue")
		speed.Name = "AdminSpeed"
		speed.Value = -99999
		speed.Parent = v.Character.Effects
	end
	return true
end

return module
