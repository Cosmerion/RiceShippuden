local char = script.Parent
while not char do
	char = script.Parent
	task.wait()
end

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")

local Debris = game:GetService("Debris")

local plr = Players:GetPlayerFromCharacter(char)

-- IMPORTANT: use WaitForChild so the script doesn't get stuck with nil remotes
local Remotes = ReplicatedStorage:WaitForChild("Remotes")
local FX = Remotes:WaitForChild("JutsuFX")
local FXFolder = ReplicatedStorage:WaitForChild("JutsuFXFolder")
local JutsuFXFolder = FXFolder

local BezierCurveModule = require(ReplicatedStorage:WaitForChild("Modules"):WaitForChild("BezierCurve"))


local function vfxEmit(arg1)
	for _, v_upvr in arg1:GetDescendants() do
		if v_upvr:IsA("ParticleEmitter") then
			if v_upvr:GetAttribute("EmitDelay") and 0 < v_upvr:GetAttribute("EmitDelay") then
				task.delay(v_upvr:GetAttribute("EmitDelay"), function()
					v_upvr:Emit(v_upvr:GetAttribute("EmitCount"))
				end)
			end
			if v_upvr:GetAttribute("EmitDuration") and 0 < v_upvr:GetAttribute("EmitDuration") then
				v_upvr.Enabled = true
				task.delay(v_upvr:GetAttribute("EmitDuration"), function()
					v_upvr.Enabled = false
				end)
			end
			if v_upvr:GetAttribute("EmitCount") then
				v_upvr:Emit(v_upvr:GetAttribute("EmitCount"))
			end
		end
	end
end


local function SubOld(character)
	if not character or not character.Parent then return end
	local hrp = character:FindFirstChild("HumanoidRootPart")
	if not hrp then return end

	local log = game:GetService("ReplicatedStorage"):FindFirstChild("Log")
	if not log then return end

	local v_clone = log:Clone()
	v_clone.Parent = workspace:FindFirstChild("Debris") or workspace
	-- match old behavior: try to set collision group on the basepart / descendants
	pcall(function()
		if v_clone:IsA("BasePart") then
			v_clone.CollisionGroup = "Debris"
		end
	end)
	for _, d in pairs(v_clone:GetDescendants()) do
		if d:IsA("BasePart") then
			pcall(function()
				d.CollisionGroup = "Debris"
			end)
		end
	end

	v_clone.CFrame = hrp.CFrame * CFrame.Angles(math.random(-360, 360), math.random(-360, 360), math.random(-360, 360))
	Debris:AddItem(v_clone, 5)

	local v_bodyvelocity = Instance.new("BodyVelocity")
	v_bodyvelocity.MaxForce = Vector3.new(1000000, 1000000, 1000000)
	local v_random = math.random(-3, 3)
	v_bodyvelocity.Velocity = hrp.CFrame.UpVector * 3 + Vector3.new(v_random, 0, math.random(-3, 3))
	v_bodyvelocity.Parent = v_clone

	for _, v363 in pairs(v_clone:GetDescendants()) do
		if v363:IsA("ParticleEmitter") then
			local c = v363:GetAttribute("EmitCount")
			if c then
				v363:Emit(c)
			end
		end
	end

	if v_clone:FindFirstChild("Poof") and v_clone.Poof:IsA("Sound") then
		v_clone.Poof:Play()
	end
	if v_clone:FindFirstChild("switch") and v_clone.switch:IsA("Sound") then
		v_clone.switch:Play()
	end

	task.wait(0.5)
	if v_bodyvelocity and v_bodyvelocity.Parent then
		v_bodyvelocity:Destroy()
	end
	task.wait(0.5)

	-- old tween fade
	TweenService:Create(v_clone, TweenInfo.new(0.5, Enum.EasingStyle.Quart, Enum.EasingDirection.InOut), {
		Transparency = 1
	}):Play()
end

local v_u1 = vfxEmit


game.ReplicatedStorage.CreateDebree.OnClientEvent:Connect(function(args)
	if (args.amountofdebree > 0) then
		for i = 1,args.amountofdebree do
			local RNG = Random.new()
			local debree_part_instance 	= game.ReplicatedStorage.Debree:Clone();
			game.Debris:AddItem(debree_part_instance,4);
			debree_part_instance.Size 	= Vector3.new(math.random(3,6),math.random(3,6),math.random(3,6));
			debree_part_instance.Parent = workspace.Effects;
			debree_part_instance.CFrame = args.debreeposition * CFrame.new(0,5,0);
			debree_part_instance.Orientation = Vector3.new(RNG:NextNumber(-20,20),RNG:NextNumber(-10,10),RNG:NextNumber(-30,20)) 
			debree_part_instance:FindFirstChildOfClass("ParticleEmitter").Color = ColorSequence.new(args.debreecolor,args.debreecolor);
			debree_part_instance.CanCollide = false
			debree_part_instance.Material   = args.debreematerial;
			debree_part_instance.Color      = args.debreecolor;
			debree_part_instance.Massless   = true;		

			local LightningSmashEffect1 = game.ReplicatedStorage.LightningSmashEffect1:Clone();
			LightningSmashEffect1.Parent = workspace.Effects;
			LightningSmashEffect1.CFrame = args.debreeposition;
			LightningSmashEffect1.CanCollide = false;
			LightningSmashEffect1.Anchored = true;
			game.Debris:AddItem(LightningSmashEffect1,2.5);
			game.TweenService:Create(LightningSmashEffect1,TweenInfo.new(.4,Enum.EasingStyle.Quad,Enum.EasingDirection.Out,0,false,0),{
				Transparency = 1;
				Size = Vector3.new(80, 1.643, 80)
			}):Play();

			local BodyVelocity 	  = Instance.new("BodyVelocity",debree_part_instance);
			BodyVelocity.Velocity = Vector3.new(RNG:NextNumber(-20,20),math.random(60,80),RNG:NextNumber(-30,20));
			BodyVelocity.MaxForce = Vector3.new(20000,90000,20000);
			TweenService:Create(debree_part_instance,TweenInfo.new(1,Enum.EasingStyle.Sine,Enum.EasingDirection.In,0,false,0),{
				Orientation = Vector3.new(RNG:NextNumber(20,40),RNG:NextNumber(80,150),RNG:NextNumber(30,60)); 
			}):Play();
			game.Debris:AddItem(BodyVelocity,.4);
			local touch
			touch = debree_part_instance.Touched:Connect(function(hit)
				if (debree_part_instance:FindFirstChildOfClass("BodyVelocity") == nil and hit ~= debree_part_instance and hit.Transparency <= 0 and hit.Parent ~= workspace.Effects and hit.Parent.Parent ~= workspace.Effects) then
					touch:Disconnect();
					print(hit.Name)
					debree_part_instance:FindFirstChildOfClass("ParticleEmitter"):Emit(10);
					debree_part_instance.Anchored = true;
					debree_part_instance.Transparency = 1;
					debree_part_instance.CanCollide = false;
					local crumble = game.ReplicatedStorage.Crumble:Clone();
					crumble:Play();
				end;
			end);
		end;
	end;
end);

game.ReplicatedStorage.CreateLightning.OnClientEvent:Connect(function(args)
	if (args.Start ~= nil and args.End ~= nil and args.numberofparts ~= nil) then
		local Lightning = Instance.new("Folder",workspace.Effects)
		Lightning.Name = "Lightning"
		game.Debris:AddItem(Lightning,2)
		local lastcf = args.Start
		local Distance = (args.Start-args.End).Magnitude/args.numberofparts 

		for i = 1,args.numberofparts  do
			local x,y,z = math.random(-2,2)*5,math.random(-2,2)*5,math.random(-2,2)*5
			if i == args.numberofparts  then
				x = 0
				y = 0
				z = 0
			end
			local newcframe = CFrame.new(lastcf,args.End+Vector3.new(x,y,z))*CFrame.new(0,0,-Distance)
			local newdisance = (lastcf-newcframe.p).Magnitude
			local Part = Instance.new("Part")
			Part.Material = Enum.Material.Neon
			Part.Color = Color3.fromRGB(110, 153, 202)
			Part.TopSurface = Enum.SurfaceType.SmoothNoOutlines
			Part.BottomSurface = Enum.SurfaceType.SmoothNoOutlines
			Part.CanCollide = false
			Part.Anchored = true
			Part.CastShadow =false	
			Part.Size = Vector3.new(.8,.8,newdisance)
			Part.CFrame = CFrame.new(lastcf,newcframe.p)*CFrame.new(0,0,-newdisance/2)
			Part.Parent = Lightning
			game.TweenService:Create(Part,TweenInfo.new(.4,Enum.EasingStyle.Linear,Enum.EasingDirection.Out,0,false,0),{Size = Vector3.new(0,0,newdisance)}):Play()
			game.TweenService:Create(Part,TweenInfo.new(.02,Enum.EasingStyle.Linear,Enum.EasingDirection.Out,4,true,0),{Transparency = 1}):Play()
			game.Debris:AddItem(Part,.4)
			lastcf = newcframe.p

			local s1 = Instance.new("Sound",Part)
			s1.SoundId = "rbxassetid://4086007775";
			s1.Volume = 0.2;
			s1.PlaybackSpeed = 1.25
			s1:Play();
		end;
	end;
end);

