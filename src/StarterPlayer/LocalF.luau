local LocalPlayer = game.Players.LocalPlayer
local Character = LocalPlayer.Character or LocalPlayer.CharacterAdded:Wait()
local Humanoid = Character:WaitForChild("Humanoid")

game:GetService("ReplicatedStorage").pingremote.OnClientEvent:connect(function(args)
	if workspace:FindFirstChild(args[3] .. "pingpart") then
		workspace:FindFirstChild(args[3] .. "pingpart"):Destroy()
	end
	local pingpart = game:GetService("ReplicatedStorage").pingpart:Clone()
	pingpart.CFrame = CFrame.new(args[1])
	if args[2] == 0 then
		pingpart.pinggui.exclaim.Visible = true
		pingpart.pingsound.PlaybackSpeed = 1
	elseif args[2] == 1 then
		pingpart.pinggui.question.Visible = true
		pingpart.pingsound.PlaybackSpeed = 1.1
	elseif args[2] == 2 then
		pingpart.pinggui.group.Visible = true
		pingpart.pingsound.PlaybackSpeed = 0.
	elseif args[2] == 3 then
		pingpart.pinggui.converge.Visible = true
		pingpart.pingsound.PlaybackSpeed = 0.8
	elseif args[2] == 4 then
		pingpart.pinggui.healing.Visible = true
		pingpart.pingsound.PlaybackSpeed = 0.7
	end
	pingpart.Name = args[3] .. "pingpart"
	pingpart.pinggui.pingname.Text = args[4]
	pingpart.Parent = workspace
	pingpart.pingsound:Play()
	game.Debris:AddItem(pingpart, 15)
	local u1 = 0
	local u2 = nil
	u2 = game:GetService("RunService").RenderStepped:connect(function()
		if pingpart and pingpart.Parent ~= nil then
			if game.Players.LocalPlayer.Character and game.Players.LocalPlayer.Character.Parent ~= nil and game.Players.LocalPlayer.Character:FindFirstChild("HumanoidRootPart") then
				pingpart.pinggui.distance.Text = tostring(math.floor((pingpart.Position - game.Players.LocalPlayer.Character:FindFirstChild("HumanoidRootPart").Position).magnitude))
			end
			if tick() - u1 >= 1 then
				u1 = tick()
				if args[2] == 0 then
					pingpart.pulsegui.pulse.ImageColor3 = Color3.fromRGB(255, 0, 0)
				elseif args[2] == 1 then
					pingpart.pulsegui.pulse.ImageColor3 = Color3.fromRGB(255, 200, 0)
				elseif args[2] == 2 then
					pingpart.pulsegui.pulse.ImageColor3 = Color3.fromRGB(0, 175, 255)
				elseif args[2] == 3 then
					pingpart.pulsegui.pulse.ImageColor3 = Color3.fromRGB(255, 125, 0)
				elseif args[2] == 4 then
					pingpart.pulsegui.pulse.ImageColor3 = Color3.fromRGB(0, 255, 0)
				end
				pingpart.pulsegui.pulse.Visible = true
				pingpart.pulsegui.pulse.ImageTransparency = 0
				pingpart.pulsegui.pulse.Size = UDim2.new(0, 0, 0, 0)
				game:GetService("TweenService"):Create(pingpart.pulsegui.pulse, TweenInfo.new(0.5, Enum.EasingStyle.Linear, Enum.EasingDirection.Out, 0), {
					Size = UDim2.new(1, 0, 1, 0), 
					ImageTransparency = 1
				}):Play()
				return
			end
		else
			u2:Disconnect()
		end
	end)
end)
local istyping = false
game:GetService("UserInputService").TextBoxFocused:Connect(function()
	istyping = true
end)
game:GetService("UserInputService").TextBoxFocusReleased:Connect(function()
	istyping = false
end)
local u4 = 0
local u5 = nil
game:GetService("UserInputService").InputBegan:connect(function(key)
	local inaparty = false
	for _, v in pairs(game:GetService("ReplicatedStorage"):WaitForChild("PartySystem"):WaitForChild("Parties"):GetChildren()) do
		if v.Members:FindFirstChild(LocalPlayer.Name) then
			inaparty = true
		end
	end
	if (key.UserInputType == Enum.UserInputType.MouseButton3 or key.KeyCode == Enum.KeyCode.J) and tick() - u4 >= 3 and inaparty and not istyping then
		u5 = tick()
	end
end)
game:GetService("UserInputService").InputEnded:connect(function(key)
	if (key.UserInputType == Enum.UserInputType.MouseButton3 or key.KeyCode == Enum.KeyCode.J) and u5 ~= nil and not istyping then
		if tick() - u5 <= 0.5 then
			game:GetService("ReplicatedStorage").pingremote:FireServer(game.Players.LocalPlayer:GetMouse().Hit.Position, 0)
		elseif tick() - u5 > 0.5 and tick() - u5 <= 1 then
			game:GetService("ReplicatedStorage").pingremote:FireServer(game.Players.LocalPlayer:GetMouse().Hit.Position, 1)
		elseif tick() - u5 > 1 and tick() - u5 <= 1.5 then
			game:GetService("ReplicatedStorage").pingremote:FireServer(game.Players.LocalPlayer:GetMouse().Hit.Position, 2)
		elseif tick() - u5 > 1.5 and tick() - u5 <= 2 then
			game:GetService("ReplicatedStorage").pingremote:FireServer(game.Players.LocalPlayer:GetMouse().Hit.Position, 3)
		else
			game:GetService("ReplicatedStorage").pingremote:FireServer(game.Players.LocalPlayer:GetMouse().Hit.Position, 4)
		end
		u5 = nil
		u4 = tick()
	end
end)
local pingcheck = game.Players.LocalPlayer.PlayerGui:WaitForChild("pingcheck")
game:GetService("RunService").RenderStepped:connect(function()
	local MouseLocation = game:GetService("UserInputService"):GetMouseLocation()
	pingcheck.exclaim.Position = UDim2.fromOffset(MouseLocation.X + 2.5, MouseLocation.Y + 5)
	pingcheck.group.Position = UDim2.fromOffset(MouseLocation.X + 2.5, MouseLocation.Y + 5)
	pingcheck.question.Position = UDim2.fromOffset(MouseLocation.X + 2.5, MouseLocation.Y + 5)
	pingcheck.healing.Position = UDim2.fromOffset(MouseLocation.X + 2.5, MouseLocation.Y + 5)
	pingcheck.converge.Position = UDim2.fromOffset(MouseLocation.X + 2.5, MouseLocation.Y + 5)
	if u5 == nil then
		pingcheck.exclaim.Visible = false
		pingcheck.group.Visible = false
		pingcheck.question.Visible = false
		pingcheck.converge.Visible = false
		pingcheck.healing.Visible = false
		return
	end
	if tick() - u5 <= 0.5 then
		pingcheck.exclaim.Visible = true
		pingcheck.group.Visible = false
		pingcheck.question.Visible = false
		pingcheck.converge.Visible = false
		pingcheck.healing.Visible = false
		return
	end
	if tick() - u5 > 0.5 and tick() - u5 <= 1 then
		pingcheck.exclaim.Visible = false
		pingcheck.group.Visible = false
		pingcheck.question.Visible = true
		pingcheck.converge.Visible = false
		pingcheck.healing.Visible = false
		return
	end
	if tick() - u5 > 1 and tick() - u5 <= 1.5 then
		pingcheck.exclaim.Visible = false
		pingcheck.group.Visible = true
		pingcheck.question.Visible = false
		pingcheck.converge.Visible = false
		pingcheck.healing.Visible = false
		return
	end
	if tick() - u5 > 1.5 and tick() - u5 <= 2 then
		pingcheck.exclaim.Visible = false
		pingcheck.group.Visible = false
		pingcheck.question.Visible = false
		pingcheck.converge.Visible = true
		pingcheck.healing.Visible = false
		return
	end
	pingcheck.exclaim.Visible = false
	pingcheck.group.Visible = false
	pingcheck.question.Visible = false
	pingcheck.converge.Visible = false
	pingcheck.healing.Visible = true
end)

local u7 = {}
local function v9(p4)
	local l__Effects__10 = p4:WaitForChild("Effects", 20)
	if l__Effects__10 then
		local function v11()
			for v12, v13 in pairs(u7) do
				coroutine.wrap(function()
					v13.UpdateVis()
				end)()
			end
		end
		l__Effects__10.ChildAdded:Connect(v11)
		l__Effects__10.ChildRemoved:Connect(v11)
	end
