local AttackService = require(game.ServerScriptService.Services.AttackService)
local DamageService = require(game.ServerScriptService.Services.DamageService)
local Players = game:GetService("Players")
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
	local Humanoid = character.Humanoid
	local effects = character.Effects
	
	if not shared.CanAttack(character) then 
   task.wait(0.1)
end
	
	

	
	
	
	if (Humanoid.FloorMaterial == Enum.Material.Air and not game.Players:GetPlayerFromCharacter(character.Parent)) and (not character:FindFirstChild("Owner")) then 
		return 
	end
	
	local anim = Humanoid:WaitForChild("Animator"):LoadAnimation(character.Anims:FindFirstChild("Raijin"))
	
	anim:Play()


	local attacking = Instance.new("BoolValue",effects)
	attacking.Name = "Attacking"
	game.Debris:AddItem(attacking,0.71)
	local speed = Instance.new("IntValue",effects)
	speed.Name = "Speed"
	speed.Value = -10
	game.Debris:AddItem(speed,0.2)
	local jump = Instance.new("IntValue",effects)
	jump.Name = "Jump"
	jump.Value = -9999999
	game.Debris:AddItem(jump,0.2)
	
	
	
	
	if effects:FindFirstChild("Stunned") then return end
	
	local s = script.Swing:Clone()
	s.Parent = character.Torso
	game.Debris:AddItem(s,5)
	local rand = math.random(8,10)/10
	s.Pitch = rand
	s.Playing = true
	
	local TaggedChars = {}
	
	
	
		
		if effects:FindFirstChild("Stunned") then return end
		
		local HitChars = AttackService.HitBox(character, character.HumanoidRootPart.CFrame * CFrame.new(0,0,-3), 3.25)
		
		if #HitChars <= 0 then return end
		
		for i,v in pairs(HitChars) do
			
			if not TaggedChars[v] then
				
				TaggedChars[v] = true
				
				local behindd = AttackService.getBehind(character,v)
				
			
				local cust = nil
				local timeed = 0.1
				local stunnedd = 0.65
				local animspeedd = 1
			
				
				local packet = {
					element = "Tai",
					typee = "Sharp",
					damage = 12,
					stun = .7,
					speed = -24,
					knockback = nil,
					knockbackduration = nil,
					blockable = false,
					blockbreak = true,
					ragdoll = false,
					behind = behindd,
					customanim = cust,
					boosttai = false,
					speedset = 4,
					animspeed = animspeedd,
				}
				
				DamageService.damage(character,v,packet)
			character.HumanoidRootPart.Raijin3.Enabled = true
			local sound = script.Explode:Clone()
             sound.Parent = character.Head
          sound:Play()
         game.Debris:AddItem(sound,3)
                character.HumanoidRootPart.CFrame = v.HumanoidRootPart.CFrame * CFrame.new(0,0,3)
				character.Effects.Hit.Value = 0
			if character:FindFirstChild("Cloak") then
				character:FindFirstChild("Cloak"):Destroy()
			end
				for i,v in pairs(character.HumanoidRootPart.Attachment2:GetDescendants()) do
					if v:IsA("ParticleEmitter") then
						v:Emit(1)
					end
				end

				for i,v in pairs(character:GetDescendants()) do

					if v:IsA("BasePart")   then
						if v.Transparency == 0 then

							if v.Parent ~= character["Left Arm"] and v.Parent ~= "HumanoidRootPart" and v.Parent ~= character["Right Arm"] and v.Parent ~= character["Left Leg"] and v.Parent ~= character["Right Leg"] then
								v.Transparency = 1
								if v.CanCollide == true then
									v.CanCollide = false
									local speed3 = Instance.new("IntValue")
									speed3.Name = "gotu"
									speed3.Value = -9999999999999999
									speed3.Parent = v

								end
							end
						end
					end
				end

task.delay(0.3,function()
					character.HumanoidRootPart.Raijin3.Enabled = false
local TweenService = game:GetService('TweenService')
					for i,v in pairs(character:GetDescendants()) do 
						if v:IsA("BasePart") and v.Name ~= "Grip" and v.Name ~="LeftGrip" and v.Parent ~= "Head"  then
							if v.Transparency == 1 then
								if v.Parent ~= character["Left Arm"] and  v.Parent ~= "HumanoidRootPart" and  v.Name ~= "HumanoidRootPart" and v.Parent ~= character["Right Arm"] and v.Parent ~= character["Left Leg"] and v.Parent ~= character["Right Leg"] then
									--v.Transparency = 0
									local goal2 = {}
									goal2.Transparency = 0
									local tweeninfo = TweenInfo.new(0.5)
									local tween2 = TweenService:Create(v,tweeninfo,goal2)
									tween2:Play()
									character.HumanoidRootPart.Anchored = false
									if v:FindFirstChild("gotu") then
										v:FindFirstChild("gotu"):Destroy()
										if v.CanCollide == false then
											v.CanCollide = true

										end
									end

						end

end
end
end
end)




			
				end
			
			end
			
		end
	
	

return heavy