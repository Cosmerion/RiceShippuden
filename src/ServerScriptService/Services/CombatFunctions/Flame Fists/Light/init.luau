local AttackService = require(game.ServerScriptService.Services.AttackService)
local DamageService = require(game.ServerScriptService.Services.DamageService)
local shared = require(game.ReplicatedStorage.Shared)
local Parry  = require(game.ServerScriptService.Services.CombatFunctions.Katana.Parry)

function light(playerOrCharacter)
	local character
	local puppetMaster
	local inAir = false
	if playerOrCharacter:IsA("Player") then
		character = playerOrCharacter.Character
		if character:FindFirstChild("Owner") then
			if character.Owner.Value ~= nil then
				puppetMaster = game.Players[character.Owner.Value].Character
			else
				character.Owner:Destroy()
			end
		end
	else
		character = playerOrCharacter
		if character.Name == "PuppetModel" then
			puppetMaster = game.Players:FindFirstChild(character.Owner.Value).Character
		end
	end
	local humanoid = character.Humanoid
	local effects = character.Effects

	if not shared.CanAttack(character) then return end
	if (not puppetMaster and humanoid:GetState() == Enum.HumanoidStateType.Freefall or humanoid:GetState() == Enum.HumanoidStateType.Jumping) or effects:FindFirstChild("ForceAir") then
		inAir = true
	end

	if puppetMaster then
		if puppetMaster.Effects:FindFirstChild("AirCombo") then
			local airCDVal = Instance.new("Folder")
			airCDVal.Name = "AirCombo"
			airCDVal.Parent = character.Effects
			game:GetService("Debris"):AddItem(airCDVal,1.5)

			local airCDVal = Instance.new("Folder")
			airCDVal.Name = "ForceAir"
			airCDVal.Parent = character.Effects
			game:GetService("Debris"):AddItem(airCDVal,1.5)
		end
		if puppetMaster.Humanoid:GetState() == Enum.HumanoidStateType.Freefall or puppetMaster.Humanoid:GetState() == Enum.HumanoidStateType.Jumping or puppetMaster.Effects:FindFirstChild("ForceAir") then
			inAir = true
		end
	end

	--counter dat bithc
	--------------------------
	if (inAir or effects:FindFirstChild("ForceAir")) and not effects:FindFirstChild("AirCDL") and not effects:FindFirstChild("AirCombo") and not effects:FindFirstChild("NoAir") then
		local airCDVal = Instance.new("Folder")
		airCDVal.Name = "AirCDL"
		airCDVal.Parent = effects
		game:GetService("Debris"):AddItem(airCDVal,2)

		local anim = humanoid:LoadAnimation(character.Anims.Aircounter):Play()
		local bvel = Instance.new("BodyVelocity",character.HumanoidRootPart)
		bvel.MaxForce = Vector3.new(10000,10000,10000)
		bvel.Velocity = Vector3.new(0,0,0)

		game.Debris:AddItem(bvel, 0.3)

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
				local puppetChar;
				if puppetMaster then
					puppetChar = puppetMaster
				end
				if v:FindFirstChild("Humanoid") and v ~= character and v~=puppetChar and v:FindFirstChild("HumanoidRootPart") then

					local mag = (v.HumanoidRootPart.Position-character.HumanoidRootPart.Position).magnitude

					if mag < 18 and not hitted and (v.Humanoid:GetState() == Enum.HumanoidStateType.Freefall or v.Humanoid:GetState() == Enum.HumanoidStateType.Jumping) then

						if v.Effects:FindFirstChild("KnockedUp") then --[[print("retardesd")]] return end
						if v.HumanoidRootPart.Position.Y < character.HumanoidRootPart.Position.Y then return end

						hitted = true

						local ray = Ray.new(character.HumanoidRootPart.Position, CFrame.new(character.HumanoidRootPart.Position,v.HumanoidRootPart.Position).lookVector * 25)
						local hit, position = workspace:FindPartOnRay(ray, character)

						if not hit then return end

						local ifram = Instance.new("BoolValue",character.Effects)
						ifram.Name = "SuperArmor"
						game.Debris:AddItem(ifram, 0.1)

						local TweenService = game:GetService("TweenService")
						local tweenInfo = TweenInfo.new(0.1,Enum.EasingStyle.Linear, Enum.EasingDirection.Out)

						character.HumanoidRootPart.Anchored = true
						--	character.Humanoid.AutoRotate = false

						local tweenPart = character.HumanoidRootPart
						if puppetMaster then
							tweenPart = puppetMaster.HumanoidRootPart
						end
						--	local x,y,z = CFrame.new(character.HumanoidRootPart.Position, v.HumanoidRootPart.Position):ToEulerAnglesXYZ()
						local tween = TweenService:Create(tweenPart,tweenInfo,{CFrame = CFrame.new(position)--[[ * CFrame.Angles(x,y,z)]]})
						tween:Play()

						tween.Completed:connect(function()
							character.HumanoidRootPart.Anchored = false
							--	character.Humanoid.AutoRotate = true
						end)
						
						local doBleed = false
						if effects:FindFirstChild("UpgradedBoneGuard") then
							doBleed = true
						end
						--character.HumanoidRootPart.CFrame = CFrame.new(position)

						local bvel = Instance.new("BodyVelocity")
						bvel.MaxForce = Vector3.new(100000,100000,100000)
						bvel.Velocity = CFrame.new(character.HumanoidRootPart.Position, v.HumanoidRootPart.Position).lookVector * 50

						local stunn = 1
						if not puppetMaster and v.Effects:FindFirstChild("KnockedUp") then
							--print("nice try")
							stunn = 0
						end

						local packet = {
							element = "Tai",
							typee = "Blunt",
							damage = 5,
							stun = stunn,
							speed = -9999,
							knockback = bvel,
							knockbackduration = 0.1,
							blockable = false,
							blockbreak = false,
							ragdoll = false,
							behind = false,
							customanim = "Fling",
							boosttai = true,
							speedset = 0,
							bleed = doBleed,
						}

						if puppetMaster then
							local rankToScaleTo = playerOrCharacter.Effects.Rank.Value
							local scale = 6

							local dmgAdd = rankToScaleTo/scale

							packet.damage = packet.damage+dmgAdd
						end
						local vfx = script:FindFirstChild("HITVFX")
						vfx = vfx:Clone()
						vfx.Parent = workspace
						vfx.CFrame = v.HumanoidRootPart.CFrame *CFrame.new(0,0,0)
						vfx.CanCollide = false
						vfx.CanTouch = false
						vfx.Anchored = true

						local GTE = spawn

						GTE(function()
							for _, v2 in ipairs(vfx:GetDescendants()) do
								if v2:IsA("ParticleEmitter") then 
									local EMC = v2:GetAttribute("EmitCount") or 10
									v2:Emit(EMC)
									print(EMC, "Emitted")
								end
							end
						end)


						task.delay(2, function()
							vfx:Destroy()
						end)
						DamageService.damage(character,v,packet)
						
					end

				end
			end

		end)

		return
	end

	local hit = effects.Hit
	if puppetMaster then
		hit = puppetMaster.Effects.Hit
	end

	--in the airr yeah
	---------------------------------------------------------
	if inAir and effects:FindFirstChild("AirCombo") then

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

		local anim = humanoid:LoadAnimation(character.Anims:FindFirstChild("Air"..hit.Value))
		anim:Play()

		local last = false
		local first = false

		if hit.Value == 0 then
			first = true
		end

		if hit.Value < 4 then
			hit.Value = hit.Value + 1
		else
			hit.Value = 0
			last = true
			--print("last")
		end

		local lastHit = hit.Value

		spawn(function()
			wait(1.5)
			if effects:FindFirstChild("RisingWind") then
				repeat effects.ChildRemoved:Wait()

				until not effects:FindFirstChild("RisingWind")
			end
			if hit.Value == lastHit then
				hit.Value = 0
			end
		end)

		local attacking = Instance.new("BoolValue",effects)
		attacking.Name = "Attacking"

		local speed = Instance.new("IntValue",effects)
		speed.Name = "Speed"
		speed.Value = -6

		local jump = Instance.new("IntValue",effects)
		jump.Name = "Jump"
		jump.Value = -9999999
		
		local atclone = nil
		local jumpclone = nil
		
		if puppetMaster then
			atclone = attacking:Clone()
			atclone.Parent = puppetMaster.Effects
			jumpclone = speed:Clone()
			jumpclone.Parent = puppetMaster.Effects
		end
		
		if not last then
			local default = 0.4
			for i,v in pairs(effects:GetChildren()) do
				if v.Name == "ComboBoost" then
					default = default - v.Value
				end
			end
			game.Debris:AddItem(attacking, default)
			game.Debris:AddItem(speed, default + 0.15)
			game.Debris:AddItem(jump, default + 0.15)
			if puppetMaster then
				game.Debris:AddItem(atclone, default)
				game.Debris:AddItem(jumpclone, default)
			end
		else
			local normalduration = 1
			local puppetDuration = 3

			if not puppetMaster then
				speed.Value = -600000
				game.Debris:AddItem(attacking, normalduration)
				game.Debris:AddItem(speed, normalduration)
				game.Debris:AddItem(jump, normalduration)
			else
				speed.Value = -600000
				game.Debris:AddItem(attacking, puppetDuration)
				game.Debris:AddItem(speed, normalduration)
				game.Debris:AddItem(jump, normalduration)
				game.Debris:AddItem(atclone, normalduration)
				game.Debris:AddItem(jumpclone, normalduration)
			end
		end

		local enemy
		local enemyroot
		local attacking
		local range = 5.5
		if effects:FindFirstChild("CES3") then range = 8.5 end
		local locked = false

		wait(0.15)

		local s = script.Swing:Clone()
		s.Parent = character.Torso
		game.Debris:AddItem(s,5)
		local rand = math.random(10,12)/10
		s.Pitch = rand
		s.Playing = true

		local hitsomeone = false
		local attacking
		spawn(function()
			wait(0.1)
			attacking:Disconnect()
			--idiot missed put this here so nikka cänt späm it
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
									local check = CFrame.new(character.HumanoidRootPart.Position, enemyroot.Position).lookVector * 15
									game.Debris:AddItem(bv2,0.1)
									bv2.Velocity = check * 5
								end
							else
								bv2 = enemyroot:FindFirstChild("AirComboVel")
								bv2.Time.Value = 0.8
							end

							local check = CFrame.new(character.HumanoidRootPart.Position, enemyroot.Position).lookVector * 15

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

							if effects:FindFirstChild("Stunned") then
								return 
							end
							
							local doBleed = false
							if effects:FindFirstChild("UpgradedBoneGuard") then
								doBleed = true
							end
							local packet = {
								element = "Tai",
								typee = "Blunt",
								damage = 4,
								stun = 0.8,
								speed = -7,
								knockback = nil,
								knockbackduration = 0,
								blockable = true,
								blockbreak = false,
								ragdoll = false,
								behind = behindd,
								customanim = cust,
								boosttai = true,
								speedset = 6,
								bleed = doBleed,
							}
							if puppetMaster then
								local rankToScaleTo = playerOrCharacter.Effects.Rank.Value
								local scale = 6

								local dmgAdd = rankToScaleTo/scale

								packet.damage = packet.damage+dmgAdd
							end
							
							local vfx = script:FindFirstChild("HITVFX")
							vfx = vfx:Clone()
							vfx.Parent = workspace
							vfx.CFrame = character.HumanoidRootPart.CFrame *CFrame.new(0,0,-2.5)
							vfx.CanCollide = false
							vfx.CanTouch = false
							vfx.Anchored = true

							local GTE = spawn

							GTE(function()
								for _, v2 in ipairs(vfx:GetDescendants()) do
									if v2:IsA("ParticleEmitter") then 
										local EMC = v2:GetAttribute("EmitCount") or 10
										v2:Emit(EMC)
										print(EMC, "Emitted")
									end
								end
							end)


							task.delay(2, function()
								vfx:Destroy()
							end)
							DamageService.damage(character,v,packet)

						end
					end
				end
			end
		end)

		return

	end

	--normal combo
	------------------------------------------------------------------------

	--OOOOOOOOOH AAAH I SUCK AT THE GAME
	local function FindNearest(position)
		local noTP = false
		local lowest = math.huge -- infinity
		local NearestPlayer = nil
		for i,v in pairs(game.Workspace.Alive:GetChildren()) do
			if v and v ~= character and v:FindFirstChild("HumanoidRootPart") then
				local distance = (character.HumanoidRootPart.Position - v.HumanoidRootPart.Position).magnitude
				if distance < lowest and distance < 15 then
					lowest = distance
					NearestPlayer = v
					if distance < 4 then
						noTP = true
					end
				end
			end
		end
		return NearestPlayer, noTP
	end

	if effects:FindFirstChild("LOCK") then
		local nearest,noTP = FindNearest(character.HumanoidRootPart.Position)
		if nearest and not noTP then
			local ray = Ray.new(character.HumanoidRootPart.Position, CFrame.new(character.HumanoidRootPart.Position,nearest.HumanoidRootPart.Position).lookVector * 35)
			local hit, position = workspace:FindPartOnRay(ray, character)
			if hit then
				local p = game.ServerStorage.Assets.Tele:Clone()
				p.Parent = game.Workspace
				p.CFrame = character.HumanoidRootPart.CFrame
				p.Gate.Playing = true
				spawn(function()
					wait(0.1)
					p.Shunpo.Enabled = false
					wait(1)
					p:Destroy()
				end)
				character.HumanoidRootPart.CFrame = CFrame.new(position)
			end
		end
	end

	local noair = Instance.new("BoolValue",effects)
	noair.Name = "NoAir"
	game.Debris:AddItem(noair, 0.55)

	local anim = humanoid:LoadAnimation(character.Anims:FindFirstChild("Hit"..hit.Value))
	anim:Play()

	local last = false

	if hit.Value < 4 then
		hit.Value = hit.Value + 1
	else
		hit.Value = 0
		last = true
	end

	local lastHit = hit.Value

	spawn(function()
		wait(1)
		if hit.Value == lastHit then
			hit.Value = 0
		end
	end)

	local attacking = Instance.new("BoolValue",effects)
	attacking.Name = "Attacking"

	local speed = Instance.new("IntValue",effects)
	speed.Name = "Speed"
	speed.Value = -6

	local jump = Instance.new("IntValue",effects)
	jump.Name = "Jump"
	jump.Value = -9999999
	
	local atclone = nil
	local jumpclone = nil

	if puppetMaster then
		atclone = attacking:Clone()
		atclone.Parent = puppetMaster.Effects
		jumpclone = speed:Clone()
		jumpclone.Parent = puppetMaster.Effects
	end
	
	if not last then
		local default = 0.4
		for i,v in pairs(effects:GetChildren()) do
			if v.Name == "ComboBoost" then
				default = default - v.Value
			end
		end
		game.Debris:AddItem(attacking, default)
		game.Debris:AddItem(speed, default + 0.15)
		game.Debris:AddItem(jump, default + 0.15)
		if puppetMaster then
			game.Debris:AddItem(atclone, default)
			game.Debris:AddItem(jumpclone, default)
		end
	else
		local normalduration = 1
		local puppetDuration = 3

		if not puppetMaster then
			speed.Value = -600000
			game.Debris:AddItem(attacking, normalduration)
			game.Debris:AddItem(speed, normalduration)
			game.Debris:AddItem(jump, normalduration)
		else
			speed.Value = -600000
			game.Debris:AddItem(attacking, puppetDuration)
			game.Debris:AddItem(speed, normalduration)
			game.Debris:AddItem(jump, normalduration)
			game.Debris:AddItem(atclone, normalduration)
			game.Debris:AddItem(jumpclone, normalduration)
		end
	end

	wait(0.2)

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
		wait(0.2)
		attacking:Disconnect()
	end)

	attacking = game["Run Service"].Heartbeat:connect(function()
		
		
		local range = 3.25
		if effects:FindFirstChild("CES3") then range = 5.7
			
		end
		
		if effects:FindFirstChild("Stunned") then return end

		local HitChars = AttackService.HitBox(character, character.HumanoidRootPart.CFrame * CFrame.new(0,0,-3), range)

		if #HitChars <= 0 then return end
		local Cancel = false
		
		for i,v in pairs(HitChars) do
			
			
			if Cancel then
				return
			end

			if v:GetAttribute("CanParry") and not v:GetAttribute("ParryEffectSpawned") then
				v:SetAttribute("ParryEffectSpawned", true) -- Prevent multiple spawns
				Parry.Parry(character, v)



				task.delay(1, function()
					if v then
						v:SetAttribute("ParryEffectSpawned", false)
					end
				end)
				Cancel = true
				return
			end
			
			if not TaggedChars[v] then

				TaggedChars[v] = true

				local behindd = AttackService.getBehind(character,v)

				local bvel = Instance.new("BodyVelocity")
				bvel.MaxForce = Vector3.new(100000,0,100000)

				local cust = nil
				local knockOffBack = nil

				if last then
					bvel.Velocity = character.HumanoidRootPart.CFrame.lookVector * 85
					cust = "Fling"
					knockOffBack = true
				else
					bvel.Velocity = character.HumanoidRootPart.CFrame.lookVector * 15
				end

				if not last then
					local c = bvel:Clone()
					c.Parent = character.HumanoidRootPart
					game.Debris:AddItem(c,0.1)
				end

				local bb = false
				if effects:FindFirstChild("Gates") then
					local gate = effects:FindFirstChild("Gates").Value
					if gate == 7 and last then
						bb = true
					end
					if gate == 8 then
						bb = true
					end
				end
				
				local doBleed = false
				if effects:FindFirstChild("UpgradedBoneGuard") then
					doBleed = true
				end
				
				local packet = {
					element = "Tai",
					typee = "Blunt",
					damage = 4,
					stun = 0.6,
					speed = -7,
					knockback = bvel,
					knockbackduration = 0.1,
					blockable = true,
					blockbreak = bb,
					ragdoll = false,
					behind = behindd,
					customanim = cust,
					boosttai = true,
					speedset = 6,
					stopcarry = knockOffBack,
					bleed = doBleed,
				}
				if puppetMaster then
					local rankToScaleTo = playerOrCharacter.Effects.Rank.Value
					local scale = 6

					local dmgAdd = rankToScaleTo/scale

					packet.damage = packet.damage+dmgAdd
				end
				local vfx = script:FindFirstChild("HITVFX")
				vfx = vfx:Clone()
				vfx.Parent = workspace
				vfx.CFrame = character.HumanoidRootPart.CFrame *CFrame.new(0,0,-2.5)
				vfx.CanCollide = false
				vfx.CanTouch = false
				vfx.Anchored = true

				local GTE = spawn

				GTE(function()
					for _, v2 in ipairs(vfx:GetDescendants()) do
						if v2:IsA("ParticleEmitter") then 
							local EMC = v2:GetAttribute("EmitCount") or 10
							v2:Emit(EMC)
							print(EMC, "Emitted")
						end
					end
				end)


				task.delay(2, function()
					vfx:Destroy()
				end)
				DamageService.damage(character,v,packet)
				
				
				local blocktime = 0.2
				if effects:FindFirstChild("UchihaReflex") then
					blocktime = 0.4
					
				end
				if not last then
					spawn(function()
						wait(0.2)
						if not v:FindFirstChild("Effects") then return end
						local trueblock = Instance.new("BoolValue",v.Effects)
						trueblock.Name = "TrueBlock"
						game.Debris:AddItem(trueblock, blocktime)
						local e
						e = v.Effects.ChildAdded:connect(function(c)
							if c.Name == "Stunned" then
							--	print("Removed trueblock cause new stun :D")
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

return light