end
v9(Character)
local u8 = Character
local u9 = Humanoid
LocalPlayer.CharacterAdded:Connect(function(p5)
	if p5 ~= u8 then
		u8 = p5
		v9(u8)
		u9 = u8:WaitForChild("Humanoid")
	end
end)
local u10 = require(game.ReplicatedStorage.Modules.Effects)
game.ReplicatedStorage.DoEffect.OnClientEvent:Connect(function(p6, ...)
	print(p6, ...)
	u10[p6](...)
end)
local Remotes = game.ReplicatedStorage:WaitForChild("Remotes")
local TweenService = game:GetService("TweenService")
Remotes.ClientTween.OnClientEvent:Connect(function(part, tweeninfo, whattotween)
	
	pcall(function()
		TweenService:Create(part, TweenInfo.new(unpack(tweeninfo)), whattotween):Play()
	end)
end)
local u12 = nil
local l__CurrentCamera__13 = game.Workspace.CurrentCamera
function _G.tweenFOV(p10, p11, p12, p13)
	if u12 then
		u12:Cancel()
	end
	u12 = TweenService:Create(l__CurrentCamera__13, TweenInfo.new(p10, p11, p12), {
		FieldOfView = p13
	})
	u12:Play()
	u12.Completed:connect(function()
		u12 = nil
	end)
end
function _G.shakeScreen(p14, p15)
	spawn(function()
		for v15 = 1, p14 do
			wait(0.01)
			u9.CameraOffset = CFrame.new(math.random(-p15, p15) / 100, math.random(-p15, p15) / 100, math.random(-p15, p15) / 100) * CFrame.Angles(math.random(-p15, p15) / 100, math.random(-p15, p15) / 100, math.random(-p15, p15) / 100).p
		end
		u9.CameraOffset = CFrame.new(0, 0, 0) * CFrame.Angles(0, 0, 0).Position
	end)
end
local function v16(p16)
	if p16:IsA("Humanoid") and p16:FindFirstChild("IsFamilyHum") then
		p16:GetPropertyChangedSignal("HealthDisplayType"):Connect(function()
			if p16.HealthDisplayType ~= Enum.HumanoidHealthDisplayType.AlwaysOff then
				p16.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOff
			end
		end)
	end
end
for v17, v18 in pairs(workspace.Alive:GetDescendants()) do
	v16(v18)
