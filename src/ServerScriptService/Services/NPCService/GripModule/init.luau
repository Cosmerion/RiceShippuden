local module = {}

local webHook = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
--kages4 = {
--	HpPixel = true,
--	LordKittyto = true,
--	N1kkevirta = true,
--	TomDFresh = true
--}

local function round(number, decimalPlaces)
	return math.round(number * 10^decimalPlaces) * 10^-decimalPlaces
end

module = function(char)

	local player = game.Players:GetPlayerFromCharacter(char)
	local hum = char.Humanoid
	local effects = char.Effects

	if effects:FindFirstChild("Gripping") then
		local stun = Instance.new("BoolValue")
		stun.Name = "Stunned"
		stun.Parent = effects
		game.Debris:AddItem(stun,0.1)
		return
	end

	if effects:FindFirstChild("Stunned") or effects:FindFirstChild("Ragdolled") or effects:FindFirstChild("Invis") or effects:FindFirstChild("iFrameE") or effects:FindFirstChild("iFrame") or effects:FindFirstChild("NoGrip") or effects:FindFirstChild("Carrying") or effects:FindFirstChild("Executable") or char:FindFirstChild("ForceField") then return end
	if hum.FloorMaterial == Enum.Material.Air then return end
	if workspace:FindFirstChild("SPAWNBOX") then local mag = (char.HumanoidRootPart.Position - workspace.SPAWNBOX.Position).magnitude if mag < 100 then return end end

	local grippp = false

	for i,v in pairs(game.Workspace.Alive:GetChildren()) do
		if v.Effects:FindFirstChild("Ragdolled") and v.Effects:FindFirstChild("Executable")  and not v.Effects:FindFirstChild("Carried") and v.Humanoid.Health > 0 then

			local mag = (char.HumanoidRootPart.Position - v.HumanoidRootPart.Position).magnitude

			if mag < 6 and not grippp then
				local ignore = {workspace.Alive,workspace.Projectiles}
				local ray = Ray.new(char.HumanoidRootPart.CFrame * CFrame.new(0,0,-0.5).p, Vector3.new(0,-25,0))
				local hit,pos = workspace:FindPartOnRayWithIgnoreList(ray,ignore)
				if not hit then return end
				grippp = true
				local typee = "Melee"

				local immortal = false
				local targetPlayer = game.Players:GetPlayerFromCharacter(v)
				if game.Players:GetPlayerFromCharacter(v) then
					local stats = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
					if stats.Skills:FindFirstChild("Immortal") then
						immortal = true
					end
				end

				local stat = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
				local stats = nil
				if v.Name ~= "Rich" then
					stats = game.ServerStorage.PlayerData[v.Name]
				elseif v.Name == "Rich" then
					stats = v.Stats
				end

				local villagergrip = false

				if stat.Village.Value == stats.Village.Value and stat.Village.Value ~= "" then
					villagergrip = true
					-- return
				end

				if stat.LeftEyeType.Value == "Rinnegan" or stat.RightEyeType.Value == "Rinnegan" and not char:FindFirstChildOfClass("Tool") then
					typee = "Rod"
				end

				for i,v in pairs(char:GetChildren()) do
					if v.Name == "Kunai" and v:IsA("Tool") then
						typee = "Kunai"
					end
				end

				for i,v in pairs(char:GetChildren()) do
					if v.Name == "Katana" and v:IsA("Tool") or v.Name == "Black Rod" or v.Name == "Ice Sword" or v.Name == "Bone Sword" and v:IsA("Tool") then
						typee = "Sword"
					end
				end

				hum.AutoRotate = false
				v.Humanoid.AutoRotate = false
				local Seat = Instance.new("Seat",char)
				Seat.Name = "GripSeat"
				Seat.CanCollide = false
				Seat.Anchored = true
				Seat.CFrame = CFrame.new(pos) * CFrame.new(0,0.85,0) * CFrame.Angles(0,math.rad(90),0)
				Seat.CFrame = CFrame.new(Seat.Position, char.HumanoidRootPart.CFrame * CFrame.new(0,0,-10000).p)
				Seat.Transparency = 1
				game.Debris:AddItem(Seat,3.5)
				Seat:Sit(v.Humanoid)
				local weld = Instance.new("Weld",Seat)
				weld.Part0 = char.HumanoidRootPart
				weld.Part1 = Seat
				weld.C0 = CFrame.new(0,-2.5,-1)
				Seat.Anchored = false

				local HadSuperArmor = false

				if char.Effects:FindFirstChild("SuperArmor") then
					HadSuperArmor = true
					char.Effects.SuperArmor:Destroy()
				end

				local trueGrip = true
				local ExeAnimation
				local StunAnimation
				if typee == "Melee" then
					ExeAnimation = hum:LoadAnimation(char.Anims.Grip)
					ExeAnimation:Play()
					StunAnimation = v.Humanoid:LoadAnimation(char.Anims.Gripped)
					StunAnimation:Play()

					spawn(function()
						wait(3)
						if trueGrip then
							local s = script.Smack1:Clone()
							s.Parent = char.Head
							s.Playing = true
							game.Debris:AddItem(s,3)
						end
					end)

				elseif typee == "Kunai" then
					ExeAnimation = hum:LoadAnimation(char.Anims.KunaiGrip)
					ExeAnimation:Play()
					StunAnimation = v.Humanoid:LoadAnimation(char.Anims.KunaiGripped)
					StunAnimation:Play()

					spawn(function()
						wait(0.65)
						if trueGrip then
							local m = math.random(1,3)
							local s = script.Stabs:FindFirstChild("Slash"..m):Clone()
							s.Parent = char.Head
							s.Playing = true
						end
						wait(0.8)
						if trueGrip then
							local m = math.random(1,3)
							local s = script.Stabs:FindFirstChild("Slash"..m):Clone()
							s.Parent = char.Head
							s.Playing = true
						end
						wait(1.4)
						if trueGrip then
							local m = math.random(1,3)
							local s = script.Stabs:FindFirstChild("Slash"..m):Clone()
							s.Parent = char.Head
							s.Playing = true
						end
					end)

				elseif typee == "Sword" then
					ExeAnimation = hum:LoadAnimation(char.Anims.SwordGrip)
					ExeAnimation:Play()
					StunAnimation = v.Humanoid:LoadAnimation(char.Anims.SwordGripped)
					StunAnimation:Play()

					spawn(function()
						wait(2.6)
						if trueGrip then
							local m = math.random(1,3)
							local s = script.Stabs:FindFirstChild("Slash"..m):Clone()
							s.Parent = char.Head
							s.Playing = true
						end
					end)

				elseif typee == "Rod" then

					local rod = game.ServerStorage.Assets.Rod:Clone()
					rod.Parent = char
					rod.Rod.Part0 = char["Right Arm"]
					ExeAnimation = hum:LoadAnimation(char.Anims.RodGrip)
					ExeAnimation:Play()
					StunAnimation = v.Humanoid:LoadAnimation(char.Anims.SwordGripped)
					StunAnimation:Play()
					game.Debris:AddItem(rod,3)
					local s = script.Rod:Clone()
					s.Parent = char.Head
					s:Play()

					spawn(function()
						wait(2.6)
						if trueGrip then
							local m = math.random(1,3)
							local s = script.Stabs:FindFirstChild("Slash"..m):Clone()
							s.Parent = char.Head
							s.Playing = true
						end
					end)

				end
				local change
				change = Seat.Changed:connect(function()
					if Seat.Occupant == "" then
						if v and v:FindFirstChild("Humanoid") then
							v.Humanoid.Sit = false
							local eff = v:FindFirstChild("Effects")
							if eff then
								local ragdolled = Instance.new("Folder")
								ragdolled.Name = "Ragdolled"
								ragdolled.Parent = eff
								_G.AddItem(ragdolled,5)
								local executable = Instance.new("Folder")
								executable.Name = "Executable"
								executable.Parent = eff
								_G.AddItem(executable,3)
							end
						end
						if HadSuperArmor then
							local S = Instance.new("BoolValue")
							S.Name = "SuperArmor"
							S.Parent = char.Effects
						end
						Seat:Destroy()
						change:Disconnect()
					end
				end)
				local stun = Instance.new("BoolValue",effects)
				stun.Name = "Stunned"
				local speed = Instance.new("IntValue",effects)
				speed.Name = "Speed"
				speed.Value = -999999999999
				local jump = Instance.new("IntValue",effects)
				jump.Name = "Jump"
				jump.Value = -99999999999
				local carried = Instance.new("BoolValue",v.Effects)
				carried.Name = "Carried"
				local jumpBoost = Instance.new("IntValue")
				jumpBoost.Name = "NOJUMP"
				jumpBoost.Parent = v.Effects
				local grip = Instance.new("BoolValue",effects)
				grip.Name = "Gripping"

				local add

				local ngi
				ngi = ExeAnimation.Stopped:connect(function()
					if trueGrip then
						grip:Destroy()
						jumpBoost:Destroy()
						Seat:Destroy()
						--ExeAnimation:Stop()
						StunAnimation:Stop()
						stun:Destroy()
						jump:Destroy()
						speed:Destroy()
						add:Disconnect()
						if not immortal then
							v:BreakJoints()

							if HadSuperArmor then
								local S = Instance.new("BoolValue")
								S.Name = "SuperArmor"
								S.Parent = char.Effects
							end

							local pData = game.ServerStorage.PlayerData[player.Name]
							if v.Name ~= "Rich" and pData.Clan.Value ~= "Bossraid" and pData.Clan.Value ~= "Raidboss" then
								--chunin exams
								local playerObject = game.Players:GetPlayerFromCharacter(v)
								if playerObject then
									for _,v in next, playerObject.Backpack:GetChildren() do
										if v:IsA("Tool") and (v.Name == "Heaven Scroll" or v.Name == "Earth Scroll") then
											game.ServerStorage.Tools[v.Name]:Clone().Parent = player.Backpack
											v:Destroy()
										end
									end

									for _,v in next, v:GetChildren() do
										if v:IsA("Tool") and (v.Name == "Heaven Scroll" or v.Name == "Earth Scroll") then
											game.ServerStorage.Tools[v.Name]:Clone().Parent = player.Backpack
											v:Destroy()
										end
									end
									local stats = game.ServerStorage.PlayerData[v.Name]
									local wipeModule = require(game.ServerScriptService.Services.WIPE)
									local moneygain = round(stats.Currency.Value/3.5, 0)
									local xpgain = 25

									if stats.Jin.Value ~= -1 then
										stats.JinEXP.Value = math.max(stats.JinEXP.Value - math.random(4,8), 0)
									end

								--[[coroutine.wrap(function()
										if not stat.Village.Value == "Rogue" and not stats.Village.Value == "Rogue" then
											if _G.CheckVil(stat.Village.Value,"Enemies",stats.Village.Value) == true then
												moneygain = round(stats.Currency.Value/2.5, 0)
												xpgain = 50
											elseif _G.CheckVil(stat.Village.Value,"Allies",stats.Village.Value) == true then
												moneygain = round(stats.Currency.Value/4.5, 0)
												xpgain = 10
											end
										end
									end)()]]

									local x  
									if stats.Title.Value == "Chunin" then
										x = 3
									elseif stats.Title.Value == "Special Jounin" then
										x = 4
									elseif stats.Title.Value == "Jounin" then
										x = 5
									elseif stats.Title.Value == "Advisor" then
										x = 6
									elseif  string.find(stats.Title.Value, "kage") then
										x = 999
									else
										x = 0
									end

									local gotGripped = Instance.new("BoolValue", v.Effects)
									gotGripped.Name = "GotGripped"
									game.Debris:AddItem(gotGripped, 1)

									stats.FlakGrips.Value = stats.FlakGrips.Value + 1
									if stats.FlakGrips.Value >= x then
										delay(10, function()
											stats.FlakGrips.Value = 0
										end)
									end
									local rankdif = stat.Rank.Value - stats.Rank.Value

									xpgain = round(xpgain * ((stats.Rank.Value/24) * 2.10), 0)
									if villagergrip ~= true and rankdif <= 12 then
										stats.Currency.Value = stats.Currency.Value - moneygain
										stat.Currency.Value = stat.Currency.Value + moneygain	
									end


									local valid = false
									if (rankdif >= 12 and stat.Village.Value ~= "Rogue") or villagergrip  then
									else
										stat.Experience.Value = stat.Experience.Value + xpgain
										stats.Experience.Value = math.clamp(stats.Experience.Value - (xpgain * 1.50), 0, 10000) --1.25
										stat.Notoriety.Value += 1
										stats.Notoriety.Value = 0
										valid = true
									end



									local hasPouch = false
									local x = math.random(1,8)
									if x == 1 then 
										warn(stats.Name .. " has unluckily lost their pouch upgrades :(")
										for a, b in pairs(stats.Skills:GetChildren()) do
											if string.find(b.Name, "Pouch") then
												b:Destroy()										
											end
										end	
									end



									--	elseif x ~= 1  then

									--	for i,v in pairs(stats.Skills:GetChildren()) do											
									--if string.find(v.Name, "Pouch") then	

									--hasPouch = true												
									--if hasPouch then													
									for i,v in pairs(targetPlayer.Backpack:GetChildren()) do															
										if v.Name == "Kunais" or v.Name == "Poisoned Kunais" or v.Name == "Explosive Kunais" or v.Name == "Explosive Seals" or v.name == "Shurikens" or v.Name == "Senbons" or v.Name == "Smoke Bombs" or v.Name == "Flash Bombs" then																	

											local throwable = v.Name
											local throwableAmount = v.Amount.Value

											print(throwable, throwableAmount)
											v:Destroy()
											delay(8, function()

												local f = game.ServerStorage.Tools[throwable]:Clone()
												f.Parent = targetPlayer.Backpack
												f.Amount.Value = throwableAmount
											end)
										end		
									end
									--	end
									--	end												
									--	end
									--		end	
									--	end

									if stat.Skills:FindFirstChild("F1ying Thunder God") then
										for i,v in pairs(stat.FTGTags:GetChildren()) do
											v:Destroy()
										end
									end
									local rng = math.random(1,8)
									if rng == 1 then
										warn(player.Name .. " has lost their gourd due to math.random.")
										if stats.Skills:FindFirstChild("Gourd") then
											stats.Skills.Gourd:Destroy()
											if stats.Skills:FindFirstChild("Refill Sand") then
												stats.Skills["Refill Sand"]:Destroy()
											end
										end
									end

									if stats.Title.Value == "Akatsuki" then
										wipeModule.Wipe(game.Players:GetPlayerFromCharacter(v), true)
										if workspace:FindFirstChild("AkatTheme") then
											workspace.AkatTheme:Destroy()
											local sound = Instance.new("Sound")
											sound.SoundId = "rbxassetid://841298199"
											sound.Parent = workspace
											sound.Volume = 1
											sound:Play()
										end
									end

									if valid and not villagergrip then
										local gripInfoVal = Instance.new("Folder")
										gripInfoVal.Name = "Grip"
										local grippedName = Instance.new("StringValue")
										grippedName.Value = playerObject.Name
										grippedName.Name = "Gripped"
										grippedName.Parent = gripInfoVal
										local killerName = Instance.new("StringValue")
										killerName.Value = player.Name
										killerName.Name = "Killer"
										killerName.Parent = gripInfoVal
										gripInfoVal.Parent = game.ServerStorage.GripInfo
										_G.AddItem(gripInfoVal,10)
									end

									if _G.CheckVil(stat.Village.Value,"Warred",stats.Village.Value) then
										_G.AddWarXP(stat.Village.Value,stats.Village.Value,170)
										if rankdif <= 12 then
										end								
										local x = math.random(1,13)
										if x == 999 and stats.Title.Value ~= "Academy Student" then
											wipeModule.Wipe(game.Players:GetPlayerFromCharacter(v), true)
											_G.AddWarXP(stat.Village.Value,stats.Village.Value,80)
											if stats.Title.Value:match("kage") then
												_G.AddWarXP(stat.Village.Value,stats.Village.Value,9500)
											end
											return
										end
									end

									if game.ReplicatedStorage:FindFirstChild("IsChuninExams") then	
										local x = math.random(1,10)
										if x == 1 then
											wipeModule.Wipe(game.Players:GetPlayerFromCharacter(v), true)
											return
										end
									end

									if v:FindFirstChild("BeingHunted") and v.BeingHunted.Value == "Akatsuki" then
										wipeModule.Wipe(game.Players:GetPlayerFromCharacter(v), true)
										game.CollectionService:RemoveTag(game.Players:GetPlayerFromCharacter(v), "BeingHunted")
									end

									if v:FindFirstChild("BeingHunted") and stat.Anbu.Value and v.BeingHunted.Value == stat.Village.Value then -- OMG!!!
										print(v.Name, 'hmm?')
										local villageInfo = game.ReplicatedStorage.EconomyInfo.Villages[stat.Village.Value]

										local x = math.random(1,10)
										if x <= 10 then
											print('rip', v.Name)
											if villageInfo.AnbuHitStatus.Value == "In Progress" then
												villageInfo.AnbuHitStatus.Value = "Over"
											end

											wipeModule.Wipe(game.Players:GetPlayerFromCharacter(v), true)
											game.CollectionService:RemoveTag(game.Players:GetPlayerFromCharacter(v), "BeingHunted")
											return
										else
											print("Anbu hunt failed", v.Name)
											if villageInfo.AnbuHitStatus.Value == "In Progress" then
												villageInfo.AnbuHitStatus.Value = "Failed"
											end
										end
									end
								end
							end
						end
						hum.AutoRotate = true
						if v and v:FindFirstChild("Humanoid") then
							v.Humanoid.Sit = false
						end
						local eff = v:FindFirstChild("Effects")
						if eff then

							if HadSuperArmor then
								local S = Instance.new("BoolValue")
								S.Name = "SuperArmor"
								S.Parent = char.Effects
							end

							local ragdolled = Instance.new("Folder")
							ragdolled.Name = "Ragdolled"
							ragdolled.Parent = eff
							_G.AddItem(ragdolled,5)
							local executable = Instance.new("Folder")
							executable.Name = "Executable"
							executable.Parent = eff
							_G.AddItem(executable,5)
						end
						v.Humanoid.AutoRotate = true
						change:Disconnect()
						carried:Destroy()
						ngi:Disconnect()				
					end
				end)

				add = effects.ChildAdded:connect(function(c)
					if c.Name == "Stunned" then
						grip:Destroy()
						ngi:Disconnect()
						jumpBoost:Destroy()
						trueGrip = false
						Seat:Destroy()
						ExeAnimation:Stop()
						StunAnimation:Stop()
						stun:Destroy()
						jump:Destroy()
						speed:Destroy()
						add:Disconnect()

						if HadSuperArmor then
							local S = Instance.new("Folder")
							S.Name = "SuperArmor"
							S.Parent = char.Effects
						end

						hum.AutoRotate = true
						if v and v:FindFirstChild("Humanoid") then
							v.Humanoid.Sit = false
						end
						local eff = v:FindFirstChild("Effects")
						if eff then
							local ragdolled = Instance.new("Folder")
							ragdolled.Name = "Ragdolled"
							ragdolled.Parent = eff
							_G.AddItem(ragdolled,5)
							local executable = Instance.new("Folder")
							executable.Name = "Executable"
							executable.Parent = eff
							_G.AddItem(executable,5)
						end
						v.Humanoid.AutoRotate = true
						change:Disconnect()
						carried:Destroy()
					end
				end)
			end
		end
	end
end

return module
