wait(1)
game.ReplicatedStorage.SamuraiSabre.OnServerEvent:Connect(function(plr)
	if not plr.Character or not plr.Character.Parent then return end
	
	if plr.Backpack:FindFirstChild("Samurai Sabre") then else return end
	
	if plr.Character:FindFirstChild("SamuraiSabre") then
		plr.Character.SamuraiSabre:Destroy()
		if plr.Character:FindFirstChild("SabreDrain")then
			plr.Character.SabreDrain:Destroy()
		end
		local x = plr.Character:FindFirstChild("Katana")
		x.Union.TurnOff:Play()
		if x.Union.Hum.IsPlaying then
			x.Union.Hum:Stop()
		end
		if x then
			x.Union.Sabre.Chakra.Enabled = false
			x.Union.Trail.Color = ColorSequence.new(Color3.fromRGB(255, 255, 255))
		end
		local x = plr.Backpack:FindFirstChild("Katana")
		if x then
			x.Union.Sabre.Chakra.Enabled = false
			x.Union.Trail.Color = ColorSequence.new(Color3.fromRGB(255, 255, 255))
		end
	else
		local x = Instance.new("IntValue")
		x.Name = "SamuraiSabre"
		x.Parent = plr.Character
		
		local sdrain = script.SabreDrain:Clone()
		sdrain.Parent = plr.Character
		sdrain.Disabled = false
		
		local x = plr.Character:FindFirstChild("Katana")
		x.Union.TurnOn:Play()
		x.Union.Hum:Play()
		if x then
			x.Union.Sabre.Chakra.Enabled = true
			x.Union.Trail.Color = ColorSequence.new(Color3.fromRGB(61, 194, 255))
		end
		local x = plr.Backpack:FindFirstChild("Katana")
		if x then
			x.Union.Sabre.Chakra.Enabled = true
			x.Union.Trail.Color = ColorSequence.new(Color3.fromRGB(61, 194, 255))
		end
	end
end)

game.ReplicatedStorage.Flash.OnServerEvent:Connect(function(plr, cf)
	
	local chakracost = 20
	
	if not plr.Character then return end
	if not plr.Character:findFirstChild("SamuraiSabre") then return end
	local chakra = plr:FindFirstChild("Chakra")
	if not chakra or chakra.Value <= chakracost then return end
	local c = plr.Character
	local casting = plr.Backpack:FindFirstChild("Casting")
	if not casting or casting.Value then return end
	local blocking = c:FindFirstChild("Blocking")
	if not blocking or blocking.Value then return end
	if c:FindFirstChild("Disabled") or c:FindFirstChild("TrueDisable") then return end
	if not c:FindFirstChild("Katana") then return end
	if c:FindFirstChild("FlashCD") then return end
	if not plr.Backpack:FindFirstChild("Flash") then return end
	
	local x = Instance.new("IntValue")
	x.Name = "FlashCD"
	x.Parent = c
	game:GetService("Debris"):AddItem(x, 8)
	
	chakra.Value = chakra.Value - chakracost
	
	casting.Value = true
	wait(.5)
	if casting.Value == false then return end
	casting.Value = false
	
	local module = require(game.ServerStorage.Jutsus["Flash"])
	module.fire(plr, script.Parent.Name, cf, cf)
end)

game.ReplicatedStorage.HaloDance.OnServerEvent:Connect(function(plr, cf)
	
	local chakracost = 40
	
	if not plr.Character then return end
	local chakra = plr:FindFirstChild("Chakra")
	if not chakra or chakra.Value <= chakracost then return end
	local c = plr.Character
	local blocking = c:FindFirstChild("Blocking")
	if not blocking or blocking.Value then return end
	if c:FindFirstChild("Disabled") or c:FindFirstChild("TrueDisable") then return end
	local Katana = c:FindFirstChild("Katana")
	if not Katana then return end
	if c:FindFirstChild("HaloDanceCD") then return end
	if not plr.Backpack:FindFirstChild("Halo Dance") then return end
	
	local x = Instance.new("IntValue")
	x.Name = "HaloDanceCD"
	x.Parent = c
	game:GetService("Debris"):AddItem(x, 10)
	
	local x = Instance.new("IntValue")
	x.Name = "Halo"
	x.Parent = Katana
	x.Value = 3
	game:GetService("Debris"):AddItem(x, 4)
	
	Katana.Union.Attachment2.Fire.Enabled = true
	Katana.Union.Burn:Play()
	Katana.Union.PointLight.Enabled = true
	
	local dab = x.Changed:connect(function()
		wait()
		if x.Value == 0 then
			Katana.Union.Attachment2.Fire.Enabled = false
			Katana.Union.PointLight.Enabled = false
			Katana.Union.Burn:Stop()
		end
	end)
	chakra.Value = chakra.Value - chakracost
	spawn(function()
		wait(4)
		Katana.Union.Attachment2.Fire.Enabled = false
		Katana.Union.Burn:Stop()
		Katana.Union.PointLight.Enabled = false
		if dab then
			dab:Disconnect()
		end
	end)
end)

game.ReplicatedStorage.Rupture.OnServerEvent:Connect(function(plr, cf)
	if not plr.Character then return end
	local c = plr.Character
	local casting = plr.Backpack:FindFirstChild("Casting")
	if not casting or casting.Value then return end
	local blocking = c:FindFirstChild("Blocking")
	if not blocking or blocking.Value then return end
	if not c:FindFirstChild("Katana") then return end
	if not plr.Backpack:FindFirstChild("Rupture") then return end
	
end)