end
workspace.Alive.DescendantAdded:Connect(function(p17)
	game:GetService("RunService").Heartbeat:Wait()
	v16(p17)
end)
game.ReplicatedStorage.Distort.OnClientEvent:Connect(function()
	local u14 = 8
	local u15 = 150
	spawn(function()
		for v19 = 1, u14 do
			wait(0.01)
			u9.CameraOffset = CFrame.new(math.random(-u15, u15) / 100, math.random(-u15, u15) / 100, math.random(-u15, u15) / 100) * CFrame.Angles(math.random(-u15, u15) / 100, math.random(-u15, u15) / 100, math.random(-u15, u15) / 100).p
		end
		u9.CameraOffset = CFrame.new(0, 0, 0) * CFrame.Angles(0, 0, 0).Position
	end)
	local v20 = script.distortion:Clone()
	u14 = LocalPlayer
	v20.Parent = u14.PlayerGui
	u14 = math.random
	u15 = 8
	u14 = u14(u15, 12)
	v20.Pitch = u14 / 10
	u14 = v20
	v20.Play(u14)
	u14 = function()
		wait(0.4)
		v20:Destroy()
	end
	spawn(u14)
	u14 = function()
		game.Lighting.Rainbow.Enabled = true
		for v21 = 1, 8 do
			game.Lighting.Rainbow.TintColor = Color3.fromRGB(math.random(0, 255), math.random(0, 255), math.random(0, 255))
			wait()
		end
		game.Lighting.Rainbow.Enabled = false
	end
	spawn(u14)
end)
local u16 = {
	["Healing Tool"] = { 75, 0 }, 
	["Chain Bind"] = { 45, 10 }, 
	["Chain Pierce"] = { 45, 10 }, 
	["Leaf Whirlwind"] = { 30, 10 }, 
	["Clone Throw"] = { 60, 10 }, 
	["Spawn Clones"] = { 60, 10 }, 
	["Demonic Slash"] = { 100, 0 }, 
	["Demon Flip"] = { 35, 8 }, 
	["Blood Spikes"] = { 45, 0 }, 
	["Exploding Human Technique"] = { 75, 0 }, 
	["Invisible Prison"] = { 75, 0 }, 
	["Sharingan Genjutsu"] = { 45, 0 }, 
	["Sand Coffin"] = { 150, 15 }, 
	["Ketsuryugan Genjutsu"] = { 45, 0 }, 
	Transformation = { 1000, 0 }, 
	["Puppetry Assault"] = { 35, 8 }, 
	Copy = { 120, 0 }, 
	["Burning Genjutsu"] = { 75, 0 }, 
	["Illusionary Step Genjutsu"] = { 75, 0 }, 
	["Chain Prison"] = { 100, 0 }, 
	["Chain Pull"] = { 150, 8 }, 
	["Chakra Strings Control"] = { 75, 0 }, 
	Frostbite = { 60, 0 }, 
	["Water Shuriken"] = { 25, 0 }, 
	["Water Pillar Thrust"] = { 45, 10 }, 
	["Boil Rush"] = { 30, 10 }, 
	["Bringer of Darkness"] = { 45, 0 }, 
	["Bell Genjutsu"] = { 45, 0 }, 
	["Cerebral Shock"] = { 45, 0 }, 
	["Kunai Illusions"] = { 45, 0 }, 
	["Ubiquitous Genjutsu"] = { 45, 0 }, 
	["Flower Petal Haze"] = { 45, 0 }, 
	["i?¯??n????s????a?????n????i???t??¨??y?~??"] = { 45, 0 }
}
local mouse = LocalPlayer:GetMouse()
local u18 = nil
game:GetService("RunService").RenderStepped:connect(function()
	if LocalPlayer.Character and LocalPlayer.Character.Parent ~= nil and LocalPlayer.Character:FindFirstChild("HumanoidRootPart") and (LocalPlayer.Character:FindFirstChild("Torso") and LocalPlayer:FindFirstChild("PlayerGui")) and LocalPlayer:FindFirstChild("PlayerGui"):FindFirstChild("Main") and LocalPlayer:FindFirstChild("PlayerGui"):FindFirstChild("targetcircle") and LocalPlayer:FindFirstChild("PlayerGui"):FindFirstChild("Squads") then
		local l__Players__22 = LocalPlayer.PlayerGui.Squads.Squads.Main2.Players
		local v23 = 100
		local v24 = 0
		local v25 = nil
		local v26 = false
		for v27, v28 in pairs(LocalPlayer.PlayerGui.Main.Inventory.Slots:GetChildren()) do
			if v28:FindFirstChild("Tool") and v28:FindFirstChild("Tool"):FindFirstChild("ToolText") and u16[v28:FindFirstChild("Tool"):FindFirstChild("ToolText").Text] and v28:FindFirstChild("Tool"):FindFirstChild("ToolText").BorderSizePixel ~= 0 then
				local v29 = true
				if v28:FindFirstChild("Tool"):FindFirstChild("ToolText").Text == "Clone Throw" then
					local v30 = false
					if LocalPlayer.Character:FindFirstChild("Clone Throw") and LocalPlayer.Character:FindFirstChild("Clone Throw"):FindFirstChild("hasm2variant") then
						v30 = true
					end
					if not v30 and not (not v28:FindFirstChild("Tool"):FindFirstChild("NumCooldown").Visible) or v28:FindFirstChild("Tool"):FindFirstChild("NumCooldown").Visible and (v28:FindFirstChild("Tool"):FindFirstChild("NumCooldown2").Visible and v30) then
						v29 = false
					end
				elseif v28:FindFirstChild("Tool"):FindFirstChild("ToolText").Text == "Leaf Whirlwind" then
					local v31 = false
					if LocalPlayer.Character:FindFirstChild("Leaf Whirlwind") and LocalPlayer.Character:FindFirstChild("Leaf Whirlwind"):FindFirstChild("hasm2variant") then
						v31 = true
					end
					if v28:FindFirstChild("Tool"):FindFirstChild("NumCooldown2").Visible or not v31 then
						v29 = false
					end
				elseif v28:FindFirstChild("Tool"):FindFirstChild("ToolText").Text == "Transformation" then
					local v32 = false
					if LocalPlayer.Character:FindFirstChild("Transformation") and LocalPlayer.Character:FindFirstChild("Transformation"):FindFirstChild("hasm2variant") then
						v32 = true
					end
					if v28:FindFirstChild("Tool"):FindFirstChild("NumCooldown2").Visible or not v32 then
						v29 = false
					end
				elseif v28:FindFirstChild("Tool"):FindFirstChild("NumCooldown").Visible then
					v29 = false
				end
				if v29 then
					v23 = u16[v28:FindFirstChild("Tool"):FindFirstChild("ToolText").Text][1]
					v24 = u16[v28:FindFirstChild("Tool"):FindFirstChild("ToolText").Text][2]
					v25 = v28:FindFirstChild("Tool"):FindFirstChild("ToolText").Text
				end
			elseif v28:FindFirstChild("Tool") and v28:FindFirstChild("Tool"):FindFirstChild("ToolText") and v28:FindFirstChild("Tool"):FindFirstChild("ToolText").Text == "Rejuvenate" and v28:FindFirstChild("Tool"):FindFirstChild("ToolText").BorderSizePixel ~= 0 and not v28:FindFirstChild("Tool"):FindFirstChild("NumCooldown").Visible then
				v26 = true
			end
		end
		local v33 = nil
		local v34 = nil
		for i,v in pairs(workspace.Alive:GetChildren()) do
			if v ~= LocalPlayer.Character and (LocalPlayer.Character:FindFirstChild("HumanoidRootPart") and v:FindFirstChild("HumanoidRootPart") and not l__Players__22:FindFirstChild(v.Name)) and (not v:FindFirstChild("Effects") or v:FindFirstChild("Effects") and not v:FindFirstChild("Effects"):FindFirstChild("Ragdolled") and not v:FindFirstChild("Effects"):FindFirstChild("TargetBlacklist") and not v:FindFirstChild("Effects"):FindFirstChild("Invis")) then
				local v40 = false
				if v:FindFirstChild("Effects") and v:FindFirstChild("Effects"):FindFirstChild("ShadowClone") and v:FindFirstChild("Effects"):FindFirstChild("ShadowClone").Value == LocalPlayer.Character then
					v40 = true
				end
				if v25 == "Leaf Whirlwind" and v:FindFirstChild("Effects") and v:FindFirstChild("Effects"):FindFirstChild("DynamicCD") then
					v40 = true
				end
				if v25 == "Clone Throw" and v:FindFirstChild("Effects") and v:FindFirstChild("Effects"):FindFirstChild("CloneTCD") then
					v40 = true
				end
				if v25 == "Chain Bind" and v:FindFirstChild("Effects") and (v:FindFirstChild("Effects"):FindFirstChild("chainGCD") or v:FindFirstChild("Effects"):FindFirstChild("chainBCD")) then
					v40 = true
				end
				if v25 == "Chain Pierce" and v:FindFirstChild("Effects") and v:FindFirstChild("Effects"):FindFirstChild("chainPCD") then
					v40 = true
				end
				local l__magnitude__41 = (LocalPlayer.Character:FindFirstChild("HumanoidRootPart").Position - v:FindFirstChild("HumanoidRootPart").Position).magnitude
				local v42, v43 = workspace.CurrentCamera:WorldToScreenPoint(v:FindFirstChild("HumanoidRootPart").Position)
				local v44 = RaycastParams.new()
				v44.FilterType = Enum.RaycastFilterType.Exclude
				v44.FilterDescendantsInstances = { game.Workspace.Alive, game.Workspace.Projectiles }
				v44.IgnoreWater = true
				if v43 and not v40 and l__magnitude__41 <= v23 and v24 < l__magnitude__41 and not workspace:Raycast(LocalPlayer.Character:FindFirstChild("HumanoidRootPart").Position, CFrame.new(LocalPlayer.Character:FindFirstChild("HumanoidRootPart").Position, v:FindFirstChild("HumanoidRootPart").Position).lookVector * l__magnitude__41, v44) then
					local l__magnitude__45 = (Vector2.new(mouse.X, mouse.Y) - Vector2.new(v42.X, v42.Y)).magnitude
					if l__magnitude__45 <= 300 then
						if not v34 then
							v34 = l__magnitude__45
							v33 = v.HumanoidRootPart
						elseif l__magnitude__45 < v34 then
							v34 = l__magnitude__45
							v33 = v.HumanoidRootPart
						end
					end
				end
			end
			local l__magnitude__46
			local v47
			local v48
			local v49
			if v ~= LocalPlayer.Character and v:FindFirstChild("HumanoidRootPart") and v:FindFirstChild("Humanoid") and game.Players:GetPlayerFromCharacter(v) then
				if v:FindFirstChild("Effects") then
					if v:FindFirstChild("Effects") and not v:FindFirstChild("Effects"):FindFirstChild("Ragdolled") and not v:FindFirstChild("Effects"):FindFirstChild("TargetBlacklist") and (not v:FindFirstChild("Effects"):FindFirstChild("Invis") and v:FindFirstChild("HumanoidRootPart")) then
						l__magnitude__46 = (LocalPlayer.Character:FindFirstChild("HumanoidRootPart").Position - v:FindFirstChild("HumanoidRootPart").Position).magnitude
						if l__magnitude__46 <= 12 and v26 and not v:FindFirstChild("rejuvbeam") and v:FindFirstChild("Humanoid").Health < v:FindFirstChild("Humanoid").MaxHealth then
							v47 = script.rejuvbeam:Clone()
							v48 = Instance.new("Attachment")
							v48.Parent = LocalPlayer.Character.HumanoidRootPart
							v49 = Instance.new("Attachment")
							v49.Parent = v.HumanoidRootPart
							v47.Attachment0 = v49
							v47.Attachment1 = v48
							v47.Parent = v
						elseif (l__magnitude__46 > 12 or not v26 or v:FindFirstChild("Humanoid").MaxHealth <= v:FindFirstChild("Humanoid").Health) and v:FindFirstChild("rejuvbeam") then
							v:FindFirstChild("rejuvbeam").Attachment0:Destroy()
							v:FindFirstChild("rejuvbeam").Attachment1:Destroy()
							v:FindFirstChild("rejuvbeam"):Destroy()
						end
					end
				elseif v:FindFirstChild("HumanoidRootPart") then
					l__magnitude__46 = (LocalPlayer.Character:FindFirstChild("HumanoidRootPart").Position - v:FindFirstChild("HumanoidRootPart").Position).magnitude
					if l__magnitude__46 <= 12 and v26 and not v:FindFirstChild("rejuvbeam") and v:FindFirstChild("Humanoid").Health < v:FindFirstChild("Humanoid").MaxHealth then
						v47 = script.rejuvbeam:Clone()
						v48 = Instance.new("Attachment")
						v48.Parent = LocalPlayer.Character.HumanoidRootPart
						v49 = Instance.new("Attachment")
						v49.Parent = v.HumanoidRootPart
						v47.Attachment0 = v49
						v47.Attachment1 = v48
						v47.Parent = v
					elseif (l__magnitude__46 > 12 or not v26 or v:FindFirstChild("Humanoid").MaxHealth <= v:FindFirstChild("Humanoid").Health) and v:FindFirstChild("rejuvbeam") then
						v:FindFirstChild("rejuvbeam").Attachment0:Destroy()
						v:FindFirstChild("rejuvbeam").Attachment1:Destroy()
						v:FindFirstChild("rejuvbeam"):Destroy()
					end
				end
			end
		end
		
		if v33 then
			u18 = v33
			if v25 then
				LocalPlayer.PlayerGui.targetcircle.Adornee = v33
				LocalPlayer.PlayerGui.targetcircle.Enabled = true
				return
			else
				LocalPlayer.PlayerGui.targetcircle.Enabled = false
				return
			end
		else
			u18 = nil
			LocalPlayer.PlayerGui.targetcircle.Enabled = false
			return
		end
	end
end)
local CurrentCamera = workspace.CurrentCamera
game.ReplicatedStorage.getMouse.OnClientInvoke = function(plr, p19)
	if plr ~= true then
		mouse.TargetFilter = workspace.Projectiles
		return mouse.Hit, mouse.Hit.p, u18, mouse.UnitRay, CurrentCamera.CFrame
	end
	mouse.TargetFilter = nil
	if not p19 then
		return mouse.Hit, mouse.Hit.p, u18, mouse.UnitRay, CurrentCamera.CFrame
	end
	return mouse.Hit, mouse.Hit.p, mouse.Target, mouse.UnitRay, CurrentCamera.CFrame
