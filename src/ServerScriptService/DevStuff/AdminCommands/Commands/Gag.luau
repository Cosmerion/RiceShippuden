local gag = Instance.new("BoolValue")
gag.Name = "Gagged"

local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for _,v in pairs(targets) do
		local gagg = gag:Clone()
		gagg.Parent = v.Character.Effects
	end
	
	return true
end

return module
