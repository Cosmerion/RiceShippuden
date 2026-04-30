local webHook = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
local url = "https://discord.com/api/webhooks/1486355189358399701/k_qae_k_gNB_jS0S6AkkJrLKsbrcBUIgBIQxEj1VQoA3ks4HKzq4dfDTMjK3s0Lq60M9"

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local KOTHFolder = workspace.Missions.KOTH

ReplicatedStorage.KOTHActive.Changed:Connect(function()
	if ReplicatedStorage.KOTHActive.Value == true then
		local EventFinished = false
		local countdown = 900
		
		local TouchLoop = nil
		local TouchEndLoop = nil
		
		local PlayerAddedLoop = nil
		local plrsOnHill = {}
		
		local ticker = tick()
		
		task.spawn(function()
			repeat wait(1)
				if countdown <= 0 then
					break
				end
				countdown -= 1
			until countdown <= 0
			EventFinished = true
		end)
		
		webHook:Send(url,"@here A King Of The Hill Event has begun!")
		
		task.spawn(function()
			PlayerAddedLoop = game.Players.PlayerAdded:Connect(function(playerwhojustjoined)
				if ReplicatedStorage.KOTHActive.Value == true then
					playerwhojustjoined:RequestStreamAroundAsync(KOTHFolder.Marker.Position)
					game.ReplicatedStorage.MissionText:FireClient(playerwhojustjoined,false,"Stand your ground and stay as KOTH for various rewards!",false,nil,false,false)
					game.ReplicatedStorage.MessageText:FireClient(playerwhojustjoined,"A King Of The Hill Event has begun!",2,true)
					game.ReplicatedStorage.placeTarget:FireClient(playerwhojustjoined,KOTHFolder.Marker,true,true)
				end
			end)
		end)

		for _,players in pairs(game.Players:GetPlayers()) do
			players:RequestStreamAroundAsync(KOTHFolder.Marker.Position)
			game.ReplicatedStorage.MissionText:FireClient(players,false,"Stand your ground and stay as KOTH for various rewards!",false,nil,false,false)
			game.ReplicatedStorage.MessageText:FireClient(players,"A King Of The Hill Event has begun!",2,true)
			game.ReplicatedStorage.placeTarget:FireClient(players,KOTHFolder.Marker,true,true)
		end
		
		TouchLoop = workspace.Missions.KOTH.StandPart.Touched:Connect(function(touch)	
			local plr = game.Players:GetPlayerFromCharacter(touch.Parent)
			if plr and not plrsOnHill[plr] and ReplicatedStorage.KOTHActive.Value == true then		
				table.insert(plrsOnHill, plr)
				return
			end
		end)

		TouchEndLoop = workspace.Missions.KOTH.StandPart.TouchEnded:Connect(function(touch)
			local plr = game.Players:GetPlayerFromCharacter(touch.Parent)
			if plr and plrsOnHill[plr] and ReplicatedStorage.KOTHActive.Value == true then	
				table.remove(plrsOnHill, plrsOnHill[plr])
				return
			end
		end)
		
		task.spawn(function()
			repeat wait(1) 
				for i, plrOnHill in pairs(plrsOnHill) do
					if not plrOnHill:FindFirstChild("HillPoints") then
						local hillPoints = Instance.new("IntValue")
						hillPoints.Name = "HillPoints"

						hillPoints.Parent = plrOnHill
					end
					if plrOnHill.Character.Effects:FindFirstChild("Ragdolled") or plrOnHill.Character.Effects:FindFirstChild("Executable") then
						return
					end
					plrOnHill.HillPoints.Value = plrOnHill.HillPoints.Value + 1
				end	
			until EventFinished
		end)
		
		repeat wait() until EventFinished or game.ReplicatedStorage.KOTHActive.Value == false
		
		EventFinished = true
		
		for _,players in pairs(game.Players:GetPlayers()) do
			players:RequestStreamAroundAsync(KOTHFolder.Marker.Position)
			game.ReplicatedStorage.MissionText:FireClient(players,true,"King Of The Hill Event has ended!",true,2)
			game.ReplicatedStorage.placeTarget:FireClient(players,KOTHFolder.Marker,false)
		end
		
		if PlayerAddedLoop then
			PlayerAddedLoop:Disconnect()
		end
		
		if TouchLoop then
			TouchLoop:Disconnect()
		end
		
		if TouchEndLoop then
			TouchEndLoop:Disconnect()
		end

		local winner	
		for i, plr in pairs(game.Players:GetPlayers()) do
			if plr:FindFirstChild("HillPoints") then
				if not winner then 
					winner = plr 
				end
				if plr.HillPoints.Value > winner.HillPoints.Value then
					winner = plr 
				end
			end	
		end
		for i, plr in pairs(game.Players:GetPlayers()) do
			if plr:FindFirstChild("HillPoints") then 
				plr.HillPoints:Destroy() 
			end
		end
		
		if winner then
			local winnerData = game.ServerStorage.PlayerData:FindFirstChild(winner.Name)
			winner.Character.Humanoid.Health = winner.Character.Humanoid.MaxHealth
			winner.Character.Effects.Chakra.Value = winner.Character.Effects.Chakra.MaxValue

			--rewards
			winnerData.Experience.Value = math.clamp(winnerData.Experience.Value + (1500), 0, 2000)
			winnerData.Currency.Value += 2500
			
			if winnerData:FindFirstChild("LastRankUpValue") and winnerData.LastRankUpValue.Value > 0 then
				winnerData.LastRankUpValue.Value = (winnerData.LastRankUpValue.Value - 1200)
				if winnerData.LastRankUpValue.Value < 0 then
					winnerData.LastRankUpValue.Value = 0
				end
			end
		end

		for i, plrOnHill in pairs(plrsOnHill) do
			table.remove(plrsOnHill, plrsOnHill[plrOnHill])
		end
		
		webHook:Send(url,"A King Of The Hill Event has ended.")
	end
end)