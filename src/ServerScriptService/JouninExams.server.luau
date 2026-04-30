local IsJouninExams = game.ReplicatedStorage:WaitForChild("IsJouninExams", 60)
local partySystemFolder = game.ReplicatedStorage:WaitForChild("PartySystem")
local parties = partySystemFolder:WaitForChild("Parties")
if IsJouninExams then
	local Timer = game.ReplicatedStorage:WaitForChild("JouninExamsTimer")
	local ExamStage = game.ReplicatedStorage:WaitForChild("JouninExamsStage")
	local refyet = false
	   
	Timer.Value = 200
	while wait(1) and Timer.Value > 0 do 
		Timer.Value = Timer.Value - 1
		if Timer.Value == 150 and not refyet then
		--[[refyet = true
			for a, player in next, game.Players:GetPlayers() do
				player:LoadCharacter()
			end]] 
		end
	end	
	
	for _, player in next, game.Players:GetPlayers() do
		local data = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
		
		if data and data.Title.Value:match("kage") or data.Title.Value == "Advisor" then
			local spawns =  workspace.PreliminarySpawns:GetChildren()
			player.Character.HumanoidRootPart.CFrame =spawns[math.random(1,#spawns)].CFrame

			if player.Character:FindFirstChild("Effects") then
				local val = Instance.new("BoolValue")
				val.Name = "iFrame"
				val.Parent = player.Character:FindFirstChild("Effects")
				
				local val = Instance.new("BoolValue")
				val.Name = "CantAttack"
				val.Parent = player.Character:FindFirstChild("Effects")
				
				local val = Instance.new("BoolValue")
				val.Name = "NoTools"
				val.Parent = player.Character:FindFirstChild("Effects")
			end
		else
			if data and data:FindFirstChild("InJouninExams") then
				data.InJouninExams.Value = true
			end
			local found = false
			for _,party in next, parties:GetChildren() do		
				local members = party.Members:GetChildren()
				for _,v in next, members do
					if v.Name == player.Name then
						found = true
						break
					end
				end
			end
			if found == false then
				player:Kick("make a party next time")
			end
		end
	end
	--tp them lawl
	local TotalParties = #parties:GetChildren()
	print("Total parties: ".. tostring(TotalParties))
	if TotalParties > 1 then
	--[[	Timer.Value = 60*25
		ExamStage.Value = 1
		local EarthScrolls = math.floor(TotalParties/2)
		local HeavenScrolls = TotalParties - EarthScrolls--]]
		
		local CurrentSpawn = 1
		for i,v in pairs(parties:GetChildren()) do
			local members = v.Members:GetChildren()
		--	local randomMember = game.Players:FindFirstChild(members[math.random(1,#members)].Name)

		--[[	if (math.random(1,2) == 1 or HeavenScrolls == 0) and EarthScrolls > 0 then
				EarthScrolls -= 1 
				game.ServerStorage.Tools["Earth Scroll"]:Clone().Parent = randomMember.Backpack
			elseif HeavenScrolls > 0 then
				HeavenScrolls -= 1
				game.ServerStorage.Tools["Heaven Scroll"]:Clone().Parent = randomMember.Backpack
			end --]]
			
			for _, v in next, members do
				local player = game.Players:FindFirstChild(v.Name)
				if player then
					player.Character.HumanoidRootPart.CFrame = workspace.TODSpawns["TODSpawn" .. CurrentSpawn].CFrame
					--game.ServerStorage.Tools["Search"]:Clone().Parent = player.Backpack
				end
			end
			CurrentSpawn = CurrentSpawn + 1
			if CurrentSpawn > 6 then
				CurrentSpawn = 1
			end
		end
		
		
		local function getRandomPlayer(excep)
			local PlayersList = game.Players:GetPlayers()
			local Player;
			repeat
				Player = PlayersList[math.random(1,#PlayersList)]
			until Player ~= excep
			return Player
		end

		game.Players.PlayerRemoving:Connect(function(player)
		--[[	for _,v in next, player.Backpack:GetChildren() do
				if v:IsA("Tool") and v.Name == "Heaven Scroll" or v.Name == "Earth Scroll" then
					v:Destroy()
					game.ServerStorage.Tools[v.Name]:Clone().Parent = getRandomPlayer(player).Backpack
				end
			end

			for _,v in next, player.Character:GetChildren() do
				if v:IsA("Tool") and v.Name == "Heaven Scroll" or v.Name == "Earth Scroll" then
					v:Destroy()
					game.ServerStorage.Tools[v.Name]:Clone().Parent = getRandomPlayer(player).Backpack
				end
			end--]]
		end)


	--	local successfulSquads = {}
	--	local turnInPart = workspace:FindFirstChild("FODEnd")
	--	game.ReplicatedStorage.placeTarget:FireAllClients(turnInPart, true)
		
		local touchCd = false
	--	local touchCon; touchCon = turnInPart.Touched:Connect(function(hit)
	--		local model = hit.Parent
			local player = game.Players:GetPlayers()
		if player:FindFirstChild("Humanoid") and player and (player:FindFirstChild("Effects") and not player.Effects:FindFirstChild("ChuninExamSpectate")) then
				--if touchCd then return end
				--touchCd = true
				--delay(.25, function()
				--	touchCd = false
				--end)
				--for _, v in next, successfulSquads do
				--	for _, member in next, v:GetChildren() do
				--		if member.Name == player.Name then
				--			return
				--		end
				--	end
				--end
				
			--	local hasScrolls = false
				local success = false
				for _,party in next, parties:GetChildren() do		
					local members = party.Members:GetChildren()
					for _,v in next, members do
						if v.Name == player.Name then
							for _, member in next, members do
								local p = game.Players:FindFirstChild(member.Name)
								if p then
									pcall(function()
										--local hasHeaven = false
										--if p.Backpack:FindFirstChild("Heaven Scroll") or p.Character:FindFirstChild("Heaven Scroll") then
										--	hasHeaven = true
										--end
										
										--local hasEarth = false
										--if p.Backpack:FindFirstChild("Earth Scroll") or p.Character:FindFirstChild("Earth Scroll") then
										--	hasEarth = true
										--end
										--if hasEarth and hasHeaven then
										--	hasScrolls = true
										--end	
									end)
								end
							end
						--	if hasScrolls then								
								for _, member in next, members do
									local p = game.Players:FindFirstChild(member.Name)
									if p then
										pcall(function()
											local spawns =  workspace.PreliminarySpawns:GetChildren()
											p.Character.HumanoidRootPart.CFrame =spawns[math.random(1,#spawns)].CFrame
											
											if p.Character:FindFirstChild("Effects") and not p.Character.Effects:FindFirstChild("ChuninExamSpectate") then
												local val = Instance.new("BoolValue")
												val.Name = "ChuninExamSpectate"
												val.Parent = p.Character:FindFirstChild("Effects")
											end
											
									--		successfulSquads[#successfulSquads+1] = party
											success = true
										end)
									end
								end
						--	end
							break
						end
					end
				end
				if success then
					TotalParties = TotalParties - 1
				end
			end
		--end)

		--check if they have 1 scroll or 2 scrolls
		while wait(1) and Timer.Value > 0 and TotalParties > 0 do
			Timer.Value = Timer.Value - 1
		end
	--	game.ReplicatedStorage.placeTarget:FireAllClients(turnInPart, false)
		ExamStage.Value = 2
		Timer.Value = 120
	--	touchCon:Disconnect()
		while wait(1) and Timer.Value > 0 do
			Timer.Value = Timer.Value - 1
		end
		
		ExamStage.Value = 3
		local ExamStatus = game.ReplicatedStorage.JouninExamStatus
		local Winners = {}
		local Promotions = {}
		local Players = {} 
		
		for _, v in next, workspace.Alive:GetChildren() do
			local player = game.Players:GetPlayerFromCharacter(v)
			if player and v:FindFirstChild("Effects") and v.Effects:FindFirstChild("ChuninExamSpectate") then
				Players[#Players+1] = player
				local Data = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
				if Data and Data:FindFirstChild("ParticipatedInJouninExams") then
					Data.ParticipatedInJouninExams.Value = true
				end
			end
		end
		
--[[	for _, v in next, Players do
			local Data = game.ServerStorage:FindFirstChild(v.Name)
			if Data and Data:FindFirstChild("ParticipatedInPrelims") then
				Data.ParticipatedInPrelims.Value = true
			end
		end]]
		
		local function destroyClones(char)
			if char.Effects:FindFirstChild("Cloned") then
				for i,v in pairs(workspace.Alive:GetChildren()) do
					local effFolder = v:FindFirstChild("Effects")
					if v.Name == char.Name and not game.Players:GetPlayerFromCharacter(v) and effFolder then
						if not effFolder:FindFirstChild("ShadowCloneHits") then
							v:Destroy()
						end
					end
				end
			end
		end 

		
		local OriginalPlayerCount = #Players
		local MatchesPassed = 0
		
		local Ongoing = true
		local PauseTimer = false
		while #Players > 0 or #Winners > 1 do
			if #Players == 0 then
				ExamStatus.Value = "Proceeding to the next round."
				Players = Winners
				Winners = {}
				wait(2)
			else
				MatchesPassed +=1
				local i1 = math.random(1,#Players)
				local player1 = Players[i1]
				table.remove(Players, i1)
				
				if #Players == 0 then
					ExamStatus.Value = player1.Name .. " has gotten a free pass to the next round."
					Winners[#Winners+1] = player1
					if MatchesPassed >= math.floor(OriginalPlayerCount/2) then
						table.insert(Promotions, player1)
					end
					wait(2)
				else		
					local player2;
					if #Players > 0 then
						local i2 =math.random(1,#Players)
						player2 = Players[i2]
						table.remove(Players, i2)

						ExamStatus.Value = player1.Name .. " vs " .. player2.Name
					end
					wait(2)
					if player1 and game.Players:FindFirstChild(player1.Name) then
						if player2 and game.Players:FindFirstChild(player2.Name) then
							local PauseTimer = false
							local character1 = player1.Character
							local character2 = player2.Character
							
							pcall(function()
								character1.HumanoidRootPart.CFrame = workspace.FightSpawn1.CFrame
								character2.HumanoidRootPart.CFrame = workspace.FightSpawn2.CFrame
								
								if character1:FindFirstChild("Effects") then
									for _,v in next, character1.Effects:GetChildren() do
										if v.Name == "ChuninExamSpectate" then
											v:Destroy()
										end
									end
									
									if character1:FindFirstChild("Humanoid") then
										character1.Humanoid.Health = character1.Humanoid.MaxHealth
										
									end
									if character1.Effects:FindFirstChild("Chakra") then
										character1.Effects.Chakra.Value = character1.Effects.Chakra.MaxValue
									end
								end
								if character2:FindFirstChild("Effects") then
									for _,v in next, character2.Effects:GetChildren() do
										if v.Name == "ChuninExamSpectate" then
											v:Destroy()
										end
									end
									
									if character2:FindFirstChild("Humanoid") then
										character2.Humanoid.Health = character2.Humanoid.MaxHealth
									end
									if character2.Effects:FindFirstChild("Chakra") then
										character2.Effects.Chakra.Value = character2.Effects.Chakra.MaxValue
									end
								end
							end)
							Timer.Value = 300
							ExamStatus.SubText.Value = "Begin! <font color = '#FF0000'>" .. Timer.Value .. "</font> seconds left."

							local MatchEnded = false
							local PlayerRemovingCon; PlayerRemovingCon = game.Players.PlayerRemoving:Connect(function(p)
								if p == player1 then
									table.insert(Winners, player1)
									if MatchesPassed >= math.floor(OriginalPlayerCount/2) then
										table.insert(Promotions, player1)
									end
									MatchEnded = true
									PlayerRemovingCon:Disconnect()
									ExamStatus.Value = "Opponent forfeited. " .. player1.Name .. " wins."
								elseif p == player2 then
									table.insert(Winners, player2)
									if MatchesPassed >= math.floor(OriginalPlayerCount/2) then
										table.insert(Promotions, player2)
									end
									MatchEnded = true
									PlayerRemovingCon:Disconnect()
									ExamStatus.Value = "Opponent forfeited. " .. player2.Name .. " wins."
								end
							end)

							local KnockedCon1, KnockedCon2;
							local function onKnocked(child)
								if child.Name == "Executable" then
									local Winner;
									local Parent = child.Parent
									if Parent.Parent == character1 then
										Winner = player2
									else
										Winner = player1
									end
									Winners[#Winners+1] = Winner
									if MatchesPassed >= math.floor(OriginalPlayerCount/2) then
										table.insert(Promotions, Winner)
									end

									KnockedCon1:Disconnect()
									KnockedCon2:Disconnect()
									
									PauseTimer = true
									ExamStatus.Value = Winner.Name .. " has won."
									ExamStatus.SubText.Value = "You may choose to end your opponent."
									wait(8)
									MatchEnded = true
									
									pcall(function()
										if Parent then
											if Parent:FindFirstChild("Ragdolled") then
												Parent.Ragdolled.Parent = nil
											end
											if child then 
												child.Parent = nil
											end
										end
									
										if character1 and character1:FindFirstChild("Effects") then
											local val = Instance.new("BoolValue")
											val.Name = "ChuninExamSpectate"
											val.Parent = character1:FindFirstChild("Effects")
										end
										if character2 and character2:FindFirstChild("Effects") then
											local val = Instance.new("BoolValue")
											val.Name = "ChuninExamSpectate"
											val.Parent = character2:FindFirstChild("Effects")
										end
									end)	
								end
							end

							KnockedCon1 = character1.Effects.ChildAdded:Connect(onKnocked)
							KnockedCon2 = character2.Effects.ChildAdded:Connect(onKnocked)
							repeat wait(1) 
								Timer.Value = Timer.Value - 1
								
								if PauseTimer == false then
									ExamStatus.SubText.Value = "Begin! <font color = '#FF0000'>" .. Timer.Value .. "</font> seconds left."
								end	
							until MatchEnded or Timer.Value <= 0
							if Timer.Value == 0 and PauseTimer == false then
								ExamStatus.SubText.Value = "Both participants lost as they ran out of time."
							end
							
							KnockedCon1:Disconnect()
							KnockedCon2:Disconnect()
							PlayerRemovingCon:Disconnect()

							local spawns =  workspace.PreliminarySpawns:GetChildren()
							pcall(function()
								if character1 then
									character1.HumanoidRootPart.CFrame =spawns[math.random(1,#spawns)].CFrame
									destroyClones(character1)
								end	
							end)
							pcall(function()
								if character2 then
									character2.HumanoidRootPart.CFrame =spawns[math.random(1,#spawns)].CFrame
									destroyClones(character2)
								end
							end)
						elseif player1 and player1 and game.Players:FindFirstChild(player1.Name) then
							-- free pass
							ExamStatus.Value = "Opponent not found. " .. player1.Name .. " gets a free pass to the next round."
							Winners[#Winners+1] = player1	
							if MatchesPassed >= math.floor(OriginalPlayerCount/2) then
								table.insert(Promotions, player1)
							end
						end
					elseif player2 and game.Players:FindFirstChild(player2.Name) then
						-- free pass
						ExamStatus.Value = "Opponent not found. " .. player2.Name .. " gets a free pass to the next round."
						Winners[#Winners+1] = player2	
						if MatchesPassed >= math.floor(OriginalPlayerCount/2) then
							table.insert(Promotions, player2)
						end
					end
					wait(4)
				end
			end
		end
		ExamStatus.Value = "The exams have ended!"
		ExamStatus.SubText.Value = "The promotions will be revealed soon."
		
		wait(15)
		ExamStatus.SubText.Value = ""
		for _, v in next, Promotions do
			local data = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
			if v and data and data.Title.Value ~= "Jounin" then
				ExamStatus.Value = v.Name .. " has been promoted to Jounin!"
				if data.Title.Value == "Special Jounin" then
					data.Title.Value = "Jounin"
				end
				wait(5)
			end
		end
		
		ExamStatus.Value = "Congratulations to those promoted!"
		ExamStatus.SubText.Value = "Teleporting back..."
		
		
		local TeleportService = game:GetService("TeleportService")
		
		for _,player in next, game.Players:GetPlayers() do
		--[[local stat = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
			if stat then
				stat.InCombat.Value = false
				stat.InChuninExams.Value = false
			end]]
			
			coroutine.wrap(function()
				local char = player.Character
				if char and char:FindFirstChild("Effects") then
					if char.Effects:FindFirstChild("Combat") then
						char.Effects.Combat:Destroy()
						game.ServerStorage.PlayerData[player.Name].InCombat.Value = false
						game.ServerStorage.PlayerData[player.Name].InChuninExams.Value = false
					end
				end
				wait(2)
				TeleportService:Teleport(16286079166, player)
			end)()
		end
	else
		for _,v in next, game.Players:GetPlayers() do
			v:Kick("not enough squads")
		end
	end
else
	script.Disabled = true
	script:Destroy()
end