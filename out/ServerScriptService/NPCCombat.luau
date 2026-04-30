local module = {}
local hitDetection = require(game.ServerScriptService.HitDetection)

function create(p14, p15, p16)
	local v21 = Instance.new("Folder")
	v21.Name = p14
	v21.Parent = p16
	game.Debris:AddItem(v21, p15)
end

local combolist = {}

function module.light(character, anims, damageTable)
	if not character then
		return
	end
	
	create("LightAttack", .7, character)
	create("NoJump", 1, character)

	anims = anims or game.ServerStorage.Animations.NPCFists.Light
	local combo = character:FindFirstChild("Combo")
	local humanoid = character.Humanoid	
	local root = character.HumanoidRootPart

	if not combo then
		combo = Instance.new("NumberValue")
		combo.Value = 1
		combo.Name = "Combo"
		combo.Parent = character
	end
		
	local speed = 1.05
	local anim = humanoid:LoadAnimation(anims[combo.Value])
	local reduction = 1
	
	for i, v in pairs(character:GetChildren()) do
		if v.Name == "AttackSpeedBoost" then
			reduction = reduction + (v.Value / 5)
		end
	end
	
	local swung
	local frameName = "swing"
	
	anim:Play(.1, 1, speed)
	anim.KeyframeReached:Connect(function(frame)
		if frame == frameName then
			swung = true
			
			if combo.Value == 5 then
				root.SwingHeavy:Play()
			else
				root.Swing:Play()
			end
		end
	end)
		
	while task.wait() do
		if swung then
			break
		end
		
		game:GetService("RunService").Heartbeat:Wait()
	end
	
	if character:FindFirstChild("Stunned") then
		return
	end
	
	combo.Value = combo.Value + 1
	
	local lastHit = false
	
	if combo.Value >= 6 then
		combo.Value = 1
		lastHit = true
		create("Action", .8, character)
		create("ActionAvoid", .8, character.Action)
	end
	
	damageTable = damageTable or {
		physical = true,
		damage = 12,
		push = true,
		combo = true,
	}
	
	if lastHit then
		damageTable.knockback = true
		damageTable.push = false
		damageTable.damage = damageTable.damage * 1.5
	end
	
	hitDetection.magnitudeCheck(character, root.Position, 8, damageTable)
	
	if lastHit then
		wait(1)
	end
	
	return true
end
function module.bosslight(character, anims, damageTable)
	if not character then
		return
	end

	create("LightAttack", .7, character)
	create("NoJump", 1, character)

	anims = anims or game.ServerStorage.Animations.NPCFists.Light
	local combo = character:FindFirstChild("Combo")
	local humanoid = character.Humanoid	
	local root = character.HumanoidRootPart

	if not combo then
		combo = Instance.new("NumberValue")
		combo.Value = 1
		combo.Name = "Combo"
		combo.Parent = character
	end

	local speed = 1.05
	local anim = humanoid:LoadAnimation(anims[combo.Value])
	local reduction = 1

	for i, v in pairs(character:GetChildren()) do
		if v.Name == "AttackSpeedBoost" then
			reduction = reduction + (v.Value / 5)
		end
	end

	local swung
	local frameName = "swing"

	anim:Play(.1, 1, speed)
	anim.KeyframeReached:Connect(function(frame)
		if frame == frameName then
			swung = true

			if combo.Value == 5 then
				root.SwingHeavy:Play()
			else
				root.Swing:Play()
			end
		end
	end)

	while task.wait() do
		if swung then
			break
		end

		game:GetService("RunService").Heartbeat:Wait()
	end

	if character:FindFirstChild("Stunned") then
		return
	end

	combo.Value = combo.Value + 1

	local lastHit = false

	if combo.Value >= 6 then
		combo.Value = 1
		lastHit = true
		create("Action", .8, character)
		create("ActionAvoid", .8, character.Action)
	end

	damageTable = damageTable or {
		physical = true,
		damage = 16,
		push = true,
		combo = true,
	}

	if lastHit then
		damageTable.knockback = true
		damageTable.push = false
		damageTable.damage = damageTable.damage * 1.5
	end

	hitDetection.magnitudeCheck(character, root.Position, 8, damageTable)

	if lastHit then
		wait(1)
	end

	return true
end
return module