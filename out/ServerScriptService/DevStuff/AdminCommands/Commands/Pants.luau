local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	if value == nil then return end
	for _,v in pairs(targets) do
		--local description = v.Character.Humanoid:GetAppliedDescription()
		--description.Pants = value
		--v.Character.Humanoid:ApplyDescription(description)
		--if v.Character:FindFirstChild("Pants") then
		--	v.Character:FindFirstChild("Pants"):Destroy()
		--end

		local pants = game:GetService("InsertService"):LoadAsset(value)
		local IDToChange = pants.Pants.PantsTemplate
		local plrStats = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
		plrStats.Pants.Value = IDToChange
	end
	return true
end

return module
