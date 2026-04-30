local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	if value == nil then return end
	for _,v in pairs(targets) do
		--local description = v.Character.Humanoid:GetAppliedDescription()
		--description.Shirt = value
		--v.Character.Humanoid:ApplyDescription(description)
		--if v.Character:FindFirstChild("Shirt") then
		--	v.Character:FindFirstChild("Shirt"):Destroy()
		--end
		local shirt = game:GetService("InsertService"):LoadAsset(value)
		local IDToChange = shirt.Shirt.ShirtTemplate
		local plrStats = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
		plrStats.Shirt.Value = IDToChange
	end
	return true
end

return module
