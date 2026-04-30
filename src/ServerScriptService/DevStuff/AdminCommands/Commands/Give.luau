local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if #targets == nil then return end
	if value == nil then return end
	if not game.ServerStorage.Tools:FindFirstChild(value) then return end
	for i,v in pairs(targets) do
		local item = game.ServerStorage.Tools:FindFirstChild(value):Clone()
		item.Parent = v.Backpack
	end
	return true
end

return module