game.ReplicatedStorage.neweffects.remote.OnClientEvent:connect(function(effect, args)
	local runservice = game:GetService("RunService")
	local repstorage = game:GetService("ReplicatedStorage")
	local function scalemodel(model,scale)
		local PrimaryPart = model.PrimaryPart
		if PrimaryPart ~= nil then
			local PrimaryPartCFrame = model:GetPrimaryPartCFrame()
			for _,object in pairs(model:GetDescendants()) do
				if object:IsA('BasePart') then	
					object.Size = object.Size*scale
					local distance = (object.Position - PrimaryPartCFrame.p)
					local rotation = (object.CFrame - object.Position)
					object.CFrame = (CFrame.new(PrimaryPartCFrame.p + distance*scale) * rotation)
				end
			end
		end
	end
	if effect == "headhunterexe" then
		local v31 = args[1]
		local v32 = repstorage.neweffects.headhunter.exepart:Clone()
		v32.headattach.Parent = v31.Head
		v32.Weld.Part0 = v31.Torso
		v32.Parent = v31
		v32.Sound.PlaybackSpeed = math.random(70, 80) / 100
		v32.Sound:Play()
		v32.attach.boom1:Emit(5)
		v32.attach.boom2:Emit(5)
		v32.attach.boom3:Emit(5)
		return
	end
	
	
	
	
	
	if effect == "finalm2" then
		if args[1] == nil then
			return
		end
		if args[1]:FindFirstChild("HumanoidRootPart") == nil then
			return
		end

		local hrp = args[1].HumanoidRootPart
		local Debris = game:GetService("Debris")

		local v_clone = repstorage.neweffects.finalm2.VFX:Clone()
		v_clone.Parent = workspace
		if v_clone:FindFirstChild("ManualWeld") then
			v_clone.ManualWeld.Part1 = hrp
		end
		Debris:AddItem(v_clone, 5)

		local mv1 = repstorage.neweffects.finalm2.MV1:Clone()
		mv1.Parent = workspace
		mv1:SetPrimaryPartCFrame(
			hrp.CFrame
				* CFrame.new(0, -1.087, -0.333)
				* CFrame.Angles(0.6981317007977318, 0, 0)
		)
		Debris:AddItem(mv1, 4)

		local mv2 = repstorage.neweffects.finalm2.MV2:Clone()
		mv2.Parent = workspace
		mv2:SetPrimaryPartCFrame(
			hrp.CFrame
				* CFrame.new(0, -1.087, -0.333)
				* CFrame.Angles(0.6981317007977318, 0, 0)
		)
		Debris:AddItem(mv2, 4)

		if v_clone:FindFirstChild("hit (1)") then v_clone["hit (1)"]:Play() end
		if v_clone:FindFirstChild("hi2") then v_clone.hi2:Play() end

		for _, p in ipairs(v_clone:GetDescendants()) do
			if p:IsA("ParticleEmitter") then
				p:Emit(p:GetAttribute("EmitCount") or 10)
			end
		end

		task.wait()

		for _, mp in ipairs(mv1:GetDescendants()) do
			if mp:IsA("MeshPart") then
				if mp:FindFirstChild("Weld") then
					mp.Weld:Destroy()
				end
				mp.Anchored = true
			end
		end

		task.spawn(function()
			for i = 1, 2 do
				task.spawn(function()
					local ti = TweenInfo.new(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out)
					if mv1:FindFirstChild("FF") and mv1:FindFirstChild("SF")
						and mv1.FF:FindFirstChild("e" .. i)
						and mv1.SF:FindFirstChild("e" .. i) then
						TweenService:Create(mv1.FF["e" .. i], ti, {
							CFrame = mv1.SF["e" .. i].CFrame,
							Size = mv1.SF["e" .. i].Size
						}):Play()
					end
				end)
			end

			task.wait(0.1)

			for i = 1, 2 do
				task.spawn(function()
					local ti = TweenInfo.new(0.5, Enum.EasingStyle.Quart, Enum.EasingDirection.Out)
					if mv1:FindFirstChild("FF") and mv1:FindFirstChild("EF")
						and mv1.FF:FindFirstChild("e" .. i)
						and mv1.EF:FindFirstChild("e" .. i) then
						TweenService:Create(mv1.FF["e" .. i], ti, {
							CFrame = mv1.EF["e" .. i].CFrame,
							Size = mv1.EF["e" .. i].Size,
							Transparency = 1
						}):Play()
					end
				end)
			end
		end)

		for _, mp in ipairs(mv2:GetDescendants()) do
			if mp:IsA("MeshPart") then
				if mp:FindFirstChild("Weld") then
					mp.Weld:Destroy()
				end
				mp.Anchored = true
			end
		end

		task.spawn(function()
			for i = 1, 3 do
				task.spawn(function()
					local ti = TweenInfo.new(0.07, Enum.EasingStyle.Linear, Enum.EasingDirection.Out)
					if mv2:FindFirstChild("FF") and mv2:FindFirstChild("SF")
						and mv2.FF:FindFirstChild("e" .. i)
						and mv2.SF:FindFirstChild("e" .. i) then
						TweenService:Create(mv2.FF["e" .. i], ti, {
							CFrame = mv2.SF["e" .. i].CFrame,
							Size = mv2.SF["e" .. i].Size
						}):Play()
					end
				end)
			end

			task.wait(0.07)

			for i = 1, 3 do
				task.spawn(function()
					local ti = TweenInfo.new(math.random(15, 20) / 100, Enum.EasingStyle.Quart, Enum.EasingDirection.Out)
					if mv2:FindFirstChild("FF") and mv2:FindFirstChild("EF")
						and mv2.FF:FindFirstChild("e" .. i)
						and mv2.EF:FindFirstChild("e" .. i) then
						TweenService:Create(mv2.FF["e" .. i], ti, {
							CFrame = mv2.EF["e" .. i].CFrame,
							Size = mv2.EF["e" .. i].Size,
							Transparency = 1
						}):Play()
					end
				end)
			end
		end)
	end

	if effect == "headhunter" then
		local v33 = args[1]
		local v34 = repstorage.neweffects.headhunter.headhunterpart:Clone()
		v34.Weld.Part0 = v33.HumanoidRootPart
		v34.Parent = workspace.Effects
		v34.earthsound1:Play()
		v34.earthsound2:Play()
		_G.AddItem(v34, 20)
		local u3 = 0
		local u4 = nil
		local u5 = 0
		local u6 = tick()
		local u7 = v33.HumanoidRootPart.Position
		local u8 = nil
		local u9 = 0
		u4 = runservice.RenderStepped:Connect(function()
			if v33 and v33.Parent ~= nil then
				if u3 == 0 then
					if v33:FindFirstChild("Effects") and v33:FindFirstChild("Effects"):FindFirstChild("Stunned") then
						v34:Destroy()
						u4:Disconnect()
						return
					end
					if tick() - u5 >= 0.085 then
						u5 = tick()
						local v35 = v34.CFrame * CFrame.Angles(0, math.rad(math.random(-360, 360)), 0)
						local v36 = repstorage.neweffects.headhunter.crater:Clone()
						scalemodel(v36, 0.5)
						v36:SetPrimaryPartCFrame(v35)
						local v37 = RaycastParams.new()
						v37.FilterType = Enum.RaycastFilterType.Include
						v37.FilterDescendantsInstances = { workspace.Map }
						v37.IgnoreWater = true
						local v38 = workspace:Raycast(v33.HumanoidRootPart.Position, Vector3.new(0, -3.5, 0), v37)
						if v38 and v38.Instance.Material == Enum.Material.Slate then
							for v39, v40 in pairs(v36:GetChildren()) do
								v40.Color = v38.Instance.Color
							end
							for v41, v42 in pairs(v34:GetDescendants()) do
								if v42:IsA("ParticleEmitter") then
									v42.Color = ColorSequence.new(v38.Instance.Color)
								end
							end
						else
							for v43, v44 in pairs(v34:GetDescendants()) do
								if v44:IsA("ParticleEmitter") then
									v44.Color = ColorSequence.new(Color3.fromRGB(139, 92, 69))
								end
							end
						end
						v36.Parent = workspace.Effects
						_G.AddItem(v36, 10)
						task.spawn(function()
							for v45 = 1, 25 do
								scalemodel(v36, 1.04)
								v36:SetPrimaryPartCFrame(v35)
								task.wait()
							end
							for v46 = 1, 25 do
								scalemodel(v36, 1.02)
								v36:SetPrimaryPartCFrame(v35 * CFrame.new(0, -v46 / 12.5, 0))
								task.wait()
							end
							if v36 then
								v36:Destroy()
							end
						end)()
					end
					if tick() - u6 >= 1 then
						u3 = 1
						u7 = v33.HumanoidRootPart.Position
						v34.attach.earth1.Enabled = false
						v34.earth1.Enabled = false
						v34.earth2.Enabled = false
						v34.rocks1.Enabled = false
						v34.rocks2.Enabled = false
						v34.attach.underearth1.Enabled = true
						v34.attach.underearth2.Enabled = true
						v34.attach.underrocks1.Enabled = true
						v34.earthsound2:Stop()
						v34.passivesound:Play()
						return
					end
				elseif u3 == 1 then
					if (v33.HumanoidRootPart.Position - u7).magnitude >= 0.25 then
						u7 = v33.HumanoidRootPart.Position
						local v47 = RaycastParams.new()
						v47.FilterType = Enum.RaycastFilterType.Include
						v47.FilterDescendantsInstances = { workspace.Map }
						v47.IgnoreWater = true
						local v48 = workspace:Raycast(v33.HumanoidRootPart.Position, Vector3.new(0, -3.5, 0), v47)
						if v48 then
							local v49 = repstorage.neweffects.headhunter.line:Clone()
							scalemodel(v49, 0.85)
							v49:SetPrimaryPartCFrame(v34.CFrame)
							v49.rock1.CFrame = v49.rock1.CFrame * CFrame.Angles(math.rad(math.random(-360, 360)), math.rad(math.random(-360, 360)), math.rad(math.random(-360, 360)))
							v49.rock2.CFrame = v49.rock2.CFrame * CFrame.Angles(math.rad(math.random(-360, 360)), math.rad(math.random(-360, 360)), math.rad(math.random(-360, 360)))
							if v48.Instance.Material == Enum.Material.Slate then
								v49.rock1.Color = v48.Instance.Color
								v49.rock2.Color = v48.Instance.Color
								for v50, v51 in pairs(v34:GetDescendants()) do
									if v51:IsA("ParticleEmitter") then
										v51.Color = ColorSequence.new(v48.Instance.Color)
									end
								end
							else
								for v52, v53 in pairs(v34:GetDescendants()) do
									if v53:IsA("ParticleEmitter") then
										v53.Color = ColorSequence.new(Color3.fromRGB(139, 92, 69))
									end
								end
							end
							v49.Parent = workspace.Effects
							game.Debris:AddItem(v49, 5)
						end
					end
					if v33:FindFirstChild("headhuntertarget") then
						u3 = 2
						u6 = tick()
						u8 = v33:FindFirstChild("headhuntertarget").Value
						v34.attach.underearth1.Enabled = false
						v34.attach.underearth2.Enabled = false
						v34.attach.underrocks1.Enabled = false
						v34.passivesound:Stop()
						v34.attach.earth1.Enabled = true
						v34.earth1.Enabled = true
						v34.earth2.Enabled = true
						v34.rocks1.Enabled = true
						v34.rocks2.Enabled = true
						v34.attach.boom1:Emit(3)
						v34.attach.boom2:Emit(3)
						v34.attach.boom3:Emit(3)
						v34.boom1:Emit(35)
						v34.boom2:Emit(35)
						v34.boomsound:Play()
						v34.earthsound1:Play()
						v34.earthsound2:Play()
						return
					end
				elseif u3 == 2 then
					if tick() - u5 >= 0.085 then
						u5 = tick()
						local v54 = v34.CFrame * CFrame.Angles(0, math.rad(math.random(-360, 360)), 0)
						local v55 = repstorage.neweffects.headhunter.crater:Clone()
						scalemodel(v55, 0.5)
						v55:SetPrimaryPartCFrame(v54)
						local v56 = RaycastParams.new()
						v56.FilterType = Enum.RaycastFilterType.Include
						v56.FilterDescendantsInstances = { workspace.Map }
						v56.IgnoreWater = true
						local v57 = workspace:Raycast(v33.HumanoidRootPart.Position, Vector3.new(0, -3.5, 0), v56)
						if v57 and v57.Instance.Material == Enum.Material.Slate then
							for v58, v59 in pairs(v55:GetChildren()) do
								v59.Color = v57.Instance.Color
							end
							for v60, v61 in pairs(v34:GetDescendants()) do
								if v61:IsA("ParticleEmitter") then
									v61.Color = ColorSequence.new(v57.Instance.Color)
								end
							end
						else
							for v62, v63 in pairs(v34:GetDescendants()) do
								if v63:IsA("ParticleEmitter") then
									v63.Color = ColorSequence.new(Color3.fromRGB(139, 92, 69))
								end
							end
						end
						v55.Parent = workspace.Effects
						_G.AddItem(v55, 10)
						task.spawn(function()
							for v64 = 1, 25 do
								scalemodel(v55, 1.04)
								v55:SetPrimaryPartCFrame(v54)
								task.wait()
							end
							for v65 = 1, 25 do
								scalemodel(v55, 1.02)
								v55:SetPrimaryPartCFrame(v54 * CFrame.new(0, -v65 / 12.5, 0))
								task.wait()
							end
							if v55 then
								v55:Destroy()
							end
						end)()
					end
					if not (tick() - u6 <= 1.56) then
						v34.attach.earth1.Enabled = false
						v34.earth1.Enabled = false
						v34.earth2.Enabled = false
						v34.rocks1.Enabled = false
						v34.rocks2.Enabled = false
						v34.earthsound2:Stop()
						u4:Disconnect()
						return
					end
					if u8 and u8.Parent ~= nil and u8:FindFirstChild("HumanoidRootPart") and tick() - u9 >= 0.085 then
						u9 = tick()
						local v66 = u8.HumanoidRootPart.CFrame * CFrame.new(0, -2.75, 0) * CFrame.Angles(0, math.rad(math.random(-360, 360)), 0)
						local v67 = repstorage.neweffects.headhunter.crater:Clone()
						scalemodel(v67, 0.2)
						v67:SetPrimaryPartCFrame(v66)
						local v68 = RaycastParams.new()
						v68.FilterType = Enum.RaycastFilterType.Include
						v68.FilterDescendantsInstances = { workspace.Map }
						v68.IgnoreWater = true
						local v69 = workspace:Raycast(u8.HumanoidRootPart.Position, Vector3.new(0, -3.5, 0), v68)
						if v69 and v69.Instance.Material == Enum.Material.Slate then
							for v70, v71 in pairs(v67:GetChildren()) do
								v71.Color = v69.Instance.Color
							end
						end
						v67.Parent = workspace.Effects
						task.spawn(function()
							for v72 = 1, 25 do
								scalemodel(v67, 1.04)
								v67:SetPrimaryPartCFrame(v66)
								if tick() - u6 > 1.56 then
									break
								end
								task.wait()
							end
							for v73 = 1, 25 do
								scalemodel(v67, 1.02)
								v67:SetPrimaryPartCFrame(v66 * CFrame.new(0, -v73 / 35, 0))
								if tick() - u6 > 1.56 then
									break
								end
								task.wait()
							end
							if tick() - u6 > 1.56 then
								task.wait(2.3400000000000003)
							end
							if v67 then
								v67:Destroy()
							end
						end)()
						return
					end
				end
			else
				if v34 and v34.Parent ~= nil then
					v34:Destroy()
				end
				u4:Disconnect()
			end
		end)
		return
	end
	if effect == "camocloth" then
		local v74 = args[1]
		local v75 = args[2]
		local v76 = repstorage.neweffects.camocloth:Clone()
		v76.CFrame = v74["Right Arm"].CFrame * CFrame.new(0, -1, 0)
		if v75 and v75.Parent ~= nil then
			v76.Material = v75.Material
			v76.Color = v75.Color
		end
		v76.Parent = workspace.Effects
		_G.AddItem(v76, 10)
		local u10 = 0
		local u11 = tick()
		local u12 = args[3]
		local u13 = nil
		u13 = runservice.RenderStepped:connect(function()
			if v75 and v75.Parent ~= nil then
				v76.Material = v75.Material
				v76.Color = v75.Color
			end
			if u10 == 0 then
				v76.CFrame = v74["Right Arm"].CFrame * CFrame.new(0, -1, 0)
				if tick() - u11 >= 0.2 then
					u10 = 1
					v76.Transparency = 0
					v76.clothsound.PlaybackSpeed = math.random(70, 85) / 100
					v76.clothsound:Play()
					return
				end
			elseif u10 == 1 then
				v76.CFrame = v76.CFrame:Lerp(u12 * CFrame.new(0, 0, -10), 0.05)
				if tick() - u11 >= 1.1 then
					u10 = 2
					local v77 = Instance.new("Sound")
					v77.SoundId = "rbxassetid://147722098"
					v77.Volume = 0.5
					v77.PlaybackSpeed = 1.2
					v77.RollOffMaxDistance = 50
					v77.Parent = v74.HumanoidRootPart
					v77:Play()
					_G.AddItem(v77, 3)
					v76.beam1.Enabled = true
					v76.beam2.Enabled = true
					v76.beam3.Enabled = true
					v76.beam4.Enabled = true
					v76.attach1.aura1.Enabled = true
					v76.attach1.aura2.Enabled = true
					v76.attach2.aura1.Enabled = true
					v76.attach2.aura2.Enabled = true
					v76.attach3.aura1.Enabled = true
					v76.attach3.aura2.Enabled = true
					v76.attach4.aura1.Enabled = true
					v76.attach4.aura2.Enabled = true
					v76.attach1.boom1:Emit(5)
					v76.attach1.boom2:Emit(5)
					v76.attach2.boom1:Emit(5)
					v76.attach2.boom2:Emit(5)
					v76.attach3.boom1:Emit(5)
					v76.attach3.boom2:Emit(5)
					v76.attach4.boom1:Emit(5)
					v76.attach4.boom2:Emit(5)
					return
				end
			elseif u10 == 2 then
				v76.CFrame = v76.CFrame:Lerp(u12, 0.07)
				v76.attach1B.WorldPosition = (u12 * CFrame.new(v76.attach1.Position.X, v76.attach1.Position.Y, v76.attach1.Position.Z)).Position
				v76.attach2B.WorldPosition = (u12 * CFrame.new(v76.attach2.Position.X, v76.attach2.Position.Y, v76.attach2.Position.Z)).Position
				v76.attach3B.WorldPosition = (u12 * CFrame.new(v76.attach3.Position.X, v76.attach3.Position.Y, v76.attach3.Position.Z)).Position
				v76.attach4B.WorldPosition = (u12 * CFrame.new(v76.attach4.Position.X, v76.attach4.Position.Y, v76.attach4.Position.Z)).Position
				if tick() - u11 >= 1.9 then
					v76.Transparency = 1
					v76.insound.PlaybackSpeed = math.random(120, 130) / 100
					v76.insound:Play()
					v76.beam1.Enabled = false
					v76.beam2.Enabled = false
					v76.beam3.Enabled = false
					v76.beam4.Enabled = false
					v76.attach1.aura1.Enabled = false
					v76.attach1.aura2.Enabled = false
					v76.attach2.aura1.Enabled = false
					v76.attach2.aura2.Enabled = false
					v76.attach3.aura1.Enabled = false
					v76.attach3.aura2.Enabled = false
					v76.attach4.aura1.Enabled = false
					v76.attach4.aura2.Enabled = false
					v76.centerattach.boom1:Emit(3)
					v76.centerattach.boom2:Emit(3)
					u13:Disconnect()
				end
			end
		end)
		return
	end
	if effect == "atomicbegin" then
		if not args[1] or not args[1]:FindFirstChild("HumanoidRootPart") then return end

		local repstorage = game:GetService("ReplicatedStorage")
		local atomicFolder = repstorage:WaitForChild("TempAssets"):WaitForChild("Atomic Dismantling")

		local fx = atomicFolder:WaitForChild("vfxcreate"):Clone()
		fx.Parent = workspace:FindFirstChild("Effects") or workspace
		fx.CFrame = args[1].HumanoidRootPart.CFrame * CFrame.new(0, 0, -5.85)
		game.Debris:AddItem(fx, 2)

		for _, d in ipairs(fx:GetDescendants()) do
			if d:IsA("ParticleEmitter") then
				d:Emit(d:GetAttribute("EmitCount") or 0)
			end
		end
		return
	end

	if effect == "atomicwave" then
		if not args[1] or not args[1]:FindFirstChild("HumanoidRootPart") then return end

		local repstorage = game:GetService("ReplicatedStorage")
		local atomicFolder = repstorage:WaitForChild("TempAssets"):WaitForChild("Atomic Dismantling")

		local fx = atomicFolder:WaitForChild("vfxwave"):Clone()
		fx.Parent = workspace:FindFirstChild("Effects") or workspace
		fx.CFrame = args[1].HumanoidRootPart.CFrame * CFrame.new(0, 0, -3.85)
		game.Debris:AddItem(fx, 2)

		for _, d in ipairs(fx:GetDescendants()) do
			if d:IsA("ParticleEmitter") then
				d:Emit(d:GetAttribute("EmitCount") or 0)
			end
		end
		return
	end

	if effect == "atomicboom" then
		if not args[1] or not args[1]:FindFirstChild("HumanoidRootPart") then return end

		local repstorage = game:GetService("ReplicatedStorage")
		local atomicFolder = repstorage:WaitForChild("TempAssets"):WaitForChild("Atomic Dismantling")

		local fx = atomicFolder:WaitForChild("vfxboom"):Clone()
		fx.Parent = workspace:FindFirstChild("Effects") or workspace
		fx.CFrame = args[1].HumanoidRootPart.CFrame * CFrame.new(0, 0, -5.85)
		game.Debris:AddItem(fx, 2)

		for _, d in ipairs(fx:GetDescendants()) do
			if d:IsA("ParticleEmitter") then
				d:Emit(d:GetAttribute("EmitCount") or 0)
			end
		end
		return
	end

	if effect == "atomicball" then
		if not args[1] or not args[1]:FindFirstChild("HumanoidRootPart") then return end
		if not args[2] then return end

		local repstorage = game:GetService("ReplicatedStorage")
		local atomicFolder = repstorage:WaitForChild("TempAssets"):WaitForChild("Atomic Dismantling")

		local fx = atomicFolder:WaitForChild("explodingball"):Clone()
		fx.Parent = workspace:FindFirstChild("Effects") or workspace
		fx.CFrame = args[2]
		game.Debris:AddItem(fx, 2)

		for _, d in ipairs(fx:GetDescendants()) do
			if d:IsA("ParticleEmitter") then
				d:Emit(d:GetAttribute("EmitCount") or 0)
			end
		end
		return
	end

	if effect == "atomiccube" then
		if not args[1] or not args[1]:FindFirstChild("HumanoidRootPart") then return end
		if not args[2] or not args[2].Parent then return end

		local RunService = game:GetService("RunService")
		local t0 = tick()
		local con
		con = RunService.RenderStepped:Connect(function(dt)
			if args[2] and args[2].Parent then
				local r1 = math.rad(160 * dt)
				local r2 = math.rad(240 * dt)
				local r3 = math.rad(80 * dt)
				pcall(function()
					args[2]:SetPrimaryPartCFrame(args[2]:GetPrimaryPartCFrame() * CFrame.Angles(r1, r2, r3))
				end)
				if tick() - t0 > 0.25 then
					con:Disconnect()
					args[2]:Destroy()
				end
			else
				if con then con:Disconnect() end
			end
		end)
		return
	end

	if effect == "atomicexplodecube" then
		if not args[1] or not args[1]:FindFirstChild("HumanoidRootPart") then return end
		if not args[2] then return end

		local repstorage = game:GetService("ReplicatedStorage")
		local TweenService = game:GetService("TweenService")
		local RunService = game:GetService("RunService")
		local atomicFolder = repstorage:WaitForChild("TempAssets"):WaitForChild("Atomic Dismantling")

		local cube = atomicFolder:WaitForChild("explodingparticlecube"):Clone()
		cube.Parent = workspace:FindFirstChild("Projectiles") or workspace
		pcall(function() cube:PivotTo(args[2]) end)

		task.spawn(function()
			local t0 = tick()
			local con
			con = RunService.RenderStepped:Connect(function(dt)
				if cube and cube.Parent then
					local r1 = math.rad(160 * dt)
					local r2 = math.rad(240 * dt)
					local r3 = math.rad(80 * dt)
					pcall(function()
						cube:SetPrimaryPartCFrame(cube:GetPrimaryPartCFrame() * CFrame.Angles(r1, r2, r3))
					end)
					if tick() - t0 > 1 then
						con:Disconnect()
					end
				else
					if con then con:Disconnect() end
				end
			end)
		end)

		task.wait(1.35)
		for _, d in ipairs(cube:GetDescendants()) do
			if d:IsA("BasePart") then
				TweenService:Create(d, TweenInfo.new(1, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { Transparency = 0 }):Play()
			elseif d:IsA("ParticleEmitter") then
				d.Enabled = false
			end
		end

		local boom2 = atomicFolder:WaitForChild("vfxboom2"):Clone()
		boom2.Parent = workspace:FindFirstChild("Effects") or workspace
		boom2.CFrame = args[2]
		game.Debris:AddItem(boom2, 6)
		for _, d in ipairs(boom2:GetDescendants()) do
			if d:IsA("ParticleEmitter") then
				d:Emit(d:GetAttribute("EmitCount") or 0)
			end
		end

		task.wait(2)
		for _, d in ipairs(cube:GetDescendants()) do
			if d:IsA("BasePart") and d.Name == "base" then
				TweenService:Create(d, TweenInfo.new(1, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { Transparency = 0.93 }):Play()
			elseif d:IsA("ParticleEmitter") then
				d.Enabled = true
			end
		end

		task.wait(2)
		for _, d in ipairs(cube:GetDescendants()) do
			if d:IsA("BasePart") then
				TweenService:Create(d, TweenInfo.new(1, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { Transparency = 1 }):Play()
			elseif d:IsA("ParticleEmitter") then
				d.Enabled = false
			end
		end

		game.Debris:AddItem(cube, 2)
		return
	end
	if effect == "jamseal" then
		local v78 = args[1]
		local v79 = game.ReplicatedStorage.neweffects.jamseal:Clone()
		v79.Weld.Part0 = v78.Torso
		v79.Parent = v78
		_G.AddItem(v79, 300)
		v79.Sound1.PlaybackSpeed = math.random(295, 305) / 100
		v79.Sound1:Play()
		v79.Sound2.PlaybackSpeed = math.random(95, 105) / 100
		v79.Sound2:Play()
		v79.Sound3.PlaybackSpeed = math.random(295, 305) / 100
		v79.Sound3:Play()
		local u14 = v78.Torso.Changed:connect(function(p12)
			if p12 == "Transparency" then
				if not (v78.Torso.Transparency > 0) then
					v79.Decal.Transparency = 0
					v79.attach.aura1.Enabled = true
					v79.attach.aura2.Enabled = true
					v79.shock.Enabled = true
					return
				end
			else
				return
			end
			v79.Decal.Transparency = 1
			v79.attach.aura1.Enabled = false
			v79.attach.aura2.Enabled = false
			v79.shock.Enabled = false
		end)
		task.spawn(function()
			task.wait(0.25)
			v79.attach.boom1.Enabled = false
			v79.attach.boom2.Enabled = false
			v79.attach.boom3.Enabled = false
			task.wait(299.75)
			u14:Disconnect()
		end)()
		return
	end
	if effect == "flamingpillars" then
		if not args or not args[1] then return end
		local char = args[1]
		local hrp = char:FindFirstChild("HumanoidRootPart")
		local hum = char:FindFirstChildOfClass("Humanoid")
		if not hrp or not hum then return end

		local ReplicatedStorage = game:GetService("ReplicatedStorage")
		local Debris = game:GetService("Debris")
		local RunService = game:GetService("RunService")

		local folder = ReplicatedStorage:WaitForChild("TempAssets"):WaitForChild("Flaming Pillars")
		local debrisFolder = workspace:FindFirstChild("Debris") or workspace
		local effectsFolder = workspace:FindFirstChild("Effects") or workspace

		local function enableAll(m)
			for _,d in ipairs(m:GetDescendants()) do
				if d:IsA("ParticleEmitter") or d:IsA("Beam") then
					d.Enabled = true
				end
			end
		end

		local function disableAll(m)
			for _,d in ipairs(m:GetDescendants()) do
				if d:IsA("ParticleEmitter") or d:IsA("Beam") then
					d.Enabled = false
				end
			end
		end

		local function emitAll(m)
			for _,d in ipairs(m:GetDescendants()) do
				if d:IsA("ParticleEmitter") then
					d:Emit(d:GetAttribute("EmitCount") or 0)
				end
			end
		end

		local function prepModel(m)
			if not m:IsA("Model") then return end
			if not m.PrimaryPart then
				local main = m:FindFirstChild("Main")
				if main and main:IsA("BasePart") then
					m.PrimaryPart = main
				else
					local any = m:FindFirstChildWhichIsA("BasePart", true)
					if any then m.PrimaryPart = any end
				end
			end
			for _,p in ipairs(m:GetDescendants()) do
				if p:IsA("BasePart") then
					p.Anchored = false
					p.CanCollide = false
					p.Massless = true
				end
			end
		end

		local function cloneAsset(name, life)
			local src = folder:FindFirstChild(name)
			if not src then return nil end
			local c = src:Clone()
			c.Parent = debrisFolder
			Debris:AddItem(c, life or 6)
			enableAll(c)
			return c
		end

		local armFxR, armFxL
		local function getLimb(names)
			for _,n in ipairs(names) do
				local p = char:FindFirstChild(n)
				if p then return p end
			end
		end

		local rightArm = getLimb({"Right Arm","RightUpperArm","RightLowerArm","RightHand"})
		local leftArm  = getLimb({"Left Arm","LeftUpperArm","LeftLowerArm","LeftHand"})

		if folder:FindFirstChild("AVFX") and folder.AVFX:FindFirstChild("a1") then
			if rightArm then
				armFxR = folder.AVFX.a1:Clone()
				armFxR.Parent = rightArm
				enableAll(armFxR)
				Debris:AddItem(armFxR, 6)
			end
			if leftArm then
				armFxL = folder.AVFX.a1:Clone()
				armFxL.Parent = leftArm
				enableAll(armFxL)
				Debris:AddItem(armFxL, 6)
			end
		end

		local ray1 = cloneAsset("Ray1", 6)
		local ray2 = cloneAsset("Ray2", 6)
		local ray3 = cloneAsset("Ray3", 6)

		local vfx = cloneAsset("VFX", 6)
		if vfx and vfx:FindFirstChild("fire move") then
			vfx["fire move"]:Play()
		end
		local evfx = cloneAsset("EVFX", 6)
		local wvfx = cloneAsset("WVFX", 6)

		local function placeFrame(name, offset)
			local f = folder:FindFirstChild(name)
			if not f then return end
			local c = f:Clone()
			c.Parent = debrisFolder
			Debris:AddItem(c, 15)
			if c:FindFirstChild("Main") then
				c.Main.CFrame = hrp.CFrame * offset
			end
			if c:FindFirstChild("VFX") then
				emitAll(c.VFX)
			end
		end

		placeFrame("FirstFrame", CFrame.new(-0.256, -5.058, -0.412))
		placeFrame("SEndFrame", CFrame.new(-0.057, -6.243, -0.057))
		placeFrame("EndFrame", CFrame.new(-0.094, -6.018, -0.125))

		local pillars = {}
		local template = folder:WaitForChild("Pillar")

		for i=1,6 do
			local p = template:Clone()
			p.Parent = debrisFolder
			Debris:AddItem(p, 6)
			prepModel(p)
			if p.PrimaryPart then
				p:PivotTo(hrp.CFrame)
			end
			enableAll(p)
			table.insert(pillars, p)
		end

		local spinTime = 1.35
		local slamTime = 0.25
		local radius = 22
		local t0 = tick()
		local dir = math.random(1,2) == 2 and -1 or 1
		local ang = 0
		local phase = "spin"
		local slamStart = 0

		local function burst()
			for _,p in ipairs(pillars) do
				emitAll(p)
				disableAll(p)
			end
			if vfx then emitAll(vfx) disableAll(vfx) end
			if evfx then emitAll(evfx) disableAll(evfx) end
			if wvfx then emitAll(wvfx) disableAll(wvfx) end
			if ray1 then disableAll(ray1) end
			if ray2 then disableAll(ray2) end
			if ray3 then disableAll(ray3) end
			if armFxR then disableAll(armFxR) end
			if armFxL then disableAll(armFxL) end
		end

		RunService.RenderStepped:Connect(function(dt)
			if not hrp.Parent then return end
			local base = hrp.CFrame

			if phase == "spin" then
				if tick() - t0 >= spinTime then
					phase = "slam"
					slamStart = tick()
				else
					ang += 165 * dt * dir
					for i,p in ipairs(pillars) do
						if p.PrimaryPart then
							local add = (i-1) * 60
							local cf = base * CFrame.Angles(0, math.rad(ang+add), 0) * CFrame.new(0,0,radius)
							p:PivotTo(cf)
						end
					end
				end

			elseif phase == "slam" then
				local a = math.clamp((tick()-slamStart)/slamTime,0,1)
				local ease = 1-(1-a)*(1-a)
				for i,p in ipairs(pillars) do
					if p.PrimaryPart then
						local add = (i-1) * 60
						local outer = base * CFrame.Angles(0, math.rad(ang+add), 0) * CFrame.new(0,0,radius)
						local pos = outer.Position:Lerp(base.Position, ease)
						p:PivotTo(CFrame.new(pos) * base.Rotation)
					end
				end
				if a >= 1 then
					phase = "done"
					burst()
				end
			end
		end)

		return
	end

	
	
	if effect == "crystalball" then
		if args[2] then
			_G.crystalballtarget = args[2]
			workspace.CurrentCamera.CFrame = args[2].HumanoidRootPart.CFrame * CFrame.new(0, 10, 10)
			return
		else
			local v80 = workspace:WaitForChild(args[1], 5)
			_G.crystalballtarget = game.Players.LocalPlayer.Character
			local l__CurrentCamera__81 = workspace.CurrentCamera
			l__CurrentCamera__81.CameraType = Enum.CameraType.Scriptable
			local v82 = game:GetService("ReplicatedStorage").neweffects.campart:Clone()
			v82.Parent = workspace
			local v83 = Instance.new("ColorCorrectionEffect")
			v83.Parent = game.Lighting
			local v84 = TweenInfo.new(0.5, Enum.EasingStyle.Linear, Enum.EasingDirection.Out, 0, false, 0)
			local v85 = game:GetService("TweenService"):Create(v83, v84, {
				TintColor = Color3.fromRGB(165, 100, 255), 
				Saturation = -0.5
			})
			v85:Play()
			v85.Completed:connect(function()
				v85:Destroy()
			end)
			local u15 = 0
			local u16 = 0
			local u17 = 0
			local u18 = nil
			u18 = game:GetService("RunService").RenderStepped:connect(function()
				if v80 and v80.Parent ~= nil then
					game:GetService("UserInputService").MouseBehavior = Enum.MouseBehavior.LockCenter
					local v86 = 1000
					if _G.crystalballtarget ~= game.Players.LocalPlayer.Character then
						v86 = 500
					end
					if _G.crystalballtarget and _G.crystalballtarget.Parent ~= nil and _G.crystalballtarget:FindFirstChild("HumanoidRootPart") then
						local v87 = 1
						if game:GetService("UserInputService"):IsKeyDown(Enum.KeyCode.F) then
							v87 = 2.5
						end
						local v88 = 0
						local v89 = 0
						local v90 = 0
						if game:GetService("UserInputService"):IsKeyDown(Enum.KeyCode.W) then
							v89 = -3 * v87
						elseif game:GetService("UserInputService"):IsKeyDown(Enum.KeyCode.S) then
							v89 = 3 * v87
						end
						if game:GetService("UserInputService"):IsKeyDown(Enum.KeyCode.A) then
							v88 = -3 * v87
						elseif game:GetService("UserInputService"):IsKeyDown(Enum.KeyCode.D) then
							v88 = 3 * v87
						end
						if game:GetService("UserInputService"):IsKeyDown(Enum.KeyCode.LeftControl) then
							v90 = -3 * v87
						elseif game:GetService("UserInputService"):IsKeyDown(Enum.KeyCode.Space) then
							v90 = 3 * v87
						end
						local v91 = game:GetService("UserInputService"):GetMouseDelta()
						u15 = u15 - v91.X
						u16 = math.clamp(u16 - v91.Y, -80, 80)
						v82.Orientation = Vector3.new(u16, u15, 0)
						local v92 = CFrame.new((l__CurrentCamera__81.CFrame * CFrame.new(v88, v90, v89)).p, (l__CurrentCamera__81.CFrame * CFrame.new(v88, v90, v89)).p + v82.CFrame.lookVector)
						local l__lookVector__93 = CFrame.new(_G.crystalballtarget.HumanoidRootPart.Position, l__CurrentCamera__81.CFrame.Position).lookVector
						local v94 = CFrame.new(_G.crystalballtarget.HumanoidRootPart.Position + l__lookVector__93 * v86, l__CurrentCamera__81.CFrame.lookVector + (_G.crystalballtarget.HumanoidRootPart.Position + l__lookVector__93 * v86))
						if (v94.Position - _G.crystalballtarget.HumanoidRootPart.Position).magnitude * 1.01 < (l__CurrentCamera__81.CFrame.Position - _G.crystalballtarget.HumanoidRootPart.Position).magnitude then
							v92 = v94
						end
						l__CurrentCamera__81.CFrame = l__CurrentCamera__81.CFrame:lerp(v92, 0.3)
					end
					if tick() - u17 >= 0.025 then
						u17 = tick()
						local v95 = game:GetService("ReplicatedStorage").neweffects.crystalballvision:Clone()
						v95.whirl.Rotation = math.random(0, 360)
						v95.whirl.Position = UDim2.new(0.5 + math.random(-50, 50) / 1000, 0, 0.5 + math.random(-50, 50) / 1000, 0)
						v95.Parent = game.Players.LocalPlayer.PlayerGui
						local v96 = TweenInfo.new(1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out, 0, false, 0)
						local v97 = 1
						if math.random(1, 2) == 2 then
							v97 = -1
						end
						local v98 = game:GetService("TweenService"):Create(v95.whirl, v96, {
							Rotation = v95.whirl.Rotation + 100 * v97, 
							ImageTransparency = 0.95
						})
						v98:Play()
						v98.Completed:connect(function()
							v98:Destroy()
							local v99 = game:GetService("TweenService"):Create(v95.whirl, v96, {
								Rotation = v95.whirl.Rotation + 100 * v97, 
								ImageTransparency = 1
							})
							v99:Play()
							v99.Completed:connect(function()
								v95:Destroy()
								v99:Destroy()
							end)
						end)
						return
					end
				else
					l__CurrentCamera__81.CameraType = Enum.CameraType.Custom
					v82:Destroy()
					local v100 = game:GetService("TweenService"):Create(v83, v84, {
						TintColor = Color3.fromRGB(255, 255, 255), 
						Saturation = 0
					})
					v100:Play()
					v100.Completed:connect(function()
						v100:Destroy()
					end)
					game.Debris:AddItem(v83, 5)
					game:GetService("UserInputService").MouseBehavior = Enum.MouseBehavior.Default
					u18:Disconnect()
				end
			end)
			return
		end
	end
	if effect == "boulderthrow" then
		local projectilename = args[1]
		local rockcol = args[2]

		local projectile = workspace.Projectiles:WaitForChild(projectilename,10)

		local invisrock = repstorage.neweffects.boulderthrow.invisrock:Clone()
		invisrock.CFrame = projectile.CFrame*CFrame.Angles(0,math.rad(180),0)
		invisrock.rollattach.rocks.Color = ColorSequence.new(rockcol)
		invisrock.Parent = workspace.Effects

		local rollrock = repstorage.neweffects.boulderthrow.rollrock:Clone()
		rollrock.CFrame = projectile.CFrame
		rollrock.Color = rockcol
		rollrock.Parent = workspace.Effects

		local rolling = false
		local rollvar = 0
		local lastpos = projectile.Position

		local func;
		func = game:GetService("RunService").RenderStepped:connect(function()
			if projectile and projectile.Parent ~= nil and not projectile:FindFirstChild("stop") then
				if not rolling then
					rollrock.CFrame = projectile.CFrame
					invisrock.CFrame = projectile.CFrame*CFrame.Angles(0,math.rad(180),0)
					if projectile:FindFirstChild("throw") then
						rolling = true
						invisrock.rollattach.rocks.Enabled = true
						invisrock.rollattach.wave.Enabled = true
						local frame = projectile.CFrame*CFrame.new(0,0,-30)
						local wave = repstorage.neweffects.boulderthrow.rockwave:Clone()
						wave:SetPrimaryPartCFrame(frame)
						local foralt = 1
						for _,firstwave in pairs (wave:GetChildren()) do
							if firstwave ~= wave.PrimaryPart then
								local diff = Instance.new("NumberValue")
								diff.Name = "transdiff"
								diff.Value = 1 - firstwave.Transparency
								diff.Parent = firstwave
								local start = Instance.new("NumberValue")
								start.Name = "transstart"
								start.Value = firstwave.Transparency
								start.Parent = firstwave
								local alternate = Instance.new("NumberValue")
								alternate.Name = "alternate"
								alternate.Value = foralt
								alternate.Parent = firstwave
								foralt = -foralt
							end
						end
						wave.Parent = workspace.Effects
						wave.Base.attach.wave1:Emit(10)
						wave.Base.attach.wave2:Emit(10)
						wave.Base.woosh.PlaybackSpeed = math.random(30,35)/100
						wave.Base.woosh:Play()
						game.Debris:AddItem(wave,5)
						task.spawn(function()
							local waveimax = 80
							for wavei=1, waveimax do
								if wave and wave.Parent ~= nil then
									scalemodel(wave,1.025)
									for _,secondwave in pairs (wave:GetChildren()) do
										if secondwave:FindFirstChild("transdiff") and secondwave:FindFirstChild("transstart") and secondwave:FindFirstChild("alternate") then
											secondwave.Transparency = secondwave:FindFirstChild("transstart").Value + (secondwave:FindFirstChild("transdiff").Value*(wavei/waveimax))
											secondwave.CFrame = secondwave.CFrame
										end
									end
									wave:SetPrimaryPartCFrame(frame*CFrame.Angles(0,0,math.rad(wavei*3)))
									task.wait()
								else
									break;
								end
							end
						end)()
					end
				else
					rollrock.CFrame = rollrock.CFrame:lerp(projectile.CFrame*CFrame.Angles(math.rad(-rollvar),0,0) , 0.5)
					invisrock.CFrame = invisrock.CFrame:lerp(projectile.CFrame*CFrame.Angles(0,math.rad(180),0) , 0.5)
					rollvar = rollvar + 7
					if (invisrock.Position - lastpos).magnitude >= 5 then
						lastpos = invisrock.Position
						local raycastParams = RaycastParams.new()
						raycastParams.FilterType = Enum.RaycastFilterType.Include
						raycastParams.FilterDescendantsInstances = {workspace.Map}
						raycastParams.IgnoreWater = true
						local result = workspace:Raycast(invisrock.Position,invisrock.CFrame.LookVector*-15 + Vector3.new(0,-10.25,0),raycastParams)
						if result then
							local groundrocks = repstorage.neweffects.boulderthrow.groundrocks:Clone()
							groundrocks:SetPrimaryPartCFrame(invisrock.CFrame*CFrame.Angles(0,math.rad(180),0)*CFrame.new(0,-1,0))
							if result.Instance.Material == Enum.Material.Slate then
								groundrocks.rocks.Color = result.Instance.Color
							else
								groundrocks.rocks.Color = rockcol
							end
							groundrocks.Parent = workspace.Effects
							game.Debris:AddItem(groundrocks,15)
							groundrocks.rocks.crumble.PlaybackSpeed = math.random(80,90)/100
							groundrocks.rocks.crumble:Play()
						end
					end
				end
			else
				if not projectile or projectile.Parent == nil then
					local boom = repstorage.neweffects.boulderthrow.rockboom:Clone()
					boom.CFrame = invisrock.CFrame
					boom.boomattach.rocks1.Color = ColorSequence.new(rockcol)
					boom.boomattach.rocks2.Color = ColorSequence.new(rockcol)
					boom.boomattach.rocks3.Color = ColorSequence.new(rockcol)
					boom.Parent = workspace.Effects
					game.Debris:AddItem(boom,10)
					boom.boomsound.PlaybackSpeed = math.random(70,80)/100
					boom.boomsound:Play()
					boom.boomattach.rocks1:Emit(30)
					boom.boomattach.rocks2:Emit(30)
					boom.boomattach.rocks3:Emit(30)
					boom.boomattach.wave1:Emit(5)
				end
				rollrock:Destroy()
				invisrock:Destroy()
				func:Disconnect()
			end
		end)
		return
	end

	if effect == "encloseprojectile" then
		local enclosedpart = repstorage.neweffects.enclosedpart:Clone()
		enclosedpart.CFrame = CFrame.new(args[1])
		enclosedpart.Parent = workspace.Effects
		game.Debris:AddItem(enclosedpart, 5)
		enclosedpart.attach.aura1:Emit(10)
		enclosedpart.attach.aura2:Emit(10)
		enclosedpart.attach.aura3:Emit(10)
		enclosedpart.Sound.PlaybackSpeed = math.random(295, 305) / 100
		enclosedpart.Sound:Play()
		return
	end
	if effect == "sealm2create" then
		local v121 = args[1]
		local sealexplosionpart = repstorage.neweffects.sealexplosionpart:Clone()
		sealexplosionpart.CFrame = v121
		game.Debris:AddItem(sealexplosionpart, 10)
		local sealpart1 = repstorage.neweffects.sealpart1:Clone()
		sealpart1.CFrame = v121
		game.Debris:AddItem(sealpart1, 10)
		local sealpart2 = repstorage.neweffects.sealpart2:Clone()
		sealpart2.CFrame = v121
		game.Debris:AddItem(sealpart2, 10)
		local sealpart3 = repstorage.neweffects.sealpart3:Clone()
		sealpart3.CFrame = v121
		game.Debris:AddItem(sealpart3, 10)
		local sealpart4 = repstorage.neweffects.sealpart4:Clone()
		sealpart4.CFrame = v121
		game.Debris:AddItem(sealpart4, 10)
		local fourseals = repstorage.neweffects.fourseals:Clone()
		fourseals.CFrame = v121
		game.Debris:AddItem(fourseals, 10)
		sealpart1.Parent = workspace
		sealpart2.Parent = workspace
		sealpart3.Parent = workspace
		sealpart4.Parent = workspace
		sealexplosionpart.Parent = workspace
		fourseals.Parent = workspace
		sealexplosionpart.Sound.PlaybackSpeed = math.random(70, 80) / 100
		sealexplosionpart.Sound:Play()
		sealexplosionpart.Sound2.PlaybackSpeed = math.random(20, 30) / 100
		sealexplosionpart.Sound2:Play()
		sealexplosionpart.boomattach.aura1:Emit(30)
		sealexplosionpart.boomattach.aura2:Emit(30)
		sealexplosionpart.boomattach.aura3:Emit(30)
		sealexplosionpart.boomattach.aura4:Emit(30)
		sealexplosionpart.loop:Play()
		local u23 = tick()
		local u24 = nil
		u24 = game:GetService("RunService").RenderStepped:connect(function()
			if tick() - u23 < 5 then
				fourseals.CFrame = fourseals.CFrame * CFrame.Angles(0, 0.08726646259971647, 0)
				sealpart1.CFrame = sealpart1.CFrame * CFrame.Angles(0, 0.08726646259971647, 0)
				sealpart2.CFrame = sealpart2.CFrame * CFrame.Angles(0, -0.08726646259971647, 0)
				sealpart3.CFrame = sealpart3.CFrame * CFrame.Angles(0, 0.08726646259971647, 0)
				sealpart4.CFrame = sealpart4.CFrame * CFrame.Angles(0, -0.08726646259971647, 0)
				return
			end
			if not (tick() - u23 < 6) then
				u24:Disconnect()
				return
			end
			fourseals.CFrame = fourseals.CFrame * CFrame.Angles(0, 0.08726646259971647, 0)
			sealpart1.CFrame = sealpart1.CFrame * CFrame.Angles(0, 0.08726646259971647, 0)
			sealpart2.CFrame = sealpart2.CFrame * CFrame.Angles(0, -0.08726646259971647, 0)
			sealpart3.CFrame = sealpart3.CFrame * CFrame.Angles(0, 0.08726646259971647, 0)
			sealpart4.CFrame = sealpart4.CFrame * CFrame.Angles(0, -0.08726646259971647, 0)
			sealpart1.seal1.aura.Enabled = false
			sealpart2.seal2.aura.Enabled = false
			sealpart3.seal3.aura.Enabled = false
			sealpart4.seal4.aura.Enabled = false
			for _, v in pairs(sealexplosionpart:GetDescendants()) do
				if v:IsA("ParticleEmitter") or v:IsA("Beam") then
					v.Enabled = false
				end
			end
			for _, v in pairs(fourseals:GetDescendants()) do
				if v:IsA("ParticleEmitter") or v:IsA("Beam") then
					v.Enabled = false
				end
			end
		end)
		return
	end
	if effect == "sealm2impact" then
		local sealimpact = repstorage.neweffects.sealimpact:Clone()
		sealimpact.Weld.Part0 = args[1].Torso
		sealimpact.Parent = workspace
		sealimpact.attach.aura3:Emit(35)
		sealimpact.attach.aura4:Emit(35)
		sealimpact.impactsound.PlaybackSpeed = math.random(30, 40) / 100
		sealimpact.impactsound.TimePosition = 0.25
		sealimpact.impactsound:Play()
		game.Debris:AddItem(sealimpact, 20)
		task.spawn(function()
			task.wait(15)
			if sealimpact and sealimpact.Parent ~= nil then
				sealimpact.attach.aura1.Enabled = false
				sealimpact.attach.aura2.Enabled = false
			end
		end)()
		return
	end
	if effect == "hexagramcreate" then
		local HexagramSeal = workspace.Projectiles:WaitForChild(args[1])
		HexagramSeal.create.PlaybackSpeed = math.random(95, 105) / 100
		HexagramSeal.create:Play()
		for _, v in pairs(HexagramSeal:GetDescendants()) do
			if (v:IsA("ParticleEmitter") or v:IsA("Beam")) and v.Parent.Name ~= "enemytemplate" and v.Parent.Name ~= "allytemplate" and v.Parent.Name ~= "pulseattach" then
				v.Enabled = true
				local v136 = {}
				for i, v in pairs(v.Transparency.Keypoints) do
					v136[i] = NumberSequenceKeypoint.new(v.Time, 1)
				end
				v.Transparency = NumberSequence.new(v136)
				local Keypoints = v.Transparency.Keypoints
				task.spawn(function()
					for i = 1, 100 do
						if not v then
							break
						end
						if v:FindFirstChild("stop") then
							break
						end
						local v140 = {}
						for v141, v142 in pairs(v.Transparency.Keypoints) do
							v140[v141] = NumberSequenceKeypoint.new(v142.Time, v142.Value - math.abs(v136[v141].Value - Keypoints[v141].Value) / 100)
						end
						v.Transparency = NumberSequence.new(v140)
						runservice.RenderStepped:Wait()
					end
				end)()
			end
		end
		return
	end
	if effect == "flamebladeimpact" then
		local firebladeimpact = repstorage.neweffects.firebladeimpact:Clone()
		firebladeimpact.Weld.Part0 = args[1].Torso
		firebladeimpact.Parent = workspace.Effects
		firebladeimpact.attach.fire1.Enabled = true
		firebladeimpact.attach.fire2.Enabled = true
		firebladeimpact.attach.fire3.Enabled = true
		firebladeimpact.attach.particle1.Enabled = true
		firebladeimpact.attach.particle2.Enabled = true
		firebladeimpact.impactsound.PlaybackSpeed = math.random(115, 135) / 100
		firebladeimpact.impactsound:Play()
		game.Debris:AddItem(firebladeimpact, 3)
		task.spawn(function()
			task.wait(0.2)
			firebladeimpact.attach.fire1.Enabled = false
			firebladeimpact.attach.fire2.Enabled = false
			firebladeimpact.attach.fire3.Enabled = false
			firebladeimpact.attach.particle1.Enabled = false
			firebladeimpact.attach.particle2.Enabled = false
		end)()
		return
	end
	if effect == "flamebladeslash" then
		task.wait(0.2)
		local v144 = args[1].HumanoidRootPart.CFrame * CFrame.new(0, 0, 0.25) * CFrame.Angles(0, 3.141592653589793, math.rad(math.random(-15, 15)))
		local firebladeslash = repstorage.neweffects.firebladeslash:Clone()
		firebladeslash:SetPrimaryPartCFrame(v144)
		local foralt = 1
		for _,firstwave in pairs (firebladeslash:GetChildren()) do
			if firstwave ~= firebladeslash.PrimaryPart then
				local diff = Instance.new("NumberValue")
				diff.Name = "transdiff"
				diff.Value = 1 - firstwave.Transparency
				diff.Parent = firstwave
				local start = Instance.new("NumberValue")
				start.Name = "transstart"
				start.Value = firstwave.Transparency
				start.Parent = firstwave
				local alternate = Instance.new("NumberValue")
				alternate.Name = "alternate"
				alternate.Value = foralt
				alternate.Parent = firstwave
				foralt = -foralt
			end
		end
		firebladeslash.Parent = workspace.Effects
		game.Debris:AddItem(firebladeslash, 5)
		firebladeslash.Base.Sound1.PlaybackSpeed = math.random(145, 155) / 100
		firebladeslash.Base.Sound1:Play()
		firebladeslash.Base.Sound2.PlaybackSpeed = math.random(145, 155) / 100
		firebladeslash.Base.Sound2:Play()
		firebladeslash.Base.attach1.fire1.Enabled = true
		firebladeslash.Base.attach1.fire2.Enabled = true
		firebladeslash.Base.attach2.fire1:Emit(20)
		firebladeslash.Base.attach2.fire2:Emit(20)
		firebladeslash.Base.attach2.fire3:Emit(20)
		firebladeslash.Base.attach2.fire4:Emit(20)
		firebladeslash.Base.attach3.fire1:Emit(20)
		firebladeslash.Base.attach3.fire2:Emit(20)
		firebladeslash.Base.attach3.fire3:Emit(20)
		firebladeslash.Base.attach3.fire4:Emit(20)
		task.spawn(function()
			for i = 1, 20 do
				if not firebladeslash then
					break
				end
				if firebladeslash.Parent == nil then
					break
				end
				scalemodel(firebladeslash, 1.02)
				firebladeslash:SetPrimaryPartCFrame(v144 * CFrame.new(0, 0, i / 5))
				firebladeslash.Base.attach1.Position = firebladeslash.Base.attach1.Position + Vector3.new(0, 0, 0.25)
				firebladeslash.Base.attach2.Position = firebladeslash.Base.attach2.Position + Vector3.new(0, 0, 0.025)
				firebladeslash.Base.attach3.Position = firebladeslash.Base.attach3.Position + Vector3.new(0, 0, 0.025)
				for _, v in pairs(firebladeslash:GetDescendants()) do
					if v:FindFirstChild("transdiff") and v:FindFirstChild("transstart") and v:FindFirstChild("alternate") then
						v.Transparency = v:FindFirstChild("transstart").Value + v:FindFirstChild("transdiff").Value * (i / 20)
					end
				end
				game:GetService("RunService").RenderStepped:Wait()
			end
			firebladeslash.Base.attach1.fire1.Enabled = false
			firebladeslash.Base.attach1.fire2.Enabled = false
		end)()
		return
	end

	if effect == "spiralgutkick" or effect == "Spiral" or effect == "Gutkick" then
		if args[1] == nil then
			return
		elseif args[1]:FindFirstChild("HumanoidRootPart") == nil then
			return
		else
			local v_loadanimation = args[1].Humanoid:LoadAnimation(repstorage.TempAssets["Spiral Gutkick"].Animation)
			v_loadanimation:Play()
			local v_u_clone1 = repstorage.TempAssets["Spiral Gutkick"].VFX1:Clone()
			v_u_clone1.Parent = workspace.Debris
			v_u_clone1.ManualWeld.Part1 = args[1].HumanoidRootPart
			game.Debris:AddItem(v_u_clone1, 7)
			task.wait(0.267)
			if args[1].Effects:FindFirstChild("Stunned") then
				v_loadanimation:Stop(0.3)
				v_u_clone1:Destroy()
			else
				local v_new = RaycastParams.new()
				v_new.FilterDescendantsInstances = {
					args[1],
					workspace.Terrain,
					workspace.Alive,
					workspace.Debris,
					workspace.Projectiles
				}
				v_new.FilterType = Enum.RaycastFilterType.Exclude
				local v_raycast = workspace:Raycast(args[1].HumanoidRootPart.CFrame.Position, args[1].HumanoidRootPart.CFrame.UpVector * -10, v_new)
				if args[1].Humanoid.FloorMaterial == Enum.Material.Air or v_raycast and v_raycast.Instance.Name == "Water" then
					task.spawn(function()
						-- upvalues: (copy) v_u_clone
						for _, v1 in pairs(v_u_clone1:GetDescendants()) do
							if v1:IsA("ParticleEmitter") and v1.Name == "Color" then
								v1:Destroy()
							end
						end
					end)
				end
				if v_raycast then
					local v_u_instance = v_raycast.Instance
					task.spawn(function()
						-- upvalues: (copy) v_u_clone, (copy) v_u_instance
						for _, v1 in pairs(v_u_clone1:GetDescendants()) do
							if v1:IsA("ParticleEmitter") and v1.Name == "Color" then
								v1.Color = ColorSequence.new(v_u_instance.Color)
							end
						end
					end)
				else
					task.spawn(function()
						-- upvalues: (copy) v_u_clone
						for _, v1 in pairs(v_u_clone1:GetDescendants()) do
							if v1:IsA("ParticleEmitter") and v1.Name == "Color" then
								v1:Destroy()
							end
						end
					end)
				end
				for _, v14 in pairs(v_u_clone1:GetDescendants()) do
					if v14:IsA("ParticleEmitter") then
						v14:Emit(v14:GetAttribute("EmitCount"))
					end
				end
				v_u_clone1.SpiralGK1:Play()
				local v_u_clone = repstorage.TempAssets["Spiral Gutkick"].Meshes1:Clone()
				v_u_clone.Parent = workspace.Debris
				v_u_clone:SetPrimaryPartCFrame(v_u_clone1.CFrame)
				game.Debris:AddItem(v_u_clone, 6)
				task.spawn(function()
					-- upvalues: (copy) v_u_clone
					task.wait(0.5)
					for _, v1 in pairs(v_u_clone:GetDescendants()) do
						if v1:IsA("ParticleEmitter") then
							v1.Enabled = false
						end
					end
				end)
				local function v15()
					-- upvalues: (ref) TweenService, (copy) v_u_clone
					local v_u1 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.7145286798477173, 0, 0.6996061205863953, 0, 1, 0, -0.6996061205863953, 0, -0.7145286798477173),
							["Color"] = Color3.fromRGB(248, 248, 248),
							["Size"] = Vector3.new(21, 3, 21),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_g = v_u_clone:FindFirstChild("G")
					if v_u_g then
						v_u_g.CanQuery = false
					end
					task.spawn(function()
						-- upvalues: (copy) v_u_g, (copy) v_u1, (ref) TweenService
						if v_u_g:IsA("MeshPart") then
							for _, v1 in pairs(v_u1) do
								if not v_u_g or v_u_g.Parent == nil then
									return
								end
								if v1.Delay and v1.Delay > 0 then
									task.wait(v1.Delay)
								end
								TweenService:Create(v_u_g, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
									["CFrame"] = v_u_g.CFrame * v1.Offset * v1.Rotation,
									["Color"] = v1.Color,
									["Size"] = v1.Size,
									["Transparency"] = v1.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_g
									task.wait(0.5)
									if v_u_g.Parent then
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v1.Lifetime - 0.1)
							end
						elseif v_u_g:IsA("Part") and (v_u_g:FindFirstChildOfClass("SpecialMesh") and v_u_g:FindFirstChildOfClass("Decal")) then
							for _, v2 in pairs(v_u1) do
								if not v_u_g or v_u_g.Parent == nil then
									return
								end
								if v2.Delay and v2.Delay > 0 then
									task.wait(v2.Delay)
								end
								TweenService:Create(v_u_g, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["CFrame"] = v_u_g.CFrame * v2.Offset * v2.Rotation
								}):Play()
								TweenService:Create(v_u_g:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Scale"] = v2.Size * v2.ScalePercentage
								}):Play()
								TweenService:Create(v_u_g:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Color3"] = v2.Color,
									["Transparency"] = v2.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_g
									task.wait(0.5)
									if v_u_g.Parent then
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v2.Lifetime - 0.1)
							end
						end
						task.wait(2)
					end)
					local v_u2 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.7477192878723145, 0, 0.6640149354934692, 0, 1, 0, -0.6640149354934692, 0, -0.7477192878723145),
							["Color"] = Color3.fromRGB(0, 0, 0),
							["Size"] = Vector3.new(20.5, 3, 20.5),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_t = v_u_clone:FindFirstChild("T")
					if v_u_t then
						v_u_t.CanQuery = false
					end
					task.spawn(function()
						-- upvalues: (copy) v_u_t, (copy) v_u2, (ref) TweenService
						if v_u_t:IsA("MeshPart") then
							for _, v1 in pairs(v_u2) do
								if not v_u_t or v_u_t.Parent == nil then
									return
								end
								if v1.Delay and v1.Delay > 0 then
									task.wait(v1.Delay)
								end
								TweenService:Create(v_u_t, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
									["CFrame"] = v_u_t.CFrame * v1.Offset * v1.Rotation,
									["Color"] = v1.Color,
									["Size"] = v1.Size,
									["Transparency"] = v1.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_t
									task.wait(0.5)
									if v_u_t.Parent then
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v1.Lifetime - 0.1)
							end
						elseif v_u_t:IsA("Part") and (v_u_t:FindFirstChildOfClass("SpecialMesh") and v_u_t:FindFirstChildOfClass("Decal")) then
							for _, v2 in pairs(v_u2) do
								if not v_u_t or v_u_t.Parent == nil then
									return
								end
								if v2.Delay and v2.Delay > 0 then
									task.wait(v2.Delay)
								end
								TweenService:Create(v_u_t, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["CFrame"] = v_u_t.CFrame * v2.Offset * v2.Rotation
								}):Play()
								TweenService:Create(v_u_t:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Scale"] = v2.Size * v2.ScalePercentage
								}):Play()
								TweenService:Create(v_u_t:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Color3"] = v2.Color,
									["Transparency"] = v2.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_t
									task.wait(0.5)
									if v_u_t.Parent then
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v2.Lifetime - 0.1)
							end
						end
						task.wait(2)
					end)
				end
				task.spawn(v15)
				local v_clone1 = repstorage.TempAssets["Spiral Gutkick"].VFX2:Clone()
				v_clone1.Parent = workspace.Debris
				v_clone1.ManualWeld.Part1 = args[1].HumanoidRootPart
				game.Debris:AddItem(v_clone1, 7)
				local v_boolvalue = Instance.new("BoolValue")
				v_boolvalue.Name = "SuperArmor"
				v_boolvalue.Parent = args[1].Effects
				task.wait(0.433)
				for _, v16 in pairs(v_clone1:GetDescendants()) do
					if v16:IsA("ParticleEmitter") then
						v16:Emit(v16:GetAttribute("EmitCount"))
					end
				end
				v_clone1.SpiralGK2:Play()
				local v_u_clone = repstorage.TempAssets["Spiral Gutkick"].Meshes2:Clone()
				v_u_clone.Parent = workspace.Debris
				v_u_clone:SetPrimaryPartCFrame(v_clone1.CFrame)
				game.Debris:AddItem(v_u_clone, 6)
				task.spawn(function()
					-- upvalues: (copy) v_u_clone
					task.wait(0.5)
					for _, v1 in pairs(v_u_clone:GetDescendants()) do
						if v1:IsA("ParticleEmitter") then
							v1.Enabled = false
						end
					end
				end)
				local function v17()
					-- upvalues: (ref) TweenService, (copy) v_u_clone
					local v_u1 = {
						{
							["Offset"] = CFrame.new(-0.0000152587890625, -1.75, -0.000030517578125, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, 0.20435181260108948, 0, -0.9788975119590759, 0, 1, 0, 0.9788975119590759, 0, 0.20435181260108948),
							["Color"] = Color3.fromRGB(11, 0, 0),
							["Size"] = Vector3.new(7.5, 13.43, 7.5),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.3,
							["Delay"] = 0,
							["Lifetime"] = 0.65,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_h = v_u_clone:FindFirstChild("H")
					if v_u_h then
						v_u_h.CanQuery = false
					end
					task.spawn(function()
						-- upvalues: (copy) v_u_h, (copy) v_u1, (ref) TweenService
						if v_u_h:IsA("MeshPart") then
							for _, v1 in pairs(v_u1) do
								if not v_u_h or v_u_h.Parent == nil then
									return
								end
								if v1.Delay and v1.Delay > 0 then
									task.wait(v1.Delay)
								end
								TweenService:Create(v_u_h, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
									["CFrame"] = v_u_h.CFrame * v1.Offset * v1.Rotation,
									["Color"] = v1.Color,
									["Size"] = v1.Size,
									["Transparency"] = v1.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_h
									task.wait(0.5)
									if v_u_h.Parent then
										for _, v1 in pairs(v_u_h:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v1.Lifetime - 0.1)
							end
						elseif v_u_h:IsA("Part") and (v_u_h:FindFirstChildOfClass("SpecialMesh") and v_u_h:FindFirstChildOfClass("Decal")) then
							for _, v2 in pairs(v_u1) do
								if not v_u_h or v_u_h.Parent == nil then
									return
								end
								if v2.Delay and v2.Delay > 0 then
									task.wait(v2.Delay)
								end
								TweenService:Create(v_u_h, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["CFrame"] = v_u_h.CFrame * v2.Offset * v2.Rotation
								}):Play()
								TweenService:Create(v_u_h:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Scale"] = v2.Size * v2.ScalePercentage
								}):Play()
								TweenService:Create(v_u_h:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Color3"] = v2.Color,
									["Transparency"] = v2.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_h
									task.wait(0.5)
									if v_u_h.Parent then
										for _, v1 in pairs(v_u_h:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v2.Lifetime - 0.1)
							end
						end
						task.wait(1)
					end)
					local v_u2 = {
						{
							["Offset"] = CFrame.new(4.95867919921875, 0, -0.000030517578125, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Color"] = Color3.fromRGB(163, 161, 165),
							["Size"] = Vector3.new(10.26, 3.59999, 3.95),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.06,
							["Delay"] = 0,
							["Lifetime"] = 0.5,
							["EasingStyle"] = "Exponential",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_i = v_u_clone:FindFirstChild("I")
					if v_u_i then
						v_u_i.CanQuery = false
					end
					task.spawn(function()
						-- upvalues: (copy) v_u_i, (copy) v_u2, (ref) TweenService
						if v_u_i:IsA("MeshPart") then
							for _, v1 in pairs(v_u2) do
								if not v_u_i or v_u_i.Parent == nil then
									return
								end
								if v1.Delay and v1.Delay > 0 then
									task.wait(v1.Delay)
								end
								TweenService:Create(v_u_i, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
									["CFrame"] = v_u_i.CFrame * v1.Offset * v1.Rotation,
									["Color"] = v1.Color,
									["Size"] = v1.Size,
									["Transparency"] = v1.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_i
									task.wait(0.5)
									if v_u_i.Parent then
										for _, v1 in pairs(v_u_i:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v1.Lifetime - 0.1)
							end
						elseif v_u_i:IsA("Part") and (v_u_i:FindFirstChildOfClass("SpecialMesh") and v_u_i:FindFirstChildOfClass("Decal")) then
							for _, v2 in pairs(v_u2) do
								if not v_u_i or v_u_i.Parent == nil then
									return
								end
								if v2.Delay and v2.Delay > 0 then
									task.wait(v2.Delay)
								end
								TweenService:Create(v_u_i, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["CFrame"] = v_u_i.CFrame * v2.Offset * v2.Rotation
								}):Play()
								TweenService:Create(v_u_i:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Scale"] = v2.Size * v2.ScalePercentage
								}):Play()
								TweenService:Create(v_u_i:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Color3"] = v2.Color,
									["Transparency"] = v2.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_i
									task.wait(0.5)
									if v_u_i.Parent then
										for _, v1 in pairs(v_u_i:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v2.Lifetime - 0.1)
							end
						end
						task.wait(1)
					end)
					local v_u3 = {
						{
							["Offset"] = CFrame.new(2.74444580078125, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Color"] = Color3.fromRGB(83, 81, 84),
							["Size"] = Vector3.new(5.34999, 2, 2),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 0.3,
							["EasingStyle"] = "Exponential",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_o = v_u_clone:FindFirstChild("O")
					if v_u_o then
						v_u_o.CanQuery = false
					end
					task.spawn(function()
						-- upvalues: (copy) v_u_o, (copy) v_u3, (ref) TweenService
						if v_u_o:IsA("MeshPart") then
							for _, v1 in pairs(v_u3) do
								if not v_u_o or v_u_o.Parent == nil then
									return
								end
								if v1.Delay and v1.Delay > 0 then
									task.wait(v1.Delay)
								end
								TweenService:Create(v_u_o, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
									["CFrame"] = v_u_o.CFrame * v1.Offset * v1.Rotation,
									["Color"] = v1.Color,
									["Size"] = v1.Size,
									["Transparency"] = v1.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_o
									task.wait(0.5)
									if v_u_o.Parent then
										for _, v1 in pairs(v_u_o:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v1.Lifetime - 0.1)
							end
						elseif v_u_o:IsA("Part") and (v_u_o:FindFirstChildOfClass("SpecialMesh") and v_u_o:FindFirstChildOfClass("Decal")) then
							for _, v2 in pairs(v_u3) do
								if not v_u_o or v_u_o.Parent == nil then
									return
								end
								if v2.Delay and v2.Delay > 0 then
									task.wait(v2.Delay)
								end
								TweenService:Create(v_u_o, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["CFrame"] = v_u_o.CFrame * v2.Offset * v2.Rotation
								}):Play()
								TweenService:Create(v_u_o:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Scale"] = v2.Size * v2.ScalePercentage
								}):Play()
								TweenService:Create(v_u_o:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Color3"] = v2.Color,
									["Transparency"] = v2.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_o
									task.wait(0.5)
									if v_u_o.Parent then
										for _, v1 in pairs(v_u_o:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v2.Lifetime - 0.1)
							end
						end
						task.wait(1)
					end)
					local v_u4 = {
						{
							["Offset"] = CFrame.new(0.000030517578125, 0.26751708984375, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, 0.9084880352020264, 0, -0.4179109036922455, 0, 1, 0, 0.4179109036922455, 0, 0.9084880352020264),
							["Color"] = Color3.fromRGB(156, 156, 156),
							["Size"] = Vector3.new(5, 12, 5),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 0.4,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_u = v_u_clone:FindFirstChild("U")
					if v_u_u then
						v_u_u.CanQuery = false
					end
					task.spawn(function()
						-- upvalues: (copy) v_u_u, (copy) v_u4, (ref) TweenService, (ref) v_u_clone
						if v_u_u:IsA("MeshPart") then
							for _, v1 in pairs(v_u4) do
								if not v_u_u or v_u_u.Parent == nil then
									return
								end
								if v1.Delay and v1.Delay > 0 then
									task.wait(v1.Delay)
								end
								TweenService:Create(v_u_u, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
									["CFrame"] = v_u_u.CFrame * v1.Offset * v1.Rotation,
									["Color"] = v1.Color,
									["Size"] = v1.Size,
									["Transparency"] = v1.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_clone, (ref) v_u_u
									task.wait(0.5)
									if v_u_clone.Parent then
										for _, v1 in pairs(v_u_u:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v1.Lifetime - 0.1)
							end
						elseif v_u_u:IsA("Part") and (v_u_u:FindFirstChildOfClass("SpecialMesh") and v_u_u:FindFirstChildOfClass("Decal")) then
							for _, v2 in pairs(v_u4) do
								if not v_u_u or v_u_u.Parent == nil then
									return
								end
								if v2.Delay and v2.Delay > 0 then
									task.wait(v2.Delay)
								end
								TweenService:Create(v_u_u, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["CFrame"] = v_u_u.CFrame * v2.Offset * v2.Rotation
								}):Play()
								TweenService:Create(v_u_u:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Scale"] = v2.Size * v2.ScalePercentage
								}):Play()
								TweenService:Create(v_u_u:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Color3"] = v2.Color,
									["Transparency"] = v2.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_clone, (ref) v_u_u
									task.wait(0.5)
									if v_u_clone.Parent then
										for _, v1 in pairs(v_u_u:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v2.Lifetime - 0.1)
							end
						end
						task.wait(1)
					end)
					local v_u5 = {
						{
							["Offset"] = CFrame.new(0, -7.62176513671875, -0.000030517578125, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, 0.7271984219551086, 0, -0.6864272952079773, 0, 1, 0, 0.6864272952079773, 0, 0.7271984219551086),
							["Color"] = Color3.fromRGB(0, 0, 0),
							["Size"] = Vector3.new(12, 16.2399, 12),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_y = v_u_clone:FindFirstChild("Y")
					if v_u_y then
						v_u_y.CanQuery = false
					end
					task.spawn(function()
						-- upvalues: (copy) v_u_y, (copy) v_u5, (ref) TweenService, (ref) v_u_clone
						if v_u_y:IsA("MeshPart") then
							for _, v1 in pairs(v_u5) do
								if not v_u_y or v_u_y.Parent == nil then
									return
								end
								if v1.Delay and v1.Delay > 0 then
									task.wait(v1.Delay)
								end
								TweenService:Create(v_u_y, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
									["CFrame"] = v_u_y.CFrame * v1.Offset * v1.Rotation,
									["Color"] = v1.Color,
									["Size"] = v1.Size,
									["Transparency"] = v1.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_clone, (ref) v_u_y
									task.wait(0.5)
									if v_u_clone.Parent then
										for _, v1 in pairs(v_u_y:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v1.Lifetime - 0.1)
							end
						elseif v_u_y:IsA("Part") and (v_u_y:FindFirstChildOfClass("SpecialMesh") and v_u_y:FindFirstChildOfClass("Decal")) then
							for _, v2 in pairs(v_u5) do
								if not v_u_y or v_u_y.Parent == nil then
									return
								end
								if v2.Delay and v2.Delay > 0 then
									task.wait(v2.Delay)
								end
								TweenService:Create(v_u_y, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["CFrame"] = v_u_y.CFrame * v2.Offset * v2.Rotation
								}):Play()
								TweenService:Create(v_u_y:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Scale"] = v2.Size * v2.ScalePercentage
								}):Play()
								TweenService:Create(v_u_y:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
									["Color3"] = v2.Color,
									["Transparency"] = v2.Transparency
								}):Play()
								task.spawn(function()
									-- upvalues: (ref) v_u_clone, (ref) v_u_y
									task.wait(0.5)
									if v_u_clone.Parent then
										for _, v1 in pairs(v_u_y:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end
								end)
								task.wait(v2.Lifetime - 0.1)
							end
						end
						task.wait(1)
					end)
				end
				task.spawn(v17)
				task.wait(0.55)
				v_boolvalue:Destroy()
			end
		end
	end

	if effect ~= "createpillars" then
		if effect == "pillarimpact" then
			local waterpillarimpact = repstorage.neweffects.waterpillarimpact:Clone()
			waterpillarimpact.Weld.Part0 = args[1].Torso
			waterpillarimpact.Parent = workspace
			waterpillarimpact.attach.aura:Emit(10)
			waterpillarimpact.attach.glow:Emit(2)
			waterpillarimpact.attach.splash1:Emit(15)
			waterpillarimpact.attach.splash2:Emit(15)
			waterpillarimpact.impactsound.PlaybackSpeed = math.random(185, 215) / 100
			waterpillarimpact.impactsound:Play()
			game.Debris:AddItem(waterpillarimpact, 3)
			return
		elseif effect == "puppetjaw" then
			local PuppetModel = args[1]
			local v157 = tick()
			PuppetModel.Head:FindFirstChildOfClass("MeshPart").Jaw.Transparency = 1
			local PuppetJaw = PuppetModel.Head:FindFirstChildOfClass("MeshPart").Jaw:Clone()
			PuppetJaw.Transparency = 0
			PuppetJaw.Anchored = true
			PuppetJaw.CanCollide = false
			PuppetJaw.Massless = true
			PuppetJaw.CFrame = PuppetModel.Head:FindFirstChildOfClass("MeshPart").Jaw.CFrame * CFrame.new(0, -0.1, -0.3) * CFrame.Angles(-0.2617993877991494, 0, 0)
			PuppetJaw.Parent = workspace.Effects
			game.Debris:AddItem(PuppetJaw, 5)
			local u26 = nil
			u26 = runservice.RenderStepped:connect(function()
				if tick() - v157 < 1.5 then
					if PuppetJaw ~= nil and PuppetJaw.Parent ~= nil then
						PuppetJaw.CFrame = PuppetModel.Head:FindFirstChildOfClass("MeshPart").Jaw.CFrame * CFrame.new(0, -0.1, -0.3) * CFrame.Angles(-0.2617993877991494, 0, 0)
						return
					end
				else
					if PuppetJaw ~= nil and PuppetJaw.Parent ~= nil then
						PuppetJaw:Destroy()
					end
					if PuppetModel ~= nil and PuppetModel.Parent ~= nil then
						PuppetModel.Head:FindFirstChildOfClass("MeshPart").Jaw.Transparency = 0
					end
					u26:Disconnect()
				end
			end)
			return
		elseif effect == "dartwave" then
			local v159 = args[1]
			local dartwave = repstorage.neweffects.dartwave:Clone()
			dartwave:SetPrimaryPartCFrame(v159)
			local foralt = 1
			for _,firstwave in pairs (dartwave:GetChildren()) do
				if firstwave ~= dartwave.PrimaryPart then
					local diff = Instance.new("NumberValue")
					diff.Name = "transdiff"
					diff.Value = 1 - firstwave.Transparency
					diff.Parent = firstwave
					local start = Instance.new("NumberValue")
					start.Name = "transstart"
					start.Value = firstwave.Transparency
					start.Parent = firstwave
					local alternate = Instance.new("NumberValue")
					alternate.Name = "alternate"
					alternate.Value = foralt
					alternate.Parent = firstwave
					foralt = -foralt
				end
			end
			dartwave.Parent = workspace.Effects
			dartwave.Base.attach.ring1:Emit(1)
			dartwave.Base.attach.ring2:Emit(1)
			dartwave.Base.attach.smoke1:Emit(15)
			dartwave.Base.attach.smoke2:Emit(15)
			game.Debris:AddItem(dartwave, 5)
			task.spawn(function()
				for i = 1, 20 do
					if not dartwave then
						break
					end
					if dartwave.Parent == nil then
						break
					end
					scalemodel(dartwave, 1.05)
					for _, v in pairs(dartwave:GetChildren()) do
						if v:FindFirstChild("transdiff") and v:FindFirstChild("transstart") and v:FindFirstChild("alternate") then
							v.Transparency = v:FindFirstChild("transstart").Value + v:FindFirstChild("transdiff").Value * (i / 20)
							v.CFrame = v.CFrame
						end
					end
					dartwave:SetPrimaryPartCFrame(v159 * CFrame.Angles(0, 0, math.rad(i * 3)))
					runservice.RenderStepped:Wait()
				end
			end)()
			return
		else
			if effect == "dartboom" then
				local dartboom = repstorage.neweffects.dartboom:Clone()
				dartboom.CFrame = args[1]
				dartboom.Parent = workspace.Effects
				game.Debris:AddItem(dartboom, 5)
				dartboom.Sound1.PlaybackSpeed = math.random(190, 210) / 100
				dartboom.Sound1:Play()
				dartboom.Sound2.PlaybackSpeed = math.random(130, 170) / 100
				dartboom.Sound2:Play()
				dartboom.attach.particle1:Emit(30)
				dartboom.attach.smoke1:Emit(30)
				dartboom.attach.smoke2:Emit(30)
				dartboom.attach.ring:Emit(5)
			end
			return
		end
	end
	local HumanoidRootPart = args[1].HumanoidRootPart
	local waterpillar1 = repstorage.neweffects.waterpillar:Clone()
	local waterpillar2 = repstorage.neweffects.waterpillar:Clone()
	local waterpillar3 = repstorage.neweffects.waterpillar:Clone()
	local waterpillar4 = repstorage.neweffects.waterpillar:Clone()
	waterpillar1.Name = "pillar1"
	waterpillar2.Name = "pillar2"
	waterpillar3.Name = "pillar3"
	waterpillar4.Name = "pillar4"
	waterpillar1.CFrame = CFrame.new(HumanoidRootPart.Position) * CFrame.Angles(0, math.rad(0), 0) * CFrame.new(0, 0, -7)
	waterpillar2.CFrame = CFrame.new(HumanoidRootPart.Position) * CFrame.Angles(0, math.rad(90 + 0), 0) * CFrame.new(0, 0, -7)
	waterpillar3.CFrame = CFrame.new(HumanoidRootPart.Position) * CFrame.Angles(0, math.rad(180 + 0), 0) * CFrame.new(0, 0, -7)
	waterpillar4.CFrame = CFrame.new(HumanoidRootPart.Position) * CFrame.Angles(0, math.rad(270 + 0), 0) * CFrame.new(0, 0, -7)
	waterpillar1.Parent = workspace.Effects
	waterpillar2.Parent = workspace.Effects
	waterpillar3.Parent = workspace.Effects
	waterpillar4.Parent = workspace.Effects
	game.Debris:AddItem(waterpillar1, 20)
	game.Debris:AddItem(waterpillar2, 20)
	game.Debris:AddItem(waterpillar3, 20)
	game.Debris:AddItem(waterpillar4, 20)
	waterpillar1.splashattachB.particle:Emit(1)
	waterpillar1.splashattachB.splash1:Emit(50)
	waterpillar1.splashattachB.splash2:Emit(50)
	waterpillar1.splashattachB.splash3:Emit(50)
	waterpillar1.splashattachB.splash4:Emit(50)
	waterpillar1.createsound.PlaybackSpeed = math.random(145, 155) / 100
	waterpillar1.createsound:Play()
	waterpillar1.passivesound.PlaybackSpeed = math.random(245, 255) / 100
	waterpillar1.passivesound:Play()
	waterpillar2.splashattachB.particle:Emit(1)
	waterpillar2.splashattachB.splash1:Emit(50)
	waterpillar2.splashattachB.splash2:Emit(50)
	waterpillar2.splashattachB.splash3:Emit(50)
	waterpillar2.splashattachB.splash4:Emit(50)
	waterpillar3.splashattachB.particle:Emit(1)
	waterpillar3.splashattachB.splash1:Emit(50)
	waterpillar3.splashattachB.splash2:Emit(50)
	waterpillar3.splashattachB.splash3:Emit(50)
	waterpillar3.splashattachB.splash4:Emit(50)
	waterpillar3.passivesound.PlaybackSpeed = math.random(225, 265) / 100
	waterpillar3.passivesound:Play()
	waterpillar4.splashattachB.particle:Emit(1)
	waterpillar4.splashattachB.splash1:Emit(50)
	waterpillar4.splashattachB.splash2:Emit(50)
	waterpillar4.splashattachB.splash3:Emit(50)
	waterpillar4.splashattachB.splash4:Emit(50)
	local v176 = 1
	if math.random(1, 2) == 2 then
		v176 = -1
	end
	local u27 = tick()
	local u28 = 0
	local loop = nil
	loop = game:GetService("RunService").RenderStepped:connect(function()
		if tick() - u27 < 15 and HumanoidRootPart and HumanoidRootPart.Parent ~= nil and HumanoidRootPart.Parent:FindFirstChild("Effects") and not HumanoidRootPart.Parent:FindFirstChild("Effects"):FindFirstChild("Executable") then
			u28 = u28 + 4 * v176
			waterpillar1.CFrame = CFrame.new(HumanoidRootPart.Position) * CFrame.Angles(0, math.rad(u28), 0) * CFrame.new(0, 0, -7)
			waterpillar2.CFrame = CFrame.new(HumanoidRootPart.Position) * CFrame.Angles(0, math.rad(90 + u28), 0) * CFrame.new(0, 0, -7)
			waterpillar3.CFrame = CFrame.new(HumanoidRootPart.Position) * CFrame.Angles(0, math.rad(180 + u28), 0) * CFrame.new(0, 0, -7)
			waterpillar4.CFrame = CFrame.new(HumanoidRootPart.Position) * CFrame.Angles(0, math.rad(270 + u28), 0) * CFrame.new(0, 0, -7)
			return
		end
		waterpillar1:Destroy()
		waterpillar2:Destroy()
		waterpillar3:Destroy()
		waterpillar4:Destroy()
		loop:Disconnect()
	end)
end)

game.ReplicatedStorage.chidorispearstuff.spearremote.OnClientEvent:connect(function(attachment, event)
	local runservice = game:GetService("RunService")
	local repstorage = game:GetService("ReplicatedStorage")
	local function scalemodel(model,scale)
		local PrimaryPart = model.PrimaryPart
		if PrimaryPart ~= nil then
			local PrimaryPartCFrame = model:GetPrimaryPartCFrame()
			for _,object in pairs(model:GetDescendants()) do
				if object:IsA('BasePart') then	
					object.Size = object.Size*scale
					local distance = (object.Position - PrimaryPartCFrame.p)
					local rotation = (object.CFrame - object.Position)
					object.CFrame = (CFrame.new(PrimaryPartCFrame.p + distance*scale) * rotation)
				end
			end
		end
	end
	if event == 0 then
		for _, v in pairs(attachment:GetDescendants()) do
			if v:IsA("ParticleEmitter") or v:IsA("Beam") then
				local v185 = {}
				for a, b in pairs(v.Transparency.Keypoints) do
					v185[a] = NumberSequenceKeypoint.new(b.Time, 1)
				end
				v.Transparency = NumberSequence.new(v185)
				local Keypoints = v.Transparency.Keypoints
				task.spawn(function()
					for i = 1, 30 do
						if not v then
							break
						end
						if v:FindFirstChild("stop") then
							break
						end
						local v189 = {}
						for a, b in pairs(v.Transparency.Keypoints) do
							v189[a] = NumberSequenceKeypoint.new(b.Time, b.Value - math.abs(v185[a].Value - Keypoints[a].Value) / 30)
						end
						v.Transparency = NumberSequence.new(v189)
						runservice.Heartbeat:Wait()
					end
				end)()
			end
		end
		return
	end
	if event == 3 then
		for _, v in pairs(attachment:GetDescendants()) do
			if v:IsA("ParticleEmitter") or v:IsA("Beam") then
				local stopFolder = Instance.new("Folder")
				stopFolder.Name = "stop"
				stopFolder.Parent = v
				local v195 = {}
				for a, b in pairs(v.Transparency.Keypoints) do
					v195[a] = NumberSequenceKeypoint.new(b.Time, 1)
				end
				local Keypoints = v.Transparency.Keypoints
				task.spawn(function()
					for i = 1, 15 do
						if not v then
							break
						end
						local v199 = {}
						for a, b in pairs(v.Transparency.Keypoints) do
							v199[a] = NumberSequenceKeypoint.new(b.Time, b.Value + math.abs(Keypoints[a].Value - v195[a].Value) / 15)
						end
						v.Transparency = NumberSequence.new(v199)
						runservice.Heartbeat:Wait()
					end
				end)()
			end
		end
		return
	end
	if event == 2 then
		local chidorispearimpact = repstorage.chidorispearstuff.chidorispearimpact:Clone()
		chidorispearimpact.CFrame = attachment
		chidorispearimpact.Parent = workspace
		chidorispearimpact.Sound.PlaybackSpeed = math.random(70, 80) / 100
		chidorispearimpact.Sound:Play()
		chidorispearimpact.Sound2.PlaybackSpeed = math.random(70, 80) / 100
		chidorispearimpact.Sound2:Play()
		chidorispearimpact.attach.aura:Emit(20)
		chidorispearimpact.attach.bleed:Emit(30)
		chidorispearimpact.attach.cone:Emit(30)
		chidorispearimpact.attach.glow:Emit(20)
		chidorispearimpact.attach.lightning:Emit(30)
		chidorispearimpact.attach.spike:Emit(10)
		game.Debris:AddItem(chidorispearimpact, 3)
		return
	end
	if event == 1 then
		local u32 = nil
		attachment.attach2.cone.Enabled = true
		local chidorispearwave = repstorage.chidorispearstuff.chidorispearwave:Clone()
		scalemodel(chidorispearwave, 0.5)
		chidorispearwave:SetPrimaryPartCFrame(attachment.CFrame * CFrame.Angles(3.141592653589793, 0, 0))
		local foralt = 1
		for _,firstwave in pairs (chidorispearwave:GetChildren()) do
			if firstwave ~= chidorispearwave.PrimaryPart then
				local diff = Instance.new("NumberValue")
				diff.Name = "transdiff"
				diff.Value = 1 - firstwave.Transparency
				diff.Parent = firstwave
				local start = Instance.new("NumberValue")
				start.Name = "transstart"
				start.Value = firstwave.Transparency
				start.Parent = firstwave
				local alternate = Instance.new("NumberValue")
				alternate.Name = "alternate"
				alternate.Value = foralt
				alternate.Parent = firstwave
				foralt = -foralt
			end
		end
		chidorispearwave.Parent = workspace
		chidorispearwave.Base.attach.aura:Emit(20)
		chidorispearwave.Base.attach.glow:Emit(20)
		chidorispearwave.Base.attach.lightning:Emit(20)
		chidorispearwave.Base.attach.spike:Emit(5)
		chidorispearwave.Base.Sound.PlaybackSpeed = math.random(95, 105) / 100
		chidorispearwave.Base.Sound:Play()
		game.Debris:AddItem(chidorispearwave, 3)
		for i = 1, 5 do
			u32 = runservice
			task.spawn(function()
				local v211 = nil
				local one
				local two
				local three
				local lightningtrail = repstorage.chidorispearstuff.lightningtrail:Clone()
				v211 = Vector3.new(0, 0, 0)
				if math.random(1, 2) == 1 then
					one = v211 + Vector3.new(math.random(10, 1000) / 10, 0, 0)
				else
					one = v211 + Vector3.new(math.random(-1000, -10) / 10, 0, 0)
				end
				if math.random(1, 2) == 1 then
					two = one + Vector3.new(0, 0, math.random(10, 1000) / 10)
				else
					two = one + Vector3.new(0, 0, math.random(-1000, -10) / 10)
				end
				if math.random(1, 2) == 1 then
					three = two + Vector3.new(0, math.random(10, 1000) / 10, 0)
				else
					three = two + Vector3.new(0, math.random(-1000, -10) / 10, 0)
				end
				lightningtrail.CFrame = CFrame.new(attachment.Position, attachment.Position + three)
				lightningtrail.Parent = workspace
				game.Debris:AddItem(lightningtrail, 3)
				for i = 1, 20 do
					lightningtrail.CFrame = lightningtrail.CFrame * CFrame.new(math.random(-100, 100) / 100, math.random(-100, 100) / 100, -0.35) * CFrame.Angles(math.rad(math.random(-100, 100) / 85), math.rad(math.random(-100, 100) / 85), 0)
					if i > 15 then
						lightningtrail.trail.Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(0.5, (i - 15) / 5), NumberSequenceKeypoint.new(1, 1) })
					end
					u32.Heartbeat:Wait()
				end
				lightningtrail:Destroy()
			end)()
		end
		task.spawn(function()
			for i = 1, 20 do
				if not chidorispearwave then
					break
				end
				if chidorispearwave.Parent == nil then
					break
				end
				scalemodel(chidorispearwave, 1.05)
				for _, v in pairs(chidorispearwave:GetChildren()) do
					if v:FindFirstChild("transdiff") and v:FindFirstChild("transstart") and v:FindFirstChild("alternate") then
						v.Transparency = v:FindFirstChild("transstart").Value + v:FindFirstChild("transdiff").Value * (i / 20)
						v.CFrame = v.CFrame * CFrame.Angles(0, math.rad(10 * v:FindFirstChild("alternate").Value), 0)
					end
				end
				u32.Heartbeat:Wait()
			end
		end)()
	end
end)
game.ReplicatedStorage.irondiamondcrushstuff.irondiamondcrushremote.OnClientEvent:connect(function(effectobject,effecttype)
	local runservice = game:GetService("RunService")
	local repstorage = game:GetService("ReplicatedStorage")
	local stuff = repstorage.irondiamondcrushstuff
	local function scalemodel(model,scale)
		local PrimaryPart = model.PrimaryPart
		if PrimaryPart ~= nil then
			local PrimaryPartCFrame = model:GetPrimaryPartCFrame()
			for _,object in pairs(model:GetDescendants()) do
				if object:IsA('BasePart') then	
					object.Size = object.Size*scale
					local distance = (object.Position - PrimaryPartCFrame.p)
					local rotation = (object.CFrame - object.Position)
					object.CFrame = (CFrame.new(PrimaryPartCFrame.p + distance*scale) * rotation)
				end
			end
		end
	end
	if effecttype == 2 then
		local wave = stuff.ironsandwave:Clone()
		scalemodel(wave,1.5)
		wave:SetPrimaryPartCFrame(effectobject.CFrame*CFrame.new(0,0,-10))
		local foralt = 1
		for _,firstwave in pairs (wave:GetChildren()) do
			if firstwave ~= wave.PrimaryPart then
				local diff = Instance.new("NumberValue")
				diff.Name = "transdiff"
				diff.Value = 1 - firstwave.Transparency
				diff.Parent = firstwave
				local start = Instance.new("NumberValue")
				start.Name = "transstart"
				start.Value = firstwave.Transparency
				start.Parent = firstwave
				local alternate = Instance.new("NumberValue")
				alternate.Name = "alternate"
				alternate.Value = foralt
				alternate.Parent = firstwave
				foralt = -foralt
			end
		end
		wave.Parent = workspace
		game.Debris:AddItem(wave,3)

		task.spawn(function()
			local waveimax = 20
			for wavei=1, waveimax do
				if wave and wave.Parent ~= nil then
					scalemodel(wave,1.07)
					for _,secondwave in pairs (wave:GetChildren()) do
						if secondwave:FindFirstChild("transdiff") and secondwave:FindFirstChild("transstart") and secondwave:FindFirstChild("alternate") then
							secondwave.Transparency = secondwave:FindFirstChild("transstart").Value + (secondwave:FindFirstChild("transdiff").Value*(wavei/waveimax))
							secondwave.CFrame = secondwave.CFrame*CFrame.Angles(0,math.rad(10*secondwave:FindFirstChild("alternate").Value),0)
						end
					end
					runservice.Heartbeat:Wait()
				else
					break;
				end
			end
		end)()
	elseif effecttype == 1 then
		local diamond = stuff.ironsanddiamond:Clone()
		diamond.CFrame = effectobject.CFrame*CFrame.Angles(math.rad(90),0,0)
		diamond.Size = diamond.Size/2
		diamond.Parent = workspace
		diamond.create.EmitterSize = 75
		diamond.create:Play()
		local tweeninfo = TweenInfo.new(
			1,
			Enum.EasingStyle.Cubic,
			Enum.EasingDirection.Out,
			0,
			false,
			0
		)
		local goal = {
			Transparency = 0,
			Size = diamond.Size*2,
		}
		local tween = game:GetService("TweenService"):Create(diamond,tweeninfo,goal)
		tween:Play()
		tween.Completed:connect(function()
			tween:Destroy()
		end)
		task.spawn(function()
			for i=1, 20 do
				local sandtrail = stuff.ironsandtrail:Clone()
				local randomoffset = Vector3.new(0,0,0)
				if math.random(1,2) == 1 then
					randomoffset = randomoffset + Vector3.new(math.random(10,1000)/10,0,0)
				else
					randomoffset = randomoffset + Vector3.new(math.random(-1000,-10)/10,0,0)
				end
				if math.random(1,2) == 1 then
					randomoffset = randomoffset + Vector3.new(0,0,math.random(10,1000)/10)
				else
					randomoffset = randomoffset + Vector3.new(0,0,math.random(-1000,-10)/10)
				end
				if math.random(1,2) == 1 then
					randomoffset = randomoffset + Vector3.new(0,math.random(10,1000)/10,0)
				else
					randomoffset = randomoffset + Vector3.new(0,math.random(-1000,-10)/10,0)
				end
				sandtrail.CFrame = CFrame.new(diamond.Position + randomoffset,diamond.Position)
				sandtrail.Parent = workspace
				game.Debris:AddItem(sandtrail,3)
				task.spawn(function()
					for i=1, 40 do
						sandtrail.CFrame = sandtrail.CFrame:lerp(diamond.CFrame , 0.15)
						if i > 30 then
							sandtrail.trail.Transparency = NumberSequence.new({
								NumberSequenceKeypoint.new(0,1),
								NumberSequenceKeypoint.new(0.5,(i-30)/10),
								NumberSequenceKeypoint.new(1,1),
							})
						end
						runservice.RenderStepped:Wait()
					end
					sandtrail:Destroy()
				end)()
				wait()
			end
		end)()
		local lastwave = tick()
		local start = tick()
		local rotatespeed = 10
		local rotate = 0
		local func;
		func = runservice.RenderStepped:connect(function()
			if not effectobject or effectobject.Parent == nil or typeof(effectobject) ~= "Instance" then
				local boomframe = diamond.CFrame
				local boom = stuff.ironsandboom:Clone()
				boom.CFrame = boomframe
				boom.Parent = workspace
				game.Debris:AddItem(boom,5)
				boom.Attachment.dust:Emit(30)
				boom.Attachment.lightning:Emit(30)
				boom.Attachment.particle:Emit(30)
				boom.Attachment.particle2:Emit(10)
				boom.Sound1:Play()
				boom.Sound2:Play()
				boom.Sound3.EmitterSize = 50
				boom.Sound3:Play()
				boom.Sound4:Play()
				task.spawn(function()
					local balls = {}
					for i=1, 18 do
						local ball = stuff.ironsandball:Clone()
						local randomoffset = Vector3.new(0,0,0)
						if math.random(1,2) == 1 then
							randomoffset = randomoffset + Vector3.new(math.random(10,1000)/10,0,0)
						else
							randomoffset = randomoffset + Vector3.new(math.random(-1000,-10)/10,0,0)
						end
						if math.random(1,2) == 1 then
							randomoffset = randomoffset + Vector3.new(0,0,math.random(10,1000)/10)
						else
							randomoffset = randomoffset + Vector3.new(0,0,math.random(-1000,-10)/10)
						end
						ball.speed.Value = -math.random(25,55)/100
						ball.CFrame = CFrame.new(boomframe.p,boomframe.p + randomoffset)
						ball.Parent = workspace
						table.insert(balls,ball)
					end
					local bstart = tick()
					local bfunc;
					bfunc = runservice.RenderStepped:connect(function()
						if tick() - bstart >= 5 then
							for _,ball in pairs (balls) do
								if ball and ball.Parent ~= nil and typeof(ball) == "Instance" then
									ball:Destroy()
								end
							end
							bfunc:Disconnect()
						else
							for _,ball in pairs (balls) do
								if ball and ball.Parent ~= nil and typeof(ball) == "Instance" and not ball:FindFirstChild("done") then
									local params = RaycastParams.new()
									params.FilterType = Enum.RaycastFilterType.Exclude
									params.FilterDescendantsInstances = {game.Workspace.Alive,game.Workspace.Projectiles,boom,balls,diamond}
									params.IgnoreWater = true
									local result = workspace:Raycast(ball.Position + Vector3.new(0,1,0),Vector3.new(0,-3,0),params)
									if result and result.Instance and result.Instance.CanCollide and result.Instance.Anchored and ball.gravity.Value < 0 then
										local done = Instance.new("Folder")
										done.Name = "done"
										done.Parent = ball
										ball.CFrame = CFrame.new(result.Position)
										ball.attach.dust.Enabled = false
										ball.Trail.Enabled = false
										local puddle = stuff.ironsandpuddle:Clone()
										puddle.CFrame = ball.CFrame
										puddle.Transparency = 1
										puddle.Parent = workspace
										game.Debris:AddItem(puddle,10)
										local tweeninfo = TweenInfo.new(
											1,
											Enum.EasingStyle.Cubic,
											Enum.EasingDirection.Out,
											0,
											false,
											0
										)
										local ransize = math.random(50,150)/10
										local goal = {
											Scale = Vector3.new(ransize,0.1,ransize),
										}
										local goal2 = {
											Transparency = 0,
										}
										local tween2 = game:GetService("TweenService"):Create(puddle,tweeninfo,goal2)
										tween2:Play()
										tween2.Completed:connect(function()
											tween2:Destroy()
										end)
										local tween = game:GetService("TweenService"):Create(puddle.Mesh,tweeninfo,goal)
										tween:Play()
										tween.Completed:connect(function()
											tween:Destroy()
										end)
									else
										ball.gravity.Value = ball.gravity.Value - 0.125
										local forward = ball.speed.Value*2
										local down = ball.gravity.Value
										ball.CFrame = ball.CFrame*CFrame.new(0,down,forward)
									end
								end
							end
						end
					end)
				end)()
				for i=1, 15 do
					task.spawn(function()
						local lightningtrail = stuff.lightningtrail:Clone()
						local randomoffset = Vector3.new(0,0,0)
						if math.random(1,2) == 1 then
							randomoffset = randomoffset + Vector3.new(math.random(10,1000)/10,0,0)
						else
							randomoffset = randomoffset + Vector3.new(math.random(-1000,-10)/10,0,0)
						end
						if math.random(1,2) == 1 then
							randomoffset = randomoffset + Vector3.new(0,0,math.random(10,1000)/10)
						else
							randomoffset = randomoffset + Vector3.new(0,0,math.random(-1000,-10)/10)
						end
						if math.random(1,2) == 1 then
							randomoffset = randomoffset + Vector3.new(0,math.random(10,1000)/10,0)
						else
							randomoffset = randomoffset + Vector3.new(0,math.random(-1000,-10)/10,0)
						end
						lightningtrail.CFrame = CFrame.new(boomframe.p,boomframe.p + randomoffset)
						lightningtrail.Parent = workspace
						game.Debris:AddItem(lightningtrail,3)
						for i=1, 20 do
							lightningtrail.CFrame = lightningtrail.CFrame*CFrame.new(math.random(-100,100)/100,math.random(-100,100)/100,-3)*CFrame.Angles(math.rad(math.random(-100,100)/85),math.rad(math.random(-100,100)/85),0)
							if i > 15 then
								lightningtrail.trail.Transparency = NumberSequence.new({
									NumberSequenceKeypoint.new(0,1),
									NumberSequenceKeypoint.new(0.5,(i-15)/5),
									NumberSequenceKeypoint.new(1,1),
								})
							end
							runservice.RenderStepped:Wait()
						end
						lightningtrail:Destroy()
					end)()
				end
				local tweeninfo2 = TweenInfo.new(
					1,
					Enum.EasingStyle.Cubic,
					Enum.EasingDirection.Out,
					0,
					false,
					0
				)
				local goal2 = {
					Transparency = 1,
					Size = diamond.Size*3,
				}
				local tween2 = game:GetService("TweenService"):Create(diamond,tweeninfo2,goal2)
				tween2:Play()
				tween2.Completed:connect(function()
					tween2:Destroy()
					diamond:Destroy()
				end)
				func:Disconnect()
			else
				if tick() - start >= 0.75 and rotatespeed == 10 then
					rotatespeed = 20
					diamond.throw:Play()
				end
				rotate = rotate + rotatespeed
				diamond.CFrame = effectobject.CFrame*CFrame.Angles(math.rad(90),math.rad(rotate),0)
				if tick() - lastwave >= 0.05 and rotatespeed == 20 then
					lastwave = tick()
					local wave = stuff.wavepart:Clone()
					wave.CFrame = effectobject.CFrame*CFrame.new(0,0,-10)*CFrame.Angles(math.rad(90),0,0)
					wave.Transparency = 0.5
					wave.Parent = workspace
					game.Debris:AddItem(wave,5)
					task.spawn(function()
						for i=1, 25 do
							wave.CFrame = effectobject.CFrame*CFrame.new(0,0,-10)*CFrame.Angles(math.rad(90),0,0)
							wave.Mesh.Scale = wave.Mesh.Scale + Vector3.new(0.01,0.01,0.01)
							wave.Transparency = 0.5 + 0.5*(i/25)
							runservice.RenderStepped:Wait()
						end
					end)()
				end
			end
		end)
	elseif effecttype == 0 then
		local platform = stuff.ironsandplatform:Clone()
		platform.CFrame = effectobject.HumanoidRootPart.CFrame*CFrame.new(0.5,-6.35,1.5)*CFrame.Angles(math.rad(180),math.rad(180),0)
		platform.Parent = workspace
		local tweeninfo = TweenInfo.new(
			0.5,
			Enum.EasingStyle.Cubic,
			Enum.EasingDirection.Out,
			0,
			false,
			0
		)
		local goal = {
			Transparency = 0,
		}
		local tween = game:GetService("TweenService"):Create(platform,tweeninfo,goal)
		tween:Play()
		tween.Completed:connect(function()
			tween:Destroy()
		end)
		local start = tick()
		local func;
		func = runservice.RenderStepped:connect(function()
			if tick() - start >= 3.5 then
				platform.Attachment.dust.Enabled = false
				local goal2 = {
					Transparency = 1,
				}
				local tween2 = game:GetService("TweenService"):Create(platform,tweeninfo,goal2)
				tween2:Play()
				tween2.Completed:connect(function()
					tween2:Destroy()
					platform:Destroy()
				end)
				func:Disconnect()
			else
				platform.CFrame = effectobject.HumanoidRootPart.CFrame*CFrame.new(0.5,-6.35,1.5)*CFrame.Angles(math.rad(180),math.rad(180),0)
			end
		end)
		task.spawn(function()
			for i=1, 30 do
				local sandtrail = stuff.bigironsandtrail:Clone()
				local randomoffset = Vector3.new(0,0,0)
				if math.random(1,2) == 1 then
					randomoffset = randomoffset + Vector3.new(math.random(10,1000)/20,0,0)
				else
					randomoffset = randomoffset + Vector3.new(math.random(-1000,-10)/20,0,0)
				end
				if math.random(1,2) == 1 then
					randomoffset = randomoffset + Vector3.new(0,0,math.random(10,1000)/20)
				else
					randomoffset = randomoffset + Vector3.new(0,0,math.random(-1000,-10)/20)
				end
				if math.random(1,2) == 1 then
					randomoffset = randomoffset + Vector3.new(0,math.random(10,100)/20,0)
				else
					randomoffset = randomoffset + Vector3.new(0,math.random(-1000,-10)/20,0)
				end
				local mag = (platform.Position - (platform.Position + randomoffset)).magnitude
				sandtrail.CFrame = CFrame.new(platform.Position + randomoffset,platform.Position)
				sandtrail.Parent = workspace
				game.Debris:AddItem(sandtrail,3)
				task.spawn(function()
					for i=1, 60 do
						if i <= 40 then
							sandtrail.CFrame = CFrame.new(platform.Position + randomoffset,platform.Position)*CFrame.new(0,0,(-i/40)*mag)
							if i == 40 then
								game.Debris:AddItem(sandtrail,5)
							end
						else
							sandtrail.CFrame = CFrame.new(platform.Position + randomoffset,platform.Position)*CFrame.new(0,0,-mag)
						end
						runservice.RenderStepped:Wait()
					end
					game.Debris:AddItem(sandtrail,5)
				end)()
				wait(0.025)
			end
		end)()
	end
end)
game.ReplicatedStorage.heavenlystompstuff.stompremote.OnClientEvent:connect(function(p21, p22, p23, p24)
	local runservice = game:GetService("RunService")
	local repstorage = game:GetService("ReplicatedStorage")
	local function scalemodel(model,scale)
		local PrimaryPart = model.PrimaryPart
		if PrimaryPart ~= nil then
			local PrimaryPartCFrame = model:GetPrimaryPartCFrame()
			for _,object in pairs(model:GetDescendants()) do
				if object:IsA('BasePart') then	
					object.Size = object.Size*scale
					local distance = (object.Position - PrimaryPartCFrame.p)
					local rotation = (object.CFrame - object.Position)
					object.CFrame = (CFrame.new(PrimaryPartCFrame.p + distance*scale) * rotation)
				end
			end
		end
	end
	if not p24 then
		task.spawn(function()
			for i = 1, 3 do
				task.spawn(function()
					local crater = repstorage.heavenlystompstuff.crater:Clone()
					scalemodel(crater, 0.5)
					for _, v in pairs(crater:GetChildren()) do
						if v:IsA("BasePart") then
							v.Color = p22
							v.Material = p23
						end
					end
					local v297 = math.rad(math.random(-360, 360))
					crater:SetPrimaryPartCFrame(CFrame.new(p21) * CFrame.Angles(0, v297, 0))
					crater.Parent = workspace
					for i = 1, 20 do
						scalemodel(crater, 1.035)
						crater:SetPrimaryPartCFrame(CFrame.new(p21) * CFrame.Angles(0, v297, 0) * CFrame.new(0, i / 20, 0))
						runservice.RenderStepped:Wait()
					end
					for i = 1, 20 do
						scalemodel(crater, 1.035)
						crater:SetPrimaryPartCFrame(CFrame.new(p21) * CFrame.Angles(0, v297, 0) * CFrame.new(0, 1 - 5 * (i / 20), 0))
						runservice.RenderStepped:Wait()
					end
					crater:Destroy()
				end)()
				wait(0.05)
			end
		end)()
	end
	local SoundPart = Instance.new("Part")
	SoundPart.Anchored = true
	SoundPart.Size = Vector3.new(1, 1, 1)
	SoundPart.CanCollide = false
	SoundPart.Transparency = 1
	SoundPart.CFrame = CFrame.new(p21)
	SoundPart.Parent = workspace
	if not p24 then
		local Sound = Instance.new("Sound", SoundPart)
		Sound.Volume = 1.25
		Sound.SoundId = "rbxassetid://168514932"
		Sound.PlaybackSpeed = math.random(75, 85) / 100
		Sound:Play()
	end
	local Sound = Instance.new("Sound", SoundPart)
	Sound.Volume = 0.85
	Sound.SoundId = "rbxassetid://3041191430"
	Sound.PlaybackSpeed = math.random(125, 135) / 100
	Sound:Play()
	game.Debris:AddItem(SoundPart, 3)
	local groundeffect = repstorage.heavenlystompstuff.groundeffect:Clone()
	groundeffect.CFrame = CFrame.new(p21 + Vector3.new(0, 0.5, 0))
	groundeffect.Parent = workspace
	if not p24 then
		groundeffect.Sound:Play()
		groundeffect.Attachment.particle:Emit(5)
		groundeffect.Attachment.particle2:Emit(15)
		groundeffect.Attachment2.particle3:Emit(50)
	else
		groundeffect.WaterSound:Play()
		groundeffect.Attachment.particle:Emit(5)
		groundeffect.Attachment.waterparticle:Emit(15)
		groundeffect.Attachment2.particle3:Emit(50)
	end
	game.Debris:AddItem(groundeffect, 5)
	if not p24 then
		for i = 1, 10 do
			local Part = Instance.new("Part")
			local v306 = math.random(85, 95) / 50
			Part.Size = Vector3.new(v306, v306, v306)
			Part.CanCollide = false
			Part.Anchored = false
			Part.Material = p23
			Part.Color = p22
			Part.BackSurface = Enum.SurfaceType.Smooth
			Part.FrontSurface = Enum.SurfaceType.Smooth
			Part.LeftSurface = Enum.SurfaceType.Smooth
			Part.RightSurface = Enum.SurfaceType.Smooth
			Part.TopSurface = Enum.SurfaceType.Smooth
			Part.BottomSurface = Enum.SurfaceType.Smooth
			Part.CFrame = CFrame.new(p21) * CFrame.new(math.random(-100, 100) / 15, 0, math.random(-100, 100) / 15)
			Part.Parent = workspace
			Part.RotVelocity = Vector3.new(math.random(-50, 50), math.random(-50, 50), math.random(-50, 50))
			Part.Velocity = Vector3.new(math.random(-100, 100) / 15, math.random(550, 700) / 8, math.random(-100, 100) / 15)
			local tween = game:GetService("TweenService"):Create(Part, TweenInfo.new(2, Enum.EasingStyle.Cubic, Enum.EasingDirection.Out, 0, false, 0), {
				Size = Vector3.new(0, 0, 0)
			})
			tween:Play()
			tween.Completed:connect(function()
				Part:Destroy()
				tween:Destroy()
			end)
		end
	end
	local stompwave = repstorage.heavenlystompstuff.stompwave:Clone()
	scalemodel(stompwave, 0.5)
	stompwave:SetPrimaryPartCFrame(CFrame.new(p21 - Vector3.new(0, 0.25, 0)))
	local foralt = 1
	for _,firstwave in pairs (stompwave:GetChildren()) do
		if firstwave ~= stompwave.PrimaryPart then
			local diff = Instance.new("NumberValue")
			diff.Name = "transdiff"
			diff.Value = 1 - firstwave.Transparency
			diff.Parent = firstwave
			local start = Instance.new("NumberValue")
			start.Name = "transstart"
			start.Value = firstwave.Transparency
			start.Parent = firstwave
			local alternate = Instance.new("NumberValue")
			alternate.Name = "alternate"
			alternate.Value = foralt
			alternate.Parent = firstwave
			foralt = -foralt
		end
	end
	stompwave.Parent = workspace
	game.Debris:AddItem(stompwave, 3)
	task.spawn(function()
		for i = 1, 40 do
			if not stompwave then
				break
			end
			if stompwave.Parent == nil then
				break
			end
			scalemodel(stompwave, 1.02)
			for _, v in pairs(stompwave:GetChildren()) do
				if v:FindFirstChild("transdiff") and v:FindFirstChild("transstart") and v:FindFirstChild("alternate") then
					v.Transparency = v:FindFirstChild("transstart").Value + v:FindFirstChild("transdiff").Value * (i / 40)
					v.CFrame = v.CFrame * CFrame.Angles(0, math.rad(3.5 * v:FindFirstChild("alternate").Value), 0)
				end
			end
			runservice.RenderStepped:Wait()
		end
	end)()
	if not p24 then
		local crackpart = repstorage.heavenlystompstuff.crackpart:Clone()
		crackpart.crackimage.Transparency = 1
		crackpart.CFrame = CFrame.new(p21 + Vector3.new(0, 0.025, 0)) * CFrame.Angles(0, math.rad(math.random(-360, 360)), 0)
		crackpart.Parent = workspace
		game.Debris:AddItem(crackpart, 5)
		task.spawn(function()
			for i = 1, 15 do
				crackpart.crackimage.Transparency = 1 - i / 20
				crackpart.Size = crackpart.Size + Vector3.new(0.6, 0, 0.6)
				crackpart.CFrame = crackpart.CFrame * CFrame.Angles(0, 0.12217304763960307, 0)
				runservice.RenderStepped:Wait()
			end
		end)()
	end
end)

local function WindVortex(char)

	local ezCF = char.HumanoidRootPart.CFrame.lookVector
	local ball = FXFolder:WaitForChild("Wind Vortex"):WaitForChild("Vortex"):Clone()
	ball.Parent = workspace.Projectiles
	ball.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(0,0,-2)
	ball.Anchored = false
	ball.Wind2:Play()
	game.Debris:AddItem(ball,2)

	local bvel = Instance.new("BodyVelocity",ball)
	bvel.MaxForce = Vector3.new(math.huge,math.huge,math.huge)
	bvel.Velocity = ezCF * 150 + Vector3.new(0,30,0)

	local tweenInfo = TweenInfo.new(1.25,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
	local tween = TweenService:Create(bvel,tweenInfo,{Velocity = ezCF * 25 + Vector3.new(0,-15,0)})
	tween:Play()

	local tweenInfo = TweenInfo.new(1,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
	local tween = TweenService:Create(ball,tweenInfo,{Size = Vector3.new(100,35,100)})
	tween:Play()

	wait(1)

	if ball.Parent then
		ball.Attachment.Explode.Enabled = false
		ball.Attachment.ParticleEmitter.Enabled = false

		local tweenInfo = TweenInfo.new(1,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tween = TweenService:Create(ball.Wind2,tweenInfo,{Volume = 0})
		tween:Play()

		local tweenInfo = TweenInfo.new(1,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tween = TweenService:Create(ball,tweenInfo,{Size = Vector3.new(25,5,25), Transparency = 1})
		tween:Play()
	end

end

local function ChainPierce(char, enemyroot)

	local effects = char.Effects
	local portal = FXFolder:WaitForChild("Chain Pierce"):WaitForChild("Portal"):Clone()
	local Size = portal.Size
	portal.CFrame = enemyroot.CFrame * CFrame.new(math.random(-6, 6), 4, math.random(-6, 6))
	portal.CFrame = CFrame.new(portal.Position, enemyroot.Position)
	portal.Size = Vector3.new(0,0,0)
	portal.Parent = workspace
	TweenService:Create(portal, TweenInfo.new(.7), {Size=Vector3.new(6,6,1)}):Play()
	TweenService:Create(portal.Decal, TweenInfo.new(.7), {Transparency = 1}):Play()
	game.Debris:AddItem(portal, 6)	

	spawn(function()
		while portal do
			portal.CFrame = portal.CFrame * CFrame.Angles(0,0,math.rad(1))
			wait()
		end
	end)

	local origin = portal.CFrame
	local p = FXFolder:WaitForChild("Chain Pierce"):WaitForChild("Part"):Clone()
	p.Parent = game.Workspace
	p.CFrame = origin * CFrame.new(0,0,-1)
	game.Debris:AddItem(p, 5)

	local FloorPortal = FXFolder:WaitForChild("Chain Pierce"):WaitForChild("FloorPortal"):Clone()
	FloorPortal.Parent = enemyroot
	FloorPortal.CFrame = enemyroot.CFrame-- * CFrame.Angles(math.rad(90),math.rad(0),math.rad(0)) 
	game:GetService("Debris"):AddItem(FloorPortal, 3)
	task.spawn(function()
		game:GetService("TweenService"):Create(FloorPortal, TweenInfo.new(0.75), {Size = FloorPortal.Size * 4}):Play()
		delay(0.75, function()
			game:GetService("TweenService"):Create(FloorPortal, TweenInfo.new(0.5), {Size = FloorPortal.Size / 10}):Play()
			game:GetService("TweenService"):Create(FloorPortal.Decal, TweenInfo.new(0.5), {Transparency = 1}):Play()
		end)
	end)
end

local function ChainSpike(char, enemyroot)

	local effects = char.Effects
	local portal = FXFolder:WaitForChild("Chain Pierce"):WaitForChild("Portal"):Clone()
	local Size = portal.Size
	portal.CFrame = enemyroot.CFrame * CFrame.new(math.random(-6, 6), 4, math.random(-6, 6))
	portal.CFrame = CFrame.new(portal.Position, enemyroot.Position)
	portal.Size = Vector3.new(0,0,0)
	portal.Parent = workspace
	TweenService:Create(portal, TweenInfo.new(.7), {Size=Vector3.new(6,6,1)}):Play()
	TweenService:Create(portal.Decal, TweenInfo.new(.7), {Transparency = 1}):Play()
	game.Debris:AddItem(portal, 6)	

	spawn(function()
		while portal do
			portal.CFrame = portal.CFrame * CFrame.Angles(0,0,math.rad(1))
			wait()
		end
	end)

	local origin = portal.CFrame
	local p = FXFolder:WaitForChild("Chain Pierce"):WaitForChild("Part"):Clone()
	p.Parent = game.Workspace
	p.CFrame = origin * CFrame.new(0,0,-1)
	game.Debris:AddItem(p, 5)

	local FloorPortal = FXFolder:WaitForChild("Chain Pierce"):WaitForChild("FloorPortal"):Clone()
	FloorPortal.Parent = enemyroot
	FloorPortal.CFrame = enemyroot.CFrame-- * CFrame.Angles(math.rad(90),math.rad(0),math.rad(0)) 
	game:GetService("Debris"):AddItem(FloorPortal, 3)
	task.spawn(function()
		game:GetService("TweenService"):Create(FloorPortal, TweenInfo.new(0.75), {Size = FloorPortal.Size * 4}):Play()
		delay(0.75, function()
			game:GetService("TweenService"):Create(FloorPortal, TweenInfo.new(0.5), {Size = FloorPortal.Size / 10}):Play()
			game:GetService("TweenService"):Create(FloorPortal.Decal, TweenInfo.new(0.5), {Transparency = 1}):Play()
		end)
	end)

	--[[local portal = FXFolder:WaitForChild("Chain Pierce"):WaitForChild("Portal"):Clone()
	local Size = portal.Size
	portal.CFrame = enemyroot.CFrame * CFrame.new(math.random(-6, 6), 4, math.random(-6, 6))
	portal.CFrame = CFrame.new(portal.Position, enemyroot.Position)
	portal.Size = Vector3.new(0,0,0)
	portal.Parent = workspace
	TweenService:Create(portal, TweenInfo.new(.7), {Size=Vector3.new(6,6,1)}):Play()
	TweenService:Create(portal.Decal, TweenInfo.new(.7), {Transparency = 1}):Play()
	game.Debris:AddItem(portal, 6)	

	spawn(function()
		while portal do
			portal.CFrame = portal.CFrame * CFrame.Angles(0,0,math.rad(1))
			wait()
		end
	end)

	local origin = portal.CFrame
	local p = FXFolder:WaitForChild("Chain Pierce"):WaitForChild("Part"):Clone()
	p.Parent = game.Workspace
	p.CFrame = origin * CFrame.new(0,0,-1)
	game.Debris:AddItem(p, 5)

	local FloorPortal = FXFolder:WaitForChild("Chain Pierce"):WaitForChild("FloorPortal"):Clone()
	FloorPortal.Parent = enemyroot
	FloorPortal.CFrame = enemyroot.CFrame-- * CFrame.Angles(math.rad(90),math.rad(0),math.rad(0)) 
	game:GetService("Debris"):AddItem(FloorPortal, 3)
	task.spawn(function()
		game:GetService("TweenService"):Create(FloorPortal, TweenInfo.new(0.75), {Size = FloorPortal.Size * 4}):Play()
		delay(0.75, function()
			game:GetService("TweenService"):Create(FloorPortal, TweenInfo.new(0.5), {Size = FloorPortal.Size / 10}):Play()
			game:GetService("TweenService"):Create(FloorPortal.Decal, TweenInfo.new(0.5), {Transparency = 1}):Play()
		end)
	end)]]
end

local function DarknessGenjutsu()
	print("DOING DA SPINNY THINGY FR!!")
	local Clone = script.Spinny:Clone()
	Clone.Enabled = true
	Clone.Parent = plr.PlayerGui
	coroutine.wrap(function()


		local tweenInfo = TweenInfo.new(1,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tween = TweenService:Create(Clone.Frame,tweenInfo,{BackgroundTransparency=0})
		tween:Play()

		task.wait(8)

		local tweenInfo = TweenInfo.new(1,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tween = TweenService:Create(Clone.Frame,tweenInfo,{BackgroundTransparency=1})
		tween:Play()
		task.wait(1)
		Clone:Destroy()
	end)()
end

local function ChainBind(char, enemyroot)

	for i = 1, 7 do
		local portal = FXFolder:WaitForChild("Chain Pierce"):WaitForChild("Portal"):Clone()
		local Size = portal.Size
		portal.CFrame = enemyroot.CFrame * CFrame.new(math.random(-6, 6), 4, math.random(-6, 6))
		portal.CFrame = CFrame.new(portal.Position, enemyroot.Position)
		portal.Size = Vector3.new(0,0,0)
		portal.Parent = workspace
		TweenService:Create(portal, TweenInfo.new(.7), {Size=Vector3.new(6,6,1)}):Play()
		TweenService:Create(portal.Decal, TweenInfo.new(.7), {Transparency = 1}):Play()
		game.Debris:AddItem(portal, 6)

		spawn(function()
			while portal do
				portal.CFrame = portal.CFrame * CFrame.Angles(0,0,math.rad(1))
				wait()
			end
		end)

		local FloorPortal = FXFolder:WaitForChild("Chain Bind"):WaitForChild("FloorPortal"):Clone()
		FloorPortal.Parent = enemyroot
		FloorPortal.CFrame = enemyroot.CFrame * CFrame.new(0,-4,0) * CFrame.Angles(math.rad(90),math.rad(0),math.rad(0)) 
		game:GetService("Debris"):AddItem(FloorPortal, 3)
		task.spawn(function()
			game:GetService("TweenService"):Create(FloorPortal, TweenInfo.new(0.75), {Size = FloorPortal.Size * 4}):Play()
			delay(0.75, function()
				game:GetService("TweenService"):Create(FloorPortal, TweenInfo.new(0.5), {Size = FloorPortal.Size / 4}):Play()
				game:GetService("TweenService"):Create(FloorPortal.Decal, TweenInfo.new(0.5), {Transparency = 1}):Play()
			end)
		end)
	end	
end

local function BurningAsh(char)

	local humanoid = char.Humanoid
	for i = 1,50 do
		--local ignited = false
		local part = FXFolder:WaitForChild("Burning Ash"):WaitForChild("Ash"):Clone()
		--_G.AddItem(part,40)
		part.Name = "BurningAsh"
		part.Parent = game.Workspace
		part.Anchored = false
		part.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(math.random(-15,15),math.random(-8,18),math.random(-50,-20)) * CFrame.Angles(math.random(-180,180),math.rad(math.random(-10,10)),math.random(-180,180))
		--CFrame.new(math.random(-30,50),math.random(-8,30),math.random(-50,50)) * CFrame.Angles(math.random(-180,180),math.random(-180,180),math.random(-180,180))

		game:GetService("TweenService"):Create(part,TweenInfo.new(0.5, Enum.EasingStyle.Circular ,Enum.EasingDirection.InOut), {Size = Vector3.new(20,20,20), Transparency = 0.4}):Play()
		delay(0.5, function()
			part.Size = Vector3.new(20,20,20)
		end)

		local bvel = Instance.new("BodyVelocity",part)
		bvel.MaxForce = Vector3.new(math.huge,math.huge,math.huge)
		bvel.Velocity = Vector3.new(math.random(-1,1),math.random(-1,1),math.random(-1,1))
		local tweenInfo = TweenInfo.new(10,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tween = TweenService:Create(bvel,tweenInfo,{Velocity = Vector3.new(0,0,0)})
		tween:Play()		

		local anim = humanoid:LoadAnimation(FXFolder:WaitForChild("Burning Ash"):WaitForChild("Animation"))
		anim:Play()
		local d = false
		if not d then
			d = true
			spawn(function()
				wait(5)
				d = false
			end)
			anim:GetMarkerReachedSignal("Bite"):Connect(function(paramString)
				part.Ignited.Value = true
			end)
		end

		part.Ignited:GetPropertyChangedSignal("Value"):Connect(function()
			if part.Ignited.Value ~= true then return end

			wait(0.1)
			part.Material = Enum.Material.Neon

			game:GetService("TweenService"):Create(part, TweenInfo.new(0.3,Enum.EasingStyle.Linear, Enum.EasingDirection.Out) ,{Color=Color3.fromRGB(255, 76, 41),Size=Vector3.new(40,40,40),Transparency = 1}):Play()
			delay(0.3, function()
				part.Size = Vector3.new(40, 40, 40)
			end)
			--	local tween2 = TweenService:Create(part,TweenInfo.new(0.3,Enum.EasingStyle.Linear, Enum.EasingDirection.Out) ,{Color=Color3.fromRGB(255, 76, 41),Size=Vector3.new(40,40,40),Transparency = 1})
			--	tween2:Play()
			--game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(burnSound,{0.3,Enum.EasingStyle.Linear, Enum.EasingDirection.Out},{Volume = 0})
			--	local audioTween = TweenService:Create(burnSound,TweenInfo.new(0.3,Enum.EasingStyle.Linear, Enum.EasingDirection.Out),{Volume = 0})
			--	audioTween:Play()
			wait(53)
			part:Destroy() 

		end)

	end
end

local function EarthDragon(char)
	local mud = FXFolder:WaitForChild("Earth Dragon Bullet"):WaitForChild("Mud"):Clone()
	mud.Parent = workspace	
	mud.Anchored = true 
	mud.Size = Vector3.new(0,0,0)	
	mud.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(0,-2.3,-11)	

	local watersound = mud.WaterSound
	watersound:Play()

	local tweenInfo = TweenInfo.new(0.2,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)	
	local tween = TweenService:Create(mud, tweenInfo, {Size = Vector3.new(18.1, 1.532, 18.1)} )	
	tween:Play()
	--	game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(mud, {0.2, Enum.EasingStyle.Linear}, {Size = Vector3.new(18.1, 1.532, 18.1)})

	wait(0.1)
	local dragon = FXFolder:WaitForChild("Earth Dragon Bullet"):WaitForChild("MudDragonHead"):Clone()		
	dragon.Parent = workspace	
	dragon.Anchored = true	
	dragon.Size = Vector3.new(10.553, 7.086, 19)-- 4.397, 7.086, 19	
	dragon.CFrame = mud.CFrame * CFrame.new(0,-2,0) * CFrame.fromOrientation(0.27,0,0)	

	local tweenInfo = TweenInfo.new(0.9,Enum.EasingStyle.Linear, Enum.EasingDirection.Out)	
	local tween2 = TweenService:Create(dragon, tweenInfo,{CFrame = dragon.CFrame * CFrame.new(0,3,0)}) --{Size = Vector3.new(4.397, 7.086, 19)
	tween2:Play()
	--game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(dragon, {0.9,Enum.EasingStyle.Linear}, {CFrame = dragon.CFrame * CFrame.new(0,3,0)})

	local sound = dragon.Sound
	local roar = dragon.Roar
	sound:Play()

	wait(0.5)

	sound:Stop()
	local ball = FXFolder:WaitForChild("Earth Dragon Bullet"):WaitForChild("Part"):Clone()	
	ball.Parent = workspace	
	ball.Anchored = true	
	ball.CanCollide = false 	
	ball.Size = Vector3.new(0,0,0) --1.5, 2, 2	
	ball.CFrame = dragon.CFrame * CFrame.new(0,-0.5,-5.5)	
	local tweenInfo = TweenInfo.new(0.5,Enum.EasingStyle.Linear, Enum.EasingDirection.Out)
	local tween3 = TweenService:Create(ball, tweenInfo, {Size = Vector3.new(1.5, 2, 2)})	
	tween3:Play()
	--game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(ball, {0.5, Enum.EasingStyle.Linear},{Size = Vector3.new(1.5, 2, 2)} )
	delay(0.7,function()
		roar:Play()
	end)

	delay(5, function()
		dragon:Destroy()
		mud:Destroy()
		ball:Destroy()
	end)
end

local function HiddenMist(char)


	for i = 1,80 do
		local part = FXFolder:WaitForChild("Hidden Mist"):WaitForChild("Mist"):Clone()
		game:GetService("Debris"):AddItem(part,90)
		part.Parent = game.Workspace.Projectiles
		part.Anchored = false
		part.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(math.random(-90,90),math.random(-8,30),math.random(-90,90)) * CFrame.Angles(math.random(-180,180),math.random(-180,180),math.random(-180,180))
		local tweenInfo = TweenInfo.new(0.25,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tween = TweenService:Create(part,tweenInfo,{Size = Vector3.new(60,60,60), Transparency = 0.9})
		tween:Play()
		--	game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(part, {0.25,Enum.EasingStyle.Linear,Enum.EasingDirection.Out}, {Size = Vector3.new(60,60,60), Transparency = 0.9})
		local bvel = Instance.new("BodyVelocity",part)
		bvel.MaxForce = Vector3.new(math.huge,math.huge,math.huge)
		bvel.Velocity = Vector3.new(math.random(-1,1),math.random(-1,1),math.random(-1,1))
		local tweenInfo = TweenInfo.new(10,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tween = TweenService:Create(bvel,tweenInfo,{Velocity = Vector3.new(0,0,0)})
		tween:Play()

		spawn(function()
			wait(60)
			local tweenInfo = TweenInfo.new(1,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
			local tween = TweenService:Create(part,tweenInfo,{Size = Vector3.new(15,15,15), Transparency = 1})
			tween:Play()
			--	game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(part,{1,Enum.EasingStyle.Linear,Enum.EasingDirection.Out},{Size = Vector3.new(15,15,15), Transparency = 1} )
			wait(1.1)
			part:Destroy()
		end)
	end
end

local function HiddenAsh(char)


	for i = 1,60 do
		local part = FXFolder:WaitForChild("Hidden Ash"):WaitForChild("Ash"):Clone()
		game:GetService("Debris"):AddItem(part,60)
		part.Parent = game.Workspace.Projectiles
		part.Anchored = false
		part.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(math.random(-75,75),math.random(-8,30),math.random(-75,75)) * CFrame.Angles(math.random(-180,180),math.random(-180,180),math.random(-180,180))
		local tweenInfo = TweenInfo.new(0.5,Enum.EasingStyle.Sine,Enum.EasingDirection.Out)
		local tween = TweenService:Create(part,tweenInfo,{Size = Vector3.new(60,60,60), Transparency = 0.4})
		tween:Play()
		--	game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(part, {0.5,Enum.EasingStyle.Sine,Enum.EasingDirection.Out}, {Size = Vector3.new(60,60,60), Transparency = 0.4})
		local bvel = Instance.new("BodyVelocity",part)
		bvel.MaxForce = Vector3.new(math.huge,math.huge,math.huge)
		bvel.Velocity = Vector3.new(math.random(-1,1),math.random(-1,1),math.random(-1,1))
		local tweenInfo = TweenInfo.new(10,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tween = TweenService:Create(bvel,tweenInfo,{Velocity = Vector3.new(0,0,0)})
		tween:Play()

		spawn(function()
			wait(30)
			local tweenInfo = TweenInfo.new(1,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
			local tween = TweenService:Create(part,tweenInfo,{Size = Vector3.new(15,15,15), Transparency = 1})
			tween:Play()
			--	game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(part, {1,Enum.EasingStyle.Linear,Enum.EasingDirection.Out},{Size = Vector3.new(15,15,15), Transparency = 1})
			wait(1.1)
			part:Destroy()
		end)
	end
end

local function PassingTyphoon(char)
	local cf = char.HumanoidRootPart.CFrame * CFrame.new(0,0,-3) 
	local part = FXFolder:WaitForChild("Passing Typhoon"):WaitForChild("Part"):Clone()
	part.CFrame = cf* CFrame.Angles(math.rad(-90),0,0)
	part.Parent = workspace.Projectiles
	game.Debris:AddItem(part, 2)

	part.Emitter1:Emit(35)
	part.WindSound:Play()

	wait(.95)
	part.Emitter1.Enabled = false
	part.Emitter2.Enabled = false

end

local function HeavenlySlash(char)
	local JoshEffects = game:GetService("ReplicatedStorage"):WaitForChild("Assets"):WaitForChild("Josh")
	local modellel = JoshEffects:FindFirstChild("Model"):Clone()
	local render = JoshEffects:FindFirstChild("Model").Primary:Clone()

	render.Size = render.Size / 25
	render.Anchored = true
	render.CanCollide = false
	modellel.PrimaryPart = modellel.Primary
	modellel.PrimaryPart.Size = modellel.PrimaryPart.Size / 25
	modellel.PrimaryPart.Transparency = 0.5
	modellel.PrimaryPart.RenderMesh.Transparency = 0
	game:GetService("Debris"):AddItem(modellel, 4)
	game:GetService("Debris"):AddItem(render, 4)
	task.spawn(function()
		for _, v in pairs(modellel:GetDescendants()) do
			if v:IsA("ParticleEmitter") then
				local currentrate = v.Rate
				v.Rate = 0
				task.delay(0.25, function()
					v.Rate = currentrate
				end)
			end
			if v:IsA("Beam") then
				v.Enabled = false
				task.delay(0.25, function()
					v.Enabled = true
				end)
			end
		end
	end)
	modellel.PrimaryPart.Anchored = true
	modellel.PrimaryPart.CanCollide = false
	render.CFrame = char.Torso.CFrame:ToWorldSpace(CFrame.new(0,10,-5) * CFrame.Angles(math.rad(-10),math.rad(180),math.rad(75)))
	render.Color = Color3.fromRGB(255,255,255)
	render.Transparency = 0
	render.Material = Enum.Material.Neon
	render.Parent = workspace
	modellel.PrimaryPart.CFrame = char.Torso.CFrame:ToWorldSpace(CFrame.new(0,10,-5) * CFrame.Angles(math.rad(-10),math.rad(180),math.rad(75)))
	task.spawn(function()
		repeat wait()
			modellel.PrimaryPart.CFrame = modellel.PrimaryPart.CFrame:ToWorldSpace(CFrame.new(0,0,3))
			render.CFrame = render.CFrame:ToWorldSpace(CFrame.new(0,0,3))
		until
		not modellel
	end)
	modellel.Parent = workspace
	TweenService:Create(modellel.PrimaryPart, TweenInfo.new(2, Enum.EasingStyle.Quint, Enum.EasingDirection.Out, 0, false, 0), {Size = modellel.PrimaryPart.Size * 55 + Vector3.new(3, modellel.PrimaryPart.Size.Y, modellel.PrimaryPart.Size.Z)}):Play()
	TweenService:Create(render, TweenInfo.new(2, Enum.EasingStyle.Quint, Enum.EasingDirection.Out, 0, false, 0), {Size = modellel.PrimaryPart.Size * 50 + Vector3.new(2.8, modellel.PrimaryPart.Size.Y, modellel.PrimaryPart.Size.Z)}):Play()

	task.delay(4,function()
		TweenService:Create(modellel.PrimaryPart, TweenInfo.new(1, Enum.EasingStyle.Quint, Enum.EasingDirection.Out, 0, false, 0), {Transparency = 1, Size = modellel.PrimaryPart.Size * 1.2}):Play()
		for _, v in pairs(modellel:GetDescendants()) do
			if v:IsA("ParticleEmitter") then
				v.Rate = 0
			end
			if v:IsA("Beam") then
				v.Enabled = false
			end
		end
	end)
end

local function WintersFury(char)

--[[	local cut = FXFolder:WaitForChild("Winter's Fury"):WaitForChild("Cut"):Clone()
	cut.Parent = workspace.Projectiles
	cut.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(0,0,0)
	cut.Orientation = Vector3.new(0,0,90)
	game.Debris:AddItem(cut, 4)
	local cut2 = FXFolder:WaitForChild("Winter's Fury"):WaitForChild("RoughShockwave"):Clone()
	cut2.Parent = workspace.Projectiles
	cut2.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(0,3.5,0) 
	cut2.Orientation = Vector3.new(0,0,180)
	game.Debris:AddItem(cut2, 4)
	local cut3 = FXFolder:WaitForChild("Winter's Fury"):WaitForChild("RoughShockwave1"):Clone()
	cut3.Parent = workspace.Projectiles
	cut3.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(0,13,0) 
	cut3.Orientation = Vector3.new(0,0,180)
	game.Debris:AddItem(cut3, 4)
	
	--]]
	local efx = FXFolder:WaitForChild("Winter's Fury"):WaitForChild("Model"):Clone()
	efx.Parent = game.Workspace.Projectiles
	efx.PrimaryPart = efx:FindFirstChild("Part")
	efx:SetPrimaryPartCFrame(char.HumanoidRootPart.CFrame * CFrame.new(0,-3.5,0))
	game.Debris:AddItem(efx, 4.5)

	local cut = efx.Cut
	local cut2 = efx.RoughShockwave
	local cut3 = efx.RoughShockwave1
	local debrisPart = efx.Part:Clone()
	debrisPart.Parent = game.Workspace.Projectiles
	debrisPart.Transparency = 1 
	debrisPart.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(0,-3.5,0)
	game.Debris:AddItem(debrisPart, 6)
	task.spawn(function()
		while cut3 do
			wait()
			cut3.CFrame = cut3.CFrame * CFrame.fromEulerAnglesXYZ(0,-.8,0)
			cut2.CFrame = cut2.CFrame * CFrame.fromEulerAnglesXYZ(0,.1,0)
		end
	end)

	wait(1)
	--local bvel = Instance.new("BodyVelocity",cut)
	--bvel.MaxForce = Vector3.new(math.huge,math.huge,math.huge)
	--bvel.Velocity = character.HumanoidRootPart.CFrame.lookVector * 150	
	local tweenInfo = TweenInfo.new(0.2, Enum.EasingStyle.Exponential, Enum.EasingDirection.In)
	local tween = TweenService:Create(cut, tweenInfo, {Size = Vector3.new(48.326, 28.452, 31.937), Transparency = 0.5, CFrame = cut.CFrame * CFrame.new(30,0,0)})
	tween:Play()
	local tweenInfo = TweenInfo.new(0.4,Enum.EasingStyle.Exponential, Enum.EasingDirection.In)
	local tween = TweenService:Create(cut3, tweenInfo, {Size = Vector3.new(32.76, 27.758, 39.673), Transparency = 0.6})
	tween:Play()

	spawn(function()
		wait(.4)
		local tweenInfo = TweenInfo.new(0.4,Enum.EasingStyle.Linear, Enum.EasingDirection.In)
		local tween = TweenService:Create(cut2, tweenInfo, {Size = Vector3.new(32.76, 7.496, 39.673), Transparency = 0.5})
		tween:Play()

		wait(2)
		local tweenInfo = TweenInfo.new(0.3,Enum.EasingStyle.Linear, Enum.EasingDirection.Out)
		local tween = TweenService:Create(cut, tweenInfo, {Size = Vector3.new(48.326, 28.452, 31.937), Transparency = 0})
		tween:Play()

		--game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(cut, {0.3,Enum.EasingStyle.Linear, Enum.EasingDirection.Out}, {Size = Vector3.new(22.5, 5, 25), Transparency = 0.25,  Orientation = Vector3.new(0,180,0)})
		local tweenInfo = TweenInfo.new(0.4,Enum.EasingStyle.Linear, Enum.EasingDirection.Out)
		local tween = TweenService:Create(cut2, tweenInfo, {Size = Vector3.new(32.76, 7.496, 39.673), Transparency = 0.3})
		tween:Play()

		local tweenInfo = TweenInfo.new(0.4,Enum.EasingStyle.Linear, Enum.EasingDirection.Out)
		local tween = TweenService:Create(cut3, tweenInfo, {Size = Vector3.new(32.76, 27.758, 39.673), Transparency = 0.3})
		tween:Play()

		wait(1)
		spawn(function()
			for i = 1,10 do
				local small = FXFolder:WaitForChild("Winter's Fury"):WaitForChild("Small"):Clone()
				small.Anchored = false
				small.Parent = game.Workspace
				small.CFrame = debrisPart.CFrame * CFrame.new(math.random(10,20),math.random(5,20),0)
				small.Velocity = Vector3.new(math.random(-25,25),60,math.random(-25,25))
				small.RotVelocity = Vector3.new(math.random(-50, 50), math.random(-50, 50), math.random(-50, 50))

				game.Debris:AddItem(small,3)

			end
		end)
	end)

end

local function LavaGeyser(char)

	local Geyser = FXFolder:WaitForChild("Lava Geyser"):WaitForChild("Geyser"):Clone()
	for i,v in pairs(Geyser:GetChildren()) do
		v.Anchored = true
		v.CanCollide = false
	end
	game:GetService("Debris"):AddItem(Geyser, 3)
	Geyser.PrimaryPart = Geyser.Ground
	Geyser:SetPrimaryPartCFrame(char.HumanoidRootPart.CFrame:ToWorldSpace(CFrame.new(0,-1,-5)))
	Geyser.Lava.Size = Vector3.new(Geyser.Lava.Size.X / 80, 20,5)
	Geyser.Parent = workspace
	task.spawn(function()
		for i = 1,8 do
			local whirl = Geyser.Whirl:Clone()
			game:GetService("Debris"):AddItem(whirl, 2)
			whirl.Size = whirl.Size * 3
			whirl.Anchored = true
			whirl.CanCollide = false
			whirl.CanTouch = false
			whirl.CFrame = Geyser.PrimaryPart.CFrame
			whirl.Parent = workspace
			local rise = TweenService:Create(whirl,TweenInfo.new(2,Enum.EasingStyle.Cubic,Enum.EasingDirection.Out),{CFrame = (whirl.CFrame * CFrame.new(0,40,0)), Transparency = 1})
			rise:Play()
			wait(0.17)	
		end
	end)
	TweenService:Create(Geyser.Lava, TweenInfo.new(2), {Size = Vector3.new(Geyser.Lava.Size.X * 80, 20, 5)}):Play()
	delay(2, function()
		TweenService:Create(Geyser.Lava, TweenInfo.new(0.5), {Transparency = 1}):Play()
		TweenService:Create(Geyser.PrimaryPart, TweenInfo.new(0.5), {Transparency = 1}):Play()
		for i,v in pairs(Geyser.Lava:GetChildren()) do
			if v:IsA("Texture") then
				TweenService:Create(v, TweenInfo.new(0.5), {Transparency = 1}):Play()
			end
		end
		for i,v in pairs(Geyser.Union:GetChildren()) do 
			v.Rate = 0
		end	
	end)

end

local function MultiGeyser(char)

	task.spawn(function()
		local Xoffset = 0
		local Zoffset = 0

		for i = 1,5 do
			local Geyser = FXFolder:WaitForChild("Lava Geyser"):WaitForChild("Geyser"):Clone()
			for i,v in pairs(Geyser:GetChildren()) do
				v.Anchored = true
				v.CanCollide = false
			end
			game:GetService("Debris"):AddItem(Geyser, 3)
			Geyser.PrimaryPart = Geyser.Ground
			Geyser:SetPrimaryPartCFrame(char.HumanoidRootPart.CFrame:ToWorldSpace(CFrame.new(0 + Xoffset,-1,-5 + -Zoffset)))
			Geyser.Lava.Size = Vector3.new(Geyser.Lava.Size.X / 80, 20,5)
			Geyser.Parent = workspace
			task.spawn(function()
				for i = 1,8 do
					local whirl = Geyser.Whirl:Clone()
					game:GetService("Debris"):AddItem(whirl, 2)
					whirl.Size = whirl.Size * 3
					whirl.Anchored = true
					whirl.CanCollide = false
					whirl.CanTouch = false
					whirl.CFrame = Geyser.PrimaryPart.CFrame
					whirl.Parent = workspace
					local rise = TweenService:Create(whirl,TweenInfo.new(2,Enum.EasingStyle.Cubic,Enum.EasingDirection.Out),{CFrame = (whirl.CFrame * CFrame.new(0,40,0)), Transparency = 1})
					rise:Play()
					wait(0.17)	
				end
			end)
			TweenService:Create(Geyser.Lava, TweenInfo.new(2), {Size = Vector3.new(Geyser.Lava.Size.X * 80, 20, 5)}):Play()
			delay(2, function()
				TweenService:Create(Geyser.Lava, TweenInfo.new(0.5), {Transparency = 1}):Play()
				TweenService:Create(Geyser.PrimaryPart, TweenInfo.new(0.5), {Transparency = 1}):Play()
				for i,v in pairs(Geyser.Lava:GetChildren()) do
					if v:IsA("Texture") then
						TweenService:Create(v, TweenInfo.new(0.5), {Transparency = 1}):Play()
					end
				end
				for i,v in pairs(Geyser.Union:GetChildren()) do 
					v.Rate = 0
				end	
			end)

			Xoffset = Xoffset + 10
			Zoffset = Zoffset + 10

			if Xoffset > 120 then
				Xoffset = 0
				Zoffset = 0
			end
		end
	end)

	task.spawn(function()
		local Xoffset = 0
		local Zoffset = 0

		for i = 1,5 do
			local Geyser = FXFolder:WaitForChild("Lava Geyser"):WaitForChild("Geyser"):Clone()
			for i,v in pairs(Geyser:GetChildren()) do
				v.Anchored = true
				v.CanCollide = false
			end
			game:GetService("Debris"):AddItem(Geyser, 3)
			Geyser.PrimaryPart = Geyser.Ground
			Geyser:SetPrimaryPartCFrame(char.HumanoidRootPart.CFrame:ToWorldSpace(CFrame.new(0 + (-Xoffset),-1,-5 + -Zoffset)))
			Geyser.Lava.Size = Vector3.new(Geyser.Lava.Size.X / 80, 20,5)
			Geyser.Parent = workspace
			task.spawn(function()
				for i = 1,8 do
					local whirl = Geyser.Whirl:Clone()
					game:GetService("Debris"):AddItem(whirl, 2)
					whirl.Size = whirl.Size * 3
					whirl.Anchored = true
					whirl.CanCollide = false
					whirl.CanTouch = false
					whirl.CFrame = Geyser.PrimaryPart.CFrame
					whirl.Parent = workspace
					local rise = TweenService:Create(whirl,TweenInfo.new(2,Enum.EasingStyle.Cubic,Enum.EasingDirection.Out),{CFrame = (whirl.CFrame * CFrame.new(0,40,0)), Transparency = 1})
					rise:Play()
					wait(0.17)	
				end
			end)
			TweenService:Create(Geyser.Lava, TweenInfo.new(2), {Size = Vector3.new(Geyser.Lava.Size.X * 80, 20, 5)}):Play()
			delay(2, function()
				TweenService:Create(Geyser.Lava, TweenInfo.new(0.5), {Transparency = 1}):Play()
				TweenService:Create(Geyser.PrimaryPart, TweenInfo.new(0.5), {Transparency = 1}):Play()
				for i,v in pairs(Geyser.Lava:GetChildren()) do
					if v:IsA("Texture") then
						TweenService:Create(v, TweenInfo.new(0.5), {Transparency = 1}):Play()
					end
				end
				for i,v in pairs(Geyser.Union:GetChildren()) do 
					v.Rate = 0
				end	
			end)

			Xoffset = Xoffset + 10
			Zoffset = Zoffset + 10

			if Xoffset > 120 then
				Xoffset = 0
				Zoffset = 0
			end
		end
	end)

	task.spawn(function()
		local Xoffset = 0
		local Zoffset = 0

		for i = 1,5 do
			local Geyser = FXFolder:WaitForChild("Lava Geyser"):WaitForChild("Geyser"):Clone()
			for i,v in pairs(Geyser:GetChildren()) do
				v.Anchored = true
				v.CanCollide = false
			end
			game:GetService("Debris"):AddItem(Geyser, 3)
			Geyser.PrimaryPart = Geyser.Ground
			Geyser:SetPrimaryPartCFrame(char.HumanoidRootPart.CFrame:ToWorldSpace(CFrame.new(0 + (-Xoffset),-1,-5 + Zoffset)))
			Geyser.Lava.Size = Vector3.new(Geyser.Lava.Size.X / 80, 20,5)
			Geyser.Parent = workspace
			task.spawn(function()
				for i = 1,8 do
					local whirl = Geyser.Whirl:Clone()
					game:GetService("Debris"):AddItem(whirl, 2)
					whirl.Size = whirl.Size * 3
					whirl.Anchored = true
					whirl.CanCollide = false
					whirl.CanTouch = false
					whirl.CFrame = Geyser.PrimaryPart.CFrame
					whirl.Parent = workspace
					local rise = TweenService:Create(whirl,TweenInfo.new(2,Enum.EasingStyle.Cubic,Enum.EasingDirection.Out),{CFrame = (whirl.CFrame * CFrame.new(0,40,0)), Transparency = 1})
					rise:Play()
					wait(0.17)	
				end
			end)
			TweenService:Create(Geyser.Lava, TweenInfo.new(2), {Size = Vector3.new(Geyser.Lava.Size.X * 80, 20, 5)}):Play()
			delay(2, function()
				TweenService:Create(Geyser.Lava, TweenInfo.new(0.5), {Transparency = 1}):Play()
				TweenService:Create(Geyser.PrimaryPart, TweenInfo.new(0.5), {Transparency = 1}):Play()
				for i,v in pairs(Geyser.Lava:GetChildren()) do
					if v:IsA("Texture") then
						TweenService:Create(v, TweenInfo.new(0.5), {Transparency = 1}):Play()
					end
				end
				for i,v in pairs(Geyser.Union:GetChildren()) do 
					v.Rate = 0
				end	
			end)

			Xoffset = Xoffset + 10
			Zoffset = Zoffset + 10

			if Xoffset > 120 then
				Xoffset = 0
				Zoffset = 0
			end
		end
	end)

	task.spawn(function()
		local Xoffset = 0
		local Zoffset = 0

		for i = 1,5 do
			local Geyser = FXFolder:WaitForChild("Lava Geyser"):WaitForChild("Geyser"):Clone()
			for i,v in pairs(Geyser:GetChildren()) do
				v.Anchored = true
				v.CanCollide = false
			end
			game:GetService("Debris"):AddItem(Geyser, 3)
			Geyser.PrimaryPart = Geyser.Ground
			Geyser:SetPrimaryPartCFrame(char.HumanoidRootPart.CFrame:ToWorldSpace(CFrame.new(0 + (Xoffset),-1,-5 + Zoffset)))
			Geyser.Lava.Size = Vector3.new(Geyser.Lava.Size.X / 80, 20,5)
			Geyser.Parent = workspace
			task.spawn(function()
				for i = 1,8 do
					local whirl = Geyser.Whirl:Clone()
					game:GetService("Debris"):AddItem(whirl, 2)
					whirl.Size = whirl.Size * 3
					whirl.Anchored = true
					whirl.CanCollide = false
					whirl.CanTouch = false
					whirl.CFrame = Geyser.PrimaryPart.CFrame
					whirl.Parent = workspace
					local rise = TweenService:Create(whirl,TweenInfo.new(2,Enum.EasingStyle.Cubic,Enum.EasingDirection.Out),{CFrame = (whirl.CFrame * CFrame.new(0,40,0)), Transparency = 1})
					rise:Play()
					wait(0.17)	
				end
			end)
			TweenService:Create(Geyser.Lava, TweenInfo.new(2), {Size = Vector3.new(Geyser.Lava.Size.X * 80, 20, 5)}):Play()
			delay(2, function()
				TweenService:Create(Geyser.Lava, TweenInfo.new(0.5), {Transparency = 1}):Play()
				TweenService:Create(Geyser.PrimaryPart, TweenInfo.new(0.5), {Transparency = 1}):Play()
				for i,v in pairs(Geyser.Lava:GetChildren()) do
					if v:IsA("Texture") then
						TweenService:Create(v, TweenInfo.new(0.5), {Transparency = 1}):Play()
					end
				end
				for i,v in pairs(Geyser.Union:GetChildren()) do 
					v.Rate = 0
				end	
			end)

			Xoffset = Xoffset + 10
			Zoffset = Zoffset + 10

			if Xoffset > 120 then
				Xoffset = 0
				Zoffset = 0
			end
		end
	end)
end

local function DragonRushold(char)
	local part = FXFolder:WaitForChild("Dragon Rush"):WaitForChild("ExplodeP"):Clone()
	part.Parent = char.Head
	--	part:Emit(25)
	game.Debris:AddItem(part,4)

	local tor = FXFolder:WaitForChild("Dragon Rush").Torso[1]:Clone()
	tor.Parent = char.Torso

	local ring = FXFolder:WaitForChild("Dragon Rush"):WaitForChild("Ring"):Clone()
	ring.Parent = game.Workspace
	ring.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(0,0,-3) * CFrame.Angles(math.rad(90),0,0)
	game.Debris:AddItem(ring,0.6)

	TweenService:Create(ring, TweenInfo.new(0.6),{Size = Vector3.new(20,1.5,20), Transparency = 1}):Play()

	spawn(function()
		wait(0.4)		
		tor.Particle.Enabled = false
		game.Debris:AddItem(tor,5)

	end)
end

local function DragonRush(arg1)
	local clone_50_upvr = FXFolder["Dragon Rush"].SVFX:Clone()
	clone_50_upvr.ManualWeld.Part1 = arg1.HumanoidRootPart
	clone_50_upvr.Parent = workspace.Effects
	for _, v_56 in clone_50_upvr:GetDescendants() do
		if v_56:IsA("ParticleEmitter") then
			v_56:Emit(v_56:GetAttribute("EmitCount"))
			v_56.Enabled = true
		end
	end
	task.delay(0.5, function()
		for _, v_57 in clone_50_upvr:GetDescendants() do
			if v_57:IsA("ParticleEmitter") then
				v_57.Enabled = false
			end
		end
	end)
	game.Debris:AddItem(clone_50_upvr, 2)
end

local function DragonFist(char)
	local cf = char.HumanoidRootPart.CFrame

	local t = FXFolder:WaitForChild("Dragon Fist"):WaitForChild("Arm").Trail:Clone()
	t.Parent = char["Right Arm"]
	local a1 = FXFolder:WaitForChild("Dragon Fist"):WaitForChild("Arm").A1:Clone()
	a1.Parent = char["Right Arm"]
	local a2 = FXFolder:WaitForChild("Dragon Fist"):WaitForChild("Arm").A2:Clone()
	a2.Parent = char["Right Arm"]
	t.Attachment0 = a1
	t.Attachment1 = a2

	local emit = FXFolder:WaitForChild("Dragon Fist").Torso[1]:Clone()
	emit.Parent = char.Torso

	spawn(function()
		wait(0.5)
		t.Enabled = false
		emit.Particle.Enabled = false
		wait(0.5)
		game.Debris:AddItem(t,5)
		game.Debris:AddItem(a1,5)
		game.Debris:AddItem(a2,5)
		game.Debris:AddItem(emit,5)
	end)

	spawn(function()
		local ring = FXFolder:WaitForChild("Dragon Fist"):WaitForChild("Whirl"):Clone()
		ring.Parent = game.Workspace
		ring.CFrame = cf * CFrame.new(0,0,0) * CFrame.Angles(0,0,0)
		game.Debris:AddItem(ring,1.2)
		TweenService:Create(ring, TweenInfo.new(1),{Size = Vector3.new(20,1.5,20), Transparency = 1, Orientation = Vector3.new(0,180,0)}):Play()
		wait(0.2)
		local ring = FXFolder:WaitForChild("Dragon Fist"):WaitForChild("Whirl"):Clone()
		ring.Parent = game.Workspace
		ring.CFrame = cf * CFrame.new(0,5,0) * CFrame.Angles(0,0,0)
		game.Debris:AddItem(ring,1.2)
		TweenService:Create(ring, TweenInfo.new(1),{Size = Vector3.new(15,1.5,15), Transparency = 1, Orientation = Vector3.new(0,-180,0)}):Play()
		wait(0.1)
		local ring =  FXFolder:WaitForChild("Dragon Fist"):WaitForChild("Whirl"):Clone()
		ring.Parent = game.Workspace
		ring.CFrame = cf * CFrame.new(0,10,0) * CFrame.Angles(0,0,0)
		game.Debris:AddItem(ring,1.2)
		TweenService:Create(ring, TweenInfo.new(1),{Size = Vector3.new(10,1.5,10), Transparency = 1, Orientation = Vector3.new(0,180,0)}):Play()

	end)
end

local function LeafWhirlWindFX(arg1, arg2)
	-- upvalues: (copy) JutsuFXFolder, (copy) TweenService
	if arg1 == nil then
		return
	elseif arg1:FindFirstChild("HumanoidRootPart") == nil then
		return
	elseif arg2 == false then
		(function(self)
			-- upvalues: (ref) JutsuFXFolder, (ref) TweenService
			if self and self:FindFirstChild("HumanoidRootPart") then
				local v_humanoid = self.Humanoid
				local v_humanoidrootpart = self.HumanoidRootPart
				local LeafWhirlwind = JutsuFXFolder["Leaf Whirlwind"]
				local v_loadanimation = v_humanoid:LoadAnimation(LeafWhirlwind.Animation)
				v_loadanimation:Play()
				local function v1(arg1)
					for _, v1 in pairs(arg1:GetDescendants()) do
						if v1:IsA("ParticleEmitter") then
							v1:Emit(v1:GetAttribute("EmitCount") or v1.Rate)
						end
					end
				end
				local function v2(arg1, arg2, arg3)
					-- upvalues: (copy) self
					local v_new = RaycastParams.new()
					v_new.FilterDescendantsInstances = {
						self,
						workspace.Terrain,
						workspace.Alive,
						workspace.Debris,
						workspace.Projectiles
					}
					v_new.FilterType = Enum.RaycastFilterType.Exclude
					local v_raycast = workspace:Raycast(arg2.CFrame.Position, arg2.CFrame.UpVector * -10, v_new)
					local v_u1 = false
					local v_u2
					if arg3.FloorMaterial == Enum.Material.Air or v_raycast and v_raycast.Instance.Name == "Water" or not v_raycast then
						v_u1 = true
						v_u2 = nil
					else
						v_u2 = v_raycast.Instance.Color
					end
					task.spawn(function()
						-- upvalues: (copy) arg1, (ref) v_u1, (ref) v_u2
						for _, v1 in pairs(arg1:GetDescendants()) do
							if v1:IsA("ParticleEmitter") and v1.Name == "Color" then
								if v_u1 then
									v1:Destroy()
								elseif v_u2 then
									v1.Color = ColorSequence.new(v_u2)
								end
							end
						end
					end)
				end
				local v_u_bodyvelocity = Instance.new("BodyVelocity")
				v_u_bodyvelocity.MaxForce = Vector3.new(100000, 100000, 100000)
				v_u_bodyvelocity.Velocity = v_humanoidrootpart.CFrame.LookVector * 35
				v_u_bodyvelocity.Parent = v_humanoidrootpart
				task.spawn(function()
					-- upvalues: (copy) v_u_bodyvelocity
					task.wait(0.05)
					v_u_bodyvelocity:Destroy()
				end)
				local v_clone = LeafWhirlwind.VFX1:Clone()
				v_clone.Parent = workspace.Debris
				if v_clone:FindFirstChild("ManualWeld") then
					v_clone.ManualWeld.Part1 = v_humanoidrootpart
				end
				if _G and _G.AddItem then
					_G.AddItem(v_clone, 8)
				end
				local v_clone = LeafWhirlwind.VFX3:Clone()
				v_clone.Parent = workspace.Debris
				if v_clone:FindFirstChild("ManualWeld") then
					v_clone.ManualWeld.Part1 = v_humanoidrootpart
				end
				if _G and _G.AddItem then
					_G.AddItem(v_clone, 8)
				end
				task.wait(0.17)
				if self.Effects:FindFirstChild("Stunned") then
					v_loadanimation:Stop(0.3)
					v_clone:Destroy()
					v_clone:Destroy()
					return
				else
					local v_u_bodyvelocity = Instance.new("BodyVelocity")
					v_u_bodyvelocity.MaxForce = Vector3.new(100000, 100000, 100000)
					v_u_bodyvelocity.Velocity = v_humanoidrootpart.CFrame.LookVector * 35
					v_u_bodyvelocity.Parent = v_humanoidrootpart
					task.spawn(function()
						-- upvalues: (copy) v_u_bodyvelocity
						task.wait(0.05)
						v_u_bodyvelocity:Destroy()
					end)
					v1(v_clone)
					v2(v_clone, v_humanoidrootpart, v_humanoid)
					v1(v_clone)
					local v_u_clone = LeafWhirlwind.Meshes1:Clone()
					v_u_clone.Parent = workspace.Debris
					v_u_clone:SetPrimaryPartCFrame(v_clone.CFrame)
					game.Debris:AddItem(v_u_clone, 6)
					task.spawn(function()
						-- upvalues: (copy) v_u_clone
						task.wait(1)
						for _, v1 in pairs(v_u_clone:GetDescendants()) do
							if v1:IsA("ParticleEmitter") then
								v1.Enabled = false
							end
						end
					end)
					local v_u3 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.998223066329956, 0, 0.059588223695755005, 0, 1, 0, -0.059588223695755005, 0, -0.998223066329956),
							["Color"] = Color3.fromRGB(154, 154, 154),
							["Size"] = Vector3.new(21, 3, 21),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_g = v_u_clone.G
					if v_u_g then
						v_u_g.Locked = true
						v_u_g.CanQuery = false
						v_u_g.Name = "EmittedMesh"
						v_u_g.Archivable = false
						v_u_g.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_g, (copy) v_u3, (ref) TweenService
							if v_u_g:IsA("MeshPart") then
								for _, v1 in pairs(v_u3) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(0.5)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_g:IsA("Part") and (v_u_g:FindFirstChildOfClass("SpecialMesh") and v_u_g:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u3) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(1)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_g then
								v_u_g:Destroy()
							end
						end)
					end
					local v_u4 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.9998286366462708, 0, 0.018510788679122925, 0, 1, 0, -0.018510788679122925, 0, -0.9998286366462708),
							["Color"] = Color3.fromRGB(17, 80, 7),
							["Size"] = Vector3.new(20.5, 3, 20.5),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_t = v_u_clone.T
					if v_u_t then
						v_u_t.Locked = true
						v_u_t.CanQuery = false
						v_u_t.Name = "EmittedMesh"
						v_u_t.Archivable = false
						v_u_t.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_t, (copy) v_u4, (ref) TweenService
							if v_u_t:IsA("MeshPart") then
								for _, v1 in pairs(v_u4) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(0.5)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_t:IsA("Part") and (v_u_t:FindFirstChildOfClass("SpecialMesh") and v_u_t:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u4) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(1)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_t then
								v_u_t:Destroy()
							end
						end)
					end
					local v_clone = LeafWhirlwind.VFX2:Clone()
					v_clone.Parent = workspace.Debris
					if v_clone:FindFirstChild("ManualWeld") then
						v_clone.ManualWeld.Part1 = v_humanoidrootpart
					end
					if _G and _G.AddItem then
						_G.AddItem(v_clone, 6)
					end
					local v_clone = LeafWhirlwind.VFX3:Clone()
					v_clone.Parent = workspace.Debris
					if v_clone:FindFirstChild("ManualWeld") then
						v_clone.ManualWeld.Part1 = v_humanoidrootpart
					end
					if _G and _G.AddItem then
						_G.AddItem(v_clone, 6)
					end
					task.wait(0.25)
					local v_u_bodyvelocity = Instance.new("BodyVelocity")
					v_u_bodyvelocity.MaxForce = Vector3.new(100000, 100000, 100000)
					v_u_bodyvelocity.Velocity = v_humanoidrootpart.CFrame.LookVector * 35
					v_u_bodyvelocity.Parent = v_humanoidrootpart
					task.spawn(function()
						-- upvalues: (copy) v_u_bodyvelocity
						task.wait(0.05)
						v_u_bodyvelocity:Destroy()
					end)
					v1(v_clone)
					v2(v_clone, v_humanoidrootpart, v_humanoid)
					v1(v_clone)
					local v_u_clone = LeafWhirlwind.Meshes1:Clone()
					v_u_clone.Parent = workspace.Debris
					v_u_clone:SetPrimaryPartCFrame(v_clone.CFrame)
					game.Debris:AddItem(v_u_clone, 6)
					task.spawn(function()
						-- upvalues: (copy) v_u_clone
						task.wait(1)
						for _, v1 in pairs(v_u_clone:GetDescendants()) do
							if v1:IsA("ParticleEmitter") then
								v1.Enabled = false
							end
						end
					end)
					local v_u5 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.998223066329956, 0, 0.059588223695755005, 0, 1, 0, -0.059588223695755005, 0, -0.998223066329956),
							["Color"] = Color3.fromRGB(154, 154, 154),
							["Size"] = Vector3.new(21, 4, 21),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_g = v_u_clone.G
					if v_u_g then
						v_u_g.Locked = true
						v_u_g.CanQuery = false
						v_u_g.Name = "EmittedMesh"
						v_u_g.Archivable = false
						v_u_g.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_g, (copy) v_u5, (ref) TweenService
							if v_u_g:IsA("MeshPart") then
								for _, v1 in pairs(v_u5) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(0.5)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_g:IsA("Part") and (v_u_g:FindFirstChildOfClass("SpecialMesh") and v_u_g:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u5) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(1)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_g then
								v_u_g:Destroy()
							end
						end)
					end
					local v_u6 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.9998286366462708, 0, 0.018510788679122925, 0, 1, 0, -0.018510788679122925, 0, -0.9998286366462708),
							["Color"] = Color3.fromRGB(17, 80, 7),
							["Size"] = Vector3.new(21, 4, 21),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_t = v_u_clone.T
					if v_u_t then
						v_u_t.Locked = true
						v_u_t.CanQuery = false
						v_u_t.Name = "EmittedMesh"
						v_u_t.Archivable = false
						v_u_t.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_t, (copy) v_u6, (ref) TweenService
							if v_u_t:IsA("MeshPart") then
								for _, v1 in pairs(v_u6) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(0.5)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_t:IsA("Part") and (v_u_t:FindFirstChildOfClass("SpecialMesh") and v_u_t:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u6) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(1)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_t then
								v_u_t:Destroy()
							end
						end)
					end
					task.wait(0.267)
					local v_u_bodyvelocity = Instance.new("BodyVelocity")
					v_u_bodyvelocity.MaxForce = Vector3.new(100000, 100000, 100000)
					v_u_bodyvelocity.Velocity = v_humanoidrootpart.CFrame.LookVector * 35
					v_u_bodyvelocity.Parent = v_humanoidrootpart
					task.spawn(function()
						-- upvalues: (copy) v_u_bodyvelocity
						task.wait(0.05)
						v_u_bodyvelocity:Destroy()
					end)
					v1(v_clone)
					v2(v_clone, v_humanoidrootpart, v_humanoid)
					v1(v_clone)
					local v_u_clone = LeafWhirlwind.Meshes1:Clone()
					v_u_clone.Parent = workspace.Debris
					v_u_clone:SetPrimaryPartCFrame(v_clone.CFrame)
					game.Debris:AddItem(v_u_clone, 6)
					task.spawn(function()
						-- upvalues: (copy) v_u_clone
						task.wait(1)
						for _, v1 in pairs(v_u_clone:GetDescendants()) do
							if v1:IsA("ParticleEmitter") then
								v1.Enabled = false
							end
						end
					end)
					local v_u7 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.998223066329956, 0, 0.059588223695755005, 0, 1, 0, -0.059588223695755005, 0, -0.998223066329956),
							["Color"] = Color3.fromRGB(154, 154, 154),
							["Size"] = Vector3.new(21, 3, 21),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_g = v_u_clone.G
					if v_u_g then
						v_u_g.Locked = true
						v_u_g.CanQuery = false
						v_u_g.Name = "EmittedMesh"
						v_u_g.Archivable = false
						v_u_g.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_g, (copy) v_u7, (ref) TweenService
							if v_u_g:IsA("MeshPart") then
								for _, v1 in pairs(v_u7) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(0.5)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_g:IsA("Part") and (v_u_g:FindFirstChildOfClass("SpecialMesh") and v_u_g:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u7) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(1)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_g then
								v_u_g:Destroy()
							end
						end)
					end
					local v_u8 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.9998286366462708, 0, 0.018510788679122925, 0, 1, 0, -0.018510788679122925, 0, -0.9998286366462708),
							["Color"] = Color3.fromRGB(17, 80, 7),
							["Size"] = Vector3.new(20.5, 3, 20.5),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_t = v_u_clone.T
					if v_u_t then
						v_u_t.Locked = true
						v_u_t.CanQuery = false
						v_u_t.Name = "EmittedMesh"
						v_u_t.Archivable = false
						v_u_t.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_t, (copy) v_u8, (ref) TweenService
							if v_u_t:IsA("MeshPart") then
								for _, v1 in pairs(v_u8) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(0.5)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_t:IsA("Part") and (v_u_t:FindFirstChildOfClass("SpecialMesh") and v_u_t:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u8) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(1)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_t then
								v_u_t:Destroy()
							end
						end)
					end
				end
			else
				return
			end
		end)(arg1)
	else
		local function v_u1(arg)
			for _, v1 in pairs(arg:GetDescendants()) do
				if v1:IsA("ParticleEmitter") then
					v1:Emit(v1:GetAttribute("EmitCount") or v1.Rate)
				end
			end
		end
		local function v_u2(arg1, arg2, arg3)
			local v_new = RaycastParams.new()
			v_new.FilterDescendantsInstances = {
				arg2.Parent,
				workspace.Terrain,
				workspace.Alive,
				workspace.Debris,
				workspace.Projectiles
			}
			v_new.FilterType = Enum.RaycastFilterType.Exclude
			local v_raycast = workspace:Raycast(arg2.CFrame.Position, arg2.CFrame.UpVector * -10, v_new)
			local v_u1 = false
			local v_u2
			if arg3.FloorMaterial == Enum.Material.Air or v_raycast and v_raycast.Instance.Name == "Water" or not v_raycast then
				v_u1 = true
				v_u2 = nil
			else
				v_u2 = v_raycast.Instance.Color
			end
			task.spawn(function()
				-- upvalues: (copy) arg1, (ref) v_u1, (ref) v_u2
				for _, v1 in pairs(arg1:GetDescendants()) do
					if v1:IsA("ParticleEmitter") and v1.Name == "Color" then
						if v_u1 then
							v1:Destroy()
						elseif v_u2 then
							v1.Color = ColorSequence.new(v_u2)
						end
					end
				end
			end)
		end
		(function(arg1)
			-- upvalues: (ref) JutsuFXFolder, (copy) v_u1, (copy) v_u2, (ref) TweenService
			if arg1 and arg1:FindFirstChild("HumanoidRootPart") then
				local v_humanoid = arg1.Humanoid
				local v_humanoidrootpart = arg1.HumanoidRootPart
				local LeafWhirlwind = JutsuFXFolder["Leaf Whirlwind"]
				local v_loadanimation = v_humanoid:LoadAnimation(LeafWhirlwind.Animation)
				v_loadanimation:Play()
				local v_clone = LeafWhirlwind.Gates.VFX1:Clone()
				v_clone.Parent = workspace.Debris
				if v_clone:FindFirstChild("ManualWeld") then
					v_clone.ManualWeld.Part1 = v_humanoidrootpart
				end
				if _G and _G.AddItem then
					_G.AddItem(v_clone, 8)
				end
				local v_clone = LeafWhirlwind.Gates.VFX3:Clone()
				v_clone.Parent = workspace.Debris
				if v_clone:FindFirstChild("ManualWeld") then
					v_clone.ManualWeld.Part1 = v_humanoidrootpart
				end
				if _G and _G.AddItem then
					_G.AddItem(v_clone, 8)
				end
				local v_u_bodyvelocity = Instance.new("BodyVelocity")
				v_u_bodyvelocity.MaxForce = Vector3.new(100000, 100000, 100000)
				v_u_bodyvelocity.Velocity = v_humanoidrootpart.CFrame.LookVector * 35
				v_u_bodyvelocity.Parent = v_humanoidrootpart
				task.spawn(function()
					-- upvalues: (copy) v_u_bodyvelocity
					task.wait(0.05)
					v_u_bodyvelocity:Destroy()
				end)
				task.wait(0.25)
				if arg1.Effects:FindFirstChild("Stunned") then
					v_loadanimation:Stop(0.3)
					v_clone:Destroy()
					v_clone:Destroy()
					return
				else
					local v_u_bodyvelocity = Instance.new("BodyVelocity")
					v_u_bodyvelocity.MaxForce = Vector3.new(100000, 100000, 100000)
					v_u_bodyvelocity.Velocity = v_humanoidrootpart.CFrame.LookVector * 35
					v_u_bodyvelocity.Parent = v_humanoidrootpart
					task.spawn(function()
						-- upvalues: (copy) v_u_bodyvelocity
						task.wait(0.05)
						v_u_bodyvelocity:Destroy()
					end)
					v_u1(v_clone)
					v_u2(v_clone, v_humanoidrootpart, v_humanoid)
					v_u1(v_clone)
					local v_u_clone = LeafWhirlwind.Gates.Meshes1:Clone()
					v_u_clone.Parent = workspace.Debris
					v_u_clone:SetPrimaryPartCFrame(v_clone.CFrame)
					game.Debris:AddItem(v_u_clone, 6)
					task.spawn(function()
						-- upvalues: (copy) v_u_clone
						task.wait(1)
						for _, v1 in pairs(v_u_clone:GetDescendants()) do
							if v1:IsA("ParticleEmitter") then
								v1.Enabled = false
							end
						end
					end)
					local v_u1 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.998223066329956, 0, 0.059588223695755005, 0, 1, 0, -0.059588223695755005, 0, -0.998223066329956),
							["Color"] = Color3.fromRGB(154, 154, 154),
							["Size"] = Vector3.new(21, 3, 21),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_g = v_u_clone.G
					if v_u_g then
						v_u_g.Locked = true
						v_u_g.CanQuery = false
						v_u_g.Name = "EmittedMesh"
						v_u_g.Archivable = false
						v_u_g.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_g, (copy) v_u1, (ref) TweenService
							if v_u_g:IsA("MeshPart") then
								for _, v1 in pairs(v_u1) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(0.5)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_g:IsA("Part") and (v_u_g:FindFirstChildOfClass("SpecialMesh") and v_u_g:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u1) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(1)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_g then
								v_u_g:Destroy()
							end
						end)
					end
					local v_u2 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.9998286366462708, 0, 0.018510788679122925, 0, 1, 0, -0.018510788679122925, 0, -0.9998286366462708),
							["Color"] = Color3.fromRGB(255, 74, 3),
							["Size"] = Vector3.new(20.5, 3, 20.5),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_t = v_u_clone.T
					if v_u_t then
						v_u_t.Locked = true
						v_u_t.CanQuery = false
						v_u_t.Name = "EmittedMesh"
						v_u_t.Archivable = false
						v_u_t.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_t, (copy) v_u2, (ref) TweenService
							if v_u_t:IsA("MeshPart") then
								for _, v1 in pairs(v_u2) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(0.5)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_t:IsA("Part") and (v_u_t:FindFirstChildOfClass("SpecialMesh") and v_u_t:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u2) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(1)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_t then
								v_u_t:Destroy()
							end
						end)
					end
					local v_clone = LeafWhirlwind.Gates.VFX2:Clone()
					v_clone.Parent = workspace.Debris
					if v_clone:FindFirstChild("ManualWeld") then
						v_clone.ManualWeld.Part1 = v_humanoidrootpart
					end
					if _G and _G.AddItem then
						_G.AddItem(v_clone, 6)
					end
					local v_clone = LeafWhirlwind.Gates.VFX3:Clone()
					v_clone.Parent = workspace.Debris
					if v_clone:FindFirstChild("ManualWeld") then
						v_clone.ManualWeld.Part1 = v_humanoidrootpart
					end
					if _G and _G.AddItem then
						_G.AddItem(v_clone, 6)
					end
					task.wait(0.25)
					local v_u_bodyvelocity = Instance.new("BodyVelocity")
					v_u_bodyvelocity.MaxForce = Vector3.new(100000, 100000, 100000)
					v_u_bodyvelocity.Velocity = v_humanoidrootpart.CFrame.LookVector * 35
					v_u_bodyvelocity.Parent = v_humanoidrootpart
					task.spawn(function()
						-- upvalues: (copy) v_u_bodyvelocity
						task.wait(0.05)
						v_u_bodyvelocity:Destroy()
					end)
					v_u1(v_clone)
					v_u2(v_clone, v_humanoidrootpart, v_humanoid)
					v_u1(v_clone)
					local v_u_clone = LeafWhirlwind.Gates.Meshes1:Clone()
					v_u_clone.Parent = workspace.Debris
					v_u_clone:SetPrimaryPartCFrame(v_clone.CFrame)
					game.Debris:AddItem(v_u_clone, 6)
					task.spawn(function()
						-- upvalues: (copy) v_u_clone
						task.wait(1)
						for _, v1 in pairs(v_u_clone:GetDescendants()) do
							if v1:IsA("ParticleEmitter") then
								v1.Enabled = false
							end
						end
					end)
					local v_u3 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.998223066329956, 0, 0.059588223695755005, 0, 1, 0, -0.059588223695755005, 0, -0.998223066329956),
							["Color"] = Color3.fromRGB(154, 154, 154),
							["Size"] = Vector3.new(21, 4, 21),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_g = v_u_clone.G
					if v_u_g then
						v_u_g.Locked = true
						v_u_g.CanQuery = false
						v_u_g.Name = "EmittedMesh"
						v_u_g.Archivable = false
						v_u_g.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_g, (copy) v_u3, (ref) TweenService
							if v_u_g:IsA("MeshPart") then
								for _, v1 in pairs(v_u3) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(0.5)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_g:IsA("Part") and (v_u_g:FindFirstChildOfClass("SpecialMesh") and v_u_g:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u3) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(1)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_g then
								v_u_g:Destroy()
							end
						end)
					end
					local v_u4 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.9998286366462708, 0, 0.018510788679122925, 0, 1, 0, -0.018510788679122925, 0, -0.9998286366462708),
							["Color"] = Color3.fromRGB(255, 74, 3),
							["Size"] = Vector3.new(21, 4, 21),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_t = v_u_clone.T
					if v_u_t then
						v_u_t.Locked = true
						v_u_t.CanQuery = false
						v_u_t.Name = "EmittedMesh"
						v_u_t.Archivable = false
						v_u_t.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_t, (copy) v_u4, (ref) TweenService
							if v_u_t:IsA("MeshPart") then
								for _, v1 in pairs(v_u4) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(0.5)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_t:IsA("Part") and (v_u_t:FindFirstChildOfClass("SpecialMesh") and v_u_t:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u4) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(1)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_t then
								v_u_t:Destroy()
							end
						end)
					end
					task.wait(0.267)
					local v_u_bodyvelocity = Instance.new("BodyVelocity")
					v_u_bodyvelocity.MaxForce = Vector3.new(100000, 100000, 100000)
					v_u_bodyvelocity.Velocity = v_humanoidrootpart.CFrame.LookVector * 35
					v_u_bodyvelocity.Parent = v_humanoidrootpart
					task.spawn(function()
						-- upvalues: (copy) v_u_bodyvelocity
						task.wait(0.05)
						v_u_bodyvelocity:Destroy()
					end)
					v_u1(v_clone)
					v_u2(v_clone, v_humanoidrootpart, v_humanoid)
					v_u1(v_clone)
					local v_u_clone = LeafWhirlwind.Gates.Meshes1:Clone()
					v_u_clone.Parent = workspace.Debris
					v_u_clone:SetPrimaryPartCFrame(v_clone.CFrame)
					game.Debris:AddItem(v_u_clone, 6)
					task.spawn(function()
						-- upvalues: (copy) v_u_clone
						task.wait(1)
						for _, v1 in pairs(v_u_clone:GetDescendants()) do
							if v1:IsA("ParticleEmitter") then
								v1.Enabled = false
							end
						end
					end)
					local v_u5 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.998223066329956, 0, 0.059588223695755005, 0, 1, 0, -0.059588223695755005, 0, -0.998223066329956),
							["Color"] = Color3.fromRGB(154, 154, 154),
							["Size"] = Vector3.new(21, 3, 21),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_g = v_u_clone.G
					if v_u_g then
						v_u_g.Locked = true
						v_u_g.CanQuery = false
						v_u_g.Name = "EmittedMesh"
						v_u_g.Archivable = false
						v_u_g.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_g, (copy) v_u5, (ref) TweenService
							if v_u_g:IsA("MeshPart") then
								for _, v1 in pairs(v_u5) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(0.5)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_g:IsA("Part") and (v_u_g:FindFirstChildOfClass("SpecialMesh") and v_u_g:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u5) do
									if not v_u_g or v_u_g.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_g, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_g.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_g:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_g
										task.wait(1)
										for _, v1 in pairs(v_u_g:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_g then
								v_u_g:Destroy()
							end
						end)
					end
					local v_u6 = {
						{
							["Offset"] = CFrame.new(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1),
							["Rotation"] = CFrame.new(0, 0, 0, -0.9998286366462708, 0, 0.018510788679122925, 0, 1, 0, -0.018510788679122925, 0, -0.9998286366462708),
							["Color"] = Color3.fromRGB(255, 74, 3),
							["Size"] = Vector3.new(20.5, 3, 20.5),
							["Transparency"] = 1,
							["ScalePercentage"] = 0.1,
							["Delay"] = 0,
							["Lifetime"] = 1,
							["EasingStyle"] = "Quart",
							["EasingDirection"] = "Out"
						}
					}
					local v_u_t = v_u_clone.T
					if v_u_t then
						v_u_t.Locked = true
						v_u_t.CanQuery = false
						v_u_t.Name = "EmittedMesh"
						v_u_t.Archivable = false
						v_u_t.Parent = workspace.Debris
						task.spawn(function()
							-- upvalues: (copy) v_u_t, (copy) v_u6, (ref) TweenService
							if v_u_t:IsA("MeshPart") then
								for _, v1 in pairs(v_u6) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v1.Delay and v1.Delay > 0 then
										task.wait(v1.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v1.Lifetime, Enum.EasingStyle[v1.EasingStyle], Enum.EasingDirection[v1.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v1.Offset * v1.Rotation,
										["Color"] = v1.Color,
										["Size"] = v1.Size,
										["Transparency"] = v1.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(0.5)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v1.Lifetime - 0.1)
								end
							elseif v_u_t:IsA("Part") and (v_u_t:FindFirstChildOfClass("SpecialMesh") and v_u_t:FindFirstChildOfClass("Decal")) then
								for _, v2 in pairs(v_u6) do
									if not v_u_t or v_u_t.Parent == nil then
										return
									end
									if v2.Delay and v2.Delay > 0 then
										task.wait(v2.Delay)
									end
									TweenService:Create(v_u_t, TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["CFrame"] = v_u_t.CFrame * v2.Offset * v2.Rotation
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("SpecialMesh"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Scale"] = v2.Size * v2.ScalePercentage
									}):Play()
									TweenService:Create(v_u_t:FindFirstChildOfClass("Decal"), TweenInfo.new(v2.Lifetime, Enum.EasingStyle[v2.EasingStyle], Enum.EasingDirection[v2.EasingDirection]), {
										["Color3"] = v2.Color,
										["Transparency"] = v2.Transparency
									}):Play()
									task.spawn(function()
										-- upvalues: (ref) v_u_t
										task.wait(1)
										for _, v1 in pairs(v_u_t:GetDescendants()) do
											if v1:IsA("ParticleEmitter") then
												v1.Enabled = false
											end
										end
									end)
									task.wait(v2.Lifetime - 0.1)
								end
							end
							task.wait(3)
							if v_u_t then
								v_u_t:Destroy()
							end
						end)
					end
				end
			else
				return
			end
		end)(arg1)
	end
end


local function ViolentWhirlwind(char)
	local ball = FXFolder:WaitForChild("Violent Whirlwind"):WaitForChild("Tornado"):Clone()
	ball.Parent = game.Workspace.Projectiles
	ball.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(0,3.5,-1.5)
	ball.Anchored = false
	ball.WindSound.Playing = true

	local bvel = Instance.new("BodyVelocity",ball)
	bvel.MaxForce = Vector3.new(math.huge,math.huge,math.huge)
	bvel.Velocity = char.HumanoidRootPart.CFrame.lookVector * 65

	local tweenInfo = TweenInfo.new(0.5,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
	local tween = TweenService:Create(ball,tweenInfo,{Size = Vector3.new(20,15,20)})
	tween:Play()
	--	game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(ball, {0.5,Enum.EasingStyle.Linear,Enum.EasingDirection.Out}, {Size = Vector3.new(20,15,20)})
	spawn(function()
		wait(0.45)
		ball.Attachment.Particle.Enabled = true
		ball.Attachment.ParticleEmitter.Enabled = true
	end)

	spawn(function()
		wait(1.5)
		ball.Attachment.Particle.Enabled = false
		ball.Attachment.ParticleEmitter.Enabled = false
		local tweenInfo1 = TweenInfo.new(0.5,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tweenInfo2 = TweenInfo.new(1.5,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tween = TweenService:Create(ball,tweenInfo2,{Size = Vector3.new(5,2.5,5),Transparency = 1})
		tween:Play()
		--	game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(ball, {1.5,Enum.EasingStyle.Linear,Enum.EasingDirection.Out},{Size = Vector3.new(5,2.5,5),Transparency = 1})
		local tween = TweenService:Create(bvel,tweenInfo1,{Velocity = Vector3.new(0,35,0)})
		tween:Play()
		game.Debris:AddItem(ball,1.5)
	end)

	repeat wait()
		ball.Orientation = ball.Orientation + Vector3.new(0,15,0)
	until ball.Parent ~= workspace.Projectiles
end

local function Whirlwind(char)
	local ball = FXFolder:WaitForChild("Whirlwind"):WaitForChild("Tornado"):Clone()
	ball.Parent = game.Workspace.Projectiles
	ball.CFrame = char.HumanoidRootPart.CFrame * CFrame.new(0,5,0)
	ball.Anchored = true
	ball.WindSound.Playing = true

	local bvel = Instance.new("BodyVelocity",ball)
	bvel.MaxForce = Vector3.new(math.huge,math.huge,math.huge)
	bvel.Velocity = Vector3.new(0,35,0)

	local tweenInfo = TweenInfo.new(0.25,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
	local tween = TweenService:Create(ball,tweenInfo,{Size = Vector3.new(20,15,20)})
	tween:Play()
	--game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(ball, {0.25,Enum.EasingStyle.Linear,Enum.EasingDirection.Out}, {Size = Vector3.new(20,15,20)})
	spawn(function()
		wait(1)
		ball.Attachment.Particle.Enabled = true
		ball.Attachment.ParticleEmitter.Enabled = true
	end)

	spawn(function()
		wait(2)
		ball.d.DustParticle.Enabled = false
		ball.Anchored = false
		ball.Attachment.Particle.Enabled = false
		ball.Attachment.ParticleEmitter.Enabled = false
		local tweenInfo1 = TweenInfo.new(0.5,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tweenInfo2 = TweenInfo.new(0.5,Enum.EasingStyle.Linear,Enum.EasingDirection.Out)
		local tween = TweenService:Create(ball,tweenInfo2,{Size = Vector3.new(5,2.5,5),Transparency = 1})
		tween:Play()
		--	game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(ball, {0.5,Enum.EasingStyle.Linear,Enum.EasingDirection.Out}, {Size = Vector3.new(5,2.5,5),Transparency = 1})
		local tween = TweenService:Create(bvel,tweenInfo1,{Velocity = Vector3.new(0,50,0)})
		tween:Play()
		game.Debris:AddItem(ball,1.5)
	end)
	local tagged = {}
	repeat wait()
		ball.Orientation = ball.Orientation + Vector3.new(0,15,0)
	until ball.Parent ~= workspace.Projectiles
end

local function SpideySense(char, enemyroot)

	local sense = FXFolder:WaitForChild("Spidey Senses"):WaitForChild("Part"):WaitForChild("ChargeParticle"):Clone()
	if enemyroot then
		sense.Parent = enemyroot.Head
	else
		sense.Parent = char.Head
	end
	spawn(function()
		wait(1)
		sense:Destroy()
	end)

end

local function BoneManipulation(char)
	local plr = game.Players:GetPlayerFromCharacter(char)
	local m = FXFolder:WaitForChild("Bone Manipulation"):WaitForChild("NAME's Bone Manipulation2"):Clone()
	m:SetPrimaryPartCFrame(char.HumanoidRootPart.CFrame)
	m.Parent = workspace
	m.Name = plr.Name.."'s Bone Manipulaiton2"
	game.Debris:AddItem(m,6)

	local ls = FXFolder:WaitForChild("Bone Manipulation"):WaitForChild("NAME's Bone Manipulation2 SCRIPT"):Clone()
	ls.Name = plr.Name.."'s Bone Manipulaiton2"
	ls.Parent = char
	ls.Disabled = false
	local num = 0
	spawn(function()
		for i = 1,3 do
			num = num + 1
			local s = FXFolder:WaitForChild("Bone Manipulation"):WaitForChild("Pierce"):Clone()
			s.Parent = m[num].Bone
			s:Play()
			game.Debris:AddItem(s,3)
			for i,v in pairs(m[num]:GetChildren()) do
				spawn(function()
					wait(math.random(1,5)/100)
					game.TweenService:Create(v, TweenInfo.new(.1, Enum.EasingStyle.Quint, Enum.EasingDirection.Out), {
						Position = v.Position + Vector3.new(0,30,0)
					}):Play()
					spawn(function()
						wait(5)
						game.TweenService:Create(v, TweenInfo.new(.2, Enum.EasingStyle.Quint, Enum.EasingDirection.Out), {
							Position = v.Position - Vector3.new(0,30,0)
						}):Play()
					end)
				end)

			end
			wait(.1)
		end
	end)
end

local function SpiralingStrike(char)
	local root = char.HumanoidRootPart

	local function makeLightning(startPos,endPos,color,emission)
		local length = (startPos - endPos).magnitude
		local done = false
		color = color or Color3.fromRGB(0, 170, 255)

		local function CreateTween(part, property, goal, timee)

			local goall = {} goall[property] = goal

			local info = TweenInfo.new(timee)

			local tween = game:GetService("TweenService"):Create(part,info,goall)

			return tween

		end

		local sPos2 = startPos
		local lightningEffect = FXFolder:WaitForChild("Spiraling Strike").Lightning2:Clone()
		lightningEffect.Color = color
		lightningEffect.Trail.Color = typeof(color) == "ColorSequence" and color or ColorSequence.new(color)
		lightningEffect.Trail.LightEmission = emission or 1
		lightningEffect.Parent = workspace
		lightningEffect.CFrame = CFrame.new(sPos2,endPos)
		game.Debris:AddItem(lightningEffect,1.5)

		endPos = CFrame.new(sPos2,endPos) * CFrame.new(0,0,-25).p

		delay(0.3,function()
			done = true
		end)

		repeat

			local lengthToEnd = (startPos - endPos).magnitude
			local segmentLength = math.clamp(math.random(1,100),10,60)/5
			segmentLength = math.min(segmentLength,lengthToEnd)
			if segmentLength == lengthToEnd then
				done = true
			end
			local goTo = CFrame.new(startPos,endPos) * CFrame.new(0,0,-segmentLength)
			startPos = goTo.p
			goTo = goTo * CFrame.new(math.random(-10,10),math.random(-10,10),0)
			local tweenTo

			if done then
				--tweenTo = CFrame.new(endPos)
				tweenTo = CFrame.new(sPos2,goTo.p) * CFrame.new(0,0,-segmentLength)
			else
				tweenTo = CFrame.new(sPos2,goTo.p) * CFrame.new(0,0,-segmentLength)
			end
			sPos2 = (CFrame.new(sPos2,goTo.p) * CFrame.new(0,0,-segmentLength)).p

			local tween = CreateTween(lightningEffect,"CFrame",tweenTo,0.1)
			tween:Play()
			tween.Completed:Wait()

			game:GetService("RunService").Heartbeat:Wait()

		until done
	end

	local function randomJolt(start, col, emission)
		start = typeof(start) == "Vector3" and CFrame.new(start) or start
		local randcf = start * CFrame.new(math.random(-15, 15), 0, math.random(-15, 15))
		local ray = Ray.new(start.p, (start.p - randcf.p))
		local ignore = {game.Workspace.Alive,game.Workspace.Projectiles}
		local hit,p = workspace:FindPartOnRayWithIgnoreList(ray,ignore)
		if hit then
			randcf = p
		end

		if typeof(randcf) == "CFrame" then
			randcf = randcf.p
		end

		coroutine.wrap(makeLightning)(start.p, randcf, col or Color3.new(), emission)
	end

	--for i = 1, 2 do
	--	print("a")
	--	randomJolt(root.CFrame, Color3.fromRGB(0,170,255), 1)
	--end

	local startTick = tick()
	local con
	con = game:GetService("RunService").Stepped:Connect(function()
		if tick() - startTick > 0.05 then
			startTick = tick()
			print("Afweaf")
			for i = 1, 2 do
				randomJolt(root.CFrame, Color3.fromRGB(0,170,255), 1)
			end
		end
	end)

	delay(0.5, function()
		con:disconnect()
	end)

end
FX.OnClientEvent:Connect(function(params,var, enemyroot, nearest ) 
	print(params,var)
	if var == "WindVortex" then
		WindVortex(params)
	end
	if var == "ChainPierce" then
		ChainPierce(params, enemyroot)
	end
	if var == "ChainBind" then
		ChainBind(params, enemyroot)
	end
	if var == "BurningAsh" then
		BurningAsh(params)
	end
	if var == "EarthDragon" then
		EarthDragon(params)
	end
	if var == "HiddenMist" then
		HiddenMist(params)
	end
	if var == "HiddenAsh" then
		HiddenAsh(params)
	end
	if var == "PassingTyphoon" then
		PassingTyphoon(params)
	end
	if var == "WintersFury" then
		WintersFury(params)
	end
	if var == "LavaGeyser" then
		LavaGeyser(params)
	end
	if var == "HeavenlySlash" then
		HeavenlySlash(params)
	end
	if var == "MultiGeyser" then
		MultiGeyser(params)
	end
	if var == "DragonRush" then
		DragonRush(params)
	end
	if var == "DragonFist" then
		DragonFist(params)
	end
	if var == "Sub" or var == "sub" or var == "SubEffect" then
		SubOld(params)
	end
	if var == "ViolentWhirlwind" then
		ViolentWhirlwind(params)
	end
	if var == "LeafWhirlwind" or var == "Leaf" then
		LeafWhirlWindFX(params, enemyroot)
	end
	if var == "Whirlwind" then
		Whirlwind(params)
	end
	if var == "SpideySense" then
		SpideySense(params, enemyroot)
	end
	if var == "BoneManipulation" then
		BoneManipulation(params)
	end
	if var == "SpiralingStrike" then
		SpiralingStrike(params)
	end
	if var == "DarknessGenjutsu" then
		DarknessGenjutsu()
	end
	if var == "ChainSpike" then
		ChainPierce(params, enemyroot)
	end
	if var == "FlameShuriken" then
		local charVar = params.char
		local amtVar = params.amount
		local mousetargVar = params.mousetarg
		task.spawn(function()
			for _ = 1, amtVar do
				local clone = game.ReplicatedStorage.Assets.FlameShuriken:Clone()
				clone.CFrame = CFrame.new(charVar.HumanoidRootPart.CFrame * CFrame.new(math.random(-2, 2), math.random(-2, 2), math.random(-2, 2)).Position, mousetargVar.Parent.HumanoidRootPart.Position) * CFrame.Angles(0, 0, (math.pi/2))
				clone.Parent = workspace.Effects
				clone.Sound:Play()
				for _,v in pairs(clone:GetDescendants()) do
					if v:IsA("ParticleEmitter") then
						v.Enabled = true
					end
				end
				game.Debris:AddItem(clone, 3)
				local Position = clone
				local mousePosition = mousetargVar
				task.spawn(function()

					BezierCurveModule.QuadraticBezierCurves(1, 60, clone, Position, BezierCurveModule.GetMiddlePosition(Position, mousePosition, math.random(-360, 360)), mousePosition)
					clone.ExplodeS:Play()
					clone.Transparency = 1
					for _,v in pairs(clone:GetDescendants()) do
						if v:IsA("ParticleEmitter") then
							v.Enabled = false
						end
					end
					local clone2 = clone.Explode:Clone()
					clone2.Parent = mousetargVar
					vfxEmit(clone2)
					game.Debris:AddItem(clone2, 3)
					game.Debris:AddItem(clone, 1)
				end)
				task.wait(0.1)
			end
		end)
	end
	if var == "CollideRift" then
		workspace:WaitForChild("RiftBarrier").Sphere.CanCollide = true
	end
end)

local function divineCircle(arg1, arg2)

	local clone_63_upvr = game.ReplicatedStorage.Assets.HealingArea:Clone()
	for _, v_7 in clone_63_upvr.AttachVFX:GetDescendants() do
		v_7.Enabled = false
	end
	for _, v_8 in clone_63_upvr:GetChildren() do
		if v_8:IsA("ParticleEmitter") then
			v_8.Enabled = false
		end
	end
	clone_63_upvr.CFrame = CFrame.new(arg1) * CFrame.new(0,-2.1,0)
	clone_63_upvr.Parent = workspace.Effects
	local any_Create_result1_9 = TweenService:Create(clone_63_upvr.AttachBall, TweenInfo.new(1), {
		Position = Vector3.new(0, 15, 0);
	})
	any_Create_result1_9:Play()
	any_Create_result1_9.Completed:Once(function()

		for _, v_9 in clone_63_upvr:GetDescendants() do
			if v_9:IsA("ParticleEmitter") then
				v_9.Enabled = true
			end
		end
		task.wait(30)
		for _, v_10 in clone_63_upvr:GetDescendants() do
			if v_10:IsA("ParticleEmitter") then
				v_10.Enabled = false
			end
		end
		game.Debris:AddItem(clone_63_upvr, 2)
	end)
end

local function LightningScissorVFX(arg1, arg2)
	if arg1 == "Scissor" then
		local clone_15_upvr = game.ReplicatedStorage.Assets.LightningScissors:Clone()
		clone_15_upvr.HumanoidRootPart.CFrame = arg2.HumanoidRootPart.CFrame * CFrame.new(0, 0, -2)
		clone_15_upvr.Parent = workspace.Effects
		clone_15_upvr.HumanoidRootPart.Sound:Play()
		local Weld_4 = Instance.new("Weld")
		Weld_4.Part0 = arg2.HumanoidRootPart
		Weld_4.Part1 = clone_15_upvr.HumanoidRootPart
		Weld_4.Parent = clone_15_upvr.HumanoidRootPart
		Weld_4.C0 *= CFrame.new(0, 0, -5) * CFrame.Angles(0, math.pi, 0)
		local any_LoadAnimation_result1_upvr = clone_15_upvr.AnimationController.Animator:LoadAnimation(clone_15_upvr.ScissorPart)
		any_LoadAnimation_result1_upvr:Play()
		any_LoadAnimation_result1_upvr:AdjustSpeed(0.75)
		local var731_upvw
		var731_upvw = arg2.Effects.ChildAdded:Connect(function(arg1_12)
			if arg1_12.Name == "Stunned" then
				clone_15_upvr:Destroy()
				any_LoadAnimation_result1_upvr:Stop()
				var731_upvw:Disconnect()
			else
				task.delay(0.13, function()
					var731_upvw:Disconnect()
				end)
			end
		end)
		any_LoadAnimation_result1_upvr.Stopped:Wait()
		for _, v_55 in clone_15_upvr:GetDescendants() do
			if v_55:IsA("ParticleEmitter") or v_55:IsA("Trail") then
				v_55.Enabled = false
			end
		end
		clone_15_upvr.HumanoidRootPart.Anchored = true
		Weld_4:Destroy()
		task.wait(0.5)
		clone_15_upvr:Destroy()
		var731_upvw:Disconnect()
	end
end

local function LightningStriker(arg1)
	local function lightningEmit(model)
		for _, particleEmitter in pairs(model:GetDescendants()) do
			if particleEmitter:IsA("ParticleEmitter") then
				if particleEmitter:GetAttribute("EmitDuration") and particleEmitter:GetAttribute("EmitDuration") > 0 then
					particleEmitter.Enabled = true
					task.delay(particleEmitter:GetAttribute("EmitDuration"), function()
						particleEmitter.Enabled = false
					end)
				end
				if particleEmitter:GetAttribute("EmitCount") then
					particleEmitter:Emit(particleEmitter:GetAttribute("EmitCount"))
				end
			end
		end
	end

	local lightningStrike = game.ReplicatedStorage.Assets.LStrikeBig.LightningStrike:Clone()
	local lightningWarn = game.ReplicatedStorage.Assets.LStrikeBig.LightningStrikeWarn:Clone()
	lightningWarn.CFrame = CFrame.new(arg1)
	lightningWarn.Parent = workspace.Effects

	lightningEmit(lightningWarn)

	lightningWarn.Sound:Play()
	task.wait(0.6)
	lightningWarn.Sound:Stop()

	lightningStrike.Sound:Play()
	lightningStrike.CFrame = CFrame.new(lightningWarn.Position) * CFrame.new(0, lightningStrike.Size.Y / 2, 0)
	lightningStrike.Parent = workspace.Effects
	lightningEmit(lightningStrike)

	task.wait(4)
	lightningWarn:Destroy()
	lightningStrike:Destroy()
end

local function lightningWeb(arg1)
	local clone_51 = game.ReplicatedStorage.Assets.LightningWeb:Clone()
	clone_51.Parent = workspace.Effects
	clone_51.CFrame = CFrame.new(arg1)
	clone_51.Sound:Play()
	clone_51.Anchored = true
	game.Debris:AddItem(clone_51, 2.5)
	vfxEmit(clone_51)
	task.wait(.5)
	vfxEmit(clone_51)
	clone_51.Sound:Play()
end

local Parker, Parker2, clone

local function ParkourEffects(state, chara)
	if state == true then
		if not Parker or not Parker.Parent then
			Parker = game.ReplicatedStorage.ParkourChakra:Clone()
			Parker.Parent = chara
			Parker.CFrame = chara["Right Leg"].CFrame
			Parker.Name = "P1"
			Parker.ManualWeld.Part1 = chara["Right Leg"]
		end

		if not Parker2 or not Parker2.Parent then
			Parker2 = Parker:Clone()
			Parker2.Parent = chara
			Parker2.CFrame = chara["Left Leg"].CFrame
			Parker2.Name = "P2"
			Parker2.ManualWeld.Part1 = chara["Left Leg"]
		end

		clone = game.ReplicatedStorage.LegPoints:Clone()
		clone.Parent = chara

		for _, v in pairs(Parker:GetDescendants()) do
			if v:IsA("ParticleEmitter") or v:IsA("Trail") then
				v.Enabled = true
			end
		end

		for _, v in pairs(Parker2:GetDescendants()) do
			if v:IsA("ParticleEmitter") or v:IsA("Trail") then
				v.Enabled = true
			end
		end

		task.spawn(function()
			for _, v in clone:GetChildren() do
				if chara:FindFirstChild(v.Name) and v:IsA("BasePart") then
					local Weld = Instance.new("Weld")
					Weld.Part0 = chara:FindFirstChild(v.Name)
					Weld.Part1 = v
					Weld.Parent = v
					v.Massless = true
					for _, v_2_upvr in v:GetDescendants() do
						if v_2_upvr.Name == "CSP" then
							v_2_upvr.Enabled = true
						end
					end
				end
			end
		end)

	elseif state == false then

		if Parker and Parker.Parent then
			for _, v in pairs(Parker:GetDescendants()) do
				if v:IsA("ParticleEmitter") or v:IsA("Trail") then
					v.Enabled = false
				end
			end
		end

		if Parker2 and Parker2.Parent then
			for _, v in pairs(Parker2:GetDescendants()) do
				if v:IsA("ParticleEmitter") or v:IsA("Trail") then
					v.Enabled = false
				end
			end
		end

		if clone and clone.Parent then
			for _, v in clone:GetChildren() do
				if chara:FindFirstChild(v.Name) and v:IsA("BasePart") then
					for _, v2 in v:GetDescendants() do
						if v2.Name == "CSP" then
							v2.Enabled = false
						end
					end
				end
			end
		end

		task.delay(0.3, function()
			if Parker and Parker.Parent then
				Parker:Destroy()
				Parker = nil
			end
			if Parker2 and Parker2.Parent then
				Parker2:Destroy()
				Parker2 = nil
			end
			if clone and clone.Parent then
				clone:Destroy()
				clone = nil
			end
		end)
	end
end

local LeftArm, RightArm, Torso, RightDust, LeftDust

local function WallRunEffects(state, chara, side)
	if state == true then

		if side == "Left" then
			if not LeftArm or not LeftArm.Parent then
				LeftArm = game.ReplicatedStorage.ArmPoints.LefttArm:Clone()
				LeftArm.CFrame = chara["Left Arm"].CFrame
				LeftArm.Name = "G2"
				LeftArm.Parent = chara
				local Weld = Instance.new("Weld")
				Weld.Part0 = chara:FindFirstChild("Left Arm")
				Weld.Part1 = LeftArm
				Weld.Parent = LeftArm
				LeftArm.Massless = true
				for _, v_2_upvr in LeftArm:GetDescendants() do
					if v_2_upvr.Name == "CSP" then
						v_2_upvr.Enabled = true
					end
				end
			end

			if not Torso or not Torso.Parent then
				Torso = game.ReplicatedStorage.ArmPoints.Torso:Clone()
				Torso.CFrame = chara["Torso"].CFrame
				Torso.Name = "G2"
				Torso.Parent = chara
				local Weld = Instance.new("Weld")
				Weld.Part0 = chara:FindFirstChild("Torso")
				Weld.Part1 = Torso
				Weld.Parent = Torso
				Torso.Massless = true
				for _, v_2_upvr in Torso.CS2:GetDescendants() do
					if v_2_upvr.Name == "CSP" then
						v_2_upvr.Enabled = true
					end
				end
			end

		elseif side == "Right" then

			if not RightArm or not RightArm.Parent then
				RightArm = game.ReplicatedStorage.ArmPoints.RighttArm:Clone()
				RightArm.CFrame = chara["Right Arm"].CFrame
				RightArm.Name = "G1"
				RightArm.Parent = chara
				local Weld = Instance.new("Weld")
				Weld.Part0 = chara:FindFirstChild("Right Arm")
				Weld.Part1 = RightArm
				Weld.Parent = RightArm
				RightArm.Massless = true
				for _, v_2_upvr in RightArm:GetDescendants() do
					if v_2_upvr.Name == "CSP" then
						v_2_upvr.Enabled = true
					end
				end
			end

			if not Torso or not Torso.Parent then
				Torso = game.ReplicatedStorage.ArmPoints.Torso:Clone()
				Torso.CFrame = chara["Torso"].CFrame
				Torso.Name = "G1"
				Torso.Parent = chara
				local Weld = Instance.new("Weld")
				Weld.Part0 = chara:FindFirstChild("Torso")
				Weld.Part1 = Torso
				Weld.Parent = Torso
				Torso.Massless = true
				for _, v_2_upvr in Torso.CS:GetDescendants() do
					if v_2_upvr.Name == "CSP" then
						v_2_upvr.Enabled = true
					end
				end
			end

		end

	elseif state == false then

		if LeftArm and LeftArm.Parent then
			for _, v_2_upvr in LeftArm:GetDescendants() do
				if v_2_upvr.Name == "CSP" then
					v_2_upvr.Enabled = false
				end
			end
		end

		if RightArm and RightArm.Parent then
			for _, v_2_upvr in RightArm:GetDescendants() do
				if v_2_upvr.Name == "CSP" then
					v_2_upvr.Enabled = false
				end
			end
		end

		if Torso and Torso.Parent then
			for _, v_2_upvr in Torso:GetDescendants() do
				if v_2_upvr.Name == "CSP" then
					v_2_upvr.Enabled = false
				end
			end
		end

		task.delay(0.3, function()
			if LeftArm and LeftArm.Parent then
				LeftArm:Destroy()
				LeftArm = nil
			end
			if RightArm and RightArm.Parent then
				RightArm:Destroy()
				RightArm = nil
			end
			if Torso and Torso.Parent then
				Torso:Destroy()
				Torso = nil
			end
		end)
	end
end

game.ReplicatedStorage.Remotes:WaitForChild("ChakraParkour").OnClientEvent:Connect(function(arg1, arg2)
	ParkourEffects(arg1, arg2)
end)

game.ReplicatedStorage.Remotes:WaitForChild("WallRunEffects").OnClientEvent:Connect(function(arg1, arg2, arg3)
	WallRunEffects(arg1, arg2, arg3)
end)

game.ReplicatedStorage.Remotes:WaitForChild("LightningWeb").OnClientEvent:Connect(function(arg1, arg2)
	lightningWeb(arg1, arg2)
end)

game.ReplicatedStorage.Remotes:WaitForChild("LightningScissor").OnClientEvent:Connect(function(arg1, arg2)
	LightningScissorVFX(arg1, arg2)
end)

game.ReplicatedStorage.Remotes:WaitForChild("LightningStrike").OnClientEvent:Connect(function(arg1, arg2)
	LightningStriker(arg1, arg2)
end)

game.ReplicatedStorage.Remotes:WaitForChild("HealingArea").OnClientEvent:Connect(function(arg1, arg2)
	divineCircle(arg1, arg2)
end)

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local Lighting = game:GetService("Lighting")

local LocalPlayer = Players.LocalPlayer
local Camera = workspace.CurrentCamera

local TeleportEffect = ReplicatedStorage.Remotes:WaitForChild("TeleportEffect")

local function getLocalShiShi()
	local existing = Camera:FindFirstChild("ShiShi")
	if existing and existing:IsA("ColorCorrectionEffect") then
		return existing
	end

	local src = Lighting:FindFirstChild("ShiShi")
	if not src or not src:IsA("ColorCorrectionEffect") then
		warn("Lighting.ShiShi missing or not a ColorCorrectionEffect")
		return nil
	end

	local clone = src:Clone()
	clone.Name = "ShiShi"
	clone.Enabled = true
	clone.Parent = Camera 
	return clone
end

TeleportEffect.OnClientEvent:Connect(function(character)
	if character ~= LocalPlayer.Character then return end

	local disabledGuis = {}

	character.Humanoid:LoadAnimation(
		ReplicatedStorage.neweffects.newfolder.Animation
	):Play()

	local scroll = ReplicatedStorage.neweffects.newfolder.Scroll:Clone()
	scroll.Parent = workspace.Misc
	scroll["Plane.003"].ManualWeld.Part1 = character.HumanoidRootPart

	local summonlines = ReplicatedStorage.neweffects.newfolder.SummonLime:Clone()
	summonlines.Parent = workspace.Misc
	summonlines.ManualWeld.Part1 = character.HumanoidRootPart

	local summonbeams = ReplicatedStorage.neweffects.newfolder.SummonBeams:Clone()
	summonbeams.Parent = workspace.Misc
	summonbeams.ManualWeld.Part1 = character.HumanoidRootPart

	local loadAnim = scroll.AnimationController.Animator:LoadAnimation(scroll.Animation)
	loadAnim:Play()
	loadAnim:AdjustSpeed(0.75)

	character.Humanoid.AutoRotate = false

	local speed = Instance.new("IntValue", character.Effects)
	speed.Name = "Speed"
	speed.Value = -99999

	local jump = Instance.new("IntValue", character.Effects)
	jump.Name = "Jump"
	jump.Value = -99999

	local attacking = Instance.new("BoolValue", character.Effects)
	attacking.Name = "Attacking"

	local iframe = Instance.new("BoolValue", character.Effects)
	iframe.Name = "iFrame"

	task.wait(0.2)
	for _, v in pairs(summonbeams:GetDescendants()) do
		if v:IsA("Beam") then
			TweenService:Create(v, TweenInfo.new(0.6, Enum.EasingStyle.Quart, Enum.EasingDirection.InOut), {
				Width0 = v.Name == "b1" and 0.1 or 0.15,
				Width1 = v.Name == "b1" and 0.35 or 0.15
			}):Play()
		end
	end

	task.wait(0.2)
	for _, p in pairs(summonlines:GetDescendants()) do
		if p:IsA("ParticleEmitter") then
			p.Enabled = true
		end
	end

	task.delay(0.8, function()
		for _, gui in pairs(LocalPlayer.PlayerGui:GetChildren()) do
			if gui:IsA("ScreenGui") and gui.Enabled and gui.Name ~= "ContractStart" then
				gui.Enabled = false
				table.insert(disabledGuis, gui)
			end
		end
	end)


	local shishi = getLocalShiShi()

	local FLASH_IN = 0.35
	local HOLD = 0.15
	local FADE_OUT = 1.35

	if shishi then
		shishi.Enabled = true
		shishi.Brightness = 0
		shishi.Contrast = 0
		shishi.Saturation = -1

		script.Whoosh1:Play()

		TweenService:Create(shishi, TweenInfo.new(FLASH_IN, Enum.EasingStyle.Quart, Enum.EasingDirection.Out), {
			Brightness = 0.85,
			Contrast = 0.2,
			Saturation = -1
		}):Play()

		task.delay(FLASH_IN + HOLD, function()
			if shishi and shishi.Parent then
				TweenService:Create(shishi, TweenInfo.new(FADE_OUT, Enum.EasingStyle.Quart, Enum.EasingDirection.InOut), {
					Brightness = 0,
					Contrast = 0,
					Saturation = 0
				}):Play()
			end
		end)
	end

	TweenService:Create(Camera, TweenInfo.new(2, Enum.EasingStyle.Linear, Enum.EasingDirection.Out), {
		FieldOfView = 100
	}):Play()

	task.wait(3)

	script.Whoosh2:Play()

	TweenService:Create(Camera, TweenInfo.new(1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out), {
		FieldOfView = 70
	}):Play()


	character.Humanoid.AutoRotate = true

	speed:Destroy()
	jump:Destroy()
	attacking:Destroy()
	iframe:Destroy()

	summonbeams:Destroy()
	summonlines:Destroy()
	scroll:Destroy()

	for _, gui in pairs(disabledGuis) do
		if gui and gui.Parent then
			gui.Enabled = true
		end
	end
end)
