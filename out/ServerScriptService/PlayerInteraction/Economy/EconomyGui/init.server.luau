if game.StarterGui:FindFirstChild("EconomyGui") then
	game.StarterGui.EconomyGui.Parent = script
end
wait(3)
local serverFunctions = require(game.ServerScriptService.Functions)
local webHook = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
local webhookUrl = ""
local researchUrl = ""

local VillageColors = {
	["Clans"] = {}, 
	["Villages"] = {
		["Leaf"] = BrickColor.new(Color3.fromRGB(216, 46, 46)), 
		["Sand"] = BrickColor.new(Color3.fromRGB(85, 170, 0)), 
		["Mist"] = BrickColor.new(Color3.fromRGB(51, 129, 255)), 
		["Whirlpool"] = BrickColor.new(Color3.fromRGB(255, 151, 46)), 
		["Cloud"] = BrickColor.new(Color3.fromRGB(255, 213, 61)), 
		["Stone"] = BrickColor.new(Color3.fromRGB(150, 63, 63)), 		
		["Sound"] = BrickColor.new(Color3.fromRGB(184, 170, 255)), 
		["Akatsuki"] = BrickColor.new(Color3.fromRGB(200, 0, 0)), 
		["Rogue"] = BrickColor.new(Color3.fromRGB(0, 0, 0))
	}
}

local function swi(a,b,c,d)
	local g = game:GetService("HttpService"):JSONDecode(a.Parent.Warred.Value)
	if g[b] then return end
	if d == "Neutral" then
		local g = game:GetService("HttpService"):JSONDecode(a.Parent.Allies.Value)
		g[b] = nil
		a.Parent.Allies.Value = game:GetService("HttpService"):JSONEncode(g)
		local g = game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[b].Allies.Value)
		g[a.Parent.Name] = nil
		game.ReplicatedStorage.EconomyInfo.Villages[b].Allies.Value = game:GetService("HttpService"):JSONEncode(g)	
		local g = game:GetService("HttpService"):JSONDecode(a.Parent.Enemies.Value)
		g[b] = false
		a.Parent.Enemies.Value = game:GetService("HttpService"):JSONEncode(g)
		return
	end
	local g = game:GetService("HttpService"):JSONDecode(a.Parent.Enemies.Value)
	local x = game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[b].Enemies.Value)
	if (g[b] == true or x[a.Parent.Name] == true) and a.Name == "Allies" then return end
	local g = game:GetService("HttpService"):JSONDecode(a.Value)
	g[b] = c
	a.Value = game:GetService("HttpService"):JSONEncode(g)
	print(5)
	if a.Name == "Enemies" or a.Name == "Warred" then
		local g = game:GetService("HttpService"):JSONDecode(a.Parent.Allies.Value)
		g[b] = nil
		a.Parent.Allies.Value = game:GetService("HttpService"):JSONEncode(g)
		local g = game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[b].Allies.Value)
		g[a.Parent.Name] = nil
		game.ReplicatedStorage.EconomyInfo.Villages[b].Allies.Value = game:GetService("HttpService"):JSONEncode(g)	
		local g = game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[b].Enemies.Value)
		g[a.Parent.Name] = true
		game.ReplicatedStorage.EconomyInfo.Villages[b].Enemies.Value = game:GetService("HttpService"):JSONEncode(g)	
	end	
	if a.Name == "Warred" then
		local g = game:GetService("HttpService"):JSONDecode(a.Parent.Enemies.Value)
		g[b] = true
		a.Parent.Enemies.Value = game:GetService("HttpService"):JSONEncode(g)
		local g = game:GetService("HttpService"):JSONDecode(a.Parent.Warred.Value)
		g[b] = 1
		a.Parent.Warred.Value = game:GetService("HttpService"):JSONEncode(g)
		local g = game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[b].Enemies.Value)
		g[a.Parent.Name] = true
		game.ReplicatedStorage.EconomyInfo.Villages[b].Enemies.Value = game:GetService("HttpService"):JSONEncode(g)	
		local g = game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[b].Warred.Value)
		g[a.Parent.Name] = 1
		game.ReplicatedStorage.EconomyInfo.Villages[b].Warred.Value = game:GetService("HttpService"):JSONEncode(g)	
	end
end