end
local u20 = LocalPlayer.PlayerGui
game.ReplicatedStorage.screenFlash.OnClientEvent:Connect(function(p20, p21)
	local v50 = script.ScreenFlash:Clone()
	v50.Parent = u20
	v50.Frame.BackgroundTransparency = 1
	v50.Enabled = true
	game.Debris:AddItem(v50, p20 + p21)
	TweenService:Create(v50.Frame, TweenInfo.new(p20), {
		BackgroundTransparency = 0
	}):Play()
	wait(p20)
	TweenService:Create(v50.Frame, TweenInfo.new(p21), {
		BackgroundTransparency = 1
	}):Play()
end)
game.ReplicatedStorage.getCam.OnClientInvoke = function()
	return workspace.CurrentCamera.CFrame
end
game.ReplicatedStorage.changeFoV.OnClientEvent:Connect(function(p22, p23)
	_G.tweenFOV(p23 and 0.35, Enum.EasingStyle.Linear, Enum.EasingDirection.Out, p22)
end)
game.ReplicatedStorage.Remotes.UpdateFamily.OnClientEvent:Connect(function(p24)
	local l__next__51 = next
	local v52, v53 = workspace.Alive:GetChildren()
	while true do
		local v54, v55 = l__next__51(v52, v53)
		if not v54 then
			break
		end
		v53 = v54
		local l__FamilyTitle__56 = v55:FindFirstChild("FamilyTitle")
		if l__FamilyTitle__56 then
			l__FamilyTitle__56:FindFirstChildWhichIsA("Model").Name = ""
		end	
	end
	for v57, v58 in next, p24 do
		local l__Character__59 = v58.Player.Character
		if l__Character__59 then
			local l__FamilyTitle__60 = l__Character__59:FindFirstChild("FamilyTitle")
			if l__FamilyTitle__60 then
				l__FamilyTitle__60:FindFirstChildWhichIsA("Model").Name = "[" .. v58.Title .. "]"
			end
		end
	end
end)
local v61 = { "Right Arm", "Right Leg", "Left Arm", "Left Leg", "Torso", "Head" }
for v62, v63 in pairs(v61) do
	if typeof(v63) == "string" then
		v61[v63] = true
	end
end
game.ReplicatedStorage.Remotes.Afterimage.OnClientEvent:Connect(function(p25, p26, p27)
	for a,b in pairs(p25:GetDescendants()) do
		if b:IsA("BasePart") and b.Transparency ~= 1 and v61[b.Name] then
			local clonedPart = b:Clone()
			for c,d in pairs(clonedPart:GetChildren()) do
				if clonedPart.Name == "Head" then
					if not d:IsA("SpecialMesh") then
						d:Destroy()
					end
				else
					d:Destroy()
				end
			end
			clonedPart.Name = b.Name .. "Clone"
			clonedPart.Transparency = 0.2
			clonedPart.Color = p26 or Color3.new()
			clonedPart.CFrame = b.CFrame
			clonedPart.Anchored = true
			clonedPart.CanCollide = false
			clonedPart.Parent = workspace.CurrentCamera
			p27 = p27 and 0.5
			game.TweenService:Create(clonedPart, TweenInfo.new(p27, Enum.EasingStyle.Linear, Enum.EasingDirection.Out), {
				Transparency = 1
			}):Play()
			game.Debris:AddItem(clonedPart, p27)
		end
	end
end)
game.ReplicatedStorage.fogScreen.OnClientEvent:Connect(function(p28, p29, p30, p31, p32, p33, p34)
	local v75 = script.Blind:Clone()
	v75.Parent = LocalPlayer.PlayerGui
	v75.Enabled = true
	v75.Frame.BackgroundColor3 = p28
	v75.Frame.BackgroundTransparency = 1
	local v76 = nil
	local u21 = true
	task.spawn(function()
		task.wait(p33)
		u21 = false
	end)
	if p34 then
		v76 = p34:GetPropertyChangedSignal("Parent"):Connect(function()
			if not p34.Parent then
				u21 = false
			end
		end)
	end
	spawn(function()
		while true do
			task.wait()
			local v77 = math.min((u8.HumanoidRootPart.Position - p31).magnitude / p32, 1)
			if v77 < p30 then
				v75.Frame.BackgroundTransparency = v77
			else
				v75.Frame.BackgroundTransparency = p30
			end
			if not u21 then
				break
			end	
		end
		v75:Destroy()
		if v76 then
			v76:Disconnect()
		end
	end)
end)
local v78 = script.Blind:Clone()
v78.Parent = LocalPlayer.PlayerGui
v78.Enabled = false
u8:WaitForChild("Effects").ChildAdded:Connect(function(p35)
	if p35.Name == "Ash" then
		v78.Enabled = true
		v78.Frame.BackgroundColor3 = Color3.fromRGB(0, 0, 0)
		game:GetService("TweenService"):Create(v78.Frame, TweenInfo.new(0.3), {
			BackgroundTransparency = 0.05
		}):Play()
		wait(3.1)
		if not u8.Effects:FindFirstChild("Ash") then
			game:GetService("TweenService"):Create(v78.Frame, TweenInfo.new(0.3), {
				BackgroundTransparency = 1
			}):Play()
		end
	end
end)


local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local MARKER_FOLDER = workspace:FindFirstChild("ReplicatedMissions")
if not MARKER_FOLDER then
	MARKER_FOLDER = Instance.new("Folder")
	MARKER_FOLDER.Name = "ReplicatedMissions"
	MARKER_FOLDER.Parent = workspace
end

local function getBasePart(inst)
	if typeof(inst) ~= "Instance" then return nil end
	if inst:IsA("BasePart") then return inst end

	if inst:IsA("Model") then
		if inst.PrimaryPart and inst.PrimaryPart:IsA("BasePart") then
			return inst.PrimaryPart
		end
		return inst:FindFirstChildWhichIsA("BasePart", true)
	end

	if inst:IsA("Tool") then
		local h = inst:FindFirstChild("Handle")
		if h and h:IsA("BasePart") then
			return h
		end
		return inst:FindFirstChildWhichIsA("BasePart", true)
	end

	return inst:FindFirstChildWhichIsA("BasePart", true)
end

local function applySpecial(gui, special)
	local tri = gui:FindFirstChild("Triangle")
	if tri then tri.Visible = not special end

	local sp = gui:FindFirstChild("Special")
	if sp then sp.Visible = special and true or false end
end

local function ensureMarkerPart(name)
	local p = MARKER_FOLDER:FindFirstChild(name)
	if p and p:IsA("BasePart") then
		return p
	end

	p = Instance.new("Part")
	p.Name = name
	p.Anchored = true
	p.CanCollide = false
	p.Transparency = 1
	p.Size = Vector3.new(1, 1, 1)
	p.Parent = MARKER_FOLDER
	return p
end

local function attachTargetGui(part, special)
	if not part then return end
	local gui = part:FindFirstChild("Target")
	if not gui then
		if not script:FindFirstChild("Target") then
			warn("[Markers] Missing script.Target BillboardGui")
			return
		end
		gui = script.Target:Clone()
		gui.Name = "Target"
		gui.Parent = part
	end
	gui.Enabled = true
	applySpecial(gui, special)
end

local function removeTargetGui(part)
	if not part then return end
	local gui = part:FindFirstChild("Target")
	if gui then gui:Destroy() end
end

local PRIMARY_NAME = "MissionMarker_PRIMARY"
local primaryPart = nil
local primaryAttachedInst = nil

local function clearPrimary()
	if primaryAttachedInst and primaryAttachedInst.Parent then
		local bp = getBasePart(primaryAttachedInst)
		if bp then
			removeTargetGui(bp)
		end
	end
	primaryAttachedInst = nil

	if primaryPart and primaryPart.Parent then
		primaryPart:Destroy()
	end
	primaryPart = nil
end

local function setPrimaryToPosition(pos, special)
	if not primaryPart or not primaryPart.Parent then
		primaryPart = ensureMarkerPart(PRIMARY_NAME)
	end
	primaryPart.CFrame = CFrame.new(pos)
	attachTargetGui(primaryPart, special)
