local webHook = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
local url = "https://discord.com/api/webhooks/1486355189358399701/k_qae_k_gNB_jS0S6AkkJrLKsbrcBUIgBIQxEj1VQoA3ks4HKzq4dfDTMjK3s0Lq60M9"

local outpostsettings = {
	["Farm"] = {
		timer = 600,
		max = 80, -- Crate Max Capacity
		allowed = {
			Cheeseburger = 2,
			["Curry Rice"] = 2,
			["Curry Rice with Lao Gan Ma"] = 2,
			["Grilled Fish"] = 2,
			Kebab = 2,
			Pizza = 2,
			Soup = 2,
			["Spicy Fried Rice"] = 2,
			["Spicy Fried Rice with Lao Gan Ma"] = 2,
			["Sushi Platter"] = 2,
			Onigiri = 1,
			Ramen = 1,
			Dango = 1,
			Carrot = 2,
			Pepper = 2,
			Tomato = 2,
			Rice = 1
		},
	},
	["Quarry"] = {
		timer = 600,
		max = 120, -- Crate Max Capacity
		allowed = {
			Coal = 1,
			["Raw Iron"] = 1,
			["Raw Steel"] = 1,
			Iron = 2,
			Steel = 2,
			Sulfur = 3
		}
	},
	["Weapons Factory"] = {
		timer = 600,
		max = 180, -- Crate Max Capacity
		allowed = {
			Kunais = 2,
			Shurikens = 2,
			Kunai = 4,
			Katana = 5
		}
	}
}

