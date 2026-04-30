local shared = require(game.ReplicatedStorage.Shared)
function block(playerOrCharacter,state)
	
	local character
	if playerOrCharacter:IsA("Player") then
		character = playerOrCharacter.Character
	else
		character = playerOrCharacter
	end
	local humanoid = character.Humanoid
	local effects = character.Effects
	local blocking = effects:FindFirstChild("Block")
	
	if state == true and not blocking then
		
		if not shared.CanAttack(character) and not effects:FindFirstChild("TrueBlock") then return end
		if effects:FindFirstChild("KnockedUp") then return end
		if not character:FindFirstChild("Susanoo") and not character:FindFirstChild("ItachiSusanoo") then
			local anim = character.Humanoid:LoadAnimation(character.Anims.Block)
			anim.Name = "Block"
			anim:Play()
		end
		
		local speed = Instance.new("IntValue")
		speed.Name = "Speed"
		speed.Value = -8
		speed.Parent = effects

		local jump = Instance.new("IntValue")
		jump.Name = "Jump"
		jump.Value = -99999999
		jump.Parent = effects
		
		local block = Instance.new("StringValue")
		block.Name = "Block"
		block.Value = "Blunt"
		block.Parent = effects
        character.Torso.hi.Ring.Enabled = true
		character.Torso.hi.Ring2.Enabled = true
		character.Torso.hi.Ring1.Enabled = true


		if not effects:FindFirstChild("Block") then
			character.Torso.hi.Ring.Enabled = false
			character.Torso.hi.Ring.Enabled =  false
			character.Torso.hi.Ring2.Enabled = false
		end
		local b1 = Instance.new("Folder",speed)
		b1.Name = "Block"
		
		local b2 = Instance.new("Folder",jump)
		b2.Name = "Block"
		
		local b3 = Instance.new("Folder",block)
		b3.Name = "Block"
		
		local RTounge = character["Right Arm"]:FindFirstChild("Tongue")
		local LTounge = character["Left Arm"]:FindFirstChild("Tongue")
		
		if RTounge and LTounge then
			local anim = RTounge.Humanoid:LoadAnimation(character.Anims.TongueIdle)
			anim.Name = "Block"
			anim:Play()
			local anim = LTounge.Humanoid:LoadAnimation(character.Anims.TongueIdle)
			anim.Name = "Block"
			anim:Play()
		end
		
		if character:FindFirstChild("Ribcage") then
			local anim = character:FindFirstChild("Ribcage").Humanoid:LoadAnimation(character.Anims.RibBlock)
			anim.Name = "Block"
			anim:Play()
			local boost = Instance.new("NumberValue")
			boost.Name = "DefenseBoost"
			boost.Parent = effects
			boost.Value = .7
			local b4 = Instance.new("Folder",boost)
			b4.Name = "Block"
		elseif character:FindFirstChild("ItachiSusanoo") then
			local boost = Instance.new("NumberValue")
			boost.Name = "DefenseBoost"
			boost.Parent = effects
			boost.Value = 0
			
			local b4 = Instance.new("Folder",boost)
			b4.Name = "Block"
			
			local anim = character:FindFirstChild("ItachiSusanoo").Humanoid:LoadAnimation(character.Anims.ItachiSusanooBlock)
			anim.Name = "Block"
			anim:Play()
		elseif character:FindFirstChild("Hiruko") then
			local boost = Instance.new("NumberValue")
			boost.Name = "DefenseBoost"
			boost.Parent = effects
			boost.Value = .7

			local b4 = Instance.new("Folder",boost)
			b4.Name = "Block"

			local anim = character:FindFirstChild("Hiruko").AnimationController:LoadAnimation(character.Anims.HirukoBlock)
			anim.Name = "Block"
			anim:Play()
		end
		if character:FindFirstChild("RightSand") then
			local boost = Instance.new("NumberValue")
			boost.Name = "DefenseBoost"
			boost.Parent = effects
			boost.Value = .8

			local b4 = Instance.new("Folder",boost)
			b4.Name = "Block"

			local anim = character:FindFirstChild("RightSand").AnimationController:LoadAnimation(character.Anims.SandHandsBlock)
			anim.Name = "Block"
			anim:Play()
		end
		
		
	
	elseif state == false then
		character.Torso.hi.Ring.Enabled = false
		character.Torso.hi.Ring1.Enabled =  false
		character.Torso.hi.Ring2.Enabled = false
		if not blocking then
			character.Torso.hi.Ring.Enabled = false
			character.Torso.hi.Ring1.Enabled =  false
			character.Torso.hi.Ring2.Enabled = false
             
                               return end
		
		--wait(0.35)
		
		local RTounge = character["Right Arm"]:FindFirstChild("Tongue")
		local LTounge = character["Left Arm"]:FindFirstChild("Tongue")
		if RTounge and LTounge then
			for i,v in pairs(RTounge.Humanoid:GetPlayingAnimationTracks()) do
				if v.Name == "Block" then
					character.Torso.hi.Ring.Enabled = false
					character.Torso.hi.Ring1.Enabled =  false
					character.Torso.hi.Ring2.Enabled = false
					v:Stop(.5)
				end
			end
			for i,v in pairs(LTounge.Humanoid:GetPlayingAnimationTracks()) do
				if v.Name == "Block" then
					character.Torso.hi.Ring.Enabled = false
					character.Torso.hi.Ring.Enabled =  false
					character.Torso.hi.Ring2.Enabled = false
					v:Stop(.5)
				end
			end
		end
		
		for i,v in pairs(humanoid:GetPlayingAnimationTracks()) do
			if v.Name == "Block" then
				character.Torso.hi.Ring.Enabled = false
				character.Torso.hi.Ring1.Enabled =  false
				character.Torso.hi.Ring2.Enabled = false
				v:Stop()
			end
		end
		
		for i,v in pairs(effects:GetChildren()) do
			if v:FindFirstChild("Block") then
				character.Torso.hi.Ring.Enabled = false
				character.Torso.hi.Ring1.Enabled =  false
				character.Torso.hi.Ring2.Enabled = false
				v:Destroy()
			end
		end
		
		if character:FindFirstChild("Ribcage") then
			for i,v in pairs(character.Ribcage.Humanoid:GetPlayingAnimationTracks()) do
				if v.Name == "Block" then
					character.Torso.hi.Ring.Enabled = false
					character.Torso.hi.Ring1.Enabled =  false
					character.Torso.hi.Ring2.Enabled = false
					v:Stop()
				end
			end
		end
		
		if character:FindFirstChild("ItachiSusanoo") then
			for i,v in pairs(character.ItachiSusanoo.Humanoid:GetPlayingAnimationTracks()) do
				if v.Name == "Block" then
					character.Torso.hi.Ring.Enabled = false
					character.Torso.hi.Ring1.Enabled =  false
					character.Torso.hi.Ring2.Enabled = false
					v:Stop()
				end
			end
		end
		
		if character:FindFirstChild("RightSand") then
			for i,v in pairs(character.RightSand.AnimationController:GetPlayingAnimationTracks()) do
				if v.Name == "Block" then
					character.Torso.hi.Ring.Enabled = false
					character.Torso.hi.Ring1.Enabled =  false
					character.Torso.hi.Ring2.Enabled = false
					v:Stop()
				end
			end
		end
	end
	
end

return block