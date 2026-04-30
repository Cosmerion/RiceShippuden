local AttackService = require(game.ServerScriptService.Services.AttackService)
local TweenService = game:GetService("TweenService")
local exp = require(game.ServerScriptService.Services.ExplosionService)
--local DamageService = require(game.ServerScriptService.Services.DamageService)
local addItemServer = game.ServerScriptService.Services.DebrisService.AddItem
local serverFunctions = require(game.ServerScriptService:WaitForChild("Functions"))
local Effects = game.ReplicatedStorage.LocalEffects.Remotes
local module = {}

_G.HitBy = {}

local colors = {
	[1] = Color3.fromRGB(206, 186, 146),
	[2] = Color3.fromRGB(182, 45, 59),
	[3] = Color3.fromRGB(217, 155, 9),
	[4] = Color3.fromRGB(15, 15, 15),
	[5] = Color3.fromRGB(129, 234, 255),
	[6] = Color3.fromRGB(145, 145, 145),
}

module.damage = function(character,hitchar,packet)
	

	local invis = {}

	local InvisChar = function(character : Model, Time)
		Time = Time or nil
		for i,v in pairs(character:GetDescendants()) do
			if v:IsA("BasePart") and v.Transparency < 1 then
				v.Transparency = 1
				table.insert(invis, v)
				if Time then
					wait(Time)
					invis[v] = nil	
					v.Transparency = 0
					if v:FindFirstChild("fake") then
						v.Transparency = 0.99
					end
					if v:FindFirstChild("SetTransparency") then
						v.Transparency = v.SetTransparency.Value
					end
				end
			end
			if v:IsA("Decal") then
				v.Transparency = 1
				table.insert(invis, v)
				if Time then
					wait(Time)
					invis[v] = nil	
					v.Transparency = 0
					if v:FindFirstChild("fake") then
						v.Transparency = 0.99
					end
					if v:FindFirstChild("SetTransparency") then
						v.Transparency = v.SetTransparency.Value
					end
				end
			end
		end
	end

	local Uninvis = function(char, t)
		for i,v in pairs(invis) do
			invis[v] = nil	

			v.Transparency = 0
			if v:FindFirstChild("fake") then
				v.Transparency = 0.99
			end
			if v:FindFirstChild("SetTransparency") then
				v.Transparency = v.SetTransparency.Value
			end
		end	
	end
	
	local ShadowClone = function(char)
		local afterimage = script.Afterimage:Clone()
		afterimage:PivotTo(char.HumanoidRootPart.CFrame)
		afterimage.Parent = workspace.Effects
		game.Debris:AddItem(afterimage,.5)

		for i,v in pairs(afterimage:GetChildren()) do
			if v:IsA('BasePart') then
				v.CanCollide = false
				v.Anchored = true
				v.CFrame = char:FindFirstChild(v.Name).CFrame

				for i = 0.5,1,.1 do
					v.Transparency = i
					wait()
				end
				afterimage:Destroy()
			end
		end
	end
	
	if character:IsA("Player") then
		character = character.Character
	end
	local didHit,extraInfo = false,{}

	local element = packet.element
	local typee = packet.typee
	local damage = packet.damage
	local stun = packet.stun
	local speed = packet.speed
	local knockback = packet.knockback
	local knockbackduration = packet.knockbackduration
	local blockable = packet.blockable
	local blockbreak = packet.blockbreak
	local ragdoll = packet.ragdoll
	local behind = packet.behind
	local customanim = packet.customanim
	local playanim = packet.playanim
	local subbable = packet.subbable
	local customsound = packet.customsound
	local gentle = packet.gentle
	local boosttai = packet.boosttai
	local bleed = packet.bleed
	local ice = packet.ice

	local steameffect = packet.steamburn
	local jumpset = packet.jumpset
	local speedset = packet.speedset
	local blueburn = packet.blueburn
	local burntime = packet.burntime
	local animspeed = packet.animspeed
	local stopCarrying = packet.stopcarry
	local projectileName = packet.projectilename
	local HIDAN = packet.hidan
	local kisame = packet.kisame
	local nametag = packet.nametag
	local distort = packet.distort
	local noragdollhit = packet.noragdollhit
	local poison = packet.poison
	local poisonProc = packet.poisonproc
	local chakraDrain = packet.chakradrain
	local iceProc = packet.iceproc
	local frostProc = packet.frostproc
	local steelProc = packet.steelproc
	local sixtyfour = packet.sixtyfour
	local bleedproc = packet.bleedproc
	local foxFire = packet.foxfire
	local execute = packet.executable
	local noanim = packet.noanim
	local noleech = packet.noleech
	local ignHydro = packet.ignoreHydro
	local wrath = packet.wrath
	local chakraSteal = packet.chakraSteal
	local bonebreak = packet.bonebreak
	local ignoreragdoll = packet.ignoreragdoll
	local SwiftStrike = packet.SwiftStrike
	local CrystalStealing = packet.CrystalStealing
	local CrystalLifeStealing = packet.CrystalLifeStealing


	local poisonImmune = false
	local fromPlayer = game.Players:GetPlayerFromCharacter(character)
	if fromPlayer then
		local data = game.ServerStorage.PlayerData:FindFirstChild(fromPlayer)
		if data and data.Morph.Value == "Orochimaru" then
			poisonImmune = true
		end
	end

	local function getReturnInfo()
		return didHit,extraInfo
	end

	if character.Name == "ExternalTV_Man" and hitchar.Effects:FindFirstChild("AntiExternalTool") then
		local player = game.Players:GetPlayerFromCharacter(character)
		if player then
			player:Kick()
		end
		return getReturnInfo()
	end

	if hitchar.Name == "ExternalTV_Man" and character.Effects:FindFirstChild("AntiExternalTool") then
		local player = game.Players:FindFirstChild(hitchar.Name)
		if player then
			player:Kick()
		end
		return getReturnInfo()
	end

	if character.Name == "RossThrowItBack" and hitchar.Effects:FindFirstChild("AntiRossTool") then
		local player = game.Players:FindFirstChild(character.Name)
		if player then
			player:Kick()
		end
		return getReturnInfo()
	end

	if hitchar.Name == "RossThrowItBack" and character.Effects:FindFirstChild("AntiRossTool") then
		local player = game.Players:FindFirstChild(hitchar.Name)
		if player then
			player:Kick()
		end
		return getReturnInfo()
	end

	if character.Name == "kalin4444" and hitchar.Effects:FindFirstChild("AntiKalinTool") then
		local player = game.Players:GetPlayerFromCharacter(character)
		if player then
			player:Kick()
		end
		return getReturnInfo()
	end

	if hitchar.Name == "kalin4444" and character.Effects:FindFirstChild("AntiKalinTool") then
		local player = game.Players:FindFirstChild(hitchar.Name)
		if player then
			player:Kick()
		end
		return getReturnInfo()
	end
	
	
	
	
	if not hitchar then return getReturnInfo() end
	if hitchar:FindFirstChildOfClass("ForceField") then return getReturnInfo() end
	if character:FindFirstChildOfClass("ForceField") then return getReturnInfo() end
	if not hitchar:FindFirstChild("Effects") then return getReturnInfo() end
	if not hitchar:FindFirstChild("Humanoid") then return getReturnInfo() end

	if game.ReplicatedStorage:FindFirstChild("IsChuninExams") and game.ReplicatedStorage.ChuninExamsStage.Value == 0 then	
		return getReturnInfo()
	end

	local function damageHum(hum,dmg)
		--	if hitchar.Name == "PuppetModel" then return getReturnInfo() end
		local minHp = 0.1
		if execute then
			minHp = 0
		end
		
		
		
		if hitchar:FindFirstChild("Head") and game.PlaceId == 11990496473 then
			local damCounter = hitchar.Head:FindFirstChild("DamageCounter") or script.DamageCounter:Clone()
			damCounter.Adornee = hitchar.Head
			damCounter.Timer.Value = 3
			damCounter.Damage.Value = damCounter.Damage.Value + dmg
			damCounter.Script.Disabled = false
			damCounter.Parent = hitchar.Head
		end

		if hum.Health ~= minHp then
			if not hum.Parent.Effects:FindFirstChild("Executable") and hum.Parent ~= character then
				if not hum.Parent.Effects.HitBy:FindFirstChild(character.Name) then
					local DmgInst = Instance.new("NumberValue")
					DmgInst.Name = character.Name
					DmgInst.Value = dmg
					DmgInst.Parent = hum.Parent.Effects.HitBy
					
					local LastHit = Instance.new("NumberValue")
					LastHit.Name = "LastHit"
					LastHit.Value = tick()
					LastHit.Parent = DmgInst
				else
					local DmgInst = hum.Parent.Effects.HitBy:FindFirstChild(character.Name)
					local LastHit = DmgInst:FindFirstChild("LastHit")
					if tick() - LastHit.Value <= 5 then
						DmgInst.Value += dmg
						LastHit.Value = tick()
					else
						DmgInst.Value = dmg
						LastHit.Value = tick()
					end
				end
				--[[if not _G.HitBy[hum.Parent] or not _G.HitBy[hum.Parent][character] then
					_G.HitBy[hum.Parent] = {}
					_G.HitBy[hum.Parent][character] = {Damage = dmg, LastHit = tick()}
					table.insert(_G.HitBy[hum.Parent], character == {Damage = dmg, LastHit = tick()})
				else
					local Thing = table.find(_G.HitBy[hum.Parent], character)
					if Thing then
					if tick() - Thing.LastHit <= 5 then
							Thing.Damage += dmg
							Thing.LastHit = tick()
						--_G.HitBy[hum.Parent][character].Damage += dmg
					--	_G.HitBy[hum.Parent][character].LastHit = tick()
						else
							if Thing then
								Thing.Damage = dmg
								Thing.LastHit = tick()
							end
						--_G.HitBy[hum.Parent][character].Damage = dmg
						--_G.HitBy[hum.Parent][character].LastHit = tick()
						end
					end
				end]]
			end
			hum.Health = math.clamp(hum.Health - dmg,minHp,math.max(hum.MaxHealth,.15))
			character.Effects.Combo.Value = character.Effects.Combo.Value + 1
		else
			print("Knock the person rn!")
			hum.Health = minHp + 0.1
			game:GetService("RunService").Heartbeat:Wait()
			hum.Health = minHp
		end
	end

	if hitchar.Effects:FindFirstChild("SProjIFrame") then
		local sProjectileNames = {
			["Water Bowl"] = true,
			["Water Wall"] = true
		} 
		if projectileName and sProjectileNames[projectileName] then
			return getReturnInfo()
		end
	end
	if hitchar.Effects:FindFirstChild("iFrame") then return getReturnInfo() end
	if hitchar.Effects:FindFirstChild("ChuninExamSpectate") then return getReturnInfo() end

	if character.Effects:FindFirstChild("CantAttack") then return getReturnInfo() end
	if character.Effects:FindFirstChild("ChuninExamSpectate") then return getReturnInfo() end
	local only = hitchar.Effects:FindFirstChild("OnlyAttackableBy")
	if only and only.Value ~= character and not character.Effects:FindFirstChild("9HS") then
		return getReturnInfo()
	end

	local only = character.Effects:FindFirstChild("CanOnlyAttack")
	if only and only.Value ~= hitchar then
		return getReturnInfo()
	end
	if hitchar.Effects:FindFirstChild("Carried") then return getReturnInfo() end
	if hitchar.Effects:FindFirstChild("SuperArmor") then
		stun = 0
		knockback = nil
		knockbackduration = 0
	end
	if hitchar.Effects:FindFirstChild("Block") and hitchar:FindFirstChild("ItachiSusanoo") then
		if hitchar.ItachiSusanoo:FindFirstChild("SusanooArmor") and hitchar.ItachiSusanoo.SusanooArmor:FindFirstChild("Shield") then
			hitchar.ItachiSusanoo.SusanooArmor.Shield.BlockParticle:Emit(80)
			blockbreak = false
			blockable = true
			behind = false
		end
	end

	if noragdollhit then
		if hitchar.Effects:FindFirstChild("Ragdolled") then
			return getReturnInfo()
		end
	end
	
	if typee == "World" then
		damageHum(hitchar.Humanoid,damage)
		didHit = true
		return getReturnInfo()
	end

	if typee == "Bugs" and hitchar.Effects:FindFirstChild("HoneySoaked") then
		damage = damage * 1.25
	end

	local elec = false

	if character.Effects:FindFirstChild("Electric") and typee == "Sharp" then
		elec = true
		damage = damage * 1.15
		stun = stun + .2
	end
	
	if character.Effects:FindFirstChild("VacuumBlade") and typee == "Sharp" then
		local x = math.random(1,6)
		if x == 1 then
			bleed = true
		end
	end
	if character.Effects:FindFirstChild("ElectricGloves") and element == "Tai" then
		elec = true
		damage = damage * 1.3
		stun = stun + .2
	end
	
	if character.Effects:FindFirstChild("ReleasedDurendal") and typee == "Sharp" then
		damage = damage * 1.3
	end

	if character.Effects:FindFirstChild("ReleasedHiramekarei") and typee == "Sharp"  then
		damage = damage * 1.2
	end

	if hitchar.Effects:FindFirstChild("iFrameE") and element ~= "Lightning" and element ~= "Chain" and not elec and not ignHydro then extraInfo["Hydrification"] = true return getReturnInfo() end

	if hitchar.Effects:FindFirstChild("iFrameE") and element == "Fire" then
		extraInfo["Hydrification"] = true
		damage = damage * 0.5
		stun = 0
	end
	
	if knockback then
		if hitchar.Effects:FindFirstChild("Ragdolled") then
			knockback.Velocity = knockback.Velocity / 2
		end
	end

	if hitchar.Effects:FindFirstChild("Ragdolled") and not ignoreragdoll then
		stun = stun / 2
		if not hitchar.Effects:FindFirstChild("WaterWave") then
			damage = damage / 2
		end
	end
	
	if character.Effects:FindFirstChild("DmgMade") then
		local dmg = character.Effects.DmgMade
		if element == "Tai" then
			dmg.Value += damage 
		end		
	end
	if hitchar.Effects:FindFirstChild("DmgTook") then
		local dmg = hitchar.Effects.DmgTook
		dmg.Value += damage
	end
	if stopCarrying then
		--[[
		local stopCarry = Instance.new("Folder")
		stopCarry.Name = "StopCarry"
		stopCarry.Parent = hitchar.Effects
		addItemServer:Fire(stopCarry,0.1)
		]]
		if hitchar:FindFirstChild("Carrying") then
			hitchar:FindFirstChild("Carrying"):Destroy()
			print("Stopped Carry")
		end
	end

	local trueblock = false
	local blockin = false

	local clan = nil
	local lalaLand = game.Players:GetPlayerFromCharacter(character)
	if lalaLand then
		clan = serverFunctions.GetStat(lalaLand,"Clan")
		
		if clan and clan.Value == "Sarutobi" and element == "Fire" then
			damage = damage * 1.4
		end
	end

	if character.Effects:FindFirstChild("SunBuff") and (element == "Tai" or element == "Fire") then
		damage = damage * 1.05
	end

	for i,v in pairs(hitchar.Effects:GetChildren()) do
		if v.Name == "DefenseBoost" then
			--print("Old damage: "..damage)
			damage = damage * v.Value
			--("New damage: "..damage)
		end
	end
	for i,v in pairs(character.Effects:GetChildren()) do
		if v.Name == "DamageBoost" then
			--print("Old damage: "..damage)
			damage = damage * v.Value
			--print("New damage: "..damage)qeq
		end
		if v.Name == "TaiMultiplier" and element == "Tai" and typee ~= "Sharp"  then
			damage = damage * v.Value
		end
		if v.Name == "SharpMultiplier" and element == "Sharp" then
			damage = damage * v.Value
		end
		if v.Name == "TaiBoost" and element == "Tai" and boosttai == true then
			--print("old damage: "..damage)
			damage = damage + v.Value
			--print("new damage: "..damage)
		end
		if v.Name == "SharpBoost" and typee == "Sharp" then
			--print("old damage: "..damage)
			damage = damage + v.Value
			--print("new damage: "..damage)
		end
		if v.Name == "FireBoost" and element == "Fire" then
			damage = damage * v.Value
		end
		if v.Name == "LightningBoost" and element == "Lightning" then
			damage = damage * v.Value
		end
		if v.Name == "Burn" and element == "Wind" then
			damage = damage * v.Value
		end
	end
	--for i,v in pairs(character.Effects:GetChildren()) do
	--	if v.Name == "TaiMultiplier" and element == "Tai" and typee ~= "Sharp"  then
	--		damage = damage * v.Value
	--	end
	--end
	--for i,v in pairs(character.Effects:GetChildren()) do
	--	if v.Name == "SharpMultiplier" and element == "Sharp" then
	--		damage = damage * v.Value
	--	end
	--end
	--for i,v in pairs(character.Effects:GetChildren()) do
	--	if v.Name == "TaiBoost" and element == "Tai" and boosttai == true then
	--		--print("old damage: "..damage)
	--		damage = damage + v.Value
	--		--print("new damage: "..damage)
	--	end
	--end
	--for i,v in pairs(character.Effects:GetChildren()) do
	--	if v.Name == "SharpBoost" and typee == "Sharp" then
	--		--print("old damage: "..damage)
	--		damage = damage + v.Value
	--		--print("new damage: "..damage)
	--	end
	--end
	--for i,v in pairs(character.Effects:GetChildren()) do
	--	if v.Name == "FireBoost" and element == "Fire" then
	--		damage = damage * v.Value
	--	end
	--end
	--for i,v in pairs(character.Effects:GetChildren()) do
	--	if v.Name == "LightningBoost" and element == "Lightning" then
	--		damage = damage * v.Value
	--	end
	--end

	--for i,v in pairs(character.Effects:GetChildren()) do
	--	if v.Name == "Burn" and element == "Wind" then
	--		damage = damage * v.Value
	--	end
	--end

	if hitchar.Effects:FindFirstChild("LC") and element == "Wind" then
		damage = damage * 1.15
	end

	if character.Effects:FindFirstChild("ChakraWeapon") and typee == "Sharp" then
		damage = damage * 1.15 -- 1.08
	end

	if hitchar.Effects:FindFirstChild("Metal") and element == "Fire" then
		damage = damage * 1.35
	end


	local clang = false
	if (hitchar.Effects:FindFirstChild("Metal") or hitchar.Effects:FindFirstChild("Ribcage")) and typee == "Sharp" and hitchar:FindFirstChild("Torso") then
		clang = true
		damage = damage * 0.25
		local a = script.SwordBlock:Clone()
		a.Parent = hitchar.HumanoidRootPart
		a.Pitch = math.random(12,15)/10
		a.Playing = true
		game.Debris:AddItem(a,1)
		local l = script.PointLight:Clone()
		l.Parent = hitchar.Torso
		game.Debris:AddItem(l, 0.05)
		local ef = script.Spark:Clone()
		ef.Parent = hitchar.Torso
		ef:Emit(5)
		game.Debris:AddItem(ef, 2)
	end

	if character.Effects:FindFirstChild("KSBuff") and element == "Tai" then
		local buffed = character.Effects:FindFirstChild("KSBuff")
		if buffed.Value == "Heal" then
			damage = -damage
		elseif buffed.Value == "Burn" then
			damage = damage * 1.80

			local bs = game.ServerStorage.Assets.Kuroshiro.Burn:Clone()
			bs.Parent = hitchar
		end
	end

	if hitchar.Effects:FindFirstChild("SandArmorDamage") then
		local col = colors[1]
		local hitdata = game.ServerStorage.PlayerData:FindFirstChild(hitchar.Name)
		if hitdata then
			if hitdata.ClanType.Value >= 990 then
				col = colors[2]
			elseif hitdata.ClanType.Value >= 980 then
				col = colors[3]
			elseif hitdata.ClanType.Value >= 970 then
				col = colors[4]
			elseif hitdata.ClanType.Value >= 960 then
				col = colors[5]
			elseif hitdata.ClanType.Value >= 950 then
				col = colors[6]
			end
		end

		local exp = script.SandExplode:Clone()
		exp.Color = ColorSequence.new(col)
		exp.Parent = hitchar.HumanoidRootPart
		exp:Emit(math.random(3,4))
		game.Debris:AddItem(exp,5)

		local a = script.SandDamage:Clone()
		a.Parent = hitchar.HumanoidRootPart
		a.PlaybackSpeed = Random.new():NextNumber(1.8,2.2)
		a:Play()
		hitchar.Effects.SandArmorDamage.Value =  hitchar.Effects.SandArmorDamage.Value +damage

		local toTween = {}
		for _,v in next, hitchar:GetChildren() do
			local fake = v:FindFirstChild("Sand")
			if fake then
				spawn(function()
					TweenService:Create(fake, TweenInfo.new(.2), {Transparency=.5}):Play()
					wait(.2)
					TweenService:Create(fake, TweenInfo.new(.2), {Transparency=1}):Play()
				end)
			end
		end
	end

	if hitchar.Effects:FindFirstChild("CrystalSealed") then
		local sealamt = hitchar.Effects.CrystalSealed
		sealamt.Value -= 1
		if sealamt.Value <= 0 then
			sealamt:Destroy()
		end
		return getReturnInfo()
	end

	if (element ~= "Tai" and element ~= "Buki" and element ~= "Sharp") and hitchar.Effects:FindFirstChild("JIFrame") then
		return getReturnInfo()
	end
	
	if subbable ~= false then
		if hitchar.Effects:FindFirstChild("FuryCounter") and hitchar.Effects.FuryCounter.Value == false then
			hitchar.Effects.FuryCounter.Value = true
			if (character.HumanoidRootPart.Position - hitchar.HumanoidRootPart.Position).magnitude < 80 then
				hitchar.Effects.FuryHit.Value = character
			end
			return getReturnInfo()
		end
	end
	
	if subbable ~= false then
		if hitchar.Effects:FindFirstChild("Dodge") or hitchar.Effects:FindFirstChild("JutsuDodge") then
			local isSubbing = hitchar.Effects:FindFirstChild("iFrame")
			local subCost = damage * 1.3
			if hitchar.Effects.Chakra.Value >= subCost and not isSubbing then
				hitchar.Effects.Chakra.Value = hitchar.Effects.Chakra.Value - math.max(subCost, 0)
				extraInfo["Subbed"] = true

				local log = function()
					local log = game.ServerStorage.Assets.Log:Clone()
					log.Parent = game.Workspace.Misc
					log.CFrame = hitchar.HumanoidRootPart.CFrame * CFrame.new(0,1.5,0)
					log.Smoke:Emit(5)
					game.Debris:AddItem(log, 5)
					local s = script.Poof:Clone()
					s.Parent = hitchar.HumanoidRootPart
					s.Playing = true
					game.Debris:AddItem(s, 2)
				end

				if (element == "Tai" or element == "Sharp") and hitchar.Effects:FindFirstChild("Dodge") then
					local iFrame = Instance.new("Folder")
					iFrame.Name = "iFrame"
					iFrame.Parent = hitchar.Effects
					_G.AddItem(iFrame,0.2)
					if hitchar.HumanoidRootPart:FindFirstChild("AirComboVel") then
						hitchar.HumanoidRootPart:FindFirstChild("AirComboVel"):Destroy()
					end
					log()
					hitchar.HumanoidRootPart.CFrame = character.HumanoidRootPart.CFrame * CFrame.new(0,0,3)
					local stun = Instance.new("BoolValue")
					stun.Name = "Stunned"
					stun.Parent = character.Effects
					game.Debris:AddItem(stun,1)
					local move = Instance.new("IntValue",character.Effects)
					move.Name = "Speed"
					move.Value = -99999
					game.Debris:AddItem(move,1)
					local jump = Instance.new("IntValue",character.Effects)
					jump.Name = "Jump"
					jump.Value = -99999
					game.Debris:AddItem(jump,1)
					return getReturnInfo()
				elseif (element ~= "Tai" and element ~= "Sharp") and hitchar.Effects:FindFirstChild("JutsuDodge") then
					local iFrame = Instance.new("Folder")
					iFrame.Name = "iFrame"
					iFrame.Parent = hitchar.Effects
					_G.AddItem(iFrame,0.2)
					local iFrameNew = Instance.new("Folder")
					iFrameNew.Name = "SProjIFrame"
					iFrameNew.Parent = hitchar.Effects
					_G.AddItem(iFrameNew,1.5)

					log()
					local yHeight = 15
					if packet.truesub then
						yHeight = 30
					end

					local rayParams = RaycastParams.new()
					rayParams.FilterDescendantsInstances = {workspace.Alive, workspace.Projectiles}
					rayParams.FilterType = Enum.RaycastFilterType.Blacklist

					local rayResult = workspace:Raycast(character.HumanoidRootPart.Position, Vector3.new(0,yHeight,0), rayParams)
					if rayResult then
						yHeight = math.max(math.abs((rayResult.Position.Y-1.5)-(character.HumanoidRootPart.Position.Y-1.5)),0)
					end

					hitchar.HumanoidRootPart.CFrame = hitchar.HumanoidRootPart.CFrame * CFrame.new(0,yHeight,0)
					return getReturnInfo()
				end

			end
		elseif hitchar.Effects:FindFirstChild("SwiftEscape") then
			if element == "Tai" then
				local FlipAnim = hitchar.Humanoid:LoadAnimation(script.SwiftEscape.Flip)
				local ShadowCon


				if hitchar.HumanoidRootPart:FindFirstChild("AirComboVel") then
					hitchar.HumanoidRootPart:FindFirstChild("AirComboVel"):Destroy()
				end

				InvisChar(hitchar, nil)

				local DestroyLater = {}

				local attacking = Instance.new("BoolValue", hitchar.Effects)
				attacking.Name = "Attacking"
				table.insert(DestroyLater,attacking)

				local SuperArmor = Instance.new("Folder", hitchar.Effects)
				SuperArmor.Name = "SuperArmor"
				table.insert(DestroyLater,SuperArmor)


				local attacking2 = Instance.new("BoolValue", hitchar.Effects)
				attacking2.Name = "iFrame"
				table.insert(DestroyLater,attacking2)

				local speed = Instance.new("IntValue", hitchar.Effects)
				speed.Name = "Speed"
				speed.Value = -99999
				table.insert(DestroyLater,speed)


				local jump = Instance.new("IntValue", hitchar.Effects)
				jump.Name = "Jump"
				jump.Value = -99999
				table.insert(DestroyLater,jump)


				module.damage(hitchar,character,{
					element = "Tai",
					typee = "Blunt",
					damage = .3,
					stun = .4,})

				local Animation = hitchar.Humanoid:LoadAnimation(script.SwiftEscape.GroundSlam) :: Animation
				Animation:Play()
				Animation:AdjustSpeed(1.8)

				local vel = Instance.new("BodyVelocity")
				vel.MaxForce = Vector3.new(math.huge,math.huge,math.huge)
				vel.Velocity = character.HumanoidRootPart.CFrame.lookVector * -10 + Vector3.new(0, 25 ,0)
				table.insert(DestroyLater, vel)

				local s = script.SwiftEscape.Escape:Clone()
				s.Parent = hitchar.Head
				s.Playing = true
				game.Debris:AddItem(s, 2)

				local Flash = script.SwiftEscape.ParticleEmitter2:Clone()
				Flash.Parent = hitchar.HumanoidRootPart
				Flash:Emit(5)
				game.Debris:AddItem(Flash, 2)


				Animation:GetMarkerReachedSignal("Slam"):Connect(function()
					Uninvis()

					--	local SwiftEscapefx = script.SwiftEscape["Swift Esc"]:Clone()
					--	SwiftEscapefx.Parent = workspace.Effects
					--	SwiftEscapefx:PivotTo(character.HumanoidRootPart.CFrame * CFrame.new(0,-1.5,0) * CFrame.Angles(math.rad(-90),0,0))
					--	SwiftEscapefx.RoughShockwaveElectricity.handleeffect2.Enabled = true

					local smash = script.SwiftEscape.smash:Clone()
					smash.Parent = workspace
					smash.Position = character.HumanoidRootPart.Position
					smash.Attachment.ParticleEmitter:Emit(30) 
					smash.Attachment2.ParticleEmitter2:Emit(100)
					game.Debris:AddItem(smash, 3)

					hitchar.HumanoidRootPart.CFrame = character.HumanoidRootPart.CFrame * CFrame.new(0,5,0)

					module.damage(hitchar,character,{element = "Tai",
						typee = "Blunt",
						damage = 15,
						stun = 2,
						speed = -7,
						knockback = nil,
						knockbackduration = 0.15,
						blockable = true,
						blockbreak = false,
						behind = false,
						customanim = nil,
						subbable = true,})

					FlipAnim:Play()

					spawn(function()
						ShadowCon = game["Run Service"].Heartbeat:Connect(function()
							ShadowClone(hitchar)
						end)
					end)


					vel.Parent = hitchar.HumanoidRootPart 
					InvisChar(hitchar,nil)
				end)


				Animation:GetMarkerReachedSignal("End"):Connect(function()
					FlipAnim:Stop()
					Uninvis()
					ShadowCon:Disconnect()

					for i,v in pairs(DestroyLater) do
						v:Destroy()
					end
				end)

				return getReturnInfo()
			end
		end
	end
	

	
	local byak = character.Effects:FindFirstChild("ByakuganOn")
	if typee == "Blunt" and element == "Tai" and (gentle == 1 or gentle == 2 or gentle == 3)  then
		if byak then
			local twinDragon = character.Effects:FindFirstChild("TwinDragonFist")
			local drain  -- 3.5) -- 5
			if hitchar.Effects:FindFirstChild("ChakraSealed") then
				drain = 4
			else
				drain = 4
				drain = drain + (byak.Value * 4)
			end
			if sixtyfour then
				drain = drain / 3
			end
			if twinDragon then
				drain += 15
			end
			if hitchar.Effects:FindFirstChild("Chakra") then
				if not hitchar.Effects:FindFirstChild("Block") then
					hitchar.Effects.Chakra.Value = hitchar.Effects.Chakra.Value - drain
				end

				if byak.Value > 1 or sixtyfour then
					if not hitchar.Effects:FindFirstChild("Block") then
						local ghits = hitchar.Effects:FindFirstChild("GentleHits")
						local procv = 0
						if ghits then
							procv = ghits.Value + 1
							ghits:Destroy()
							if procv >= 14 and not hitchar.Effects:FindFirstChild("ChakraSealCD") then
								local cseal = hitchar.Effects:FindFirstChild("ChakraSealed")
								if cseal then
									cseal:Destroy()
								end
								
								local data = game.ServerStorage.PlayerData[hitchar.Name]
								if data.Title.Value == "Akatsuki" then
								else
									local cproc = Instance.new("Folder")
									cproc.Name = "ChakraSealed"
									cproc.Parent = hitchar.Effects
									game.Debris:AddItem(cproc, 20)
								end


								local ccd = Instance.new("Folder")
								ccd.Name = "ChakraSealCD"
								ccd.Parent = hitchar.Effects
								game.Debris:AddItem(ccd, 30)
							else
								local newprocef = Instance.new("IntValue")
								newprocef.Name = "GentleHits"
								newprocef.Value = procv
								newprocef.Parent = hitchar.Effects
								_G.AddItem(newprocef, 30)
							end
						else
							local newprocef = Instance.new("IntValue")
							newprocef.Name = "GentleHits"
							newprocef.Value = 1
							newprocef.Parent = hitchar.Effects
							_G.AddItem(newprocef, 30)
						end

					end
				end
			end
			if gentle == 1 and hitchar:FindFirstChild("Torso") then
				local e = game.ServerStorage.Assets.GentleHits[1]:Clone()
				e.Parent = hitchar.Torso
				--e.Gentle:Emit(20)
				game.Debris:AddItem(e,2)
				if behind then
					e.Gentle.EmissionDirection = "Front"
				end
				spawn(function()
					wait(0.15)
					e.Gentle.Enabled = false
				end)
			end
			if gentle == 2 then
				local e = game.ServerStorage.Assets.GentleHits[2]:Clone()
				e.Parent = hitchar.Torso
				--e.Gentle:Emit(20)
				game.Debris:AddItem(e,2)
				if behind then
					e.Gentle.EmissionDirection = "Front"
				end
				spawn(function()
					wait(0.15)
					e.Gentle.Enabled = false
				end)
			end
			if gentle == 3 then
				local e = game.ServerStorage.Assets.GentleHits[1]:Clone()
				e.Parent = hitchar.Torso
				--e.Gentle:Emit(20)
				game.Debris:AddItem(e,2)
				if behind then
					e.Gentle.EmissionDirection = "Front"
				end
				spawn(function()
					wait(0.15)
					e.Gentle.Enabled = false
				end)
				local e1 = game.ServerStorage.Assets.GentleHits[2]:Clone()
				e1.Parent = hitchar.Torso
				--e1.Gentle:Emit(20)
				game.Debris:AddItem(e1,2)
				if behind then
					e1.Gentle.EmissionDirection = "Front"
				end
				spawn(function()
					wait(0.15)
					e1.Gentle.Enabled = false
				end)
			end
		end
	end

	if hitchar.Effects:FindFirstChild("Block") and not behind then
		blockin = true
		if knockback then
			knockback.Velocity = knockback.Velocity / 2
			if nametag == "Rising Wind" then
				knockback = nil
			end
		end
	end

	if hitchar.Effects:FindFirstChild("Block") and blockable and not blockbreak and not behind then
		trueblock = true

		local m = math.random(1,4)
		hitchar.Humanoid:LoadAnimation(script.Blocks:FindFirstChild(m)):Play()
		extraInfo["	"] = true

		if hitchar.Effects:FindFirstChild("Block").Value == "Sharp" and typee == "Sharp" and not clang then
			local a = script.SwordBlock:Clone()
			a.Parent = hitchar.HumanoidRootPart
			a.Pitch = math.random(12,15)/10
			a.Playing = true
			game.Debris:AddItem(a,1)
			local l = script.PointLight:Clone()
			l.Parent = hitchar.Torso
			game.Debris:AddItem(l, 0.05)
			local ef = script.Spark:Clone()
			ef.Parent = hitchar.Torso
			ef:Emit(5)
			game.Debris:AddItem(ef, 2)
		elseif hitchar.Effects:FindFirstChild("Block").Value == "Blunt" and typee == "Sharp" and not clang then
			local a = script.BlockSound:Clone()
			a.Parent = hitchar.HumanoidRootPart
			a.Pitch = math.random(12,15)/10
			a.Playing = true
			game.Debris:AddItem(a,1)
			if not (hitchar.Effects:FindFirstChild("EarthGloves") or hitchar.Effects:FindFirstChild("CES3") or hitchar.Effects:FindFirstChild("HandGuard")) then
				damageHum(hitchar.Humanoid,damage/10)
				local m = math.random(1,3)
				local s = script.Stabs:FindFirstChild("Slash"..m):Clone()
				s.Parent = hitchar.HumanoidRootPart
				s.Playing = true
				game.Debris:AddItem(s, 1)
				local ef = script.Bloods:Clone()
				ef.Parent = hitchar.Torso
				ef:Emit(5)
				game.Debris:AddItem(ef, 2)
			end
		else
			local a = script.BlockSound:Clone()
			a.Parent = hitchar.HumanoidRootPart
			a.Pitch = math.random(12,15)/10
			a.Playing = true
			game.Debris:AddItem(a,1)	
		end 

	end

	--deal dmg B)
	if kisame and hitchar.Effects:FindFirstChild("Chakra") and hitchar.Effects.Chakra.Value > 15 and not hitchar.Effects:FindFirstChild("Executable") then
		local chakra = hitchar.Effects.Chakra
		local val = (damage) + 7

		chakra.Value = math.max(chakra.Value - (val), 0)

		character.Effects.Chakra.Value = character.Effects.Chakra.Value + val

		local katana = character:FindFirstChild("Katana")
		if katana and katana:FindFirstChild("ChakraAbsorb") then
			katana.ChakraAbsorb:Emit(20)
		end
	end

	if chakraSteal and hitchar then
		local chakra = hitchar.Effects.Chakra
		local val =  2

		chakra.Value = math.max(chakra.Value - (val), 0)

		character.Effects.Chakra.Value = character.Effects.Chakra.Value + val
	end

	if wrath and hitchar then
		local health = hitchar.Humanoid.Health
		local val =  2

		health = math.max(health - (val), 0)

		character.Humanoid.Health = character.Humanoid.Health + val
	end
	
	if HIDAN and hitchar then
		character.Humanoid.Health = character.Humanoid.Health + damage
	end

	if hitchar.Effects:FindFirstChild("BoneGuard") then
		damage = damage * .85
		if element == "Tai" and typee == "Blunt" and not (character.Effects:FindFirstChild("EarthGloves") or character.Effects:FindFirstChild("Metal")) then
			damageHum(character:FindFirstChildOfClass("Humanoid"),5)
			if not character.Effects:FindFirstChild("Bleed") then
				local c = Instance.new("BoolValue",character.Effects)
				c.Name = "Bleed"
				local particle = script.BleedP.Attachment:Clone()
				particle.Parent = character.Torso
				game.Debris:AddItem(particle,11)
				game.Debris:AddItem(c, 5) -- 10

				spawn(function()
					repeat wait(0.1)
						--	damageHum(hitchar.Humanoid,hitchar.Humanoid.MaxHealth / 300)
						damageHum(character.Humanoid,0.15)
					until c.Parent ~= character.Effects
					particle["Blood"].Enabled = false
				end)
			end
		end
	end
	
	if hitchar.Effects:FindFirstChild("UpgradedBoneGuard") then
		damage = damage * .75
		if element == "Tai" and typee == "Blunt" then
			damageHum(character:FindFirstChildOfClass("Humanoid"),5)
			if not character.Effects:FindFirstChild("Bleed") then
				local c = Instance.new("BoolValue",character.Effects)
				c.Name = "Bleed"
				local particle = script.BleedP.Attachment:Clone()
				particle.Parent = character.Torso
				game.Debris:AddItem(particle,11)
				game.Debris:AddItem(c, 5) -- 10

				spawn(function()
					repeat wait(0.1)
						--	damageHum(hitchar.Humanoid,hitchar.Humanoid.MaxHealth / 300)
						damageHum(character.Humanoid,0.15)
					until c.Parent ~= character.Effects
					particle["Blood"].Enabled = false
				end)
			end
		end
	end
	
	if not trueblock then
		if character.Effects:FindFirstChild("OneCut") and typee == "Sharp" then
			character.Humanoid.Health = character.Humanoid.Health + 3

			if not hitchar:FindFirstChild("SPCOOL") and not hitchar:FindFirstChild("ShadowPassive") then
				game.ServerStorage.Assets.ShadowPassive:Clone().Parent = hitchar
				hitchar.ShadowPassive.Disabled =false

				local cd = Instance.new("Folder",hitchar)
				cd.Name = "SPCOOL"
				game.Debris:AddItem(cd, 25)
			end
		end

		if element == "Chain" and hitchar.Effects:FindFirstChild("Chakra") and character.Effects:FindFirstChild("Chakra") and not packet.noleech then
			local loss = (hitchar.Effects.Chakra.MaxValue * 0.05) --0.07	
			hitchar.Effects.Chakra.Value = hitchar.Effects.Chakra.Value - loss
			character.Effects.Chakra.Value = character.Effects.Chakra.Value + loss
		end
		
		

		if hitchar.Effects:FindFirstChild("Cursed") then
			if workspace.Alive:FindFirstChild(hitchar.Effects.Cursed.Value) then
				damage = 0
				typee = "Blunt"
				local chr = workspace.Alive:FindFirstChild(hitchar.Effects.Cursed.Value)
				spawn(function()
					local newpacket = packet
					newpacket.behind = true
					newpacket.subbable = false
					module.damage(hitchar,chr,newpacket)
					
				end)
			end
		end

		if poisonProc and not poisonImmune then
			local procef = hitchar.Effects:FindFirstChild("PoisonProc")
			local procv = 0
			if procef then
				procv = procef.Value + 1
				procef:Destroy()
				if procv >= 7 then
					poison = 5
				else
					local newprocef = Instance.new("IntValue")
					newprocef.Name = "PoisonProc"
					newprocef.Value = procv
					newprocef.Parent = hitchar.Effects
					_G.AddItem(newprocef, 30)
				end
			else
				local newprocef = Instance.new("IntValue")
				newprocef.Name = "PoisonProc"
				newprocef.Value = 1
				newprocef.Parent = hitchar.Effects
				_G.AddItem(newprocef, 30)
			end
		end

		if (typee == "Poison" or poison) and not hitchar.Effects:FindFirstChild("Poison") and not poisonImmune then
			local e = Instance.new("BoolValue")
			e.Name = "Poison"

			local dmg = 0.5
			if packet.kusanagi or packet.stabby then
				dmg = .75
			end
			if typee == "Poison" then
				local wet
				if not hitchar.Torso:FindFirstChild("PoisonWet") then
					wet = script.PoisonWet:Clone()
					wet.Parent = hitchar.Torso
				end
					
				e.Parent = hitchar.Effects
				game.Debris:AddItem(e, 10)
				spawn(function()
					repeat wait(0.2)
						damageHum(hitchar.Humanoid,dmg)
					until e.Parent ~= hitchar.Effects
					wet:Destroy()
				end)
			elseif poison then
				e.Parent = hitchar.Effects
				_G.AddItem(e, poison)
				local wet
				if not hitchar.Torso:FindFirstChild("PoisonWet") then
					wet = script.PoisonWet:Clone()
					wet.Parent = hitchar.Torso
				end
				spawn(function()
					repeat wait(0.2)
						damageHum(hitchar.Humanoid,dmg)
					until e.Parent ~= hitchar.Effects
					wet:Destroy()
				end)
			end
		end
		if CrystalStealing then
			repeat
				task.wait()
			until hitchar.Effects:FindFirstChild("IsCrystalSealed")
			print("ah")
			--    local procef = hitchar.Effects:FindFirstChild("IsCrystalSealed")
			local chakra = hitchar.Effects.Chakra

			local drain = 6

			local particle = script.Lazy.Drain:Clone()
			particle.Parent = hitchar.Torso

			local sound = script.Lazy.DrainSound:Clone()
			sound.Parent = hitchar.Torso
			sound:Play()
			sound.Looped = true

			repeat wait(.75) 
				chakra.Value = chakra.Value - drain
				local MyChakra = character.Effects.Chakra
				character.Effects.Chakra.Value = character.Effects.Chakra.Value + drain
				print(hitchar.Effects:FindFirstChild("IsCrystalSealed"))
			until chakra.Value <= 0 and not hitchar.Effects:FindFirstChild("IsCrystalSealed") 

			--    procef:Destroy()
			particle:Destroy()
			sound:Destroy()
		end
		if CrystalLifeStealing then
			repeat
				task.wait()
			until hitchar.Effects:FindFirstChild("IsCrystalSealed")
			print("ah")
			local Health = hitchar:WaitForChild("Humanoid").Health

			local drain = 6

			local particle = script.Lazy.Drain:Clone()
			particle.Parent = hitchar.Torso
			particle.Color = ColorSequence.new{
				ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 87, 87)),
				ColorSequenceKeypoint.new(0.5, Color3.fromRGB(200, 56, 56)),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(255, 85, 85))
			}

			local sound = script.Lazy.DrainSound:Clone()
			sound.Parent = hitchar.Torso
			sound:Play()
			sound.Looped = true

			repeat wait(0.75) 
				print("Check")
				Health = Health - drain 
				local MyHealth = character:WaitForChild("Humanoid").Health
				MyHealth = MyHealth + drain
			until not hitchar.Effects:FindFirstChild("IsCrystalSealed") or Health <= 1
			particle:Destroy()
			sound:Destroy()
		end
		--FIRE UUUH
		if (typee == "Burn" or burntime) and not (hitchar.Effects:FindFirstChild("Burn") or hitchar.Effects:FindFirstChild("Wet") or hitchar.Effects:FindFirstChild("Hydrification")) then
			local burning = true
			local brn = 7
			if burntime then
				brn = burntime
			end
			spawn(function()
				wait(brn)
				burning = false
			end)
			local ef = Instance.new("BoolValue",hitchar.Effects)
			ef.Name = "Burn"
			game.Debris:AddItem(ef,brn)
			local emit = script.Burn:Clone()
			emit.Parent = hitchar.Torso
			game.Debris:AddItem(emit,brn)
			local s = script.Flame:Clone()
			s.Parent = hitchar.Torso
			s.Playing = true
			game.Debris:AddItem(s,brn)
			spawn(function()
				repeat wait(0.1)
					damageHum(hitchar.Humanoid,0.15) --0.4
				until (hitchar.Effects:FindFirstChild("Wet") or hitchar.Effects:FindFirstChild("Hydrification")) or not burning
				if (hitchar.Effects:FindFirstChild("Wet") or hitchar.Effects:FindFirstChild("Hydrification")) then
					local cool = script.Extinguish:Clone()
					cool.Parent = hitchar.Torso
					cool:Emit(15)
					game.Debris:AddItem(cool,4)
					local cool2 = script.Sizzle:Clone()
					cool2.Parent = hitchar.Torso
					cool2.Playing = true
					game.Debris:AddItem(cool2,4)
				end
				s:Destroy()
				emit.Enabled = false
				ef:Destroy()
				wait(2)
				emit:Destroy()
			end)
		end

		if (typee == "BBurn" or blueburn) and 
			not (hitchar.Effects:FindFirstChild("Burn") or 
				hitchar.Effects:FindFirstChild("Wet") or 
				hitchar.Effects:FindFirstChild("Hydrification")) 
		then

			local burning = true
			local brn = 5
			if blueburn then
				brn = blueburn
			end
			spawn(function()
				wait(brn)
				burning = false
			end)
			local ef = Instance.new("BoolValue",hitchar.Effects)
			ef.Name = "Burn"
			game.Debris:AddItem(ef,brn)
			local emit = script.BlueFire:Clone()
			emit.Parent = hitchar.Torso
			game.Debris:AddItem(emit,brn)
			local s = script.Flame:Clone()
			s.Parent = hitchar.Torso
			s.Playing = true
			game.Debris:AddItem(s,brn)
			spawn(function()
				repeat wait(0.1)
					damageHum(hitchar.Humanoid,0.4)
				until (hitchar.Effects:FindFirstChild("Wet") or hitchar.Effects:FindFirstChild("Hydrification")) or not burning
				if (hitchar.Effects:FindFirstChild("Wet") or hitchar.Effects:FindFirstChild("Hydrification")) then
					local cool = script.Extinguish:Clone()
					cool.Parent = hitchar.Torso
					cool:Emit(15)
					game.Debris:AddItem(cool,4)
					local cool2 = script.Sizzle:Clone()
					cool2.Parent = hitchar.Torso
					cool2.Playing = true
					game.Debris:AddItem(cool2,4)
				end
				s:Destroy()
				emit.Enabled = false
				ef:Destroy()
				wait(2)
				emit:Destroy()
			end)
		end

		if steelProc then
			local procef = hitchar.Effects:FindFirstChild("SteelProc")
			if procef then
				procef:Destroy()
				local proc = Instance.new("Folder")
				proc.Name = "SteelProc"
				proc.Parent = hitchar.Effects
				game.Debris:AddItem(proc, 15)
			else
				local proc = Instance.new("Folder")
				proc.Name = "SteelProc"
				proc.Parent = hitchar.Effects
				game.Debris:AddItem(proc, 15)
			end
		end

		if iceProc then
			local procef = hitchar.Effects:FindFirstChild("IceProc")
			local procv = 0
			if procef then
				procv = procef.Value + 1
				procef:Destroy()
				if procv >= 7 then
					local ss = script.IceHit:Clone()
					ss.Parent = hitchar.HumanoidRootPart
					ss:Play()
					game.Debris:AddItem(ss, 1)
					local pert = script.IceProc:Clone()
					pert.Parent = hitchar.HumanoidRootPart
					pert:Emit(15)
					game.Debris:AddItem(pert, 1)
					local iceslow = hitchar.Effects:FindFirstChild("IceSlow")
					if iceslow then
						iceslow:Destroy()
						local procspb = Instance.new("Folder")
						procspb.Name = "IceSlow"
						procspb.Parent = hitchar.Effects
						game.Debris:AddItem(procspb, 10)
					else
						local procspb = Instance.new("Folder")
						procspb.Name = "IceSlow"
						procspb.Parent = hitchar.Effects
						game.Debris:AddItem(procspb, 10)
					end
				else
					local newprocef = Instance.new("IntValue")
					newprocef.Name = "IceProc"
					newprocef.Value = procv
					newprocef.Parent = hitchar.Effects
					_G.AddItem(newprocef, 30)
				end
			else
				local newprocef = Instance.new("IntValue")
				newprocef.Name = "IceProc"
				newprocef.Value = 1
				newprocef.Parent = hitchar.Effects
				_G.AddItem(newprocef, 30)
			end
		end
		
		if frostProc then
			local procef = hitchar.Effects:FindFirstChild("IceProc")
			local procv = 0
			if procef then
				procv = procef.Value + 1
				procef:Destroy()
				if procv >= 1 then
					local ss = script.IceHit:Clone()
					ss.Parent = hitchar.HumanoidRootPart
					ss:Play()
					game.Debris:AddItem(ss, 1)
					local pert = script.IceProc:Clone()
					pert.Parent = hitchar.HumanoidRootPart
					pert:Emit(15)
					game.Debris:AddItem(pert, 1)
					local iceslow = hitchar.Effects:FindFirstChild("IceSlow")
					if iceslow then
						iceslow:Destroy()
						local procspb = Instance.new("Folder")
						procspb.Name = "IceSlow"
						procspb.Parent = hitchar.Effects
						game.Debris:AddItem(procspb, 10)
					else
						local procspb = Instance.new("Folder")
						procspb.Name = "IceSlow"
						procspb.Parent = hitchar.Effects
						game.Debris:AddItem(procspb, 10)
					end
				else
					local newprocef = Instance.new("IntValue")
					newprocef.Name = "IceProc"
					newprocef.Value = procv
					newprocef.Parent = hitchar.Effects
					_G.AddItem(newprocef, 30)
				end
			else
				local newprocef = Instance.new("IntValue")
				newprocef.Name = "IceProc"
				newprocef.Value = 1
				newprocef.Parent = hitchar.Effects
				_G.AddItem(newprocef, 30)
			end
		end
		
		
		if SwiftStrike then
			local ToDelete = {}
			
			
		end
		
		
		if ice then
			local procef = hitchar.Effects:FindFirstChild("IceProc")
			local procv = 0
			if procef then
				procv = procef.Value + 1
				procef:Destroy()
				if procv >= 0 then
					local ss = script.IceHit:Clone()
					ss.Parent = hitchar.HumanoidRootPart
					ss:Play()
					game.Debris:AddItem(ss, 1)
					local pert = script.IceProc:Clone()
					pert.Parent = hitchar.HumanoidRootPart
					pert:Emit(15)
					game.Debris:AddItem(pert, 1)
					local iceslow = hitchar.Effects:FindFirstChild("IceSlow")
					if iceslow then
						iceslow:Destroy()
						local procspb = Instance.new("Folder")
						procspb.Name = "IceSlow"
						procspb.Parent = hitchar.Effects
						game.Debris:AddItem(procspb, 10)
					else
						local procspb = Instance.new("Folder")
						procspb.Name = "IceSlow"
						procspb.Parent = hitchar.Effects
						game.Debris:AddItem(procspb, 10)
					end
				else
					local newprocef = Instance.new("IntValue")
					newprocef.Name = "IceProc"
					newprocef.Value = procv
					newprocef.Parent = hitchar.Effects
					_G.AddItem(newprocef, 30)
				end
			else
				local newprocef = Instance.new("IntValue")
				newprocef.Name = "IceProc"
				newprocef.Value = 1
				newprocef.Parent = hitchar.Effects
				_G.AddItem(newprocef, 30)
			end
		end

		if foxFire then
			local procef = hitchar.Effects:FindFirstChild("Foxy")
			local procv = 0
			if procef then
				procv = procef.Value + 1
				procef:Destroy()
				if procv >= 2 then
					local stunVal = Instance.new("Folder",hitchar.Effects)
					stunVal.Name = "Stunned"
					game.Debris:AddItem(stunVal, 0.75)
				else
					local newprocef = Instance.new("NumberValue")
					newprocef.Name = "Foxy"
					newprocef.Value = procv
					newprocef.Parent = hitchar.Effects
					_G.AddItem(newprocef, 0.8)
				end
			else
				local newprocef = Instance.new("NumberValue")
				newprocef.Name = "Foxy"
				newprocef.Value = procv
				newprocef.Parent = hitchar.Effects
				_G.AddItem(newprocef, 0.8)
			end
		end

		if bleedproc then
			local procef = hitchar.Effects:FindFirstChild("BleedProc")
			local procv = 0
			if procef then
				procv = procef.Value + 1
				procef:Destroy()
				if procv >= 7 then
					bleed = true
				else
					local newprocef = Instance.new("IntValue")
					newprocef.Name = "BleedProc"
					newprocef.Value = procv
					newprocef.Parent = hitchar.Effects
					_G.AddItem(newprocef, 30)
				end
			else
				local newprocef = Instance.new("IntValue")
				newprocef.Name = "BleedProc"
				newprocef.Value = 1
				newprocef.Parent = hitchar.Effects
				_G.AddItem(newprocef, 30)
			end
		end

		--

		if typee == "Splash" and not hitchar.Effects:FindFirstChild("Wet") and hitchar:FindFirstChild("Torso") then
			local wet = script.Wet:Clone()
			wet.Parent = hitchar.Torso
			game.Debris:AddItem(wet,8)
			local wetval = Instance.new("IntValue",hitchar.Effects)
			wetval.Name = "Speed"
			wetval.Value = -1 -- -2, -2.5
			game.Debris:AddItem(wetval,8)
			local wet2 = Instance.new("BoolValue",hitchar.Effects)
			wet2.Name = "Wet"
			game.Debris:AddItem(wet2,8)
		end
		if distort then
			if game.Players:GetPlayerFromCharacter(hitchar) then
				game.ReplicatedStorage.Distort:FireClient(game.Players:GetPlayerFromCharacter(hitchar))
			end
		end

		--LIGHITNIG ;OO
		if typee == "Shock" and not hitchar.Effects:FindFirstChild("SHOCKED") then
			local aa = Instance.new("Folder",hitchar.Effects)
			aa.Name = "SHOCKED"
			game.Debris:AddItem(aa, 7)

			coroutine.wrap(function()
				for i = 1,3 do
					--wait(math.random(1,3))
					wait(2)
					damageHum(hitchar.Humanoid,0.5)
					local ef = script.Shock:Clone()
					ef.Parent = hitchar.HumanoidRootPart
					ef:Emit(10)
					game.Debris:AddItem(ef, 2)
					local s = script.ShockS:Clone()
					s.Parent = hitchar.HumanoidRootPart
					s.Playing = true
					game.Debris:AddItem(s,2)
					local stun = Instance.new("BoolValue",hitchar.Effects)
					stun.Name = "Stunned"
					game.Debris:AddItem(stun,0.4)
					local spd = Instance.new("IntValue",hitchar.Effects)
					spd.Name = "SpeedSet"
					spd.Value = 6
					game.Debris:AddItem(spd,0.4)
					local m = math.random(1,3)
					local anim = hitchar.Humanoid:LoadAnimation(script.Stuns:FindFirstChild(m)):Play()
				end
			end)()
		end


		if typee == "ShockS" and not hitchar.Effects:FindFirstChild("SHOCKED") then
			local aa = Instance.new("Folder",hitchar.Effects)
			aa.Name = "SHOCKED"
			game.Debris:AddItem(aa, 7)

			coroutine.wrap(function()

				--wait(math.random(1,3))
				wait(2)
				damageHum(hitchar.Humanoid,0.5)
				local ef = script.Shock:Clone()
				ef.Parent = hitchar.HumanoidRootPart
				ef:Emit(10)
				game.Debris:AddItem(ef, 2)
				local s = script.ShockS:Clone()
				s.Parent = hitchar.HumanoidRootPart
				s.Playing = true
				game.Debris:AddItem(s,2)
				local stun = Instance.new("BoolValue",hitchar.Effects)
				stun.Name = "Stunned"
				game.Debris:AddItem(stun,0.4)
				local spd = Instance.new("IntValue",hitchar.Effects)
				spd.Name = "SpeedSet"
				spd.Value = 6
				game.Debris:AddItem(spd,0.4)
				local m = math.random(1,3)
				local anim = hitchar.Humanoid:LoadAnimation(script.Stuns:FindFirstChild(m)):Play()

			end)()
		end

		if element == "Buki" then

		end

		if element == "Fire" and hitchar.Effects:FindFirstChild("Wet") then
			damage = damage * 0.65
		end
		if (element == "Lightning" or elec) and hitchar.Effects:FindFirstChild("Wet") then
			if typee ~= "WetBoost" then
				damage = damage * 1.15
			elseif element == "Lightning" and hitchar.Effects:FindFirstChild("HealingCloak") then
				damage = damage * 0.8
			else
				damage = damage * 1.3
			end
		end
		if element == "Lightning" and game.Lighting.Raining.Value then
			--	damage = damage * 1.1
		end
		if element == "Wind" and hitchar.Effects:FindFirstChild("Burn") then
			damage = damage * 1.10			
		end

		if element == "Earth" and hitchar.Effects:FindFirstChild("Wet") then

			local s = script.Swamp1:Clone()
			s.Parent = character.Head
			s.Playing = true

			local grime = script.Swamp:Clone()
			grime.Parent = hitchar.Torso
			game.Debris:AddItem(grime,2)

			local speed = Instance.new("IntValue", hitchar.Effects)
			speed.Name = "SpeedSet"
			speed.Value = 4
			game.Debris:AddItem(speed,2)
		end
		if bleed == true then
			if not hitchar.Effects:FindFirstChild("Bleed") and hitchar:FindFirstChild("Torso") then
				local c = Instance.new("BoolValue",hitchar.Effects)
				c.Name = "Bleed"
				local particle = script.BleedP.Attachment:Clone()
				particle.Parent = hitchar.Torso
				game.Debris:AddItem(particle,11)
				game.Debris:AddItem(c,10)

				if HIDAN then
					if character.Effects:FindFirstChild("BLEEDED") then
						character.Effects:FindFirstChild("BLEEDED"):Destroy()
					end
					local BLEED = Instance.new("StringValue",character.Effects)
					BLEED.Name = "BLEEDED"
					BLEED.Value = hitchar.Name
				end

				spawn(function()
					repeat wait(0.1)
						--	damageHum(hitchar.Humanoid,hitchar.Humanoid.MaxHealth / 300)
						damageHum(hitchar.Humanoid,0.25)
					until c.Parent ~= hitchar.Effects
					particle["Blood"].Enabled = false
				end)
			end
		end
		
		if bonebreak then
			if not hitchar.Effects:FindFirstChild("Bloods") and hitchar:FindFirstChild("Torso") then
				local ef = script.Bloods:Clone()
				ef.Parent = hitchar.Torso
				ef:Emit(5)
				game.Debris:AddItem(ef, 3)
				local s = script.BlockBreak:Clone()
				s.Parent = hitchar.Head
				s:Play()
				local s2 = script.Crack:Clone()
				s2.Parent = hitchar.Head
				s2:Play()
				
				local speed = Instance.new("IntValue",hitchar.Effects)
				speed.Name = "Speed"
				speed.Value = -3
				game.Debris:AddItem(speed,5)
			end
			
		end
		if steameffect then
			if not hitchar.Effects:FindFirstChild("SteamBurn") and hitchar:FindFirstChild("Torso") then
				local c = Instance.new("BoolValue",hitchar.Effects)
				c.Name = "SteamBurn"
				local particle = script.Steam:Clone()
				particle.Parent = hitchar.Torso
				game.Debris:AddItem(particle,11)
				game.Debris:AddItem(c,10)

				local steamhiss = script.SteamHiss:Clone()
				steamhiss.Parent = hitchar.Torso
				game.Debris:AddItem(steamhiss, 10)
				spawn(function()
					repeat wait(1)
						--	damageHum(hitchar.Humanoid,hitchar.Humanoid.MaxHealth / 300)
						particle:Emit(10)
						damageHum(hitchar.Humanoid,1)
						steamhiss:Play()
					until c.Parent ~= hitchar.Effects
					--particle["Blood"].Enabled = false
				end)
			end
		end

		if hitchar.Effects:FindFirstChild("Clone") then
			extraInfo["Cloned"] = true
			local p = Instance.new("Part", game.Workspace)
			p.Anchored = true
			p.CanCollide = false
			p.Transparency = 1
			p.CFrame = hitchar.HumanoidRootPart.CFrame
			local smoke = script.Smoke:Clone()
			smoke.Parent = p
			smoke:Emit(5)
			local s = script.Poof:Clone()
			s.Parent = p
			s.Playing = true
			game.Debris:AddItem(p, 5)
			local a = hitchar.Effects:FindFirstChild("Clone").Value
			a.Effects.Cloned:Destroy()
			hitchar:Destroy()
			return getReturnInfo()
		end

		if hitchar.Effects:FindFirstChild("Cloned") then
			extraInfo["Cloned"] = true
			if hitchar:FindFirstChild("GripSeat") then
				local stunt = Instance.new("BoolValue")
				stunt.Name = "Stunned"
				stunt.Parent = hitchar.Effects
				wait()
				stunt:Destroy()
			end
			local p = Instance.new("Part", game.Workspace)
			p.Anchored = true
			p.CanCollide = false
			p.Transparency = 1
			p.CFrame = hitchar.HumanoidRootPart.CFrame
			local smoke = script.Smoke:Clone()
			smoke.Parent = p
			smoke:Emit(5)
			local s = script.Poof:Clone()
			s.Parent = p
			s.Playing = true
			local a = hitchar.Effects:FindFirstChild("Cloned").Value
			hitchar:FindFirstChild("HumanoidRootPart").CFrame = a:FindFirstChild("HumanoidRootPart").CFrame
			a:Destroy()
			hitchar.Effects.Cloned:Destroy()
		end

		if ragdoll then
			if hitchar.Humanoid.Sit == true then
				hitchar.Humanoid.Sit = false
			end

			if not (not game.Players:GetPlayerFromCharacter(hitchar) and hitchar.Name:match("Tails")) then
				local rag = Instance.new("BoolValue")
				rag.Name = "Ragdolled"
				rag.Parent = hitchar.Effects
				game.Debris:AddItem(rag,stun)
			end
		end

		if not extraInfo["Cloned"] then
			didHit = true
		end
		damageHum(hitchar.Humanoid,damage)
		if stun > 0 then
			AttackService.StopBlock(hitchar)
		end

		if hitchar.Effects:FindFirstChild("ShadowCloneHits") then
			local hitsTaken = hitchar.Effects.ShadowCloneHits
			hitsTaken.Value = hitsTaken.Value + 1
			if hitsTaken.Value >= hitsTaken.MaxValue then
				local cloneType = hitchar.Effects:FindFirstChild("ShadowCloneType")
				if cloneType then
					cloneType = cloneType.Value
				else
					cloneType = "Shadow"
				end
				if cloneType == "Wood" then
					pcall(function()
						local smokePart = Instance.new("Part")
						smokePart.Size = hitchar.Torso.Size
						smokePart.Transparency = 1
						smokePart.CanCollide = false
						smokePart.CFrame = hitchar.Torso.CFrame
						smokePart.Anchored = true
						smokePart.Parent = workspace

						local s = game.ServerStorage.Assets["Wood Breaking"]:Clone()
						s.Parent = smokePart
						s.Playing = true
						game:GetService("Debris"):AddItem(smokePart,3)

						for i,v in pairs(hitchar:GetChildren()) do
							if v.Name == "Right Arm" or v.Name == "Left Arm" or v.Name == "Right Leg" or v.Name == "Left Leg" or v.Name == "Torso" or v.Name == "Head" then
								local cln = v:Clone()
								for i,v in pairs(cln:GetChildren()) do
									if v.Name ~= "Mesh" and v.Name ~= "Weld" and v.Name ~= "SpecialMesh" then
										v:Destroy()
									end
								end
								cln.CanCollide = true
								cln.Material = Enum.Material.Wood
								cln.Parent = workspace
								cln.Transparency = 0
								cln.Reflectance = 0
								cln.Color = Color3.fromRGB(86, 66, 54)
								game.Debris:AddItem(cln,1)
								cln.Size = cln.Size + Vector3.new(0.01,0.01,0.01)
								cln.Velocity = Vector3.new(math.random(-10,10),math.random(-10,10),math.random(-10,10))
								cln.RotVelocity = Vector3.new(math.random(-10,10),math.random(-10,10),math.random(-10,10))
								game.Debris:AddItem(cln,10)
							end
						end
					end)
					hitchar:Destroy()
					hitsTaken:Destroy()
				elseif cloneType == "Explosive" and hitchar:FindFirstChild("Torso") then
					pcall(function()
						local smokePart = Instance.new("Part")
						smokePart.Size = hitchar.Torso.Size
						smokePart.Transparency = 1
						smokePart.CanCollide = false
						smokePart.CFrame = hitchar.Torso.CFrame
						smokePart.Anchored = true
						smokePart.Parent = workspace

						local expPos = hitchar.HumanoidRootPart.CFrame.p
						--exp.Explosion(expPos,20,Color3.fromRGB(255,255,0),nil)
						Effects.Explosion:FireAllClients(CFrame.new(expPos),.2, 5, true, true)
						for i,v in pairs(game.Players:GetChildren()) do
							if v.Character and v.Character:FindFirstChild("HumanoidRootPart") then
								local mag = (expPos - v.Character.HumanoidRootPart.Position).magnitude
								if mag < 20 then
									game.ReplicatedStorage.screenShake:FireClient(v,5,45)
								end
							end
						end
						local tagged = {}

						local HitChars = AttackService.HitBox(hitchar, CFrame.new(expPos), 15)

						for i,v in pairs(HitChars) do

							if not tagged[v] then

								tagged[v] = true

								local kbVel = Instance.new("BodyVelocity")
								kbVel.MaxForce = Vector3.new(100000,100000,100000)
								kbVel.Velocity = CFrame.new(expPos,v.HumanoidRootPart.CFrame.p).LookVector * 70 + Vector3.new(0,40,0)

								local packet = {
									element = "Explosion",
									typee = "Explosion",
									damage = 40,
									stun = 1,
									speed = -9,
									knockback = nil,
									knockbackduration = 0.2,
									blockable = false,
									blockbreak = false,
									ragdoll = false,
									behind = false,
									customanim = nil,
								}

								module.damage(hitchar,v,packet)

							end

						end
					end)
					hitchar:Destroy()
					hitsTaken:Destroy()
				elseif cloneType == "Water" and hitchar:FindFirstChild("Torso") then
					pcall(function()
						local smokePart = Instance.new("Part")
						smokePart.Size = hitchar.Torso.Size
						smokePart.Transparency = 1
						smokePart.CanCollide = false
						smokePart.CFrame = hitchar.Torso.CFrame
						smokePart.Anchored = true
						smokePart.Parent = workspace

						local water = game.ServerStorage.Assets.WaterClone.Water:Clone()
						water.Parent = smokePart
						water:Emit(6)
						game.Debris:AddItem(water, 2)

						local s = game.ServerStorage.Assets.WaterClone["Poof"]:Clone()
						s.Parent = smokePart
						s.Playing = true
						game:GetService("Debris"):AddItem(smokePart,3)

						for i,v in pairs(hitchar:GetChildren()) do
							if v.Name == "Right Arm" or v.Name == "Left Arm" or v.Name == "Right Leg" or v.Name == "Left Leg" or v.Name == "Torso" or v.Name == "Head" then
								local cln = v:Clone()
								for i,v in pairs(cln:GetChildren()) do 
									if v.Name ~= "Mesh" and v.Name ~= "Weld" and v.Name ~= "SpecialMesh" then
										v:Destroy()
									end
								end
								cln.CanCollide = false
								cln.Material = Enum.Material.Plastic
								cln.Parent = workspace
								cln.Transparency = 0.5
								cln.Anchored = true
								cln.Reflectance = 0
								cln.Color = Color3.fromRGB(9, 137, 207)
								game.Debris:AddItem(cln,1)
								cln.Size = cln.Size + Vector3.new(0.01,0.01,0.01)
								TweenService:Create(cln, TweenInfo.new(.5), {Transparency=1}):Play()
								game.Debris:AddItem(cln,10)
							end
						end
					end)
					hitchar:Destroy()
					hitsTaken:Destroy()
				elseif cloneType == "Zetsu" then
					pcall(function()
						local smokePart = Instance.new("Part")
						smokePart.Size = hitchar.Torso.Size
						smokePart.Transparency = 1
						smokePart.CanCollide = false
						smokePart.CFrame = hitchar.Torso.CFrame
						smokePart.Anchored = true
						smokePart.Parent = workspace
					
						local ragdoll = Instance.new("BoolValue", hitchar.Effects)
						ragdoll.Name = "Ragdolled"
						local stunned = Instance.new("BoolValue", hitchar.Effects)
						stunned.Name = "Attacking"
						
					
						for i,v in pairs(hitchar:GetChildren()) do
							if v:IsA("Part") then
								TweenService:Create(v, TweenInfo.new(1, Enum.EasingStyle.Bounce, Enum.EasingDirection.InOut), {Transparency = 1, Size = v.Size + Vector3.new(0.5,0.3,0.6)}):Play()
							end
						end
	
						
						spawn(function()
							wait(2)
							--local smok = game.ServerStorage.Jutsus:FindFirstChild("Clone").Smoke:Clone()
							--smok.Parent = smokePart
							--smok:Emit(5)								
							local tree = game.ServerStorage.Assets.ZetsuTree:Clone()
							tree.PrimaryPart = tree.Primary
							tree:SetPrimaryPartCFrame(hitchar.HumanoidRootPart.CFrame)
							--tree.PrimaryPart.CFrame = hitchar.HumanoidRootPart.CFrame
							tree.Parent = workspace
							game.Debris:AddItem(tree, 20)
							local s = game.ServerStorage.Jutsus:FindFirstChild("Roots").Sound:Clone()
							s.Parent = smokePart
							s.Playing = true
							game:GetService("Debris"):AddItem(smokePart,3)				
							hitchar:Destroy()
							hitsTaken:Destroy()	
							local stats = game.ServerStorage.PlayerData[character.Name]
							stats.Experience.Value = stats.Experience.Value + 20
							stats.Currency.Value = stats.Currency.Value + 40
						end)												

					end)
				elseif cloneType == "PopKaboom" then
					pcall(function()
						local smokePart = Instance.new("Part")
						smokePart.Size = hitchar.Torso.Size
						smokePart.Transparency = 1
						smokePart.CanCollide = false
						smokePart.CFrame = hitchar.Torso.CFrame
						smokePart.Anchored = true
						smokePart.Parent = workspace

						local water = game.ServerStorage.Assets.BloodClone.Water:Clone()
						water.Parent = smokePart
						water:Emit(6)
						game.Debris:AddItem(water, 2)

						local s = game.ServerStorage.Assets.BloodClone["Poof"]:Clone()
						s.Parent = smokePart
						s.Playing = true
						game:GetService("Debris"):AddItem(smokePart,3)
						
						local s = game.ServerStorage.Assets.BloodClone["bsplat1"]:Clone()
						s.Parent = smokePart
						s.Playing = true
						game:GetService("Debris"):AddItem(smokePart,3)
						
						local s = game.ServerStorage.Assets.BloodClone["bsplat2"]:Clone()
						s.Parent = smokePart
						s.Playing = true
						game:GetService("Debris"):AddItem(smokePart,3)

						for i,v in pairs(hitchar:GetChildren()) do
							if v.Name == "Right Arm" or v.Name == "Left Arm" or v.Name == "Right Leg" or v.Name == "Left Leg" or v.Name == "Torso" or v.Name == "Head" then
								local cln = v:Clone()
								for i,v in pairs(cln:GetChildren()) do 
									if v.Name ~= "Mesh" and v.Name ~= "Weld" and v.Name ~= "SpecialMesh" then
										v:Destroy()
									end
								end
								cln.CanCollide = false
								cln.Material = Enum.Material.Plastic
								cln.Parent = workspace
								cln.Transparency = 0.5
								cln.Anchored = true
								cln.Reflectance = 0
								cln.Color = Color3.fromRGB(109, 0, 0)
								game.Debris:AddItem(cln,1)
								cln.Size = cln.Size + Vector3.new(0.01,0.01,0.01)
								TweenService:Create(cln, TweenInfo.new(.5), {Transparency=1}):Play()
								game.Debris:AddItem(cln,10)
							end
						end
					end)
					hitchar:Destroy()
					hitsTaken:Destroy()
				elseif cloneType == "ZetsuPlayer" then
					
					pcall(function()
						local smokePart = Instance.new("Part")
						smokePart.Size = hitchar.Torso.Size
						smokePart.Transparency = 1
						smokePart.CanCollide = false
						smokePart.CFrame = hitchar.Torso.CFrame
						smokePart.Anchored = true
						smokePart.Parent = workspace

						local ragdoll = Instance.new("BoolValue", hitchar.Effects)
						ragdoll.Name = "Ragdolled"
						local stunned = Instance.new("BoolValue", hitchar.Effects)
						stunned.Name = "Attacking"


						for i,v in pairs(hitchar:GetChildren()) do
							if v:IsA("Part") then
								TweenService:Create(v, TweenInfo.new(1, Enum.EasingStyle.Bounce, Enum.EasingDirection.InOut), {Transparency = 1, Size = v.Size + Vector3.new(0.5,0.3,0.6)}):Play()
							end
						end


						spawn(function()
							wait(2)
							--local smok = game.ServerStorage.Jutsus:FindFirstChild("Clone").Smoke:Clone()
							--smok.Parent = smokePart
							--smok:Emit(5)								
							local tree = game.ServerStorage.Assets.ZetsuTree:Clone()
							tree.PrimaryPart = tree.Primary
							tree:SetPrimaryPartCFrame(hitchar.HumanoidRootPart.CFrame)
							--tree.PrimaryPart.CFrame = hitchar.HumanoidRootPart.CFrame
							tree.Parent = workspace
							game.Debris:AddItem(tree, 20)
							local s = game.ServerStorage.Jutsus:FindFirstChild("Roots").Sound:Clone()
							s.Parent = smokePart
							s.Playing = true
							game:GetService("Debris"):AddItem(smokePart,3)				
							hitchar:Destroy()
							hitsTaken:Destroy()	
							--local stats = game.ServerStorage.PlayerData[character.Name]
						--	stats.Experience.Value = stats.Experience.Value + 20
						--	stats.Currency.Value = stats.Currency.Value + 40
						end)												

					end)
				elseif cloneType == "Crow" then
					
					pcall(function()
						local smokePart = Instance.new("Part")
						smokePart.Size = hitchar.Torso.Size
						smokePart.Transparency = 1
						smokePart.CanCollide = false
						smokePart.CFrame = hitchar.Torso.CFrame
						smokePart.Anchored = true
						smokePart.Parent = workspace

						local smok = game.ServerStorage.Jutsus:FindFirstChild("Crow Clone Swarm").Crows:Clone()
						smok.Parent = smokePart
						smok.Enabled = true

						delay(2, function()
							smok.Enabled = false
						end)

						local s = game.ServerStorage.Jutsus:FindFirstChild("Crow Clone Swarm")["Crows Cawing"]:Clone()
						s.Parent = smokePart
						s.Playing = true
						game:GetService("Debris"):AddItem(smokePart,3)
					end)
					hitchar:Destroy()
					--hitsTaken:Destroy()
				else
					pcall(function()
						local smokePart = Instance.new("Part")
						smokePart.Size = hitchar.Torso.Size
						smokePart.Transparency = 1
						smokePart.CanCollide = false
						smokePart.CFrame = hitchar.Torso.CFrame
						smokePart.Anchored = true
						smokePart.Parent = workspace

						local smok = game.ServerStorage.Jutsus:FindFirstChild("Clone").Smoke:Clone()
						smok.Parent = smokePart
						smok:Emit(5)

						local s = game.ServerStorage.Jutsus:FindFirstChild("Clone").Poof:Clone()
						s.Parent = smokePart
						s.Playing = true
						game:GetService("Debris"):AddItem(smokePart,3)
						
						for i,v in pairs(workspace.Alive:GetChildren()) do
							if v.Effects:FindFirstChild("HasClone") and v.Name == hitchar.Name then
							
								local h = v.Effects:FindFirstChild("HasClone")
								h:Destroy()			
					
							end
						end
						
					end)
					hitchar:Destroy()
					hitsTaken:Destroy()
				end
			end
		end

		if not hitchar:FindFirstChild("Effects") then return getReturnInfo() end
		--[[local co1 = Instance.new("BoolValue",character.Effects)
		co1.Name = "Combat"
		game.Debris:AddItem(co1, 50)]]--
		local realu = game.Players:GetPlayerFromCharacter(character)
		local realh = game.Players:GetPlayerFromCharacter(hitchar)
		if realu and realh then 
			if hitchar.Name ~= "Rich" and (game.ServerStorage.PlayerData[character.Name].Village.Value ~= game.ServerStorage.PlayerData[hitchar.Name].Village.Value or game.ServerStorage.PlayerData[character.Name].Village.Value == "Rogue") then
				local co2Existing = hitchar.Effects:FindFirstChild("Combat")
				local co2 = Instance.new("BoolValue",hitchar.Effects)
				co2.Name = "Combat"
				_G.AddItem(co2,90)
				if co2Existing then
					co2Existing:Destroy()
				end
				game.ServerStorage.PlayerData[hitchar.Name].InCombat.Value = true
			end
		elseif realh then
			local co2Existing = hitchar.Effects:FindFirstChild("Combat")
			local co2 = Instance.new("BoolValue",hitchar.Effects)
			co2.Name = "Combat"
			_G.AddItem(co2,90)
			if co2Existing then
				co2Existing:Destroy()
			end
			game.ServerStorage.PlayerData[hitchar.Name].InCombat.Value = true
		end
		local co3Existing = hitchar.Effects:FindFirstChild("Combat2")
		local co3 = Instance.new("BoolValue",hitchar.Effects)
		co3.Name = "Combat2"
		_G.AddItem(co3,30)
		if co3Existing then
			co3Existing:Destroy()
		end

		--local noRExisting = hitchar.Effects:FindFirstChild("NoRegen")
		local NOREGEN = Instance.new("BoolValue",hitchar.Effects)
		NOREGEN.Name = "NoRegen"
		_G.AddItem(NOREGEN,80)
		--[[if noRExisting then
			noRExisting:Destroy()
		end]]

		if chakraDrain then
			hitchar.Effects.Chakra.Value = hitchar.Effects.Chakra.Value - chakraDrain
		end
		

		if stun > 0 or packet.kunaigenjutsu == true or playanim then

			if typee == "Blunt" and customsound == nil and not clang then
				local m = math.random(1,3)
				local s = script.Smacks:FindFirstChild("Smack"..m):Clone()
				s.Parent = hitchar.HumanoidRootPart
				s.Playing = true
				game.Debris:AddItem(s, 1)
			elseif typee == "Sharp" and customsound == nil and not clang then
				local m = math.random(1,3)
				local s = script.Stabs:FindFirstChild("Slash"..m):Clone()
				s.Parent = hitchar.HumanoidRootPart
				s.Playing = true
				game.Debris:AddItem(s, 1)

				if elec then
					local ef = script.Shock:Clone()
					ef.Parent = hitchar.HumanoidRootPart
					ef:Emit(10)
					game.Debris:AddItem(ef, 2)
					local s = script.ShockS:Clone()
					s.Parent = hitchar.HumanoidRootPart
					s.Playing = true
					game.Debris:AddItem(s,2)
				end

			elseif customsound ~= nil then
				local s = script:FindFirstChild(customsound):Clone()
				s.Parent = hitchar.HumanoidRootPart
				s.Playing = true
				game.Debris:AddItem(s, 5)	
			end

			if not customanim then
				if not game.Players:GetPlayerFromCharacter(hitchar) and string.lower(hitchar.Name):match("tails")  then
					local val = Instance.new("BoolValue")
					val.Name = "TB_RecentFlinch"
					val.Parent = hitchar.Effects
					game.Debris:AddItem(val, 3.5)
				end


				if (not hitchar.Effects:FindFirstChild("TB_RecentFlinch") and not noanim) then
					local m = math.random(1,3)
					if hitchar:IsDescendantOf(workspace) and hitchar:findFirstChild("Humanoid") and hitchar.Humanoid:IsDescendantOf(workspace) then
						local anim = hitchar.Humanoid:LoadAnimation(script.Stuns:FindFirstChild(m))
						anim:Play()

						if animspeed then
							anim:AdjustSpeed(animspeed)
						end
					end
				end
			else
				if customanim ~= "None" then
					local anim = hitchar.Humanoid:LoadAnimation(script.Stuns:FindFirstChild(customanim))
					anim:Play()

					if animspeed then
						anim:AdjustSpeed(animspeed)
					end

				end
			end

			if packet.kunaigenjutsu ~= true then
				local stunV = Instance.new("BoolValue")
				stunV.Name = "Stunned"
				stunV.Parent = hitchar.Effects
				game.Debris:AddItem(stunV, stun)
			end

			if speed then
				local speedV = Instance.new("IntValue",hitchar.Effects)
				speedV.Name = "Speed"
				speedV.Value = speed
				game.Debris:AddItem(speedV, stun + 0.2)

				local jumpV = Instance.new("IntValue",hitchar.Effects)
				jumpV.Name = "Jump"
				jumpV.Value = -999999
				game.Debris:AddItem(jumpV, stun + 0.2)
			end
			if speedset then
				local speedV = Instance.new("IntValue",hitchar.Effects)
				speedV.Name = "SpeedSet"
				speedV.Value = speedset
				game.Debris:AddItem(speedV, stun + 0.2)

			end
		end

	end

	if blockable and blockbreak and blockin then

		damageHum(hitchar.Humanoid,(damage/2))

		local s = script.BlockBreak:Clone()
		s.Parent = hitchar.Torso
		s.Playing = true
		game.Debris:AddItem(s, 2)

		if stun > 0 then
			AttackService.StopBlock(hitchar)
		end

		if stun > 0 then

			if customanim ~= "None" then
				local m = math.random(1,3)
				local anim = hitchar.Humanoid:LoadAnimation(script.Stuns:FindFirstChild(m)):Play()
			end

			local stunV = Instance.new("BoolValue")
			stunV.Name = "Stunned"
			stunV.Parent = hitchar.Effects
			game.Debris:AddItem(stunV, stun * 2)

			local speedV = Instance.new("IntValue",hitchar.Effects)
			speedV.Name = "Speed"
			speedV.Value = -99999
			game.Debris:AddItem(speedV, stun * 2)

			local jumpV = Instance.new("IntValue",hitchar.Effects)
			jumpV.Name = "Jump"
			jumpV.Value = -999999
			game.Debris:AddItem(jumpV, stun * 2)
		end

	end

	if knockback and not (not game.Players:GetPlayerFromCharacter(hitchar) and string.lower(hitchar.Name):match("tails")) then
		if typee == "Explosion" then
			for i,v in pairs(hitchar.HumanoidRootPart:GetChildren()) do
				if v:IsA("BodyVelocity") and v.Name ~= "AirComboVel" then
					v:Destroy()
				end
			end
		end
		if hitchar.Humanoid.Sit == true then
			--	hitchar.Humanoid.Sit = false
		end
		knockback.Parent = hitchar.HumanoidRootPart
		game.Debris:AddItem(knockback, knockbackduration)
	end

	return getReturnInfo()

end

return module