local PlayerLoop = nil
for a,b in pairs(workspace.Missions.Outposts:GetDescendants()) do
	
	local outpost = b.Parent.Name
	local exp = 500
	local eco = 800
	local cash = 1500

	if outpost == "Quarry" then
		exp = 1000
		eco = 1850
		cash = 2500
	elseif outpost == "Weapons Factory" then
		exp = 1500
		eco = 2500
		cash = 3250
	end
	
	local loop
	task.spawn(function()
		if b:IsA("BasePart") and b.Name == "Max" then
			local SurfaceGui = b:FindFirstChild("SurfaceGui")
			SurfaceGui.TextLabel.Text = "Maximum Crate Capacity: "..outpostsettings[outpost].max
		elseif b:IsA("BasePart") and b.Name == "Next" then
			task.spawn(function()
				local countdown = outpostsettings[outpost].timer
				while true do
					game["Run Service"].Heartbeat:Wait()
					if b.SurfaceGui.TextLabel.Text == "Next shipment in: ..." then
						local TextLabel = b.SurfaceGui.TextLabel
						TextLabel.Text = "Next shipment in: "..countdown
						repeat wait(1)
							if countdown <= 0 then
								return
							end
							countdown -= 1
							TextLabel.Text = "Next shipment in: "..countdown
						until countdown <= 0
						countdown = outpostsettings[outpost].timer
						if b.Parent.Active.Value == false then
							if b.Parent.Supply.Value >= outpostsettings[outpost].max then 
								return 
							end
							b.Parent.Supply.Value += 10
							TextLabel.Text = "Next shipment in: ..."
						else
							repeat wait() until b.Parent.Active.Value == false
							TextLabel.Text = "Next shipment in: ..."
						end
					end
				end
			end)
		end
	end)

	spawn(function()
		if b:IsA("BasePart") and b.Name == "TurnIn" then
			b.Parent.Supply.Changed:Connect(function()
				local Display = b.Parent.Display
				local SurfaceGui = Display:FindFirstChild("SurfaceGui")
				SurfaceGui.TextLabel.Text = b.Parent.Supply.Value

				if b.Parent.Supply.Value == outpostsettings[outpost].max and b.Parent.Active.Value == false then
					webHook:Send(url, "The "..outpost.."'s outpost needs a crate delivered!")
					
					b.Parent.Supply.Value = 0
					b.Parent.Active.Value = true
					local crate = game.ServerStorage.Assets.Crate:Clone()
					crate.Main.PU.ObjectText = outpost.."'s Crate"
					crate.Parent = workspace.Misc
					crate:SetPrimaryPartCFrame(b.Parent.CrateSpawn.CFrame * CFrame.new(0,1.8,0))

					task.spawn(function()
						PlayerLoop = game.Players.PlayerAdded:Connect(function(playerwhojustjoined)
							if crate:IsDescendantOf(workspace.Misc) then
								playerwhojustjoined:RequestStreamAroundAsync(crate.Main.Position)
								game.ReplicatedStorage.MissionText:FireClient(playerwhojustjoined,false,"Secure the crate for various rewards!",false,nil,false,false)
								game.ReplicatedStorage.MessageText:FireClient(playerwhojustjoined,"SCOUT INTEL: The "..outpost.." Outpost has completed a shipment",2,true)
								game.ReplicatedStorage.placeTarget:FireClient(playerwhojustjoined,crate,true,false)
							end
						end)
					end)

					for _,players in pairs(game.Players:GetPlayers()) do
						players:RequestStreamAroundAsync(crate.Main.Position)
						game.ReplicatedStorage.MissionText:FireClient(players,false,"Secure the crate for various rewards!",false,nil,false,false)
						game.ReplicatedStorage.MessageText:FireClient(players,"SCOUT INTEL: The "..outpost.." Outpost has completed a shipment",2,true)
						game.ReplicatedStorage.placeTarget:FireClient(players,crate,true,false)
					end
		
					local crateHolder = nil
					crate.Main.PU.Triggered:Connect(function(playerWhoclicked)
						local chr = playerWhoclicked.Character
						if chr:FindFirstChild("Crate") then return end
						if crate.Main.TorsoWeld.Part1 ~= nil then return end


						if chr.Effects:FindFirstChild("Block") or chr.Effects:FindFirstChild("Stunned") or chr.Effects:FindFirstChild("Ragdolled") or chr.Effects:FindFirstChild("Carried") or chr.Effects:FindFirstChild("Cloned") then 
							return 
						end

						local cancelled = false
						local nosub = Instance.new("Folder",playerWhoclicked.Character.Effects)
						nosub.Name = "NoSub"

						local anim = playerWhoclicked.Character.Humanoid:LoadAnimation(playerWhoclicked.Character.Anims.ScrollGrab)
						anim:Play()
						anim:AdjustSpeed(0.75)

						local stu = Instance.new("BoolValue",playerWhoclicked.Character.Effects)
						stu.Name = "Stunned"
						local wa = Instance.new("IntValue",playerWhoclicked.Character.Effects)
						wa.Name = "SpeedSet"
						wa.Value = 0
						local ju = Instance.new("IntValue",playerWhoclicked.Character.Effects)
						ju.Name = "JumpSet"
						ju.Value = 0

						playerWhoclicked.Character.Humanoid.AutoRotate = false

						local wasd
						wasd = playerWhoclicked.Character.Effects.ChildAdded:Connect(function(c)
							if c.Name == "Stunned" then
								cancelled = true
								wasd:Disconnect()
								stu:Destroy()
								wa:Destroy()
								ju:Destroy()
								anim:Stop()
								playerWhoclicked.Character.Humanoid.AutoRotate = true			
								if crateHolder == game.Players:GetPlayerFromCharacter(chr) then
									crateHolder = nil
								end
							end
						end)

						wait(2)

						if crate.Parent ~= workspace.Misc then
							wasd:Disconnect()
							stu:Destroy()
							nosub:Destroy()
							wa:Destroy()
							ju:Destroy()
							anim:Stop()
							playerWhoclicked.Character.Humanoid.AutoRotate = true	
							if crateHolder == game.Players:GetPlayerFromCharacter(chr) then
								crateHolder = nil
							end
							return
						end
						if cancelled then
							wasd:Disconnect()
							nosub:Destroy()
							stu:Destroy()
							wa:Destroy()
							ju:Destroy()
							anim:Stop()
							playerWhoclicked.Character.Humanoid.AutoRotate = true
							if crateHolder == game.Players:GetPlayerFromCharacter(chr) then
								crateHolder = nil
							end
							return
						end

						wasd:Disconnect()
						stu:Destroy()
						nosub:Destroy()
						wa:Destroy()
						ju:Destroy()
						anim:Stop()
						playerWhoclicked.Character.Humanoid.AutoRotate = true

						local anim2 = playerWhoclicked.Character.Humanoid:LoadAnimation(script.HoldCrate)
						anim2:Play()

						crate.Parent = chr
						crateHolder = game.Players:GetPlayerFromCharacter(chr)

						local carrying = Instance.new("BoolValue", chr.Effects)
						carrying.Name = "Carryingg"	

						for i, v in pairs(crate:GetChildren()) do
							if v:IsA("BasePart") then
								v.CanCollide = false
								v.Massless = true
								v.Anchored = false
							end
						end

						crate.Main.TorsoWeld.Part1 = chr.Torso
						crate.Main.PU.Enabled = false
						
						playerWhoclicked:RequestStreamAroundAsync(b.Parent.DropOff.Position)
						game.ReplicatedStorage.placeTarget:FireClient(playerWhoclicked,b.Parent.DropOff,true,false)
						game.ReplicatedStorage.placeTarget:FireClient(playerWhoclicked,crate,false,false)
						
						local weird = false

						local function dropBox()
							if not crate:IsDescendantOf(workspace) then 
								weird = true
								carrying:Destroy()
								return
							end
							
							anim2:Stop()

							for i, v in pairs(crate:GetChildren()) do
								if v:IsA("BasePart") then
									v.CanCollide = true
									v.Massless = false
									v.Anchored = true
								end
							end

							game.ReplicatedStorage.placeTarget:FireClient(playerWhoclicked,crate,true,false)
							game.ReplicatedStorage.placeTarget:FireClient(playerWhoclicked,b.Parent.DropOff,false,false)
							crate.Parent = workspace.Misc
							crate.Main.TorsoWeld.Part1 = nil
							crate.Main.Anchored = true
							crate.Main.CanCollide = true
							crate.Main.PU.Enabled = true
							crateHolder = nil

							local ignore = {game.Workspace.Alive, game.Workspace.Projectiles}
							local ray = Ray.new(playerWhoclicked.Character.HumanoidRootPart.Position, Vector3.new(0,-10000,0))
							local hit, pos = workspace:FindPartOnRayWithIgnoreList(ray, ignore)
							
							if hit then
								crate:SetPrimaryPartCFrame(CFrame.new(pos) * CFrame.new(0,1,0))
							end
						end

						local function Win(winner)
							if PlayerLoop then
								PlayerLoop:Disconnect()
							end
							
							local data = game.ServerStorage.PlayerData[winner.Name]
							
							for i,v in pairs(game.Players:GetPlayers()) do
								game.ReplicatedStorage.MissionText:FireClient(v,true,winner.Character.Effects.DisplayName.Value.. " has secured the crate",true,2,nil,false)
							end
							
							game.ReplicatedStorage.placeTarget:FireClient(playerWhoclicked,b.Parent.DropOff,false,false)
							
							carrying:Destroy()
							crate:Destroy()

							winner.Character.Humanoid.Health = winner.Character.Humanoid.MaxHealth
							winner.Character.Effects.Chakra.Value = winner.Character.Effects.Chakra.MaxValue

							--rewards
							
							if outpost == "Farm" then
								local PitchforkChances
								if data.Talents:FindFirstChild("Farmers Favorite") == nil then
									PitchforkChances = math.random(1,250)
								else
									cash += 500
									exp += 450
									PitchforkChances = math.random(1,80)
								end
								if PitchforkChances == 1 and data.Skills:FindFirstChild("Pitchfork") == nil then
									local newSkill = Instance.new("Folder")
									newSkill.Name = "Pitchfork"
									newSkill.Parent = data.Skills
								end
								coroutine.wrap(function()
									if data:FindFirstChild("LastRankUpValue") and data.LastRankUpValue.Value > 0 then
										data.LastRankUpValue.Value = (data.LastRankUpValue.Value - 600)
										if data.LastRankUpValue.Value < 0 then
											data.LastRankUpValue.Value = 0
										end
									end
								end)
							elseif outpost == "Quarry" then
								if data.Talents:FindFirstChild("Miners Favorite") ~= nil then
									cash += 800
									exp += 750
								end
								coroutine.wrap(function()
									if data:FindFirstChild("LastRankUpValue") and data.LastRankUpValue.Value > 0 then
										data.LastRankUpValue.Value = (data.LastRankUpValue.Value - 900)
										if data.LastRankUpValue.Value < 0 then
											data.LastRankUpValue.Value = 0
										end
									end
								end)
							elseif outpost == "Weapons Factory" then
								if data.Talents:FindFirstChild("Merchants Favorite") ~= nil then
									cash += 1100
									exp += 1050
								end
								coroutine.wrap(function()
									if data:FindFirstChild("LastRankUpValue") and data.LastRankUpValue.Value > 0 then
										data.LastRankUpValue.Value = (data.LastRankUpValue.Value - 1200)
										if data.LastRankUpValue.Value < 0 then
											data.LastRankUpValue.Value = 0
										end
									end
								end)
							end
							
							data.Experience.Value = math.clamp(data.Experience.Value + (exp), 0, 2000)
							data.Currency.Value += cash
							game.ReplicatedStorage.EconomyInfo.Villages[data.Village.Value].Bank.Value += eco
							b.Parent.Active.Value = false
							crateHolder = nil
							webHook:Send(url, outpost.." has completed a crate shipment.")
						end

						local tCon1
						tCon1 = b.Parent.DropOff.Touched:Connect(function(hit)
							if game.Players:GetPlayerFromCharacter(hit.Parent) then
								local char = hit.Parent
								local player = game.Players:GetPlayerFromCharacter(chr)
								if not char:FindFirstChild("Crate") then 
									return 
								end		
								if PlayerLoop then
									PlayerLoop:Disconnect()
								end
								carrying:Destroy()
								Win(player)
							end
						end)

						local dropCon
						dropCon = chr.Effects.ChildAdded:connect(function(child)
							if child.Name == "Ragdolled" then
								carrying:Destroy()
								dropCon:Disconnect()
								dropBox()
							end
						end)

						local deathCon
						deathCon = playerWhoclicked.Character.Humanoid.Died:Connect(function()
							if crateHolder ~= playerWhoclicked then 
								carrying:Destroy()
								deathCon:disconnect()
								return 
							end
							carrying:Destroy()
							deathCon:disconnect()
							dropBox()
						end)

						game.ReplicatedStorage.dropcrate.OnServerEvent:Connect(function(player)
							if player == crateHolder then
								carrying:Destroy()
								dropCon:Disconnect()
								dropBox()
								crateHolder = nil
							end
						end)

						while crate:IsDescendantOf(workspace) do
							wait()
						end
						
						wait(0.1)
						
						if not chr:IsDescendantOf(workspace) then
							weird = true
						else
							anim2:Stop()
						end
					end)
				end
			end)	

			b.Touched:Connect(function(hit)
				if hit.Parent:IsDescendantOf(workspace.Alive) and game.Players:GetPlayerFromCharacter(hit.Parent) and hit.Parent:FindFirstChild("Humanoid") and hit.Parent:FindFirstChildOfClass("Tool") then
					local hitPlayer = game.Players:GetPlayerFromCharacter(hit.Parent)
					local hitPlayerStats = game.ServerStorage.PlayerData:FindFirstChild(hitPlayer)

					local Tool = hit.Parent:FindFirstChildOfClass("Tool")
					if outpostsettings[outpost].allowed[Tool.Name] then
						if b.Parent.Supply.Value >= outpostsettings[outpost].max or b.Parent.Active.Value == true then 
							return 
						end
						b.Parent.Supply.Value += outpostsettings[outpost].allowed[Tool.Name]
						Tool:Destroy()
						return
					end
				end
			end)
		end
	end)
end