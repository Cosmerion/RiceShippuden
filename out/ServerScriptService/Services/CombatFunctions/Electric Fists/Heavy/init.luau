local AttackService = require(game.ServerScriptService.Services.AttackService)
local DamageService = require(game.ServerScriptService.Services.DamageService)
local shared = require(game.ReplicatedStorage.Shared)
function heavy(playerOrCharacter)
	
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
			puppetMaster = game.Players[character.Owner.Value].Character
		end
	end
	local humanoid = character.Humanoid
	local effects = character.Effects
	
	if not shared.CanAttack(character,{"Carryingg"}) then return end
	if humanoid:GetState() == Enum.HumanoidStateType.Freefall or humanoid:GetState() == Enum.HumanoidStateType.Jumping then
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
	
	if (inAir or effects:FindFirstChild("ForceAir")) and not effects:FindFirstChild("AirCombo") and not effects:FindFirstChild("AirCDH") and not effects:FindFirstChild("NoAir") and not effects:FindFirstChild("NoAirM2") then

		local airCDVal = Instance.new("Folder")
		airCDVal.Name = "AirCDH"
		airCDVal.Parent = effects
		
		game:GetService("Debris"):AddItem(airCDVal,3)
		
		local anim = humanoid:LoadAnimation(character.Anims.Blockbreak):Play()
		
		for i,v in pairs(character:GetChildren()) do
			if v:IsA("BasePart") and (string.match(v.Name, "Arm") or string.match(v.Name, "Leg")) then
				local trail = game.ServerStorage.Assets.TrailPart:Clone()
				trail.Parent = v
				
				local weld = Instance.new("Weld",trail)
				weld.Part0 = trail
				weld.Part1 = v
				weld.C0 = CFrame.new(0,1,0)
				
				spawn(function()
					wait(0.8)
					trail.Trail.Enabled = false
					wait(1)
					trail:Destroy()
				end)
			end
		end
		
		local attackingBool = Instance.new("BoolValue",effects)
		attackingBool.Name = "Attacking"
	
		local speed = Instance.new("IntValue",effects)
		speed.Name = "Speed"
		speed.Value = -99999
	
		local jump = Instance.new("IntValue",effects)
		jump.Name = "Jump"
		jump.Value = -9999999
	
		for i,v in pairs(character.HumanoidRootPart:GetChildren()) do
			if v:IsA("BodyVelocity") then
				v:Destroy()
			end
		end
		
		local bvel = Instance.new("BodyVelocity",character.HumanoidRootPart)
		bvel.MaxForce = Vector3.new(10000,10000,10000)
		bvel.Velocity = Vector3.new(0,5,0)
		
		game.Debris:AddItem(bvel, 0.7)
		
		if puppetMaster then
			bvel.Parent = puppetMaster.HumanoidRootPart
		end
		
		wait(0.1)
		
		local s = script.Sound:Clone()
		s.Parent = character.Torso
		s.Playing = true
		game.Debris:AddItem(s, 1)
		
		bvel.Velocity = character.HumanoidRootPart.CFrame.lookVector * 15 + Vector3.new(0,-90,0)
		
		game.Debris:AddItem(speed, 0.9)
		game.Debris:AddItem(jump, 0.9)
		game.Debris:AddItem(attackingBool, 0.9)
		
		local attacking
		local TaggedChars = {}
		
		spawn(function()
			wait(0.6)
			attacking:Disconnect()
		end)
		
		attacking = game["Run Service"].Heartbeat:connect(function()
			if not character:FindFirstChild("HumanoidRootPart") then return end
			if bvel then
				bvel.Velocity = character.HumanoidRootPart.CFrame.lookVector * 20 + Vector3.new(0,-80,0)
			end
			
			--if effects:FindFirstChild("Stunned") then return end
			
			if humanoid:GetState() == Enum.HumanoidStateType.Freefall or humanoid:GetState() == Enum.HumanoidStateType.Jumping then --[[print("not landed")]] return end
			bvel:Destroy()
			if effects:FindFirstChild("Stunned") then --[[print("no stunned :|")]] return end
			
			local HitChars = AttackService.HitBox(character, character.HumanoidRootPart.CFrame * CFrame.new(0,-2,-3), 3.5)
			
			if #HitChars <= 0 then return end
			
			for i,v in pairs(HitChars) do
				
				if not TaggedChars[v] then
					
					TaggedChars[v] = true
					
					local stunn = 1
					
					local behindd = AttackService.getBehind(character,v)
					
					local knockback = Instance.new("BodyVelocity")
					knockback.MaxForce = Vector3.new(100000,100000,100000)
					knockback.Velocity = character.HumanoidRootPart.CFrame.lookVector * 65
					
					if v.Effects:FindFirstChild("Block") then
						knockback = nil
					else
						stunn = 0.5
					end
					
					local packet = {
						element = "Tai",
						typee = "Blunt",
						damage = 8,
						stun = stunn, -- 1
						speed = -16,
						knockback = knockback,
						knockbackduration = 0.2,
						blockable = true,
						blockbreak = true,
						ragdoll = false,
						behind = behindd,
						boosttai = true,
						speedset = 0,
						customanim = "Fling",
						stopcarry = true,
					}
					
					if puppetMaster then
						local rankToScaleTo = playerOrCharacter.Effects.Rank.Value
						local scale = 5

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
			
		end)
		
		return
	end
	
	local hit = effects.Hit
	if puppetMaster then
		hit =puppetMaster.Effects.Hit
	end
	
	--in the airr yeah
	---------------------------------------------------------
	if (inAir or effects:FindFirstChild("ForceAir")) and effects:FindFirstChild("AirCombo") and hit.Value ~= 0 then
		
		local val = Instance.new("BoolValue",effects)
		val.Name = "AirCombo"
		game.Debris:AddItem(val, 1.5)
		
		local NO = Instance.new("BoolValue",character.Effects)
		NO.Name = "NoAir"
		game.Debris:AddItem(NO, 1.5)
		
		--[[local ku = Instance.new("BoolValue",character.Effects)
		ku.Name = "KnockedUp"
		game.Debris:AddItem(ku, 1.5)]]--
		
		local anim = humanoid:LoadAnimation(character.Anims:FindFirstChild("AirHeavy"))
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
			if hit.Value == lastHit then
				hit.Value = 0
			end
		end)
			
		local attackingBool = Instance.new("BoolValue",effects)
		attackingBool.Name = "Attacking"
			
		local speed = Instance.new("IntValue",effects)
		speed.Name = "Speed"
		speed.Value = -6
			
		local jump = Instance.new("IntValue",effects)
		jump.Name = "Jump"
		jump.Value = -9999999
		
		local atclone = nil
		local jumpclone = nil

		if puppetMaster then
			atclone = attackingBool:Clone()
			atclone.Parent = puppetMaster.Effects
			jumpclone = speed:Clone()
			jumpclone.Parent = puppetMaster.Effects
		end
		
		if not last then
			game.Debris:AddItem(attackingBool, 1)
			game.Debris:AddItem(speed, 1)
			game.Debris:AddItem(jump, 1)
			if puppetMaster then
				game.Debris:AddItem(atclone, 1)
				game.Debris:AddItem(jumpclone, 1)
			end
		else
			local normalduration = 1
			local puppetDuration = 3

			if not puppetMaster then
				speed.Value = -600000
				game.Debris:AddItem(attackingBool, normalduration)
				game.Debris:AddItem(speed, normalduration)
				game.Debris:AddItem(jump, normalduration)
			else
				speed.Value = -600000
				game.Debris:AddItem(attackingBool, puppetDuration)
				game.Debris:AddItem(speed, normalduration)
				game.Debris:AddItem(jump, normalduration)
				game.Debris:AddItem(atclone, normalduration)
				game.Debris:AddItem(jumpclone, normalduration)
			end
		end
		
		local enemy
		local enemyroot
		local attacking
		local range = 6.5
		local locked = false
		
		wait(0.15)
		
		local s = script.Swing:Clone()
		s.Parent = character.Torso
		game.Debris:AddItem(s,5)
		local rand = math.random(10,12)/10
		s.Pitch = rand
		s.Playing = true
		
		local hitsomeone = false
		local attackingConn
		spawn(function()
			wait(0.1)
			attackingConn:Disconnect()
			--idiot missed put this here so nikka cänt späm it
			if not hitsomeone then
				local s = Instance.new("BoolValue",effects)
				s.Name = "Stunned"
				game.Debris:AddItem(s, 0.65)
			end
		end)
		
		attackingConn = game["Run Service"].Heartbeat:connect(function()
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
							
							local behindd = AttackService.getBehind(character,v)
							
							local cust = nil
							if last then
								cust = "Fling"
							end	
		
							for i,v in pairs(enemyroot:GetChildren()) do
								if v:IsA("BodyVelocity") then
									v:Destroy()
								end
							end
							
							--if effects:FindFirstChild("Stunned") then return end
							
							local bvel = Instance.new("BodyVelocity")
							bvel.MaxForce = Vector3.new(100000,100000,100000)
							bvel.Velocity = character.HumanoidRootPart.CFrame.lookVector * 90 + Vector3.new(0,-90,0)
							
							spawn(function()
								local ef
								ef = game["Run Service"].Heartbeat:connect(function()
									if bvel and v:FindFirstChild("HumanoidRootPart") then
										--print("boom")
										bvel:Destroy()
										local ignore = {game.Workspace.Alive, game.Workspace.Projectiles}
										local ray = Ray.new(v.HumanoidRootPart.Position, v.HumanoidRootPart.CFrame.upVector * -5)
										local hit = workspace:FindPartOnRayWithIgnoreList(ray, ignore)
										if not hit then return end
										ef:Disconnect()
										wait(0.15)
										if hit.Name ~= "Water" then
											local em = game.ServerStorage.Assets.Boom:Clone()
											em.Parent = v.HumanoidRootPart
											local colorsq = ColorSequence.new(hit.Color)
											em.Color = colorsq
											em:Emit(5)
											game.Debris:AddItem(em,3)
											local s = script.Explode:Clone()
											s.Parent = v.Head
											s.Playing = true
											game.Debris:AddItem(s,3)
											
											spawn(function()
												for i = 1,5 do
													local debree = game.ServerStorage.Assets.Debree:Clone()
													debree.Parent = game.Workspace
													debree.CFrame = v.HumanoidRootPart.CFrame * CFrame.new(0,2,0)
													debree.Material = hit.Material
													debree.BrickColor = hit.BrickColor
													debree.Velocity = Vector3.new(math.random(-15,15),60,math.random(-15,15))
													debree.RotVelocity = Vector3.new(math.random(-5, 5), math.random(-5, 5), math.random(-5, 5))
													game.Debris:AddItem(debree,4)
												end
											end)
										else
											local em = game.ServerStorage.Assets.Water:Clone()
											em.Parent = v.HumanoidRootPart
											em:Emit(8)
											game.Debris:AddItem(em,3)
											local s = script.Splash:Clone()
											s.Parent = v.Head
											s.Playing = true
											game.Debris:AddItem(s,3)
										end
									else
										ef:Disconnect()
									end
									
								end)
							end)
							
							
							local packet = {
								element = "Tai",
								typee = "Blunt",
								damage = 6,
								stun = 0.8,
								speed = -7,
								knockback = bvel,
								knockbackduration = 0.5,
								blockable = true,
								blockbreak = true,
								ragdoll = false,
								behind = behindd,
								customanim = cust,
								customsound = "Strong",
								boosttai = true,
								speedset = 6,
							}
							
							if puppetMaster then
								local rankToScaleTo = playerOrCharacter.Effects.Rank.Value
								local scale = 5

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
			end
		end)
		
		return
		
	end
	
	if effects:FindFirstChild("AirCombo") and inAir then
		return
	end
	
	--if hit.Value ~= 4 or hit.Value ~= 0 then return end
	if (humanoid.FloorMaterial == Enum.Material.Air and not game.Players:GetPlayerFromCharacter(character.Parent)) and (not character:FindFirstChild("Owner")) then 
		return 
	end
	
	local anim = humanoid:LoadAnimation(character.Anims:FindFirstChild("Heavy"..hit.Value))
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
		wait(1.35)
		if hit.Value == lastHit then
			hit.Value = 0
		end
	end)
	
	local attacking = Instance.new("BoolValue",effects)
	attacking.Name = "Attacking"
	
	local speed = Instance.new("IntValue",effects)
	speed.Name = "Speed"
	speed.Value = -10
	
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
	
	if last then
		local fuckOff = Instance.new("BoolValue",effects)
		fuckOff.Name = "NoAirM2"
		game.Debris:AddItem(fuckOff,1.8)
	end
	
	if not last then
		local default = 0.6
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
		local normalduration = .6
		local puppetDuration = .8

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
	
	if last then
		wait(0.2)
	else
		wait(0.3)
	end
	
	if effects:FindFirstChild("Stunned") then return end
	
	local s = script.Swing:Clone()
	s.Parent = character.Torso
	game.Debris:AddItem(s,5)
	local rand = math.random(8,10)/10
	s.Pitch = rand
	s.Playing = true
	
	local attacking
	local TaggedChars = {}
	
	spawn(function()
		wait(0.2)
		attacking:Disconnect()
	end)
	
	attacking = game["Run Service"].Heartbeat:connect(function()
		
		if effects:FindFirstChild("Stunned") then return end
		
		local HitChars = AttackService.HitBox(character, character.HumanoidRootPart.CFrame * CFrame.new(0,0,-3), 3.25)
		
		if #HitChars <= 0 then return end
		
		for i,v in pairs(HitChars) do
			
			if not TaggedChars[v] then
				
				TaggedChars[v] = true
				
				local behindd = AttackService.getBehind(character,v)
				
				local bvel = Instance.new("BodyVelocity")
				bvel.MaxForce = Vector3.new(100000,0,100000)
				
				local cust = nil
				local timeed = 0.1
				local stunnedd = 0.65
				local animspeedd = 1
				
				if last then
					if not v.Effects:FindFirstChild("Block") or behindd then
						bvel.MaxForce = Vector3.new(100000,100000,100000)
						bvel.Velocity = character.HumanoidRootPart.CFrame.lookVector * 20 + Vector3.new(0,15,0)
						timeed = 1
						stunnedd = 1.4
						cust = "Fling"
						animspeedd = 0.25
						
						local ku = Instance.new("BoolValue",v.Effects)
						ku.Name = "KnockedUp"
						game.Debris:AddItem(ku,1.8)
					else
						--[[local attacking = Instance.new("BoolValue",effects)
						attacking.Name = "Attacking"
						
						local speed = Instance.new("IntValue",effects)
						speed.Name = "Speed"
						speed.Value = -99999
						
						local jump = Instance.new("IntValue",effects)
						jump.Name = "Jump"
						jump.Value = -9999999
						game.Debris:AddItem(attacking, 1)
						game.Debris:AddItem(speed, 1)
						game.Debris:AddItem(jump, 1)]]--
					end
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
					typee = "Blunt",
					damage = 7,
					stun = stunnedd,
					speed = -12,
					knockback = bvel,
					knockbackduration = timeed,
					blockable = true,
					blockbreak = false,
					ragdoll = false,
					behind = behindd,
					customanim = cust,
					boosttai = true,
					speedset = 4,
					animspeed = animspeedd,
				}
				
				if puppetMaster then
					local rankToScaleTo = playerOrCharacter.Effects.Rank.Value
					local scale = 5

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
			
				if not last then
					spawn(function()
						wait(0.2)
						if not v:FindFirstChild("Effects") then return end
						local trueblock = Instance.new("BoolValue",v.Effects)
						trueblock.Name = "TrueBlock"
						game.Debris:AddItem(trueblock,0.25)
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

return heavy