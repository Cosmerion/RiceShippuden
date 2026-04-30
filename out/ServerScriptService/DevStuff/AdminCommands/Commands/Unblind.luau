local module = function(plr, targets)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for i,v in pairs(targets) do
		if v.PlayerGui:FindFirstChild("BlindUI") then
			v.PlayerGui:FindFirstChild("BlindUI"):Destroy()
		end
	end
	return true
end

return module
