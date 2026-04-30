local module = function(plr)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	local plrStats = game.ServerStorage.PlayerData:FindFirstChild(plr.Name)
	local checkUI = game.ServerStorage.AdminStuff.CheckUI:Clone()
	local frame = checkUI.Frame
	frame.Kunai.Text = frame.Kunai.Text.. tostring(plrStats.KunaiDone.Value)
	frame.Parkour.Text = frame.Parkour.Text.. tostring(plrStats.ParkourDone.Value)
	frame.Rock.Text = frame.Rock.Text.. tostring(plrStats.RockDone.Value)
	checkUI.Parent = plr.PlayerGui
	game.Debris:AddItem(checkUI, 4)
	return true
end

return module
