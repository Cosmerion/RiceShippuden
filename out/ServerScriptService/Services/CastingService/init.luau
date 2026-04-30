local module = {}

local ServerFunctions = require(game.ServerScriptService.Functions)
local shared = require(game.ReplicatedStorage.Shared)
local BotService = require(game.ServerScriptService.Services.BotService)

module.Handsigns = function(character, tool, signs, pStats, nohold, CDObject, needswater, ism2)

	local effects = character.Effects
	local humanoid = character.Humanoid
	local isPlayer = game.Players:GetPlayerFromCharacter(character)
	
	if signs == 0 then
		return true
	end

	local casting = Instance.new("BoolValue",effects)
	casting.Name = "Casting"

	local anim = humanoid:LoadAnimation(script.Signs)
	anim:Play()
	anim:AdjustSpeed(0)

	local HoldingValue = (ism2 and tool:FindFirstChild("Holding2")) or tool:FindFirstChild("Holding")

	local cancel = false
	local check

	local cancelFunc = function()
		--	print("trying to cancel")
		if cancel then return end
		check:Disconnect()
		cancel = true
		CDObject.Value = false
		anim:Stop()
		casting:Destroy()
		return false
	end

	check = game["Run Service"].Heartbeat:connect(function()
		if not shared.CanAttack(character,nil,{"Casting","Stunnedd"}) then
			cancelFunc()
		end
		if tool.Parent ~= character then
			cancelFunc()
		end
	end)

	local default = 0.35
	for i,v in pairs(effects:GetChildren()) do
		if v.Name == "HandSignBoost" then
			default = default - v.Value
		end
	end

	local totalSigns = signs
	repeat wait(default)
		if cancel then
			break
		end
		signs = signs - 1
		anim.TimePosition = anim.Length * math.random(10,99)/100
		local s = script.SignS:Clone()
		s.Parent = character.Head
		s.Pitch = math.random(100,200)/100
		s.Playing = true
		game.Debris:AddItem(s,2)
	until signs <= 0

	if needswater then
		local ignore = {workspace.Projectiles,workspace.Alive}

		local ray = Ray.new(character.HumanoidRootPart.Position, Vector3.new(0,-50,0))
		local hit, pos = workspace:FindPartOnRayWithIgnoreList(ray, ignore)

		if hit.Name ~= "Water" then 
			cancelFunc()
			return 
		end
	end

	if isPlayer then
		--pStats.HandsignExperience.Value = math.min(pStats.HandsignExperience.Value + (totalSigns / 4), 4000)
		local num = 0
		local tim = tick()
		repeat wait()
			if (tick() - tim >= 2) then
				num = num + 1
				if num % 2 == 0 then
					effects.Chakra.Value -= 0.5
					num = 0
				end
			end
			if tool.Parent ~= character then
				cancelFunc()
			end
		until HoldingValue.Value == false or nohold
	else
		HoldingValue.Value = false
	end
	check:Disconnect()
	if cancel then
		return
	end

	local s = script.JutsuS:Clone()
	s.Parent = character.Head
	s.Playing = true
	game.Debris:AddItem(s, 3)

	casting:Destroy()
	anim:Stop(.2)	
	return true, casting, anim
end