end

local function setPrimaryToInstance(inst, special)
	local bp = getBasePart(inst)
	if not bp then return end

	if primaryPart and primaryPart.Parent then
		primaryPart:Destroy()
	end
	primaryPart = nil

	attachTargetGui(bp, special)
	primaryAttachedInst = inst
end

ReplicatedStorage:WaitForChild("placeTarget").OnClientEvent:Connect(function(target, state, special)
	if not state then
		clearPrimary()
		return
	end

	-- target can be Vector3 / CFrame / Instance
	if typeof(target) == "Vector3" then
		setPrimaryToPosition(target, special)
		return
	elseif typeof(target) == "CFrame" then
		setPrimaryToPosition(target.Position, special)
		return
	elseif typeof(target) == "Instance" then
		local bp = getBasePart(target)
		if bp then
			setPrimaryToInstance(target, special)
		end
		return
	end
end)

-- ---------- secondary markers (placeTarget2) ----------
-- supports multiple ids without wiping everything
local secondaryMarkers = {} -- [id] = Part
local secondaryAttached = {} -- [id] = Instance (optional)

local function clearSecondary(id)
	-- remove gui from attached inst (if any)
	local inst = secondaryAttached[id]
	if inst and inst.Parent then
		local bp = getBasePart(inst)
		if bp then
			removeTargetGui(bp)
		end
	end
	secondaryAttached[id] = nil

	local p = secondaryMarkers[id]
	if p and p.Parent then
		p:Destroy()
	end
	secondaryMarkers[id] = nil
end

local placeTarget2 = ReplicatedStorage:FindFirstChild("placeTarget2")
if placeTarget2 then
	placeTarget2.OnClientEvent:Connect(function(instOrNil, cf, state, id)
		id = id or "DEFAULT"

		if not state then
			clearSecondary(id)
			return
		end

		-- try attach to instance if provided
		if typeof(instOrNil) == "Instance" then
			local bp = getBasePart(instOrNil)
			if bp then
				attachTargetGui(bp, false)
				secondaryAttached[id] = instOrNil
				-- also destroy any old anchored marker for same id
				local old = secondaryMarkers[id]
				if old and old.Parent then old:Destroy() end
				secondaryMarkers[id] = nil
				return
			end
		end

		-- fallback to anchored marker at CFrame
		if typeof(cf) == "CFrame" then
			local p = secondaryMarkers[id]
			if not p or not p.Parent then
				p = ensureMarkerPart("MissionMarker_" .. tostring(id))
				secondaryMarkers[id] = p
			end
			p.CFrame = cf
			attachTargetGui(p, false)
		end
	end)
end

-- ---------- safety cleanup ----------
RunService.Heartbeat:Connect(function()
	-- if primary attached instance disappears, clear primary
	if primaryAttachedInst and not primaryAttachedInst.Parent then
		clearPrimary()
	end

	-- if secondary attached instances disappear, clear those ids
	for id, inst in pairs(secondaryAttached) do
		if inst and not inst.Parent then
			clearSecondary(id)
		end
	end
end)
game.ReplicatedStorage.MissionText.OnClientEvent:Connect(function(updatetext, text, remove, secondstowait, isobjective, playalert)
	if not updatetext then
		local MissionText = script.MissionText:Clone()
		MissionText.Enabled = true
		MissionText.Parent = LocalPlayer.PlayerGui
		MissionText.TextLabel.Text = text
	elseif LocalPlayer.PlayerGui:FindFirstChild("MissionText") then
		LocalPlayer.PlayerGui:FindFirstChild("MissionText").TextLabel.Text = text
	end
	if remove then
		wait(secondstowait)
		for _, v in pairs(LocalPlayer.PlayerGui:GetChildren()) do
			if v.Name == "MissionText" then
				v:Destroy()
			end
		end
	end
	if isobjective then
		local MessageFrames = LocalPlayer.PlayerGui.MessageFrames
		MessageFrames.Frame.Position = UDim2.fromScale(0, -0.2)
		MessageFrames.Frame.MessageDisplay.Text = "Objetcive updated"
		MessageFrames.Frame.Visible = true
		game:GetService("TweenService"):Create(MessageFrames.Frame, TweenInfo.new(0.8, Enum.EasingStyle.Circular, Enum.EasingDirection.Out), {
			Position = UDim2.fromScale(0, 0.2)
		}):Play()
		if playalert then
			script.Alert:Play()
		end
		wait(1)
		MessageFrames.Frame.Visible = false
	end
end)
game.ReplicatedStorage.MessageText.OnClientEvent:Connect(function(p49, p50, p51)
	local l__MessageFrames__100 = LocalPlayer.PlayerGui.MessageFrames
	l__MessageFrames__100.Frame.Position = UDim2.fromScale(0, -0.2)
	l__MessageFrames__100.Frame.MessageDisplay.Text = p49
	l__MessageFrames__100.Frame.Visible = true
	game:GetService("TweenService"):Create(l__MessageFrames__100.Frame, TweenInfo.new(p50 and p50 / 0.4 or 0.4, Enum.EasingStyle.Circular, Enum.EasingDirection.Out), {
		Position = UDim2.fromScale(0, 0.2)
	}):Play()
	if p51 then
		script.Alert:Play()
	end
	wait(p50)
	l__MessageFrames__100.Frame.Visible = false
end)
game.ReplicatedStorage.Timer.OnClientEvent:Connect(function(p52)
	if p52 ~= true then
		for v101, v102 in pairs(LocalPlayer.PlayerGui:GetChildren()) do
			if v102.Name == "Timer" then
				v102:Destroy()
			end
		end
		return
	end
	local v103 = script.Timer:Clone()
	v103.Parent = LocalPlayer.PlayerGui
	v103.Timer.Visible = true
	local v104 = tick()
	while v103.Parent == LocalPlayer.PlayerGui do
		game:GetService("RunService").Heartbeat:Wait()
		local v105 = string.format("%0.1f", tostring(tick() - v104))
		if v103:FindFirstChild("Timer") then
			v103.Timer.Text = v105
		end
	end
	print("Over")
end)
game.ReplicatedStorage.Countdown.OnClientEvent:Connect(function(p53, p54)
	if p53 ~= true then
		for v106, v107 in pairs(LocalPlayer.PlayerGui:GetChildren()) do
			if v107.Name == "Countdown" then
				v107:Destroy()
			end
		end
		return
	end
	local v108 = script.Countdown:Clone()
	v108.Parent = LocalPlayer.PlayerGui
	v108.Timer.Visible = true
	local v109 = tick()
	while v108.Parent == LocalPlayer.PlayerGui do
		local v110 = string.format("%0.1f", tostring(math.max(0, p54 - (tick() - v109))))
		if v108:FindFirstChild("Timer") then
			v108.Timer.Text = v110
		end
		game:GetService("RunService").Heartbeat:Wait()
	end
	print("Over")
end)
local l__LightningBolt__111 = game.ReplicatedStorage.Modules.LightningBolt
local v112 = require(l__LightningBolt__111.LightningSparks)
local u23 = require(l__LightningBolt__111)
local u24 = require(l__LightningBolt__111.LightningExplosion)
function LightningExploder(p55, p56, p57, p58, p59)
	p58 = p58 and 30
	p57 = p57 or Color3.fromRGB(93, 242, 255)
	local v113 = {}
	local v114 = {}
	if not p59.Reverse then
		p55 = p56
		p56 = p55
	end
	v113.WorldPosition = p55 + Vector3.new(math.random(-10, 10), math.random(-20, 30), math.random(-10, 10))
	v113.WorldAxis = Vector3.new(1, 0, 0)
	v114.WorldPosition = p56
	v114.WorldAxis = Vector3.new(1, 0, 0)
	local v115 = 40
	if p59 then
		if p59.MaxParts then
			v115 = p59.MaxParts
		end
	end
	local v116 = u23.new(v113, v114, v115, workspace.CurrentCamera)
	v116.Color = p57
	v116.Thickness = 1.5
	v116.PulseSpeed = 20
	v116.PulseLength = 4
	v116.MaxRadius = 10
	v116.AnimationSpeed = 10
	v116.CurveSize0 = 10
	v116.CurveSize1 = 15
	if p59 then
		for i, v in pairs(p59) do
			v116[i] = v
		end
	end
	if not p59.NoExplosion then
		local v122 = u24.new(p56, p58 / 30, 2, p57, p57)
		for i,v in pairs(game.Players:GetPlayers()) do
			if v.Character then
				if v.Character:FindFirstChild("HumanoidRootPart") then
					if (p56 - v.Character.HumanoidRootPart.Position).magnitude < p58 then
						local u25 = 5
						local u26 = 60
						spawn(function()
							for i = 1,5 do
								wait(0.01)
								u9.CameraOffset = CFrame.new(math.random(-u26, u26) / 100, math.random(-u26, u26) / 100, math.random(-u26, u26) / 100) * CFrame.Angles(math.random(-u26, u26) / 100, math.random(-u26, u26) / 100, math.random(-u26, u26) / 100).p					
							end
							u9.CameraOffset = CFrame.new(0, 0, 0) * CFrame.Angles(0, 0, 0).Position
						end)
					end
				end
			end
		end
	end
