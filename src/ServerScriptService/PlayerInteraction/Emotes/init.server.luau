local currentParties = {}
local pixelParties = {}
local TeleportService = game:GetService("TeleportService")
local shared = require(game.ReplicatedStorage:WaitForChild("Shared"))
game.Players.PlayerAdded:Connect(function(player)
	
	local emoting = false
	player.Chatted:Connect(function(msg)
		
		local character = player.Character
		
		if string.lower(msg) == "!rejoin" then
			TeleportService:Teleport(game.PlaceId, player)
		end
		
		if not character then return end
		if emoting then return end
		if not shared.CanAttack(character) then return end
		 
		local anims = character.Anims
		
		if msg == "/e sit" then
			local anim = character.Humanoid:LoadAnimation(anims.Sit)
			anim:Play()
			emoting = true
			repeat wait() until character.Torso.Velocity.Magnitude >= 0.5
			anim:Stop()
			emoting = false
		elseif msg == "/e lay" then
			local anim = character.Humanoid:LoadAnimation(anims.Lie)
			anim:Play()
			emoting = true
			repeat wait() until character.Torso.Velocity.Magnitude >= 0.5
			anim:Stop()
			emoting = false
		elseif msg == "/e bow" then
			local anim = character.Humanoid:LoadAnimation(anims.Bow)
			anim:Play()
			emoting = true
			repeat wait() until character.Torso.Velocity.Magnitude >= 0.5
			anim:Stop()
			emoting = false
		elseif msg == "/e salute" then
			local anim = character.Humanoid:LoadAnimation(anims.Salute)
			anim:Play()
			emoting = true
			repeat wait() until character.Torso.Velocity.Magnitude >= 0.5
			anim:Stop()
			emoting = false
		elseif msg == "/e spit" then
			local particle = script.Spit.AttachmentPart.Attachment:Clone()
			particle.Parent = character.Head
			_G.AddItem(particle,2)
			local anim = character.Humanoid:LoadAnimation(anims.Spit)
			anim:Play()
			emoting = true
			anim.KeyframeReached:connect(function(n)
				if n == "Spit" then
					particle.ParticleEmitter:Emit(20)
					local sound = script.Spit.SpitSound:Clone()
					sound.Parent = character.Head
					sound:Play()
					_G.AddItem(sound,1)
				end
			end)
			wait(1)
			emoting = false
		elseif msg == "/e caramel" then
			-- 60/(1.09 / 3) save
			local partyNearby
			local isNewParty
			for i,v in pairs(currentParties) do
				local mag = (v["CFrame"].p - character.HumanoidRootPart.CFrame.p).magnitude
				if mag <= 30 and (not partyNearby or (partyNearby and mag < (partyNearby["CFrame"].p - character.HumanoidRootPart.CFrame.p).magnitude)) then
					partyNearby = v
				end
			end
			if not partyNearby then
				partyNearby = {}
				local partForAudio = Instance.new("Part")
				partForAudio.Size = Vector3.new(0.1,0.1,0.1)
				partForAudio.Transparency = 1
				partForAudio.Anchored = true
				partForAudio.CanCollide = false
				partForAudio.CFrame = character.Head.CFrame
				partForAudio.Parent = workspace.Projectiles
				local audioForPart = game.ServerStorage.Assets.Caramelldansen.Sound1:Clone()
				audioForPart.Parent = partForAudio
				audioForPart.Playing = true
				partyNearby["Audio"] = partForAudio
				partyNearby["CFrame"] = character.HumanoidRootPart.CFrame
				partyNearby["Members"] = {}
				table.insert(currentParties,partyNearby)
				isNewParty = true
			end
			
			local timeToSet = 0
			for i,v in pairs(partyNearby["Members"]) do
				if v["Character"] and v["Character"]:IsDescendantOf(workspace) then
					if v["Leader"] then
						timeToSet = v["AnimTrack"].TimePosition
					end
				end
			end
			local anim = character.Humanoid:LoadAnimation(anims.Caramelldansen)
			anim:Play()
			anim:AdjustSpeed(1.09)
			anim.TimePosition = timeToSet

			if isNewParty then
				partyNearby["Members"][character] = {
					["Character"] = character,
					["AnimTrack"] = anim,
					["Leader"] = true,
				}
				spawn(function()
					local foundLeader
					repeat wait()
						foundLeader = nil
						for i,v in pairs(partyNearby["Members"]) do
							if v["Character"] and v["Character"]:IsDescendantOf(workspace) then
								if v["Leader"] then
									foundLeader = v
								end
							else
								partyNearby["Members"][i] = nil
							end
						end
						if not foundLeader then
							for i,v in pairs(partyNearby["Members"]) do
								if v["Character"] and v["Character"]:IsDescendantOf(workspace) then
									v["Leader"] = true
									partyNearby["CFrame"] = v["Character"].HumanoidRootPart.CFrame
									foundLeader = v
									break
								end
							end
						end
						if foundLeader then
							local partySound = partyNearby["Audio"]
							if not partySound or (partySound and not partySound:IsDescendantOf(workspace)) then
								local partForAudio = Instance.new("Part")
								partForAudio.Size = Vector3.new(0.1,0.1,0.1)
								partForAudio.Transparency = 1
								partForAudio.Anchored = true
								partForAudio.CanCollide = false
								partForAudio.CFrame = partyNearby["CFrame"]
								partForAudio.Parent = workspace.Projectiles
								local audioForPart = game.ServerStorage.Assets.Caramelldansen.Sound1:Clone()
								audioForPart.Parent = partForAudio
								audioForPart.Playing = true
								partyNearby["Audio"] = partForAudio
							else
								partySound.CFrame = partyNearby["CFrame"]
							end
						end
					until not foundLeader
					if partyNearby["Audio"] then
						partyNearby["Audio"]:Destroy()
					end
					table.remove(currentParties,table.find(currentParties,partyNearby))
				end)
			else
				partyNearby["Members"][character] = {
					["Character"] = character,
					["AnimTrack"] = anim,
				}
			end
			
			emoting = true
			repeat wait() until not character or not character:IsDescendantOf(workspace) or character.Torso.Velocity.Magnitude >= 0.5
			anim:Stop()
			partyNearby["Members"][character] = nil
			emoting = false
		elseif msg == "/e pixel" then
			local partyNearby
			local isNewParty
			for i,v in pairs(pixelParties) do
				local mag = (v["CFrame"].p - character.HumanoidRootPart.CFrame.p).magnitude
				if mag <= 30 and (not partyNearby or (partyNearby and mag < (partyNearby["CFrame"].p - character.HumanoidRootPart.CFrame.p).magnitude)) then
					partyNearby = v
				end
			end
			if not partyNearby then
				partyNearby = {}
				local partForAudio = Instance.new("Part")
				partForAudio.Size = Vector3.new(0.1,0.1,0.1)
				partForAudio.Transparency = 1
				partForAudio.Anchored = true
				partForAudio.CanCollide = false
				partForAudio.CFrame = character.Head.CFrame
				partForAudio.Parent = workspace.Projectiles
				local audioForPart = game.ServerStorage.Assets.HpPixelDance.HpPixelDance:Clone()
				audioForPart.Parent = partForAudio
				audioForPart.Playing = true
				partyNearby["Audio"] = partForAudio
				partyNearby["CFrame"] = character.HumanoidRootPart.CFrame
				partyNearby["Members"] = {}
				table.insert(pixelParties,partyNearby)
				isNewParty = true
			end

			local timeToSet = 0
			for i,v in pairs(partyNearby["Members"]) do
				if v["Character"] and v["Character"]:IsDescendantOf(workspace) then
					if v["Leader"] then
						timeToSet = v["AnimTrack"].TimePosition
					end
				end
			end
			local anim = character.Humanoid:LoadAnimation(anims.HpPixelDance)
			anim:Play()
			anim:AdjustSpeed(1.09)
			anim.TimePosition = timeToSet

			if isNewParty then
				partyNearby["Members"][character] = {
					["Character"] = character,
					["AnimTrack"] = anim,
					["Leader"] = true,
				}
				spawn(function()
					local foundLeader
					repeat wait()
						foundLeader = nil
						for i,v in pairs(partyNearby["Members"]) do
							if v["Character"] and v["Character"]:IsDescendantOf(workspace) then
								if v["Leader"] then
									foundLeader = v
								end
							else
								partyNearby["Members"][i] = nil
							end
						end
						if not foundLeader then
							for i,v in pairs(partyNearby["Members"]) do
								if v["Character"] and v["Character"]:IsDescendantOf(workspace) then
									v["Leader"] = true
									partyNearby["CFrame"] = v["Character"].HumanoidRootPart.CFrame
									foundLeader = v
									break
								end
							end
						end
						if foundLeader then
							local partySound = partyNearby["Audio"]
							if not partySound or (partySound and not partySound:IsDescendantOf(workspace)) then
								local partForAudio = Instance.new("Part")
								partForAudio.Size = Vector3.new(0.1,0.1,0.1)
								partForAudio.Transparency = 1
								partForAudio.Anchored = true
								partForAudio.CanCollide = false
								partForAudio.CFrame = partyNearby["CFrame"]
								partForAudio.Parent = workspace.Projectiles
								local audioForPart = game.ServerStorage.Assets.HpPixelDance.HpPixelDance:Clone()
								audioForPart.Parent = partForAudio
								audioForPart.Playing = true
								partyNearby["Audio"] = partForAudio
							else
								partySound.CFrame = partyNearby["CFrame"]
							end
						end
					until not foundLeader
					if partyNearby["Audio"] then
						partyNearby["Audio"]:Destroy()
					end
					table.remove(pixelParties,table.find(pixelParties,partyNearby))
				end)
			else
				partyNearby["Members"][character] = {
					["Character"] = character,
					["AnimTrack"] = anim,
				}
			end

			emoting = true
			repeat wait() until not character or not character:IsDescendantOf(workspace) or character.Torso.Velocity.Magnitude >= 0.5
			anim:Stop()
			partyNearby["Members"][character] = nil
			emoting = false
		elseif msg == "/e leekspin" then
			local anim = character.Humanoid:LoadAnimation(anims.LeekSpin)
			local leek = game.ServerStorage.Assets.LeekSpin.Leek:Clone()
			leek.Parent = character
			leek.Leek.Part0 = character["Right Arm"]
			leek.Leek.Part1 = leek
			leek.Leek.C0 = CFrame.new(character["Right Arm"].RightGripAttachment.Position) * CFrame.new(0,0.05,0) * CFrame.Angles(math.rad(-90),math.rad(180),math.rad(0))
			local bag = game.ServerStorage.Assets.LeekSpin.Bag:Clone()
			bag.Parent = character
			bag.Bag.Part0 = character["Left Arm"]
			bag.Bag.Part1 = bag
			bag.Bag.C0 = CFrame.new(character["Left Arm"].LeftGripAttachment.Position) * CFrame.new(0,0,0) * CFrame.Angles(math.rad(-90),math.rad(0),math.rad(90))
			local leekSpinAudio = game.ServerStorage.Assets.LeekSpin.LeekSpin:Clone()
			leekSpinAudio.Parent = character.Head
			leekSpinAudio.TimePosition = 93.2
			leekSpinAudio.Playing = true
			local con
			con = game:GetService("RunService").Heartbeat:Connect(function()
				if leekSpinAudio.TimePosition >= 109.8 then
					leekSpinAudio.TimePosition = 93.2
				end
			end)
			
			anim:Play()
			emoting = true
			repeat wait() until character.Torso.Velocity.Magnitude >= 0.5
			anim:Stop()
			leek:Destroy()
			bag:Destroy()
			leekSpinAudio:Destroy()
			con:Disconnect()
			emoting = false
		elseif msg == "/e clown" then
			local anim = character.Humanoid:LoadAnimation(anims.ClownJuggle)
			local balls = {}
			for i,v in pairs(script.Clown.Balls:GetChildren()) do
				local newBall = v:Clone()
				newBall.Parent = character
				newBall:FindFirstChildOfClass("Motor6D").Part0 = character.HumanoidRootPart
				newBall:FindFirstChildOfClass("Motor6D").Part1 = newBall
				table.insert(balls,newBall)
			end
			local clownAudio = script.Clown.Song:Clone()
			clownAudio.Parent = character.Head
			clownAudio.Playing = true
			
			anim:Play()
			emoting = true
			repeat wait() until character.Torso.Velocity.Magnitude >= 0.5
			anim:Stop()
			clownAudio:Destroy()
			for i,v in pairs(balls) do
				v:Destroy()
			end
			emoting = false
		elseif msg == "/e cry" then
			local cryEmoting = true
			local anim = character.Humanoid:LoadAnimation(anims.CryBegin)
			local anim2 = character.Humanoid:LoadAnimation(anims.CryLoop)
			
			local cryAudio = script.Cry.Song:Clone()
			cryAudio.Parent = character.Head
			cryAudio.Playing = false

			anim:Play()
			delay(anim.Length,function()
				if cryEmoting then
					anim2:Play()
					cryAudio.Playing = true
				end
			end)
			emoting = true
			repeat wait() until character.Torso.Velocity.Magnitude >= 0.5
			anim:Stop()
			anim2:Stop()
			cryAudio:Destroy()
			cryEmoting = false
			emoting = false
		elseif msg == "/e laff" then
			local anim = character.Humanoid:LoadAnimation(anims.LaughEmote)

			local laughAudio = script.Laugh.Song:Clone()
			laughAudio.Parent = character.Head
			laughAudio.Playing = true

			anim:Play()
			delay(anim.Length,function()
				emoting = false
			end)
			emoting = true
			repeat wait() until character.Torso.Velocity.Magnitude >= 0.5 or emoting == false
			anim:Stop()
			laughAudio:Destroy()
			emoting = false
		end
	end)
	
end)