module.Cast = function(player,packet,tool,customFunc)
	--local mousehit,mousehitp,mousetarget;
	local character;
	local pStats;

	local isPlayer = false
	if player:IsA("Player") then
		isPlayer = true
		character = player.Character
		--mousehit,mousehitp,mousetarget = game.ReplicatedStorage.getMouse:InvokeClient(player)
		pStats = game.ServerStorage.PlayerData[player.Name]
	else
		character = player
		--mousehit,mousehitp,mousetarget = BotService.AttackPlayer(character)
		pStats = BotService.GetStats()
	end

	local humanoid = character.Humanoid
	local effects = character.Effects
	local chakra = effects.Chakra

	local element1 = pStats.Element1.Value
	local element2 = pStats.Element2.Value

	local JutsuService = require(game.ServerStorage.Jutsus[tool.Name])

	local chakraCost = packet.chakracost
	local element = packet.element

	--local toolStats = tool.Stats
	local typee = packet.jutsutype
	local signs = packet.signs
	local cooldown = packet.cooldown
	local maxrange = packet.maxrange
	local minrange = packet.minrange
	local rangeMaxY = packet.rangemaxy
	local nohold = packet.nohold
	local noequip = packet.noequip
	local canuseinair = packet.canuseinair
	local ism2 = false or packet.altmove
	local canUseWhenStunned = packet.canUseWhenStunned
	local needswater = packet.needswater
	local requiredvalues = packet.requiredvalues
	local holdnochakra = packet.holdnochakra
	local usewhilecarrying = packet.usewhilecarrying
	local chakradrain = packet.chakradrain
	local useglobalcooldown = packet.useglobalcooldown or cooldown > 30

	--[[ Extra checks for "kiba blades" skill
	if pStats and pStats.Skills:FindFirstChild("Kiba Blades") then
		if element == "Lightning" then
			chakraCost /= 1.5
			signs /= 1.5
			cooldown /= 1.5
			if maxrange then
				maxrange *= 1.5
			end
		end
	end]]

	if element == "Water" and game.Lighting:GetAttribute("Rain") == false then
		chakraCost = chakraCost * 0.9
	end

	-- Checking if character is a shadowclone
	local holdingVal = (ism2 and tool:FindFirstChild("Holding2")) or tool.Holding
	local isclone = false
	if character:FindFirstChild("Stats") and character.Stats:FindFirstChild("Shadow Clone") then
		isclone = true
	end

	-- Verify that the justsu can be cast
	if effects:FindFirstChild("Casting") then return end
	if (not shared.CanAttack(character) and not canUseWhenStunned) and not (isclone) then return end
	if canuseinair == false and (humanoid.FloorMaterial == Enum.Material.Air or humanoid:GetState() == Enum.HumanoidStateType.Freefall 
		or humanoid:GetState() == Enum.HumanoidStateType.Jumping) then return end

	-- If required values are all found continue
	if requiredvalues then
		for _,v in next, requiredvalues do
			if not effects:FindFirstChild(v) then
				return 
			end
		end
	end

	-- Check if right clicking and CD is true, verify has needed chakra
	local CDObject = (ism2 and tool:FindFirstChild("CD2")) or tool.CD
	if CDObject.Value == true then return end
	if chakra.Value < chakraCost then return end
	if useglobalcooldown and isPlayer then
		local onCD = ServerFunctions.GlobalCooldown(player,"Get",tool.Name,cooldown)
		if onCD then
			return
		end
	end


	CDObject.Value = true

	local cancel = false

	-- Your elements determining the chakra cost of the jutsu
	if element ~= "Tai" and element ~= "Ken" and element ~= "Gen" and element ~= "None" then
		if element1 == element or element1 == "All" then
			chakraCost = chakraCost * 0.85
		elseif element2 == element or element2 == "All" then
			chakraCost = chakraCost
		else
			chakraCost = chakraCost * 1.5
		end
	end

	-- Cooldown on toolbar GUI
	local function doCooldown()
		if isPlayer then
			game.ReplicatedStorage.Remotes.LocalCooldown:FireClient(player,tool,cooldown,ism2)
			if useglobalcooldown then
				ServerFunctions.GlobalCooldown(player,"Set",tool.Name,cooldown)
			end
		end
		wait(cooldown)
		CDObject.Value = false
	end

	-- Choose the function the jutsu does
	local CastFunction = (ism2 and JutsuService.Jutsu2) or JutsuService.Jutsu
	if ism2 and game.ServerStorage.Jutsus:FindFirstChild(tool.Name .. " M2") then
		CastFunction = require(game.ServerStorage.Jutsus:FindFirstChild(tool.Name .. " M2")).Jutsu
	elseif ism2 and tool.Stats:FindFirstChild("M2RequiresSkill") and game.ServerStorage.Jutsus:FindFirstChild(tool.Stats.M2RequiresSkill.Value) then
		CastFunction = require(game.ServerStorage.Jutsus:FindFirstChild(tool.Stats.M2RequiresSkill.Value)).Jutsu
	end

	if typee == "Projectile" then
		-- Fire function if signs complete
		local success, casting, anim = module.Handsigns(character, tool, signs, pStats, nohold, CDObject, needswater, ism2)
		if not success then 
			CDObject.Value = false
			return 
		end
		local mousehit,mousehitp,mousetarget = ServerFunctions.GetMouseInfo(player)
		local mag = (character.HumanoidRootPart.Position - mousehitp).magnitude
		if maxrange and mag > maxrange then CDObject.Value = false return end
		chakra.Value = chakra.Value - chakraCost
		if not noequip and isPlayer then
			tool.Parent = player.Backpack
		end

		coroutine.wrap(doCooldown)()
		coroutine.wrap(CastFunction)(player)
	elseif typee == "Instant" then
		-- Fire function instantly
		local mousehit,mousehitp,mousetarget = ServerFunctions.GetMouseInfo(player)
		local mag = (character.HumanoidRootPart.Position - mousehitp).magnitude
		if maxrange and mag > maxrange then CDObject.Value = false return end
		if minrange and mag < minrange then CDObject.Value = false return end
		if rangeMaxY and mousehitp.Y > rangeMaxY then CDObject.Value = false return end
		if tool.Name == "Dynamic Entry" and character.HumanoidRootPart:FindFirstChild("AirComboVel") then
			CDObject.Value = false
			return
		end
		chakra.Value = chakra.Value - chakraCost
		--tool.Parent = player.Backpack
		if not noequip and isPlayer then
			if not ism2 and not tool:FindFirstChild("KeepToolEquippedM1") then
				tool.Parent = player.Backpack
			end
		end
		coroutine.wrap(doCooldown)()
		coroutine.wrap(CastFunction)(player)
	elseif typee == "Charges" then
		local mousehit,mousehitp,mousetarget = ServerFunctions.GetMouseInfo(player)
		local mag = (character.HumanoidRootPart.Position - mousehitp).magnitude
		if maxrange and mag > maxrange then CDObject.Value = false return end
		if minrange and mag < minrange then CDObject.Value = false return end
		if rangeMaxY and mousehitp.Y > rangeMaxY then CDObject.Value = false return end
		if tool.Amount.Value < 1 then CDObject.Value = false return end

		tool.Amount.Value = tool.Amount.Value - 1
		chakra.Value = chakra.Value - chakraCost
		--tool.Parent = player.Backpack
		if not noequip and isPlayer then
			if not ism2 and not tool:FindFirstChild("KeepToolEquippedM1") then
				tool.Parent = player.Backpack
				print("Yes2")
			end
		end
		coroutine.wrap(function()
			wait(cooldown)
			CDObject.Value = false
		end)()
		--CastFunction(player)
		coroutine.wrap(CastFunction)(player)
	elseif typee == "Aim" then
		-- If aimed at a character then fire function
		local mousehit,mousehitp,mousetarget = ServerFunctions.GetMouseInfo(player)
		if not mousetarget then CDObject.Value = false return end
		if not mousetarget.Parent:FindFirstChild("Humanoid") then
			for i,v in pairs(game.Workspace.Alive:GetChildren()) do
				if v ~= character then
					local mag = (mousehitp - v.HumanoidRootPart.Position).magnitude
					if mag < 5 and not v.Effects:FindFirstChild("Invis") then
						mousetarget = v.HumanoidRootPart
					end
				end
			end
		end
		if not mousetarget.Parent:FindFirstChild("Humanoid") then CDObject.Value = false return end
		local nig = false
		if mousetarget.Parent:FindFirstChild("Effects") then
			if mousetarget.Parent:FindFirstChild("Effects"):FindFirstChild("Invisible") then
				nig = true
			end
		end
		if nig then CDObject.Value = false return end
		local mag = (character.HumanoidRootPart.Position - mousetarget.Parent.HumanoidRootPart.Position).magnitude
		if mag > maxrange then CDObject.Value = false return end
		if mag < minrange then CDObject.Value = false return end
		chakra.Value = chakra.Value - chakraCost
		if not noequip and isPlayer then
			tool.Parent = player.Backpack
		end
		coroutine.wrap(doCooldown)()
		coroutine.wrap(CastFunction)(player)
	elseif typee == "Hold" then
		-- If move held fire the function
		if signs > 0 then
			local success, casting, anim = module.Handsigns(character, tool, signs, pStats, nohold, CDObject, needswater, ism2)
			if not success then 
				CDObject.Value = false
				return 
			end
		end
		coroutine.wrap(CastFunction)(player,true)

		if holdnochakra then
			chakra.Value = chakra.Value - chakraCost
			chakraCost = 0
		else
			chakra.Value = chakra.Value - chakraCost
		end

		local holdrain = chakraCost
		if chakradrain then
			holdrain = chakradrain
		end

		repeat wait(0.1) chakra.Value = chakra.Value - holdrain until holdingVal.Value == false or chakra.Value <= 0
		coroutine.wrap(CastFunction)(player, false)
		if not noequip and isPlayer then
			tool.Parent = player.Backpack
		end
		coroutine.wrap(doCooldown)()
	end
end

return module
