local module = {}

module.Explosion = function(pos,size,color)
	game.ReplicatedStorage.Remotes.ExplosionEffect:FireAllClients(pos,size,color)
	
--[[color = color or Color3.fromRGB(255, 90, 35)
	local h,s,v = color:ToHSV()
	local newSequence = ColorSequence.new(Color3.fromHSV(h+0.1,s,v+0.8),color)
	
	local lengthVal = 0.25 * (size/60)
	
	local explosionParticle = script.Explosion:Clone()
	explosionParticle.Explosion.Enabled = false
	explosionParticle.Smoke.Enabled = false
	explosionParticle.CFrame = CFrame.new(pos)
	explosionParticle.Explosion.Color = newSequence
	explosionParticle.Explosion.Size = NumberSequence.new(size * 0.1, size * 0.5)
	explosionParticle.Explosion.Speed = NumberRange.new(size * 0.25)
	explosionParticle.Smoke.Size = NumberSequence.new(size * 0.1, size)
	explosionParticle.Smoke.Speed = NumberRange.new(size * 0.5)
	explosionParticle.Size = Vector3.new(size, size, size)
	explosionParticle.Parent = game.Workspace.Projectiles
	explosionParticle.Explosion:Emit(size*5)
	explosionParticle.Smoke:Emit(size*3)
	
	local explosionSound = script.ExplosionSound:Clone()
	explosionSound.Pitch = math.random(80, 120) / 100
	explosionSound.Volume = math.min(size / 20,5) -- no ear destruction
	explosionSound.Parent = explosionParticle
	explosionSound:Play()
	
	delay(lengthVal,function()
		game.Debris:AddItem(explosionParticle, 5)
	end)
	
	for i = 1, math.random(3,5) do
		local smallDebris = script.Small:Clone()
		smallDebris.CFrame = explosionParticle.CFrame
		smallDebris.Parent = game.Workspace.Projectiles
		smallDebris.Explosion.Color = newSequence
		smallDebris.Explosion.Size = NumberSequence.new(size * 0.1, 0)
		smallDebris.Smoke.Size = NumberSequence.new(size * 0.1, size * 0.1)
		smallDebris.Velocity = Vector3.new(math.random(-90, 90), math.random(60, 160), math.random(-90, 90)) * (size / 40)
		game.Debris:AddItem(smallDebris, 8)
	end
	
	local waveEffect = script.Wave:Clone()
	waveEffect.CFrame = CFrame.new(pos) * CFrame.Angles(0, math.rad(math.random(-360, 360)), 0)
	waveEffect.Parent = game.Workspace.Projectiles
	
	for i, v in pairs(waveEffect:GetChildren()) do
		if v:IsA("Decal") then
			local tweenInfo = TweenInfo.new(0.4, Enum.EasingStyle.Sine, Enum.EasingDirection.Out)
			local tween = game:GetService("TweenService"):Create(v,tweenInfo,{Transparency = 1})
			tween:Play()
			print("fdecal")
		end
	end
	
	local tweenInfo = TweenInfo.new(0.6, Enum.EasingStyle.Sine, Enum.EasingDirection.Out)
	local tween = game:GetService("TweenService"):Create(waveEffect,tweenInfo,{CFrame = waveEffect.CFrame * CFrame.new(0, size * 0.25, 0) * CFrame.Angles(0, math.rad(360), 0)})
	tween:Play()

	local tweenInfo = TweenInfo.new(0.6, Enum.EasingStyle.Sine, Enum.EasingDirection.Out)
	local tween = game:GetService("TweenService"):Create(waveEffect.Mesh,tweenInfo,{Scale = (Vector3.new(size * 2, size / 6, size * 2) * 3)*0.002})
	tween:Play()
	tween.Completed:Connect(function()
		waveEffect:Destroy()
	end)]]
	--[[
	local explosionParticle = script.Explosion:Clone()
	explosionParticle.CFrame = CFrame.new(pos)
	explosionParticle.Flame.Size = NumberSequence.new(size / 12, size / 2)
	explosionParticle.Flame.Speed = NumberRange.new(size / 4)
	explosionParticle.Light.Size = NumberSequence.new(size / 12, size / 2)
	explosionParticle.Light.Speed = NumberRange.new(size / 3)
	explosionParticle.Smoke.Size = NumberSequence.new(size / 12, size)
	explosionParticle.Smoke.Speed = NumberRange.new(size / 2)
	explosionParticle.Size = Vector3.new(size / 1.5, size / 1.5, size / 1.5)
	explosionParticle.Parent = game.Workspace.Projectiles

	local explosionSound = script.ExplosionSound:Clone()
	explosionSound.Pitch = math.random(80, 120) / 100
	explosionSound.Parent = explosionParticle
	explosionSound:Play()

	spawn(function()
		wait(0.2 * (size / 60))
		explosionParticle.Flame.Enabled = false
		explosionParticle.Light.Enabled = false
		explosionParticle.Smoke.Enabled = false
		game.Debris:AddItem(explosionParticle, 10)
	end)

	for i = 1, 6 do
		local newSpark = script.Spark:Clone()
		newSpark.CFrame = explosionParticle.CFrame
		newSpark.Parent = game.Workspace.Projectiles
		newSpark.Flame.Size = NumberSequence.new(size / 10, 0)
		newSpark.Smoke.Size = NumberSequence.new(size / 10, size / 10)
		newSpark.Velocity = Vector3.new(math.random(-90, 90), math.random(50, 150), math.random(-90, 90)) * (size / 50)
		game.Debris:AddItem(newSpark, 4)
	end

	local waveEffect = script.Wave:Clone()
	waveEffect.CFrame = CFrame.new(pos) * CFrame.Angles(0, math.rad(math.random(-360, 360)), 0)
	waveEffect.Parent = game.Workspace.Projectiles


	for i, v in pairs(waveEffect:GetChildren()) do
		if v:IsA("Decal") then
			local tweenInfo = TweenInfo.new(0.6, Enum.EasingStyle.Sine, Enum.EasingDirection.Out)
			local tween = game:GetService("TweenService"):Create(v,tweenInfo,{Transparency = 1})
			tween:Play()
			print("fdecal")
		end
	end

	local tweenInfo = TweenInfo.new(0.6, Enum.EasingStyle.Sine, Enum.EasingDirection.Out)
	local tween = game:GetService("TweenService"):Create(waveEffect,tweenInfo,{Size = Vector3.new(size * 2, size / 6, size * 2) * 3, CFrame = waveEffect.CFrame * CFrame.new(0, size / 4, 0) * CFrame.Angles(0, math.rad(360), 0)})
	tween:Play()
	tween.Completed:Connect(function()
		waveEffect:Destroy()
	end)
	]]
end

return module
