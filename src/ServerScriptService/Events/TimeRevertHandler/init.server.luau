wait(1)
local event = game.ReplicatedStorage. 

local wl = {"kidso52", "Player3", "Player1", "Player2","kidso62"}

event.OnServerEvent:Connect(function(p, t)
	local en = false
	print(3000000)
	
	for i,v in pairs(wl) do
		if p.Name == v then
			en = true
		end
	end
	
	if en then
	local cf = t[1]
	local hp = t[2]
	local char = p.Character
	
	if char.Effects:FindFirstChild("KO") then
		char.Effects.KO:Destroy()
		if p.PlayerGui:FindFirstChild("Blind") then
			p.PlayerGui.Blind:Destroy()
		end
	end
	
	local chakracost = p.Character.Humanoid.Health - hp
	if chakracost > 0 then chakracost = 0 end
	if p.Chakra.Value - chakracost > 0 then else return end
	print(1000000000000000)
	local ts = game:GetService("TweenService")
	local char = p.Character
	local root = p.Character.HumanoidRootPart
	local ball = game.ServerStorage.Effects.FabPart:Clone()
	ball.Parent = char
	--ball.CFrame = root.CFrame
	local w = Instance.new("Weld")
	w.Part0 = char["Head"]
	w.Part1 = ball.KamuiSpinner
	w.Parent =ball
	for i,v in pairs(ball:GetChildren()) do
		if v.Name == "KamuiPart" and v:FindFirstChild("Beam") then
			spawn(function()
				for i = 1,10 do
					wait()
					v.Beam.LightEmission = v.Beam.LightEmission - 0.1
				end
			end)
			spawn(function()
				for i = 1,2 do
					wait()
					v.Beam.CurveSize0 = v.Beam.CurveSize0 + 1
				end
			end)
			spawn(function()
				for i = 1,10 do
					v.Beam.CurveSize1 = v.Beam.CurveSize1 + 1
				end
			end)
		end
	end
	w.C0 = w.C0 *CFrame.Angles(0, math.rad(90), 0)
	w.C0 = w.C0 *CFrame.new(.65, .17, .23)
	workspace.Debris:Fire(ball,1)
	spawn(function()
		wait(0.5)
			
	for i,v in pairs(ball:GetChildren()) do
		if v.Name == "KamuiPart" and v:FindFirstChild("Beam") then
			spawn(function()
				for i = 1,10 do
					wait()
					v.Beam.LightEmission = v.Beam.LightEmission + 0.1
				end
			end)
			spawn(function()
				for i = 1,2 do
					wait()
					v.Beam.CurveSize0 = v.Beam.CurveSize0 - 1
				end
			end)
			spawn(function()
				for i = 1,10 do
					v.Beam.CurveSize1 = v.Beam.CurveSize1 - 1
				end
			end)
		end
	end
	
	end)
		
	spawn(function()
		while ball do
			game:GetService("TweenService"):Create(w, TweenInfo.new(.2, Enum.EasingStyle.Linear, Enum.EasingDirection.Out), {C1 = w.C1 *CFrame.Angles(math.rad(35), 0, 0)}):Play()
			wait(.2)
		end
	end)
	
	wait(.3)
	local BH1 = script.Vortex:Clone()
	BH1.Parent = workspace
	BH1.CFrame = p.Character.Torso.CFrame
	BH1.VortextPE.Enabled = true
	local BH2 = script.Vortex:Clone()
	BH2.Parent = workspace
	BH2.CFrame = cf
	BH2.VortextPE.Enabled = true
	spawn(function()
		wait(3)
		BH1.VortextPE.Enabled = false
		BH2.VortextPE.Enabled = false
	end)
	p.Character.Torso.CFrame = cf
	p.Chakra.Value = p.Chakra.Value + chakracost
	p.Character.Humanoid.Health = hp
	
	end
end)