end
game.ReplicatedStorage.screenShake.OnClientEvent:Connect(function(p60, p61)
	spawn(function()
		for v129 = 1, p60 do
			wait(0.01)
			u9.CameraOffset = CFrame.new(math.random(-p61, p61) / 100, math.random(-p61, p61) / 100, math.random(-p61, p61) / 100) * CFrame.Angles(math.random(-p61, p61) / 100, math.random(-p61, p61) / 100, math.random(-p61, p61) / 100).p
		end
		u9.CameraOffset = CFrame.new(0, 0, 0) * CFrame.Angles(0, 0, 0).Position
	end)
end)
game.ReplicatedStorage.LightningClient.OnClientEvent:Connect(function(...)
	LightningExploder(...)
end)
game.ReplicatedStorage.Plays.OnClientEvent:Connect(function(p62)
	script[p62]:Play()
end)
game.ReplicatedStorage.playSound.OnClientEvent:Connect(function(p63, p64)
	p63.Playing = p64
end)
local u27 = Random.new()
game.ReplicatedStorage.Remotes.JinBerserk.OnClientEvent:Connect(function()
	script["Spiritual Pressure"]:Play()
	script["Spiritual Pressure"].Volume = 0.2
	local u28 = true
	local l__JinBerserk__29 = LocalPlayer.PlayerGui.JinBerserk
	spawn(function()
		while u28 do
			for v130 = 1, 3 do
				local v131 = l__JinBerserk__29.Template:Clone()
				v131.Position = UDim2.new(u27:NextNumber(-0.25, 0.75), 0, u27:NextNumber(-1.25, 0.8), 0)
				v131.Size = v131.Size + UDim2.new(u27:NextNumber(-0.1, 0.1), 0, u27:NextNumber(-0.1, 0.1), 0)
				TweenService:Create(v131, TweenInfo.new(0.5), {
					Position = v131.Position + UDim2.new(0, 0, 3, 0), 
					ImageTransparency = 0.5
				}):Play()
				v131.Visible = true
				v131.Parent = l__JinBerserk__29.Instances
				game.Debris:AddItem(v131, 0.5)
			end
			wait()
		end
	end)
	TweenService:Create(game.Lighting.JinEffect1, TweenInfo.new(0.5), {
		Saturation = -1, 
		Contrast = 1
	}):Play()
	wait(5.5)
	TweenService:Create(game.Lighting.JinEffect1, TweenInfo.new(1.25), {
		Saturation = 0, 
		Contrast = 0
	}):Play()
	TweenService:Create(script["Spiritual Pressure"], TweenInfo.new(1.25), {
		Volume = 0
	}):Play()
	wait(0.5)
	u28 = false
end)
game.ReplicatedStorage.Remotes.ExplosionEffect.OnClientEvent:Connect(function(p65, p66, p67)
	p67 = p67 or Color3.fromRGB(255, 90, 35)
	local v132, v133, v134 = p67:ToHSV()
	local v135 = ColorSequence.new(Color3.fromHSV(v132 + 0.1, v133, v134 + 0.8), p67)
	local v136 = game.ReplicatedStorage.Assets.Explosions.Explosion:Clone()
	v136.Explosion.Enabled = false
	v136.Smoke.Enabled = false
	v136.CFrame = CFrame.new(p65)
	v136.Explosion.Color = v135
	v136.Explosion.Size = NumberSequence.new(p66 * 0.1, p66 * 0.5)
	v136.Explosion.Speed = NumberRange.new(p66 * 0.25)
	v136.Smoke.Size = NumberSequence.new(p66 * 0.1, p66)
	v136.Smoke.Speed = NumberRange.new(p66 * 0.5)
	v136.Size = Vector3.new(p66, p66, p66)
	v136.Parent = game.Workspace.Projectiles
	v136.Explosion:Emit(p66 * 5)
	v136.Smoke:Emit(p66 * 3)
	local v137 = game.ReplicatedStorage.Assets.Explosions.ExplosionSound:Clone()
	v137.Pitch = math.random(80, 120) / 100
	v137.Volume = math.min(p66 / 20, 5)
	v137.Parent = v136
	v137:Play()
	delay(0.25 * (p66 / 60), function()
		game.Debris:AddItem(v136, 5)
	end)
	for v138 = 1, math.random(3, 5) do
		local v139 = game.ReplicatedStorage.Assets.Explosions.Small:Clone()
		v139.CFrame = v136.CFrame
		v139.Parent = game.Workspace.Projectiles
		v139.Explosion.Color = v135
		v139.Explosion.Size = NumberSequence.new(p66 * 0.1, 0)
		v139.Smoke.Size = NumberSequence.new(p66 * 0.1, p66 * 0.1)
		v139.Velocity = Vector3.new(math.random(-90, 90), math.random(60, 160), math.random(-90, 90)) * (p66 / 40)
		game.Debris:AddItem(v139, 8)
	end
	local v140 = game.ReplicatedStorage.Assets.Explosions.Wave:Clone()
	v140.CFrame = CFrame.new(p65) * CFrame.Angles(0, math.rad(math.random(-360, 360)), 0)
	v140.Parent = game.Workspace.Projectiles
	for v141, v142 in pairs(v140:GetChildren()) do
		if v142:IsA("Decal") then
			game:GetService("TweenService"):Create(v142, TweenInfo.new(0.4, Enum.EasingStyle.Sine, Enum.EasingDirection.Out), {
				Transparency = 1
			}):Play()
			print("fdecal")
		end
	end
	game:GetService("TweenService"):Create(v140, TweenInfo.new(0.6, Enum.EasingStyle.Sine, Enum.EasingDirection.Out), {
		CFrame = v140.CFrame * CFrame.new(0, p66 * 0.25, 0) * CFrame.Angles(0, 6.283185307179586, 0)
	}):Play()
	local v143 = game:GetService("TweenService"):Create(v140.Mesh, TweenInfo.new(0.6, Enum.EasingStyle.Sine, Enum.EasingDirection.Out), {
		Scale = Vector3.new(p66 * 2, p66 / 6, p66 * 2) * 3 * 0.002
	})
	v143:Play()
	v143.Completed:Connect(function()
		v140:Destroy()
	end)
end)
game.ReplicatedStorage.Remotes.ItachiRevert.OnClientEvent:Connect(function()
	local v144 = script.ItachiRevert:Clone()
	v144.Parent = u20
	v144.Enabled = true
	script["Crows Cawing"].Volume = 2
	script["Crows Cawing"]:Play()
	local u30 = true
	spawn(function()
		while u30 do
			for v145 = 1, 30 do
				local v146 = v144.Template:Clone()
				v146.Position = UDim2.new(u27:NextNumber(-1.9, 0.9), 0, u27:NextNumber(1, 1.2), 0)
				TweenService:Create(v146, TweenInfo.new(u27:NextNumber(0.3, 0.45)), {
					Position = v146.Position + UDim2.new(1.4, 0, -1.75, 0)
				}):Play()
				v146.Visible = true
				v146.Parent = v144.Instances
				game.Debris:AddItem(v146, 0.45)
			end
			wait()
		end
	end)
	wait(0.6)
	u30 = false
	wait(2)
	TweenService:Create(script["Crows Cawing"], TweenInfo.new(1), {
		Volume = 0
	}):Play()
end)
game.ReplicatedStorage.Remotes.PlayLocalSound.OnClientEvent:Connect(function(p68)
	p68:Play()
end)
game.ReplicatedStorage.fabLocal.OnClientEvent:Connect(function(module, info)
	local FabEffs = game.ReplicatedStorage.Assets.FabEffs:FindFirstChild(module)
	if FabEffs then
		local firingModule = require(FabEffs)
		if firingModule.Fire then
			firingModule.Fire(info)
		end
	end
end)
game.ReplicatedStorage.missionGui.OnClientEvent:Connect(function(p71, p72, p73, p74)
	print(p71, p72, p73, p74)
	if p74 == true then
		local v149 = script.Mission:Clone()
		v149.Enabled = true
		v149.Parent = LocalPlayer.PlayerGui
		v149.Frame.TextLabel.Text = p71
		v149.Frame.ImageLabel.Image = p72
		v149.Frame.Time.Text = "Timer: " .. p73
		while true do
			wait(1)
			if v149.Parent == LocalPlayer.PlayerGui then
				p73 = p73 - 1
				v149.Frame.Time.Text = "Timer: " .. p73
			end
			if p73 <= 0 then
				break
			end
			if v149.Parent ~= LocalPlayer.PlayerGui then
				break
			end	
		end
	elseif LocalPlayer.PlayerGui:FindFirstChild("Mission") then
		u20 = LocalPlayer.PlayerGui.Mission
		u20:Destroy()
	end
end)
game.ReplicatedStorage.Remotes.Erase.OnClientEvent:Connect(function(p75, p76, p77, p78)
	for v150, v151 in pairs(p76:GetDescendants()) do
		if v151:IsA("BasePart") then
			game.PhysicsService:SetPartCollisionGroup(v151, "Kamui")
			v151.CanCollide = false
		end
	end
	local l__HumanoidRootPart__152 = p76.HumanoidRootPart
	l__HumanoidRootPart__152.Anchored = true
	local v153 = l__HumanoidRootPart__152.Position + p75.HumanoidRootPart.Velocity
	if p78 then
		TweenService:Create(l__HumanoidRootPart__152, TweenInfo.new(1, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut), {
			CFrame = CFrame.new(v153, v153 + l__HumanoidRootPart__152.CFrame.lookVector)
		}):Play()
		for v154, v155 in pairs(p75.Humanoid:GetPlayingAnimationTracks()) do
			p76.FakeHum.Animator:LoadAnimation(v155.Animation):Play(0)
		end
	end
	while wait() and not (p77 <= tick() - tick()) and not p75.Effects:FindFirstChild("Attacking") do
	
	end
	local v156 = CFrame.new(math.random(-3, 3), math.random(-1, 1), math.random(-2, 2))
	local v157 = v156:Inverse()
	for v158, v159 in pairs(p76:GetChildren()) do
		if v159.Name == "Head" or v159.Name == "Torso" or v159.Name == "Right Arm" or v159.Name == "Left Arm" or v159.Name == "Right Leg" or v159.Name == "Left Leg" then
			local v160 = v159:Clone()
			v160:BreakJoints()
			v160:ClearAllChildren()
			v160.CanCollide = false
			v160.Anchored = true
			v160.CFrame = v159.CFrame * v156
			v160.Material = Enum.Material.Neon
			v160.Transparency = 0.8
			v160.Color = Color3.new(1, 0, 0)
			v160.Parent = game.Workspace.Projectiles
			local v161 = v160:Clone()
			v161.Color = Color3.new(0, 1, 1)
			v161.CFrame = v159.CFrame * v157
			v161.Parent = game.Workspace.Projectiles
			TweenService:Create(v160, TweenInfo.new(0.5, Enum.EasingStyle.Elastic, Enum.EasingDirection.InOut), {
				CFrame = v159.CFrame * v157, 
				Transparency = 1
			}):Play()
			TweenService:Create(v161, TweenInfo.new(0.5, Enum.EasingStyle.Back, Enum.EasingDirection.InOut), {
				CFrame = v159.CFrame * v156, 
				Transparency = 1
			}):Play()
			game.Debris:AddItem(v160, 1)
			game.Debris:AddItem(v161, 1)
		end
	end
	p76:Destroy()
	local v162 = script.EraseEnd:Clone()
	v162.Parent = p75.HumanoidRootPart
	v162:Play()
	game.Debris:AddItem(v162, 2)
end)
local Effects = {}
local function DoCinematic()
	if game.Lighting.Cinematic.Enabled then
		for i,v in pairs(Effects) do
			v.Enabled = true
		end
		Effects = {}
		game.Lighting.Cinematic.Enabled = false
		LocalPlayer.PlayerGui.CinematicGui.Enabled = false
		game.Lighting.CBloom.Enabled = false
		return
	end

	game.Lighting.Cinematic.Enabled = true
	game.Lighting.CBloom.Enabled = true

	for i,v in pairs(LocalPlayer.PlayerGui:GetChildren()) do
		if v:IsA("ScreenGui") and v.Name ~= "CinematicGui" and v.Name ~= "MessageFrames" and v.Name ~= "Chat" and v.Enabled then
			v.Enabled = false
			table.insert(Effects,v)
		end
	end
	LocalPlayer.PlayerGui.CinematicGui.Enabled = true
