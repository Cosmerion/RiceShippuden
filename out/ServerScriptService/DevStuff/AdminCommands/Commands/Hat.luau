local module = function(plr, targets, hatId)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	for i,v in pairs(targets) do
		local hatModel = game:GetService("InsertService"):LoadAsset(hatId)
		local newHat = hatModel:FindFirstChildOfClass("Accessory")
		newHat.Parent = v.Character
	end
	return true
end

return module
