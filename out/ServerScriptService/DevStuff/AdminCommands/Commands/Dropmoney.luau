local module = function(plr, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	value = tonumber(value)
	if value % 1 ~= 0 then  
		local ui = game.ServerStorage.AdminStuff.NiceTryUI:Clone()
		ui.Parent = plr.PlayerGui
		for i = 1, 100 do
			wait(.05)
			local niceTry = ui.NiceTry:Clone()
			niceTry.Position = UDim2.new(math.random(0,1000)*0.001,0,math.random(0,1000)*0.001,0)
			niceTry.Parent = ui
		end
		game.Debris:AddItem(ui, 3)
		return
	end
	if value == nil then return end
	if value <= 0 then return end
	if game.ServerStorage.PlayerData:FindFirstChild(plr.Name).Currency.Value < value then return end
	local sack = game:GetService("ServerStorage").AdminStuff:FindFirstChild("Sack"):Clone()
	game.ServerStorage.PlayerData:FindFirstChild(plr.Name).Currency.Value -= value
	sack.Amount.Value = value
	wait(.25)
	sack.Parent = game.Workspace
	sack.Handler.Disabled = false
	sack.CFrame = plr.Character.HumanoidRootPart.CFrame + Vector3.new(0,0,-4)
	return true
end

return module