end
game.ReplicatedStorage.DoCinematic.OnClientEvent:Connect(function()
	DoCinematic()
end)
function GetBoundingBox(p79, p80)
	if typeof(p79) == "Instance" then
		p79 = p79:GetDescendants()
	end
	if not p80 then
		p80 = CFrame.new()
	end
	local v163 = math.huge
	local v164 = math.huge
	local v165 = math.huge
	local v166 = -math.huge
	local v167 = -math.huge
	local v168 = -math.huge
	local v169, v170, v171 = pairs(p79)
	while true do
		local v172, v173 = v169(v170, v171)
		if v172 then

		else
			break
		end
		v171 = v172
		if v173:IsA("BasePart") then
			local l__Size__174 = v173.Size
			local l__X__175 = l__Size__174.X
			local l__Y__176 = l__Size__174.Y
			local l__Z__177 = l__Size__174.Z
			local v178, v179, v180, v181, v182, v183, v184, v185, v186, v187, v188, v189 = p80:toObjectSpace(v173.CFrame):components()
			local v190 = 0.5 * (math.abs(v181) * l__X__175 + math.abs(v182) * l__Y__176 + math.abs(v183) * l__Z__177)
			local v191 = 0.5 * (math.abs(v184) * l__X__175 + math.abs(v185) * l__Y__176 + math.abs(v186) * l__Z__177)
			local v192 = 0.5 * (math.abs(v187) * l__X__175 + math.abs(v188) * l__Y__176 + math.abs(v189) * l__Z__177)
			if v178 - v190 < v163 then
				v163 = v178 - v190
			end
			if v179 - v191 < v164 then
				v164 = v179 - v191
			end
			if v180 - v192 < v165 then
				v165 = v180 - v192
			end
			if v166 < v178 + v190 then
				v166 = v178 + v190
			end
			if v167 < v179 + v191 then
				v167 = v179 + v191
			end
			if v168 < v180 + v192 then
				v168 = v180 + v192
			end
		end
	end
	local v193 = Vector3.new(v163, v164, v165)
	local v194 = Vector3.new(v166, v167, v168)
	return p80 - p80.p + p80:pointToWorldSpace((v194 + v193) / 2), v194 - v193
end
local v195 = {}
local u31 = {}
local function u32(p81)
	local Effects = p81.Effects
	for i,v in pairs(p81:GetDescendants()) do
		if (v:IsA("BasePart") or v:IsA("Decal")) and v.Transparency < 1 and not u31[v] then
			local Transparency = v.Transparency
			print(v.Name .. ": " .. Transparency)
			v.Transparency = 1
			u31[v] = {
				old = Transparency, 
				con = v:GetPropertyChangedSignal("Transparency"):Connect(function()
					if v.Transparency ~= 1 then
						v.Transparency = 1
					end
				end), 
				eff = Effects
			}
		end
		if v:IsA("Sound") and not u31[v] == true then
			v.Volume = 0
			u31[v] = {
				old = v.Volume, 
				con = v:GetPropertyChangedSignal("Volume"):Connect(function()
					if v.Volume ~= 0 then
						v.Volume = 0
					end
				end), 
				eff = Effects
			}
		end
		if v:IsA("ParticleEmitter") or v:IsA("Trail") and not u31[v] == true then
			v.Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(1, 1) })
			u31[v] = {
				old = v.Transparency, 
				con = v:GetPropertyChangedSignal("Transparency"):Connect(function()
					if v.Transparency ~= NumberSequence.new({ NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(1, 1) }) then
						v.Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(1, 1) })
					end
				end), 
				eff = Effects
			}
		end
	end
