local AttackService = require(game.ServerScriptService.Services.AttackService)
local DamageService = require(game.ServerScriptService.Services.DamageService)
local shared = require(game.ReplicatedStorage.Shared)
function light(playerOrCharacter)
	
	local character
	if playerOrCharacter:IsA("Player") then
		character = playerOrCharacter.Character
	else
		character = playerOrCharacter
	end
	local Humanoid = character.Humanoid
	local effects = character.Effects
	
	if not shared.CanAttack(character) then return end

	for i,v in pairs(character:GetChildren()) do
		if v.Name == "Katana" and v:FindFirstChild("Trail") then
			v:FindFirstChild("Trail").Enabled = true
			spawn(function()
				wait(0.3)
				v:FindFirstChild("Trail").Enabled = false
			end)
		end
	end

	local inAir = false

	if Humanoid:GetState() == Enum.HumanoidStateType.Freefall or Humanoid:GetState() == Enum.HumanoidStateType.Jumping or effects:FindFirstChild("ForceAir") then
		inAir = true
	end

	--counter dat bithc
	--------------------------
	if inAir and not effects:FindFirstChild("AirCDL") and not effects:FindFirstChild("AirCombo") and not effects:FindFirstChild("NoAir") then

		local airCDVal = Instance.new("Folder")
		airCDVal.Name = "AirCDL"
		airCDVal.Parent = effects

		local anim = Humanoid:WaitForChild("Animator"):LoadAnimation(character.Anims.KatanaCounter):Play()

		local bvel = Instance.new("BodyVelocity",character.HumanoidRootPart)
		bvel.MaxForce = Vector3.new(10000,10000,10000)
		bvel.Velocity = Vector3.new(0,0,0)

		game.Debris:AddItem(bvel, 0.3)
		local t55 = Instance.new("NumberValue")
		t55.Name = "Punching"
		t55.Value = 0
		t55.Parent = effects
		game.Debris:AddItem(t55,0.3)
		local attacking = Instance.new("BoolValue",effects)
		attacking.Name = "Attacking"
		game.Debris:AddItem(attacking, 0.8)

		wait(0.1)

		local s = script.Swing:Clone()
		s.Parent = character.Torso
		game.Debris:AddItem(s,5)
		local rand = math.random(10,12)/10
		s.Pitch = rand
		s.Playing = true

		local speed = Instance.new("IntValue",effects)
		speed.Name = "Speed"
		speed.Value = -99999
		game.Debris:AddItem(speed, 0.2)

		local jump = Instance.new("IntValue",effects)
		jump.Name = "Jump"
		jump.Value = -9999999
		game.Debris:AddItem(jump, 0.2)

		local hitted = false
		local attacking

		spawn(function()
			wait(0.2)
			attacking:Disconnect()
		end)

		attacking = game["Run Service"].Heartbeat:connect(function()

			if effects:FindFirstChild("Stunned") then return end

			for i,v in pairs(game.Workspace.Alive:GetChildren()) do
				if v:FindFirstChild("Humanoid") and v ~= character then

					local mag = (v.HumanoidRootPart.Position-character.HumanoidRootPart.Position).magnitude

					if mag < 12.5 and not hitted and v.Humanoid:GetState() == Enum.HumanoidStateType.Freefall or v.Humanoid:GetState() == Enum.HumanoidStateType.Jumping then

						if v.Effects:FindFirstChild("KnockedUp") then --[[print("retardesd")]] return end

						hitted = true

						local ray = Ray.new(character.HumanoidRootPart.Position, CFrame.new(character.HumanoidRootPart.Position,v.HumanoidRootPart.Position).LookVector * 25)
						local hit, position = workspace:FindPartOnRay(ray, character)

						if not hit then return end

						local ifram = Instance.new("BoolValue",character.Effects)
						ifram.Name = "SuperArmor"
						game.Debris:AddItem(ifram, 0.1)

						local TweenService = game:GetService("TweenService")
						local tweenInfo = TweenInfo.new(0.1,Enum.EasingStyle.Linear, Enum.EasingDirection.Out)

						character.HumanoidRootPart.Anchored = true

						local tween = TweenService:Create(character.HumanoidRootPart,tweenInfo,{CFrame = CFrame.new(position)})
						tween:Play()

						tween.Completed:connect(function()
							character.HumanoidRootPart.Anchored = false
						end)

						--character.HumanoidRootPart.CFrame = CFrame.new(position)

						local bvel = Instance.new("BodyVelocity")
						bvel.MaxForce = Vector3.new(100000,100000,100000)
						bvel.Velocity = CFrame.new(character.HumanoidRootPart.Position, v.HumanoidRootPart.Position).LookVector * 50

						local stunn = 1
						if v.Effects:FindFirstChild("KnockedUp") then
							--print("nice try")
							stunn = 0
						end

						local packet = {
							element = "Tai",
							typee = "Sharp",
							damage = 9,
							stun = stunn,
							speed = -9999,
							knockback = bvel,
							knockbackduration = 0.1,
							blockable = false,
							blockbreak = false,
							ragdoll = false,
							behind = false,
							customanim = "Fling",
						}

						DamageService.damage(character,v,packet)
							local hl = Instance.new("Highlight")
							hl.Parent = v
							local Info = TweenInfo.new(1)
							local Info2 = TweenInfo.new(1)
							local Tween = game:GetService("TweenService"):Create(hl,Info,{FillTransparency=1})
							Tween:Play()
							local Tween2 = game:GetService("TweenService"):Create(hl,Info,{OutlineTransparency=1})
							Tween2:Play()
							game.Debris:AddItem(hl, 0.5)

					end

				end
			end

		end)

		return
	end

	local hit = effects.Hit

	--in the airr yeah
	---------------------------------------------------------
	if inAir and effects:FindFirstChild("AirCombo") then

		local function airHit(num,faster,lastOverride,firstOverride)
			local NODASH = Instance.new("BoolValue",effects)
			NODASH.Name = "NoDash"
			game.Debris:AddItem(NODASH, 0.2)

			local val = Instance.new("BoolValue",effects)
			val.Name = "AirCombo"
			game.Debris:AddItem(val, 1.5)

			local NO = Instance.new("BoolValue",character.Effects)
			NO.Name = "NoAir"
			game.Debris:AddItem(NO, 1.5)

			--[[local ku = Instance.new("BoolValue",character.Effects)
			ku.Name = "KnockedUp"
			game.Debris:AddItem(ku, 1.5)]]--

			local anim = Humanoid:WaitForChild("Animator"):LoadAnimation(character.Anims:FindFirstChild("KatanaAir"..num))
			anim:Play(0.1,1,not faster and 1 or faster)

			local last = false
			local first = false

			if num == 0 or firstOverride then
				first = true
			end

			if num == 4 or lastOverride then
				last = true
			end

			local attacking = Instance.new("BoolValue",effects)
			attacking.Name = "Attacking"

			local speed = Instance.new("IntValue",effects)
			speed.Name = "Speed"
			speed.Value = -6

			local jump = Instance.new("IntValue",effects)
			jump.Name = "Jump"
			jump.Value = -9999999

			if not last then
				local default = 0.45
				for i,v in pairs(effects:GetChildren()) do
					if v.Name == "ComboBoost" then
						default = default - v.Value
					end
				end
				if faster then
					default = math.max((default - (default * (faster - 1))),0)
				end
				game.Debris:AddItem(attacking, default)
				game.Debris:AddItem(speed, default + 0.15)
				game.Debris:AddItem(jump, default + 0.15)
			else
				speed.Value = -600000
				game.Debris:AddItem(attacking, 1)
				game.Debris:AddItem(speed, 1)
				game.Debris:AddItem(jump, 1)
			end

			local enemy
			local enemyroot
			local attacking
			local range = 5.5
			local locked = false

			wait(not faster and 0.15 or (0.15 - (0.15 * (faster - 1))))

			local s = script.Swing:Clone()
			s.Parent = character.Torso
			game.Debris:AddItem(s,5)
			local rand = math.random(10,12)/10
			s.Pitch = rand
			s.Playing = true

			local hitsomeone = false
			local attacking
			spawn(function()
				wait(not faster and 0.1 or (0.1 - (0.1 * (faster - 1))))
				attacking:Disconnect()
				
				if not hitsomeone then
					local s = Instance.new("BoolValue",effects)
					s.Name = "Stunned"
					game.Debris:AddItem(s, 0.65)
				end
			end)

			attacking = game["Run Service"].Heartbeat:connect(function()
				for i,v in pairs(game.Workspace.Alive:GetChildren()) do
					if v:FindFirstChild("Humanoid") and v ~= character and v:FindFirstChild("HumanoidRootPart") then
						local mag = ((character.HumanoidRootPart.Position + (character.HumanoidRootPart.CFrame.lookVector * range / 2)) - v.HumanoidRootPart.Position).magnitude
						if mag <= range then
							if not locked then
								if not v.Effects:FindFirstChild("KnockedUp") then return end
								locked = true
								enemy = v
								enemyroot = v.HumanoidRootPart

								hitsomeone = true

								--[[local counter = Instance.new("BoolValue")
								counter.Name = "AirCombo"
								counter.Parent = enemy.Effects
								game.Debris:AddItem(counter, 1.5)]]--

								local bug = Instance.new("BoolValue",character.Effects)
								bug.Name = "ForceAir"
								game.Debris:AddItem(bug, 0.75)

								local ku = Instance.new("BoolValue",enemy.Effects)
								ku.Name = "KnockedUp"
								game.Debris:AddItem(ku, 1.5)

								local NO = Instance.new("BoolValue",enemy.Effects)
								NO.Name = "NoAir"
								game.Debris:AddItem(NO, 1.5)

								local behindd = AttackService.getBehind(character,v)

								local cust = nil
								if last then
									cust = "Fling"
								end	

								spawn(function()
									if not first then return end
									enemy.HumanoidRootPart.CFrame = character.HumanoidRootPart.CFrame * CFrame.new(0,0,-4) * CFrame.Angles(0,math.pi,0)
									wait(0.1)
									if not last then
										enemy.HumanoidRootPart.CFrame = character.HumanoidRootPart.CFrame * CFrame.new(0,0,-4) * CFrame.Angles(0,math.pi,0)
									end
								end)

								for i,v in pairs(character.HumanoidRootPart:GetChildren()) do
									if v:IsA("BodyVelocity") and v.Name ~= "AirComboVel" then
										--print(v.Name)
										v:Destroy()
									end
								end
								for i,v in pairs(enemyroot:GetChildren()) do
									if v:IsA("BodyVelocity") and v.Name ~= "AirComboVel" then
										v:Destroy()
									end
								end

								local bv1
								if not character.HumanoidRootPart:FindFirstChild("AirComboVel") then
									local bv1 = script.AirComboVel:Clone()
									bv1.Time.Value = 0.8
									bv1.Script.Disabled = false
									bv1.Parent = character.HumanoidRootPart
								else
									bv1 = character.HumanoidRootPart:FindFirstChild("AirComboVel")
									bv1.Time.Value = 0.8
								end

								if not enemyroot:FindFirstChild("AirComboVel") then
									local bv2 = script.AirComboVel:Clone()
									bv2.Time.Value = 0.8
									bv2.Script.Disabled = false
									bv2.Parent = enemyroot

									if last then
										local check = CFrame.new(character.HumanoidRootPart.Position, enemyroot.Position).LookVector * 15
										game.Debris:AddItem(bv2,0.1)
										bv2.Velocity = check * 5
									end
								else
									bv2 = enemyroot:FindFirstChild("AirComboVel")
									bv2.Time.Value = 0.8
								end

								local check = CFrame.new(character.HumanoidRootPart.Position, enemyroot.Position).LookVector * 15

								if bv1 then
									bv1.Velocity = check
									spawn(function()
										wait(0.1)
										if not last then
											bv1.Velocity = Vector3.new(0,2,0)
										else
											wait(0.5)
											bv1:Destroy()
										end
									end)
								end

								if bv2 then
									if last then
										bv2.Velocity = check * 5
									else
										bv2.Velocity = check 	
									end
									spawn(function()
										wait(0.1)

										if not last then
											bv2.Velocity = Vector3.new(0,2,0)
										else
											bv2:Destroy()
										end
									end)
								end

								if effects:FindFirstChild("Stunned") then return end

								local packet = {
									element = "Tai",
									typee = "Sharp",
									damage = 10,
									stun = 0.8,
									speed = -7,
									knockback = nil,
									knockbackduration = 0,
									blockable = true,
									blockbreak = false,
									ragdoll = false,
									behind = behindd,
									customanim = cust,
								}

								DamageService.damage(character,v,packet)
							local hl = Instance.new("Highlight")
							hl.Parent = v
							local Info = TweenInfo.new(1)
							local Info2 = TweenInfo.new(1)
							local Tween = game:GetService("TweenService"):Create(hl,Info,{FillTransparency=1})
							Tween:Play()
							local Tween2 = game:GetService("TweenService"):Create(hl,Info,{OutlineTransparency=1})
							Tween2:Play()
							game.Debris:AddItem(hl, 0.5)

							end
						end
					end
				end
			end)
		end

		if hit.Value < 4 then
			print("ok")
			spawn(function()
				
				airHit(hit.Value,1.1)
			end)
			wait()
			hit.Value = hit.Value + 1

			local lastHit = hit.Value
			spawn(function()
				wait(1.5)
				if hit.Value == lastHit then
					hit.Value = 0
				end
			end)
		else
			print("hm")
			local nums = {0,1,0,3}
			for i,v in pairs(nums) do
				spawn(function()
					airHit(v,1.25,i == 4,i == 1)
				end)
				wait(0.15)
			end

			local lastHit = hit.Value
			spawn(function()
				wait(1.5)
				if hit.Value == lastHit then
					hit.Value = 0
				end
			end)
		end

		return

	end

	--normal combo
	------------------------------------------------------------------------

	local function normalHit(num,faster,lastOverride)
		local noair = Instance.new("BoolValue",effects)
		noair.Name = "NoAir"
		game.Debris:AddItem(noair, 0.55)

		local anim = Humanoid:WaitForChild("Animator"):LoadAnimation(character.Anims:FindFirstChild("Katana"..num))
		anim:Play(0.1,1,not faster and 1 or faster)

		local last = false

		if num == 4 or lastOverride then
			last = true
		end

		print(num,last)

		local attacking = Instance.new("BoolValue",effects)
		attacking.Name = "Attacking"

		local speed = Instance.new("IntValue",effects)
		speed.Name = "Speed"
		speed.Value = -6

		local jump = Instance.new("IntValue",effects)
		jump.Name = "Jump"
		jump.Value = -9999999

		if not last then
			local default = 0.45
			for i,v in pairs(effects:GetChildren()) do
				if v.Name == "ComboBoost" then
					default = default - v.Value
				end
			end
			if faster then
				default = math.max((default - (default * (faster - 1))),0)
			end
			game.Debris:AddItem(attacking, default)
			game.Debris:AddItem(speed, default + 0.15)
			game.Debris:AddItem(jump, default + 0.15)
		else
			speed.Value = -600000
			game.Debris:AddItem(attacking, 1)
			game.Debris:AddItem(speed, 1)
			game.Debris:AddItem(jump, 1)
		end

		wait(not faster and 0.2 or (0.2 - (0.2 * (faster - 1))))

		if effects:FindFirstChild("Stunned") then return end

		local s = script.Swing:Clone()
		s.Parent = character.Torso
		game.Debris:AddItem(s,5)
		local rand = math.random(10,12)/10
		s.Pitch = rand
		s.Playing = true

		local attacking
		local TaggedChars = {}

		spawn(function()
			wait(not faster and 0.2 or (0.2 - (0.2 * (faster - 1))))
			attacking:Disconnect()
		end)

		attacking = game["Run Service"].Heartbeat:connect(function()

			if effects:FindFirstChild("Stunned") then return end

			local HitChars = AttackService.HitBox(character, character.HumanoidRootPart.CFrame * CFrame.new(0,0,-4), 3.5)

			if #HitChars <= 0 then return end

			for i,v in pairs(HitChars) do

				if not TaggedChars[v] then

					TaggedChars[v] = true

					local behindd = AttackService.getBehind(character,v)

					local bvel = Instance.new("BodyVelocity")
					bvel.MaxForce = Vector3.new(100000,0,100000)

					local cust = nil

					if last then
						bvel.Velocity = character.HumanoidRootPart.CFrame.lookVector * 85
						cust = "Fling"
					else
						bvel.Velocity = character.HumanoidRootPart.CFrame.lookVector * 15
					end

					if not last then
						local c = bvel:Clone()
						c.Parent = character.HumanoidRootPart
						game.Debris:AddItem(c,0.1)
					end

					local packet = {
						element = "Tai",
						typee = "Sharp",
						damage = 9,
						stun = 0.7,
						speed = -7,
						knockback = bvel,
						knockbackduration = 0.1,
						blockable = true,
						blockbreak = false,
						ragdoll = false,
						behind = behindd,
						customanim = cust,
					}

					DamageService.damage(character,v,packet)
							local hl = Instance.new("Highlight")
							hl.Parent = v
							local Info = TweenInfo.new(1)
							local Info2 = TweenInfo.new(1)
							local Tween = game:GetService("TweenService"):Create(hl,Info,{FillTransparency=1})
							Tween:Play()
							local Tween2 = game:GetService("TweenService"):Create(hl,Info,{OutlineTransparency=1})
							Tween2:Play()
							game.Debris:AddItem(hl, 0.5)

					if not last then
						spawn(function()
							wait(0.2)
							if not v:FindFirstChild("Effects") then return end
							local trueblock = Instance.new("BoolValue",v.Effects)
							trueblock.Name = "TrueBlock"
							game.Debris:AddItem(trueblock,0.2)
							local e
							e = v.Effects.ChildAdded:connect(function(c)
								if c.Name == "Stunned" then
									print("Removed trueblock cause new stun :D")
									trueblock:Destroy()
									e:Disconnect()
								end
							end)
							wait(.2)
							e:Disconnect()
						end)
					end

				end

			end

		end)

	end


	local attacking = Instance.new("BoolValue",effects)
	attacking.Name = "Attacking"
	_G.AddItem(attacking,0.1)

	if hit.Value < 4 then
		print("ok")
		spawn(function()
			normalHit(hit.Value,1.1)
		end)
		wait()
		hit.Value = hit.Value + 1

		local lastHit = hit.Value
		spawn(function()
			wait(1)
			if hit.Value == lastHit then
				hit.Value = 0
			end
		end)
	else
		print("hm")
		local nums = {0,1,0,3}
		for i,v in pairs(nums) do
			spawn(function()
				normalHit(v,1.25,v == 3)
			end)
			wait(0.15)
		end

		local lastHit = hit.Value
		spawn(function()
			wait(1)
			if hit.Value == lastHit then
				hit.Value = 0
			end
		end)
	end
	
end

return light