local Parry = {}
local DamageService = require(game.ServerScriptService.Services.DamageService)

function Parry.Parry(Attacker,Victim)
	
	warn(Attacker.Name.." Has parried"..Victim.Name)
	

	local anim2 = script:FindFirstChild("Victim")
	local hum2 = Victim:FindFirstChildOfClass("Humanoid")
	if hum2 and anim2 then
		local animationTrack2 = hum2:LoadAnimation(anim2)
		animationTrack2.Looped = false
		animationTrack2:Play()
	end

	
	local Sfx = Instance.new("Sound")
	Sfx.SoundId = "rbxassetid://4954186776"
	Sfx.Parent = Attacker.HumanoidRootPart
	Sfx:Play()
	Sfx.Ended:Connect(function()
		Sfx:Destroy()
	end)
	
	
	local fx = script:FindFirstChild("Parry"):Clone()
	local arm = Victim:FindFirstChild("Right Arm") or Victim:FindFirstChild("RightArm")

	if arm then
		fx.Parent = arm
		fx.Anchored = false
		fx.CanCollide = false
		fx.CFrame = arm.CFrame

		local weld = Instance.new("Weld")
		weld.Part0 = arm
		weld.Part1 = fx
		weld.C0 = CFrame.new(0, 0, 0)
		weld.C1 = CFrame.new(0, 0, 0)
		weld.Parent = fx
	else
		warn("Nigga")
	end


	spawn(function()
		for _, v2 in ipairs(fx:GetDescendants()) do
			if v2:IsA("ParticleEmitter") then
				local EMC = v2:GetAttribute("EmitCount") or 1
				v2:Emit(EMC)
				print(EMC, "Emitted")
			end
		end
	end)

	warn("Done")
	
	task.delay(5, function()
		fx:Destroy()
	end)
	
	local hb = script:FindFirstChild("HB")
	

	hb = hb:Clone()
	hb.Parent = game.Workspace
	hb.CFrame = Victim.HumanoidRootPart.CFrame * CFrame.new(0, 0, -2)
	hb.Anchored = true
	hb.CanCollide = false
	hb.Transparency = 1
	task.delay(0.5, function()
		hb:Destroy()
	end)
	
	local touchCon
	local tagged = {}
	touchCon = hb.Touched:Connect(function(hit)
		if hit.Parent ~= Victim and hit.Parent:FindFirstChild("HumanoidRootPart") and hit.Parent:FindFirstChild("Humanoid") and not tagged[hit.Parent] then
			tagged[hit.Parent] = true

			local packet = {
				element = "Tai",
				typee = "Blunt",
				damage = 0,
				stun = 0.75,
				speed = -8,
				knockback = 5,
				knockbackduration = 0.75,
				blockable = true,
				blockbreak = false,
				ragdoll = false,
				behind = nil,
				customanim = "Parried",
				cancoatingdamage = true,
			}
			local hitt = DamageService.damage(Victim, hit.Parent, packet)
			hb.Debris:AddItem(hb, 0.5)
		end
	end)
end

return Parry