local maxAnbu, ecoMissionCD = 5, (60 * 60 * 6) -- 6 hours
local fakeNames = {
	"Jimmy",
	"Sally",
	"Carter",
	"Amy",
	"Nathen",
	"Crystal",
	"Justin",
	"Beatrice"
}
script.GiveGui.Event:Connect(function(player,village,blah)
	local economyInfo = game.ReplicatedStorage.EconomyInfo.Villages:FindFirstChild(village)
	if not economyInfo then
		return
	end
	local newGui = nil
	if blah == true then
		newGui = script.EconomyGui1:Clone()
	elseif blah == nil then
		newGui = script.EconomyGui:Clone()
	end
	newGui.Handler.Village.Value = village
	newGui.Parent = player.PlayerGui
	newGui.Handler.ChangeTax.OnServerEvent:Connect(function(firingPlayer,taxType,newValue)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		local taxValue = economyInfo:FindFirstChild(taxType.. "Tax")
		if not taxValue then
			return
		end
		local newValue = math.floor(math.clamp(newValue,0,200))
		if taxType == "Mission" and newValue > 100 then
			newValue = 100
		end
		taxValue.Value = newValue
	end)
	newGui.Handler.BuyStock.OnServerEvent:Connect(function(firingPlayer,itemName,amount)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		local itemValue = economyInfo.Items:FindFirstChild(itemName)
		if not itemValue then
			return
		end
		local kagePrice = itemValue:FindFirstChild("KagePrice")
		if not kagePrice then
			return
		end
		amount = math.floor(math.clamp(amount,1,100))
		local costToBuy = kagePrice.Value * amount
		if economyInfo.Bank.Value < costToBuy then
			return
		end
		economyInfo.Bank.Value = economyInfo.Bank.Value - costToBuy
		itemValue.Value = itemValue.Value + amount
	end)
	newGui.Handler.GetVillagers.OnServerInvoke = function(firingPlayer,sVillage,...)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		local villagers = {}
		for i,v in pairs(game.Players:GetPlayers()) do
			--if v.Name ~= firingPlayer.Name then
			local pStats = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
			sVillage = sVillage or village

			local inVillage = (pStats and pStats:FindFirstChild("Village") and pStats.Village.Value == sVillage)
			local isRogued = (pStats and pStats:FindFirstChild("Village") and pStats.Village.Value == "Rogue" and pStats.HeadbandVillage.Value == sVillage)
			local inOtherVillage = (pStats and pStats:FindFirstChild("Village"))-- and pStats.HeadbandVillage.Value ~= sVillage)

			local args = {...} or {}
			if #args == 0 then
				args = nil
			end
			if args then
				local other = args[1] == "Other"

				if other and inOtherVillage or (game:GetService("RunService"):IsStudio() and other) then
					table.insert(villagers,{PlayerName = v.Name})
				else
					for i, sTitle in pairs(args) do
						if pStats.Title.Value:lower():match(sTitle:lower()) and (inVillage or isRogued) then
							print(pStats.Title.Value)
							table.insert(villagers,{PlayerName = v.Name})
						end
					end
				end
			else
				table.insert(villagers,{PlayerName = v.Name})
			end
		end
		return villagers
	end
	newGui.Handler.GetPlrStats.OnServerInvoke = function(firingPlayer,playerToGet)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		local allowedStats = {
			["PaidToEco"] = true,
		}
		local pStats = game.ServerStorage.PlayerData:FindFirstChild(playerToGet.Name)
		if pStats then
			local toReturn = {}
			for i,v in pairs(allowedStats) do
				local foundStat = pStats:FindFirstChild(i)
				if foundStat then
					toReturn[i] = foundStat.Value
				end
			end
			return toReturn
		end
		return
	end
	newGui.Handler.RogueVillager.OnServerEvent:Connect(function(firingPlayer,playerToRogue,a)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		if a == false then
			local pStats = game.ServerStorage.PlayerData:FindFirstChild(playerToRogue.Name)
			if pStats.Village.Value == village then
				pStats.Village.Value = "Rogue"
				pStats.Title.Value = "Rogue"
				pStats.Anbu.Value = false
			end
		elseif a then
			local fStats = game.ServerStorage.PlayerData:FindFirstChild(firingPlayer.Name)
			local pStats = game.ServerStorage.PlayerData:FindFirstChild(playerToRogue.Name)
			if not pStats or not fStats then return end
			if not fStats.Village.Value == pStats.HeadbandVillage.Value then return end
			if (firingPlayer.Character.HumanoidRootPart.Position - playerToRogue.Character.HumanoidRootPart.Position).Magnitude > 100 then return end
			local am = 10000 + (pStats.Rank.Value * 500)
			if economyInfo.Bank.Value >= (am) and not playerToRogue:FindFirstChild("WFA") then
				local waiting = Instance.new("Folder",playerToRogue)
				waiting.Name = "WFA"
				local msg = "Would you like to return to " .. firingPlayer.Name .. "\'s village?"
				local result = game.ReplicatedStorage.Remotes.YesNoPrompt:InvokeClient(playerToRogue,msg)
				if result == true then
					economyInfo.Bank.Value -= am
					pStats.Village.Value = pStats.HeadbandVillage.Value
					pStats.Title.Value = "Academy Student"
					waiting:Destroy()
				elseif result == false then
					waiting:Destroy()
				end
			end
		end
	end)
	local defaultTitles = {}
	local customPrice = script.EconomyGui.Handler.TitlePrices.Custom.Value
	for i,v in pairs(script.EconomyGui.Handler.TitlePrices:GetChildren()) do
		if v.Name ~= "Custom" then
			defaultTitles[v.Name] = v.Value
		end
	end
	newGui.Handler.ChangeTitle.OnServerEvent:Connect(function(firingPlayer,playerToChange,newTitle)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		local pStats = game.ServerStorage.PlayerData:FindFirstChild(playerToChange.Name)
		if pStats.Village.Value == village then
			local price = defaultTitles[newTitle]
			if not price then
				local filtered = game:GetService("TextService"):FilterStringAsync(newTitle, player.UserId)
				newTitle = filtered:GetNonChatStringForBroadcastAsync()
				price = customPrice
			end
			if economyInfo.Bank.Value < price then
				return
			end
			if newTitle == "Academy Student" or (newTitle == "Genin" 
				and pStats.Title.Value == "Academy Student" and pStats.Rank.Value >= 5) 
				or (newTitle == "Chunin" and pStats.Title.Value == "Genin" and pStats.Rank.Value >= 8) 
				or (newTitle == "Special Jounin" and pStats.Title.Value == "Chunin" and pStats.Rank.Value >= 14) 
				or (newTitle == "Jounin" and pStats.Title.Value == "Special Jounin" and pStats.Rank.Value >= 20)  then
				--
				if newTitle == "Chunin" and pStats.ParticipatedInPrelims.Value then
					price = 1000
				end
				if newTitle == "Jounin" and pStats.ParticipatedInJouninExams.Value then
					--price = 5000
				end
				economyInfo.Bank.Value = economyInfo.Bank.Value - price
				pStats.Title.Value = newTitle
			end
		end
	end)
	newGui.Handler.CheckTitle.OnServerInvoke = function(firingPlayer,titleToCheck)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		local filtered = game:GetService("TextService"):FilterStringAsync(titleToCheck, player.UserId)
		local newTitle = filtered:GetNonChatStringForBroadcastAsync()

		if newTitle == titleToCheck then
			return true
		end

		return false
	end
	newGui.Handler.EvaluateTitle.OnServerInvoke = function(firingPlayer,playerToCheck)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		local title = serverFunctions.GetStat(playerToCheck, "Title").Value
		local titleval = 1

		if title == "Rogue" then
			titleval = 0
		elseif title == "Genin" then
			titleval = 2
		elseif title == "Chunin" then
			titleval = 3
		elseif title == "Special Jounin" then
			titleval = 4
		elseif title == "Jounin" then
			titleval = 5
		end

		return titleval
	end
	newGui.Handler.CheckIfParticipatedInChuninExams.OnServerInvoke = function(firingPlayer, playerToCheck)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		return serverFunctions.GetStat(playerToCheck, "ParticipatedInPrelims").Value
	end
	newGui.Handler.CheckIfParticipatedInJouninExams.OnServerInvoke = function(firingPlayer, playerToCheck)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		return serverFunctions.GetStat(playerToCheck, "ParticipatedInJouninExams").Value
	end
	newGui.Handler.CheckRank.OnServerInvoke = function(firingPlayer, playerToCheck)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		return serverFunctions.GetStat(playerToCheck, "Rank").Value
	end
	local anbuPrice = script.EconomyGui.Handler.AnbuPrice.Value
	newGui.Handler.ChangeAnbu.OnServerEvent:Connect(function(firingPlayer,playerToChange,anbuState)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		local pStats = game.ServerStorage.PlayerData:FindFirstChild(playerToChange.Name)
		if pStats.Village.Value == village then
			if anbuState == true and pStats.Title.Value ~= "Genin" and pStats.Title.Value ~= "Academy Student" and not string.find(pStats.Title.Value, "kage") then
				if economyInfo.Bank.Value < anbuPrice and economyInfo.Anbu.Value < maxAnbu then
					return
				end
				economyInfo.Anbu.Value = economyInfo.Anbu.Value + 1
				economyInfo.Bank.Value = economyInfo.Bank.Value - anbuPrice
				pStats.Anbu.Value = anbuState
			end
		end
	end)
	local miningLevelPrice = script.EconomyGui.Handler.MineLevelPrice.Value + (economyInfo.MineLevel.Value * 500)
	newGui.Handler.UpgradeMineLevel.OnServerEvent:Connect(function(firingPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("exploiterrerre!?!?!?!")
			return
		end
		if economyInfo.Bank.Value < miningLevelPrice then
			return
		end
		if economyInfo.MineLevel.Value >= 3 then
			return
		end
		economyInfo.MineLevel.Value = economyInfo.MineLevel.Value + 1
		economyInfo.Bank.Value = economyInfo.Bank.Value - miningLevelPrice
	end)
	newGui.Handler.VillageTem.OnServerEvent:Connect(function(firingPlayer,Thing5,Thing9)
		if firingPlayer ~= player then
			firingPlayer:Kick("a")
			return
		end
		if Thing9 == "Rogue" then return end
		if village ~= Thing9 and Thing5 ~= "Neutral" then
			swi(game.ReplicatedStorage.EconomyInfo.Villages[village][Thing5],Thing9,true)
		elseif village ~= Thing9 then	
			swi(game.ReplicatedStorage.EconomyInfo.Villages[village]["Allies"],Thing9,true,"Neutral")
		end
	end)

	newGui.Handler.MigrateReq.OnServerEvent:Connect(function(firingPlayer, selectedPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("a")
			return
		end
		if selectedPlayer == nil then return end
		local fStats = game.ServerStorage.PlayerData:FindFirstChild(firingPlayer.Name)
		local pStats = game.ServerStorage.PlayerData:FindFirstChild(selectedPlayer.Name)
		if not pStats or not fStats then return end
		if fStats.Village.Value == pStats.HeadbandVillage.Value then return end
		if (firingPlayer.Character.HumanoidRootPart.Position - selectedPlayer.Character.HumanoidRootPart.Position).Magnitude > 100 then return end

		local am = 10000 + (pStats.Rank.Value * 500)

		if economyInfo.Bank.Value >= (am) and not selectedPlayer:FindFirstChild("WFA") then
			local waiting = Instance.new("Folder",selectedPlayer)
			waiting.Name = "WFA"
			local msg = "Would you like to migrate to " .. firingPlayer.Name .. "\'s village?"
			local result = game.ReplicatedStorage.Remotes.YesNoPrompt:InvokeClient(selectedPlayer,msg)
			if result == true then
				economyInfo.Bank.Value -= am
				pStats.Village.Value = fStats.Village.Value
				pStats.HeadbandVillage.Value = fStats.HeadbandVillage.Value
				pStats.Title.Value = "Academy Student"
				waiting:Destroy()
			elseif result == false then
				waiting:Destroy()
			end
		end
	end)

	newGui.Handler.AnbuHitReq.OnServerEvent:connect(function(firingPlayer, selectedPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("a")
			return
		end

		if selectedPlayer == nil then return end
		local fStats = game.ServerStorage.PlayerData:FindFirstChild(firingPlayer.Name)
		local pStats = game.ServerStorage.PlayerData:FindFirstChild(selectedPlayer.Name)
		if not pStats or not fStats then return end

		local pCharacter = selectedPlayer.Character
		if not pCharacter then return end

		if pCharacter:FindFirstChild("Effects") and pCharacter.Effects:FindFirstChild("Carried") then return end
		if pCharacter:FindFirstChild("Effects") and pCharacter.Effects:FindFirstChild("Executable") then return end	
		if pCharacter.Humanoid.Health <= pCharacter.Humanoid.MaxHealth/2 then return end
		if fStats.Village.Value == pStats.HeadbandVillage.Value and not game:GetService("RunService"):IsStudio() then return end
		if game.ServerScriptService:FindFirstChild(fStats.HeadbandVillage.Value .. "AnbuHit") then return end
		if economyInfo.AnbuHitStatus.Value == "In Progress" then warn("Anbu Hit already in progress") return end
		local title = pStats.Title.Value
		local titleval = 1

		if title == "Rogue" then
			titleval = 0
		elseif title == "Chunin" then
			titleval = 3
		elseif title == "Special Jounin" then
			titleval = 4
		elseif title == "Jounin" then
			titleval = 5
		elseif title:lower():match("kage") then
			titleval = 6
		end

		local cds = game.HttpService:JSONDecode(economyInfo.Cooldowns.Value)
		local offCD = false
		if not cds['AnbuHit'] then
			offCD = true
		end
		if cds['AnbuHit'] and (tick() - cds["AnbuHit"]) > 172800 then
			offCD = true
		end


		local startPrice = 13500
		if titleval == 0 then
			startPrice = 3500
		end

		local am = math.floor(startPrice + (pStats.Rank.Value * 500) + (titleval * 1333))
		if economyInfo.Bank.Value >= (am) and not firingPlayer:FindFirstChild("WFA") and offCD then
			local waiting = Instance.new("Folder",firingPlayer)
			waiting.Name = "WFA"

			local msg = "Are you sure?"
			local result = game.ReplicatedStorage.Remotes.YesNoPrompt:InvokeClient(firingPlayer,msg)
			if result == true then				
				while not selectedPlayer.Character do wait() end

				local msg = firingPlayer.Name .. " (" .. fStats.HeadbandVillage.Value .. ") " .. "has started an anbu hunt on " .. selectedPlayer.Name .. "."
				webHook:Send(webhookUrl, msg, "Anbu Hits Webhook")

				cds["AnbuHit"] = tick()
				economyInfo.Cooldowns.Value = game.HttpService:JSONEncode(cds)

				game.CollectionService:AddTag(selectedPlayer, "BeingHunted")

				economyInfo.AnbuHitStatus.Value = "In Progress"
				economyInfo.Bank.Value -= am
				waiting:Destroy()

				local bE = Instance.new("StringValue",selectedPlayer.Character)
				bE.Name = "BeingHunted"
				bE.Value = fStats.Village.Value

				spawn(function()
					wait(600)
					bE:Destroy()
					if game.CollectionService:HasTag(selectedPlayer, "BeingHunted") then
						game.CollectionService:RemoveTag(selectedPlayer, "BeingHunted")
					end
				end)

				local AB = script.AnbuHit:Clone()
				AB.User.Value = firingPlayer.Name
				AB.Info.Value = economyInfo
				AB.Op.Value = selectedPlayer.Name
				AB.Name = fStats.HeadbandVillage.Value .. "AnbuHit"
				AB.Parent = game.ServerScriptService
				AB.Disabled = false

			elseif result == false then
				waiting:Destroy()
			end
		else
			if not offCD and not firingPlayer:FindFirstChild("WFA") then
				local length = 2
				game.ReplicatedStorage.Remotes.PersonalAlert:FireClient(firingPlayer, "On Cooldown", length)

				local waiting = Instance.new("Folder",firingPlayer)
				waiting.Name = "WFA"
				game.Debris:AddItem(waiting, length)
			end
		end
	end)

	-- Scroll Research

	newGui.Handler.ResearchReq.OnServerEvent:connect(function(firingPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("a")
			return
		end

		local fStats = game.ServerStorage.PlayerData:FindFirstChild(firingPlayer.Name)
		if not fStats then return end
		if game.ReplicatedStorage.ResearchActive.Value == true then warn("Research already in progress") return end

		local cds = game.HttpService:JSONDecode(economyInfo.Cooldowns.Value)
		local offCD = false
		if not cds['ScrollResearch'] then
			offCD = true
		end
		if cds['ScrollResearch'] and (tick() - cds["ScrollResearch"]) > 172800 then
			offCD = true
		end

		local startPrice = 25000
		local tweenInfo = TweenInfo.new(1,Enum.EasingStyle.Quint,Enum.EasingDirection.Out)
		
		local erMes = newGui.Main["Scroll Research"].Main.Action.Error
		erMes.Text = ""
		if economyInfo.Bank.Value >= (startPrice) and offCD then
			game.ReplicatedStorage.ResearchActive.Value = true
			economyInfo.Bank.Value -= startPrice
			cds["ScrollResearch"] = tick()
			economyInfo.Cooldowns.Value = game.HttpService:JSONEncode(cds)

			local villageThatStartedEvent = fStats.Village.Value
			if game.ReplicatedStorage.ResearchActive.Value == true then
				webHook:Send(researchUrl, "@here The "..villageThatStartedEvent.." Village has started a scroll research.")

				local Scroll = script.Scroll:Clone()
				Scroll.Parent = workspace.Misc
				
				local isGettingCharged = false
				local ResearchScore = game.ReplicatedStorage:WaitForChild("ResearchScore",30)
				local completed = false

				local countdown = 1200
				spawn(function()
					repeat wait(1)
						if countdown <= 0 then
							break
						end
						countdown -= 1
					until countdown <= 0 or completed
					game.ReplicatedStorage.ResearchActive.Value = false
					for i,v in pairs(game.Players:GetPlayers()) do
						local PlayerGui = v.PlayerGui
						if PlayerGui:FindFirstChild("ResearchBar") then
							PlayerGui.ResearchBar:Destroy()
						end
						game.ReplicatedStorage.Countdown:FireClient(v,false)
						game.ReplicatedStorage.MissionText:FireClient(v,false,"SCROLL RESEARCH EVENT",true)
						Scroll:Destroy()
						game.ReplicatedStorage.placeTarget:FireClient(v, workspace.Missions.Research.StandPart, false, false)
					end
				end)
				
				local PlayerAdded
				spawn(function()
					PlayerAdded = game.Players.PlayerAdded:Connect(function(playerthatjoined)
						if game.ReplicatedStorage.ResearchActive.Value == true then
							game.ReplicatedStorage.MissionText:FireClient(playerthatjoined,false,"SCROLL RESEARCH EVENT",false)
							game.ReplicatedStorage.Countdown:FireClient(playerthatjoined,true,countdown)
							playerthatjoined:RequestStreamAroundAsync(workspace.Missions.Research.StandPart.Position)
							game.ReplicatedStorage.placeTarget:FireClient(playerthatjoined, workspace.Missions.Research.StandPart, true, true)

							local ResearchBar = script.ResearchBar:Clone()
							ResearchBar.Parent = playerthatjoined:WaitForChild("PlayerGui",30) 
							ResearchBar.Frame.Background.Filler.BackgroundColor = VillageColors.Villages[villageThatStartedEvent] or Color3.fromRGB(0, 255, 0)
							ResearchBar.Frame.Background.Filler:TweenSize(UDim2.new(ResearchScore.Value / 500, 0, 1, 0), "Out", "Quad", 1, true)
						end
					end)
				end)

				for i,v in pairs(game.Players:GetPlayers()) do
					local PlayerGui = v.PlayerGui
					game.ReplicatedStorage.MissionText:FireClient(v,false,"SCROLL RESEARCH EVENT",false)
					game.ReplicatedStorage.Countdown:FireClient(v,true,countdown)
					v:RequestStreamAroundAsync(workspace.Missions.Research.StandPart.Position)
					game.ReplicatedStorage.placeTarget:FireClient(v, workspace.Missions.Research.StandPart, true, true)

					local ResearchBar = script.ResearchBar:Clone()
					ResearchBar.Parent = v:WaitForChild("PlayerGui",30) 
					ResearchBar.Frame.Background.Filler.BackgroundColor = VillageColors.Villages[villageThatStartedEvent] or Color3.fromRGB(0, 255, 0)
					ResearchBar.Frame.Background.Filler:TweenSize(UDim2.new(ResearchScore.Value / 500, 0, 1, 0), "Out", "Quad", 1, true)
				end
				
				task.spawn(function()
					ResearchScore:GetPropertyChangedSignal("Value"):Connect(function()
						for i,v in pairs(game.Players:GetPlayers()) do
							local PlayerGui = v.PlayerGui
							local ResearchBar = PlayerGui:FindFirstChild("ResearchBar")
							if ResearchBar ~= nil and ResearchBar:FindFirstChild("Frame"):FindFirstChild("Background"):FindFirstChild("Filler") ~= nil then
								local tween = game:GetService("TweenService"):Create(ResearchBar.Frame.Background.Filler,tweenInfo,{Size = UDim2.new(ResearchScore.Value / 500, 0, 1, 0)})
								tween:Play()
							end
						end
					end)
				end)
			
				workspace.Missions.Research.StandPart.Touched:Connect(function(hit)
					if game.Players:GetPlayerFromCharacter(hit.Parent) then
						local plr = game.Players:GetPlayerFromCharacter(hit.Parent)
						local plrData = game.ServerStorage.PlayerData:FindFirstChild(plr.Name)
						if hit.Parent.Humanoid.Health > 0 and hit.Parent.Effects:FindFirstChild("isTouchingPart") == nil and not isGettingCharged and plrData.Village.Value == villageThatStartedEvent then
							isGettingCharged = true

							local isTouchingPart = Instance.new("BoolValue",plr.Character.Effects)
							isTouchingPart.Name = "isTouchingPart"
							isTouchingPart.Value = true

							repeat wait(0.01)
								if ResearchScore.Value >= 500 then 
									return
								end
								ResearchScore.Value += 0.03
							until not plr.Character.Effects:FindFirstChild("isTouchingPart") or ResearchScore.Value >= 500 or plr.Character.Humanoid.Health <= 0

							if ResearchScore.Value >= 500 and not completed then
								if PlayerAdded then
									PlayerAdded:Disconnect()
								end
								
								completed = true

								local RandomPercentage = math.random(1, 150)
								local Scroll = "Common Scroll"

								if RandomPercentage <= 75 then
									Scroll = "Uncommon Scroll"
								elseif RandomPercentage <= 100 then
									Scroll = "Rare Scroll"
								end

								local winner
								for i,v in pairs(game.Players:GetPlayers()) do
									local Data = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
									if v.Character.Effects:FindFirstChild("isTouchingPart") and Data.Village.Value == villageThatStartedEvent then
										winner = v
									end
								end

								local s = game.ServerStorage.Tools[Scroll]:Clone()
								s.Parent = winner.Backpack
								webHook:Send(webhookUrl, villageThatStartedEvent.." has obtained a ".. Scroll.. " from the research event.")		
							end
							return
						end
						workspace.Missions.Research.StandPart.TouchEnded:Connect(function()
							if game.Players:GetPlayerFromCharacter(hit.Parent) then
								if hit.Parent.Effects:FindFirstChild("isTouchingPart") then
									local plr = game.Players:GetPlayerFromCharacter(hit.Parent)
									game.Debris:AddItem(plr.Character.Effects:FindFirstChild("isTouchingPart"),1)
									isGettingCharged = false
								end
							end
						end)
					end
				end)
			end
		else
			if not offCD and not firingPlayer:FindFirstChild("WFA") then
				local length = 2
				game.ReplicatedStorage.Remotes.PersonalAlert:FireClient(firingPlayer, "On Cooldown", length)

				local waiting = Instance.new("Folder",firingPlayer)
				waiting.Name = "WFA"
				game.Debris:AddItem(waiting, length)
			end
		end
	end)

	-- jounin exams

	local ExamParty = {}

	local agreedvillages = {}

	table.insert(agreedvillages,1,village)

	newGui.SendJouninExamsRequest.OnServerInvoke = function(firingPlayer, vil)
		if firingPlayer ~= player then
			firingPlayer:Kick("a")
		end
		for _,v in next, game.Players:GetPlayers() do
			local title, village = serverFunctions.GetStat(v,"Title"), serverFunctions.GetStat(v,"Village")
			if (title and (title.Value:match("kage") or title.Value:match("Advisor"))) and (village and village.Value == vil) then
				local result = game.ReplicatedStorage.Remotes.YesNoPrompt:InvokeClient(v,"Would you like to join " .. firingPlayer.Name .. "\'s Jounin Exams?")
				if result == true then
					table.insert(agreedvillages,1,vil)
				end
				return result
			end
		end
		return false		
	end

	newGui.SendJouninExamsRequest1.OnServerInvoke = function(firingPlayer, vil)
		if firingPlayer ~= player then
			firingPlayer:Kick("a")
		end
		vil = game.Players[vil]
		local title = serverFunctions.GetStat(vil,"Title")
		if (title and not title.Value:match("kage") and title.Value == "Special Jounin") then
			local result = game.ReplicatedStorage.Remotes.YesNoPrompt:InvokeClient(vil,"Would you like to join " .. firingPlayer.Name .. "\'s Jounin Exams?")
			for i,v in pairs(ExamParty) do
				if v == vil then
					result = false
				end
			end
			if result == true then
				--table.insert(ExamParty,1,vil)
				ExamParty[#ExamParty+1] = vil
				return result
			end
		end
		return false		
	end

	local number 
	if game.PlaceId == 12426780027 then
		number = 0
	else
		number = 8
	end
	local BeganExam = false
	newGui.Handler.BeginJouninExam.OnServerEvent:Connect(function(firingPlayer, people)
		if firingPlayer ~= player then
			firingPlayer:Kick("ape")
			return
		end
		local stat = game.ServerStorage.PlayerData:FindFirstChild(firingPlayer.Name)
		if not stat then return end
		if #ExamParty < 0 then return end
		if BeganExam then return end

		local PlaceId = 7028856383
		local code = game:GetService("TeleportService"):ReserveServer(PlaceId)
		local ogvilla = stat.Village.Value
		if game.ReplicatedStorage.EconomyInfo.Villages[ogvilla].Bank.Value > 6000 then
			--game.ReplicatedStorage.EconomyInfo.Villages[ogvilla].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[ogvilla].Bank.Value - 6000
		else
			return
		end	
		BeganExam = true

		for i,v in pairs(game.Players:GetPlayers()) do
			local stats = game.ServerStorage.PlayerData[v.Name]
			local isallowed = true
			for a,b in pairs(agreedvillages) do
				if b == stats.Village.Value then
					print("isallowed ye")
					isallowed = false
				end
			end
			if isallowed == false and (stats.Title.Value:match("kage") or stats.Title.Value:match("Advisor")) then
				ExamParty[#ExamParty+1] = v
				local stat = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
				local vchar = v.Character
				local veffects = vchar:FindFirstChild("Effects")
				if vchar and veffects then
					if veffects:FindFirstChild("Combat") then
						veffects.Combat:Destroy()
						if stat then
							stat.InCombat.Value = false
						end
					end
				end
			end
		end
		wait(1)
		game:GetService("TeleportService"):TeleportToPrivateServer(PlaceId, code, ExamParty)
	end)

	-- chunin exams
	local ExamParty = {}

	local agreedvillages = {}

	table.insert(agreedvillages,1,village)

	newGui.SendChuninExamsRequest.OnServerInvoke = function(firingPlayer, vil)
		if firingPlayer ~= player then
			firingPlayer:Kick("a")
		end
		for _,v in next, game.Players:GetPlayers() do
			local title, village = serverFunctions.GetStat(v,"Title"), serverFunctions.GetStat(v,"Village")
			if (title and (title.Value:match("kage") or title.Value:match("Advisor"))) and (village and village.Value == vil) then
				local result = game.ReplicatedStorage.Remotes.YesNoPrompt:InvokeClient(v,"Would you like to join " .. firingPlayer.Name .. "\'s Chunin Exams?")
				if result == true then
					table.insert(agreedvillages,1,vil)
				end
				return result
			end
		end
		return false		
	end

	newGui.SendChuninExamsRequest1.OnServerInvoke = function(firingPlayer, vil)
		if firingPlayer ~= player then
			firingPlayer:Kick("a")
		end
		vil = game.Players[vil]
		local title = serverFunctions.GetStat(vil,"Title")
		if (title and not title.Value:match("kage") and title.Value == "Genin") then
			local result = game.ReplicatedStorage.Remotes.YesNoPrompt:InvokeClient(vil,"Would you like to join " .. firingPlayer.Name .. "\'s Chunin Exams?")
			for i,v in pairs(ExamParty) do
				if v == vil then
					result = false
				end
			end
			if result == true then
				--table.insert(ExamParty,1,vil)
				ExamParty[#ExamParty+1] = vil
				return result
			end
		end
		return false		
	end

	local BeganExam = false
	newGui.Handler.BeginExam.OnServerEvent:Connect(function(firingPlayer, people)
		if firingPlayer ~= player then
			firingPlayer:Kick("ape")
			return
		end
		local stat = game.ServerStorage.PlayerData:FindFirstChild(firingPlayer.Name)
		if not stat then return end
		if #ExamParty < 12 then return end
		if BeganExam then return end

		local pId = 16436550230
		local code = game:GetService("TeleportService"):ReserveServer(pId)
		local ogvilla = stat.Village.Value
		if game.ReplicatedStorage.EconomyInfo.Villages[ogvilla].Bank.Value > 2000 then
			game.ReplicatedStorage.EconomyInfo.Villages[ogvilla].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[ogvilla].Bank.Value - 2000
		else
			return
		end	
		BeganExam = true

		for i,v in pairs(ExamParty) do
			if not v or not v.Parent then
				ExamParty[i] = nil
			end
		end

		for i,v in pairs(game.Players:GetPlayers()) do
			local stats = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
			if stats then
				local isallowed = true
				for a,b in pairs(agreedvillages) do
					if b == stats.Village.Value then
						print("isallowed ye")
						isallowed = false
					end
				end
				if isallowed == false and (stats.Title.Value:match("kage") or stats.Title.Value:match("Advisor")) then
					ExamParty[#ExamParty+1] = v
					local stat = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
					local vchar = v.Character
					local veffects = vchar:FindFirstChild("Effects")
					if vchar and veffects then
						if veffects:FindFirstChild("Combat") then
							veffects.Combat:Destroy()
							if stat then
								stat.InCombat.Value = false
							end
						end
					end
				end
			end
		end
		wait(1)
		game:GetService("TeleportService"):TeleportToPrivateServer(pId, code, ExamParty)
	end)

	newGui.Handler.CheckSupplyMissionCooldown.OnServerInvoke = function(firingPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("mutt")
			return
		end

		local cds = game.HttpService:JSONDecode(economyInfo.Cooldowns.Value)
		return cds['Supply'] and ecoMissionCD - (tick() - cds["Supply"])
	end
	newGui.Handler.StartSupplyMission.OnServerEvent:Connect(function(firingPlayer, sanbu, svil)
		if firingPlayer ~= player then
			firingPlayer:Kick("mutt")
			return
		end

		local list = {}
		local membs = 0
		local maxAllies = 5
		for _, name in next, sanbu or {} do
			local plr = game.Players:FindFirstChild(name)
			local data = plr and game.ServerStorage.PlayerData:FindFirstChild(plr.Name)
			if data and data.Village.Value == village and (data.Title.Value:lower():match("jounin") or data.Title.Value:lower():match("advisor"))
				and #list < maxAllies or game:GetService("RunService"):IsStudio() then
				list[#list + 1] = name
			end
			if data and data.Village.Value == svil then
				membs = membs + 1
			end
		end
		for i, plr in pairs(game.Players:GetPlayers()) do
			local data = plr and game.ServerStorage.PlayerData:FindFirstChild(plr.Name)
			if data and data.Village.Value == svil then
				membs = membs + 1
			end
		end

		if game:GetService("RunService"):IsStudio() then
			table.insert(list, player.Name)
		end

		local cost = 200 * math.max(#list / 2 + 0.5, 1)
		local cds = game.HttpService:JSONDecode(economyInfo.Cooldowns.Value)
		local offCD = (cds["Supply"] and tick() - cds["Supply"] >= ecoMissionCD)
		local membsReq = game:GetService("RunService"):IsStudio() and 0 or (game.PlaceId == 12426780027 and 0 or 5)

		local erMes = newGui.Main["Economy Missions"].Main.Action.Error
		erMes.Text = ""
		if #list > 0 and (offCD or not cds["Supply"]) and membs >= membsReq and not supplies.Active.Value 
			and (svil and svil ~= village) then
			--economyInfo.Bank.Value = economyInfo.Bank.Value - cost
			print("Started Supply Mission")
			cds["Supply"] = tick()
			economyInfo.Cooldowns.Value = game.HttpService:JSONEncode(cds)

			local msg = village .. " (" .. firingPlayer.Name .. ") has begun an economic attack on ".. svil .."."
			coroutine.wrap(webHook:Send(webhookUrl, msg, "Economy Mission Webhook"))

			for _, iPlayer in ipairs(game.Players:GetPlayers()) do
				local data = game.ServerStorage.PlayerData:FindFirstChild(iPlayer.Name)

				if data and data.Village.Value == svil then
					local alert = script.Alert:Clone()
					alert.Parent = iPlayer.PlayerGui
					_G.AddItem(alert, 10)
				end
			end


			require(supplies).Mission(list, village, svil)
		else
			--print("Actual Anbu:", #list)
			print("CD:", offCD, cds["Supply"])
			newGui.Handler.StartSupplyMission:FireClient(firingPlayer)

			if membs < membsReq then
				erMes.Text = "Not enough opposing village members (atleast " .. membsReq .. " needed)"
			elseif #list <= 0 then
				erMes.Text = "You have no anbu selected"
			elseif supplies.Active.Value then
				erMes.Text = "A supply mission is already underway in this server"
			elseif not svil then
				erMes.Text = "No opposing village selected"
			elseif (cds["Supply"] and tick() - cds["Supply"] < ecoMissionCD) then
				erMes.Text = "On cooldown"
			else
				erMes.Text = "An error has occured. Contact a developer"
			end
		end
	end)
end)


supplies = game.ServerStorage.Missions.Supplies
if game.PlaceId == 12426780027 and game:GetService("RunService"):IsStudio() and game.Players:FindFirstChild("FireyMcBlox") then
	script.GiveGui:Fire(game.Players.FireyMcBlox, game.ServerStorage.PlayerData:WaitForChild("FireyMcBlox", 66).Village.Value)
end 
if game.PlaceId == 12426780027 and game:GetService("RunService"):IsStudio() and game.Players:FindFirstChild("SlussBat") then
	script.GiveGui:Fire(game.Players.SlussBat, game.ServerStorage.PlayerData:WaitForChild("SlussBat", 66).Village.Value)
end 
