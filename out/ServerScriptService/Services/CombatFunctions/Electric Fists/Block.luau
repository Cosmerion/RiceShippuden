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
	local parrycd = false

	if state == true and not blocking then
		
		if not shared.CanAttack(character) and not effects:FindFirstChild("TrueBlock") and not effects:FindFirstChild("CanBlock") then return end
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
		
		local b1 = Instance.new("Folder",speed)
		b1.Name = "Block"
		
		local b2 = Instance.new("Folder",jump)
		b2.Name = "Block"
		
		local b3 = Instance.new("Folder",block)
		b3.Name = "Block"
		
		if character:FindFirstChild("Ribcage") then
			local anim = character:FindFirstChild("Ribcage").AnimationController.Animator:LoadAnimation(character.Anims.RibBlock)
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
		
		if parrycd == false then
			parrycd = true
			character:SetAttribute("CanParry",true)
			warn("parry?")
			task.delay(0.4,function()
				character:SetAttribute("CanParry",false)
				task.wait(0.5)
				parrycd = false
			end)
		else
		end
	elseif state == false then
		
		if not blocking then return end
		
		--wait(0.35)
		
		for i,v in pairs(humanoid:GetPlayingAnimationTracks()) do
			if v.Name == "Block" then
				v:Stop()
			end
		end
		
		for i,v in pairs(effects:GetChildren()) do
			if v:FindFirstChild("Block") then
				v:Destroy()
			end
		end
		
		if character:FindFirstChild("Ribcage") then
			for i,v in pairs(character.Ribcage.AnimationController.Animator:GetPlayingAnimationTracks()) do-- character.Ribcage.Humanoid:GetPlayingAnimationTracks()) do
				if v.Name == "Block" then
					v:Stop()
				end
			end
		end
		
		if character:FindFirstChild("ItachiSusanoo") then
			for i,v in pairs(character.ItachiSusanoo.Humanoid:GetPlayingAnimationTracks()) do
				if v.Name == "Block" then
					v:Stop()
				end
			end
		end
		
		if character:FindFirstChild("RightSand") then
			for i,v in pairs(character.RightSand.AnimationController:GetPlayingAnimationTracks()) do
				if v.Name == "Block" then
					v:Stop()
				end
			end
		end
	end
	
end

return block