end
game:GetService("RunService").RenderStepped:Connect(function()
	local BubbleChat = LocalPlayer.PlayerGui:FindFirstChild("BubbleChat")
	if BubbleChat then
		for _, v in pairs(BubbleChat:GetChildren()) do
			local Parent = v.Adornee.Parent
			if Parent and v and Parent:FindFirstChild("Effects") then
				local v207 = false
				local InvisException = Parent.Effects:FindFirstChild("InvisException")
				local InvisException2 = Parent.Effects:FindFirstChild("InvisException2")
				if Parent.Effects:FindFirstChild("Invis") and Parent ~= u8 then
					v207 = true
				elseif InvisException and InvisException.Value ~= u8 and InvisException.Parent ~= u8.Effects then
					v207 = true
				elseif InvisException2 and InvisException2.Value == u8 then
					v207 = true
				end
				if not (not Parent.Effects:FindFirstChild("Invis")) and Parent ~= u8 or v207 then
					v.Enabled = false
					local u33 = nil
					u33 = Parent.Effects.ChildRemoved:connect(function()
						if not Parent.Effects:FindFirstChild("Invis") and not Parent.Effects:FindFirstChild("InvisException") and not Parent.Effects:FindFirstChild("InvisException2") then
							u33:Disconnect()
							v.Enabled = true
						end
					end)
				end
			end
		end
	end
	for _, v in pairs(workspace.Alive:GetChildren()) do
		if v:FindFirstChild("Effects") then
			local InvisException = v.Effects:FindFirstChild("InvisException")
			local InvisException2 = v.Effects:FindFirstChild("InvisException2")
			if v.Effects:FindFirstChild("Invis") and v ~= u8 then
				u32(v)
			elseif InvisException and InvisException.Value ~= u8 and InvisException.Parent ~= u8.Effects then
				u32(v)
			elseif InvisException2 and InvisException2.Value == u8 then
				u32(v)
			end
		end
	end
	for i,v in pairs(u31) do
		local eff = v.eff
		if eff and not eff:FindFirstChild("Invis") and not eff:FindFirstChild("InvisException") and not eff:FindFirstChild("InvisException2") then
			if v.con then
				v.con:Disconnect()
			end
			if v.old then
				if not (not i:IsA("BasePart")) or not (not i:IsA("Decal")) or not (not i:IsA("ParticleEmitter")) or i:IsA("Trail") then
					i.Transparency = v.old
				elseif i:IsA("Sound") then
					i.Volume = v.old
				end
			end
			u31[i] = nil
		end
		if not eff or not i.Parent then
			u31[i] = nil
		end
	end
end)
function Palms64Effects(p82)
	local Instruction = p82.Instruction
	if Instruction == "Rotate" then
		(function()
			local Part = p82.Part
			if Part then
				while true do
					if Part.Parent ~= nil then

					else
						break
					end
					Part.CFrame = Part.CFrame * CFrame.Angles(0, 0.03490658503988659, 0)
					game["Run Service"].Stepped:Wait()
				end
			end
		end)()
		return
	end
	if Instruction == "Blue" then

	end
end
Remotes:WaitForChild("64 Palms").OnClientEvent:Connect(Palms64Effects)
game.ReplicatedStorage.Remotes.NotifySound.OnClientEvent:Connect(function(p83)
	local NotifySound = script.NotifySound:Clone()
	NotifySound.Parent = u8.Head
	NotifySound:Play()
	game.Debris:AddItem(NotifySound, 2)
end)
game.ReplicatedStorage.Remotes.FinishJob.OnClientEvent:Connect(function(p84)
	script.JobComplete:Play()
end)
game.ReplicatedStorage.DemonStep.OnClientEvent:Connect(function(p85, p86)
	task.wait()
	local v228 = {}
	local v229 = {}
	local v230 = {}
	for v231, v232 in pairs(p85:children()) do
		if v232:IsA("BasePart") and v232.Transparency < 1 then
			if p86 then
				v232.Transparency = 1
			end
			table.insert(v230, v232)
		elseif v232:IsA("Accoutrement") then
			table.insert(v230, v232.Handle)
			if p86 then
				v232.Handle.Transparency = 1
			end
		end
	end
	for a,b in pairs(v230) do
		local DemonStepPart = b:clone()
		DemonStepPart.Size = DemonStepPart.Size * 1.05
		if DemonStepPart:IsA("MeshPart") then
			coroutine.wrap(function()
				wait()
				DemonStepPart:ClearAllChildren()
			end)()
		end
		for c, d in pairs(DemonStepPart:children()) do
			if not d:IsA("DataModelMesh") then
				d:Destroy()
			elseif d:IsA("SpecialMesh") and d.MeshType == Enum.MeshType.FileMesh then
				d:Destroy()
			end
		end
		if DemonStepPart:IsA("MeshPart") then
			DemonStepPart:Destroy()
			task.wait()
			DemonStepPart = Instance.new("Part")
			DemonStepPart.Size = DemonStepPart.Size
		end
		DemonStepPart.Name = "DemonStepPart"
		DemonStepPart.Reflectance = 0
		DemonStepPart.Material = "Neon"
		DemonStepPart.Transparency = 0.3
		DemonStepPart.Anchored = true
		DemonStepPart.CanCollide = false
		DemonStepPart.Color = Color3.fromRGB(0, 0, 0)
		DemonStepPart.Parent = workspace
		DemonStepPart.Position = b.Position
		if p86 then
			DemonStepPart.Transparency = 1
			DemonStepPart.Color = Color3.fromRGB(27, 42, 53)
			task.spawn(function()
				if b.Name == "Torso" then
					task.spawn(function()
						local v241 = game.ReplicatedStorage.Assets.LannisParticle:Clone()
						v241.Parent = b
						task.wait(3)
						v241.Enabled = false
						game.Debris:AddItem(v241, 5)
					end)
				end
				game.TweenService:Create(DemonStepPart, TweenInfo.new(2, Enum.EasingStyle.Sine, Enum.EasingDirection.Out), {
					Transparency = 0, 
					CFrame = DemonStepPart.CFrame * CFrame.new(math.random(-10, 10), math.random(-10, 10), math.random(-10, 10)) * CFrame.Angles(math.random(-360, 360), math.random(-360, 360), math.random(-360, 360))
				}):Play()
				task.wait(1.9)
				game.TweenService:Create(DemonStepPart, TweenInfo.new(1, Enum.EasingStyle.Sine, Enum.EasingDirection.Out), {
					CFrame = b.CFrame
				}):Play()
				task.wait(1)
				b.Transparency = 0
				game.TweenService:Create(DemonStepPart, TweenInfo.new(2, Enum.EasingStyle.Sine, Enum.EasingDirection.Out), {
					Transparency = 1
				}):Play()
			end)
		else
			game.Debris:AddItem(DemonStepPart, 0.7)
			game.TweenService:Create(DemonStepPart, TweenInfo.new(0.7, Enum.EasingStyle.Linear), {
				Transparency = 1
			}):Play()
		end
	end
end)
game.ReplicatedStorage.Remotes:WaitForChild("OutpostCountdown").OnClientEvent:Connect(function(theoutpost, timer)
	local Outposts = workspace:WaitForChild("Missions"):WaitForChild("Outposts", 10)
	if not Outposts then
		return
	end
	local Outpost = Outposts:WaitForChild(theoutpost, 30)
	if not Outpost then
		return
	end
	local TextLabel = Outpost.Next.SurfaceGui.TextLabel
	for i = timer, 0, -1 do
		TextLabel.Text = "Next Shipment In: " .. i
		wait(1)
	end
end)

while wait(0.01) do
	for _, v in pairs(u8:GetChildren()) do
		if v.Name == "LeftEyeSocket" or v.Name == "RightEyeSocket" then
			v.LocalTransparencyModifier = 1
		end
	end
	for a, b in pairs(game.Workspace.Water:GetChildren()) do
		for c, d in pairs(b:GetChildren()) do
			if d:IsA("Texture") then
				if b.Name == "Water" then
					d.OffsetStudsU = d.OffsetStudsU + 0.15
				elseif b.Name == "LavaBreathFloor" then
					d.OffsetStudsU = d.OffsetStudsU + 0.015
				end
			end
		end
	end
end