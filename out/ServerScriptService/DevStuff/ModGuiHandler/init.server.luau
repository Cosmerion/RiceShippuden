-- Fixed some stuff

local Services = game.ServerScriptService.Services
local webHook = require(Services.WebhookService)
local webhookUrl = ""

local Create = require(Services.Create)
local WipeModule = require(Services.WIPE)

local modMenuWhitelist = {
	Owners = {
		["xshadowmarkerx"] = true,
		["IzukoOneForAll"] = true,
		[""] = true,
		[""] = true,
		[""] = true,
		[""] = true,
		[""] = true,
		[""] = true,
		[""] = true,
		[""] = true,
	},

	Mods = {
		["IzukoOneForAll"] = true,
	},
}

local function giveGui(player, isCM)
	isCM = false

	local guiClone

	-- TODO : Use userIds instead (safer)
	if modMenuWhitelist.Owners[player.Name] then
		guiClone = script.OwnerModGui:Clone()
	elseif modMenuWhitelist.Mods[player.Name] then
		guiClone = script.NormalModGui:Clone()
	else
		return
	end

	guiClone.Handler.IsCM.Value = isCM and true

	guiClone.GetUptime.OnServerInvoke = function(firingPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		return workspace.DistributedGameTime
	end
	guiClone.GetHeartbeat.OnServerInvoke = function(firingPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		return 0
	end
	guiClone.GetStats.OnServerInvoke = function(firingPlayer, requestedPlayerStats)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		local tbl = {}
		local statFolder = game.ServerStorage.PlayerData:FindFirstChild(requestedPlayerStats.Name)
		if not statFolder then
			return "Stats not loaded"
		end
		for i, v in statFolder:GetChildren() do
			if not v:IsA("Folder") then
				tbl[v.Name] = v.Value
			elseif v:IsA("Folder") then
				local newTbl = {}
				for i, v in v:GetChildren() do
					local valTbl = {}
					valTbl["ValName"] = v.Name
					pcall(function()
						valTbl["ValValue"] = v.Value
					end)
					table.insert(newTbl, valTbl)
				end
				tbl[v.Name] = newTbl
			end
		end
		return game:GetService("HttpService"):JSONEncode(tbl)
	end
	guiClone.LoadCharacter.OnServerEvent:Connect(function(firingPlayer, selectedPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		if selectedPlayer and selectedPlayer:IsA("Player") then
			selectedPlayer:LoadCharacter()
			if game.CollectionService:HasTag(selectedPlayer, "BeingHunted") then
				game.CollectionService:RemoveTag(
					game:GetService("Players"):FindFirstChild(selectedPlayer),
					"BeingHunted"
				)
			end
		end
	end)
	guiClone.Teleport.OnServerEvent:Connect(function(firingPlayer, selectedPlayer, selectedPlayer2)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		if selectedPlayer and selectedPlayer:IsA("Player") and selectedPlayer2 and selectedPlayer2:IsA("Player") then
			local teleportChar, destinationChar = selectedPlayer.Character, selectedPlayer2.Character
			if teleportChar and destinationChar then
				local destinationRoot = destinationChar:FindFirstChild("HumanoidRootPart")
				Create:Create("TPSafe", 2, teleportChar)
				Create:Create("TPSafe", 2, destinationChar)
				teleportChar.HumanoidRootPart.CFrame = destinationRoot.CFrame
			end
		end
	end)
	guiClone.SetStat.OnServerEvent:Connect(function(firingPlayer, selectedPlayer, selectedStat, statValue)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		if selectedPlayer and selectedPlayer:IsA("Player") then
			local statFolder = game.ServerStorage.PlayerData:FindFirstChild(selectedPlayer.Name)
			if statFolder then
				local selectedStatValue = statFolder:FindFirstChild(selectedStat)
				if selectedStatValue and typeof(statValue) == "string" then
					if selectedStatValue.ClassName == "NumberValue" then
						local inputToNumber = tonumber(statValue)
						if inputToNumber then
							selectedStatValue.Value = inputToNumber
						end
					elseif
						selectedStatValue.ClassName == "IntValue"
						or selectedStatValue.ClassName == "IntConstrainedValue"
					then
						local inputToNumber = tonumber(statValue)
						if inputToNumber then
							inputToNumber = math.floor(inputToNumber)

							if selectedStat == "Rank" then
								inputToNumber = math.min(inputToNumber, 24)
								local rankSet = inputToNumber
								local lastCD = statFolder.LastRankUp.Value
								statFolder.LastRankUp.Value = os.time()
								statFolder.Experience.Value = (math.min(rankSet, 24) * 30)
									+ ((40 + (rankSet * 1.2)) * rankSet)
								statFolder.HandsignExperience.Value = (4000 / 24) * math.min(rankSet, 24)
								if statFolder.SpentSkillPoints.Value < rankSet then
									local needed = rankSet - statFolder.SpentSkillPoints.Value
									statFolder.SpentSkillPoints.Value = rankSet
									statFolder.SkillPoints.Value = statFolder.SkillPoints.Value + needed
								end
								delay(0.1, function()
									statFolder.LastRankUp.Value = lastCD
								end)
							end

							selectedStatValue.Value = inputToNumber
						end
					elseif selectedStatValue.ClassName == "BoolValue" then
						if statValue == "true" then
							selectedStatValue.Value = true
						elseif statValue == "false" then
							selectedStatValue.Value = false
						end
					elseif selectedStatValue.ClassName == "StringValue" then
						local isTable = false
						local strLength = statValue:len()
						if strLength >= 2 then
							local startChar, endChar = statValue:sub(1, 1), statValue:sub(strLength, strLength)
							if startChar == "[" and endChar == "]" then
								isTable = true
							end
						end
						if not isTable then
							selectedStatValue.Value = statValue
						end
					end

					webHook:Send(
						webhookUrl,
						firingPlayer.Name
							.. " has set "
							.. selectedPlayer.Name
							.. "'s "
							.. selectedStat
							.. " value to "
							.. statValue
							.. ".",
						"I-Spy"
					)
				end
			end
		end
	end)
	guiClone.RemoveStat.OnServerEvent:Connect(function(firingPlayer, selectedPlayer, selectedStat, removeName)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		if selectedPlayer and selectedPlayer:IsA("Player") then
			local statFolder = game.ServerStorage.PlayerData:FindFirstChild(selectedPlayer.Name)
			if statFolder then
				local selectedStatValue = statFolder:FindFirstChild(selectedStat)
				if selectedStatValue then
					local valToRemove = selectedStatValue:FindFirstChild(removeName)
					if valToRemove then
						valToRemove:Destroy()
						if valToRemove == "Gourd" then
							if statFolder.Skills:FindFirstChild("Refill Sand") then
								statFolder.Skills["Refill Sand"]:Destroy()
							end
						end
						webHook:Send(
							webhookUrl,
							firingPlayer.Name
								.. " has removed "
								.. removeName
								.. " from "
								.. selectedPlayer.Name
								.. "'s "
								.. selectedStat
								.. " value.",
							"I-Spy"
						)
					end
				end
			end
		end
	end)
	guiClone.AddStat.OnServerEvent:Connect(function(firingPlayer, selectedPlayer, selectedStat, addName)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		if selectedPlayer and selectedPlayer:IsA("Player") then
			local statFolder = game.ServerStorage.PlayerData:FindFirstChild(selectedPlayer.Name)
			if statFolder then
				local selectedStatValue = statFolder:FindFirstChild(selectedStat)
				if selectedStatValue then
					local newFolder = Instance.new("Folder")
					newFolder.Name = addName
					newFolder.Parent = selectedStatValue
					webHook:Send(
						webhookUrl,
						firingPlayer.Name
							.. " has added "
							.. addName
							.. " to "
							.. selectedPlayer.Name
							.. "'s "
							.. selectedStat
							.. " value.",
						"I-Spy"
					)
				end
			end
		end
	end)
	guiClone.GetStat.OnServerInvoke = function(firingPlayer, selectedPlayer, selectedStat)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		if selectedPlayer and selectedPlayer:IsA("Player") then
			local statFolder = game.ServerStorage.PlayerData:FindFirstChild(selectedPlayer.Name)
			if statFolder then
				local selectedStatValue = statFolder:FindFirstChild(selectedStat)
				if selectedStatValue then
					return selectedStatValue.Value
				end
				return "ERROR, stat not found"
			end
			return "ERROR, no playerdata found"
		end
		return "ERROR, invalid player"
	end
	guiClone.Clown.OnServerEvent:Connect(function(firingPlayer, selectedPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		if selectedPlayer and selectedPlayer:IsA("Player") then
			local statFolder = game.ServerStorage.PlayerData:FindFirstChild(selectedPlayer.Name)
			if statFolder then
				statFolder.Hair.Value = "15469944,29959866,398674241"
				statFolder.SkinColor.Value = Color3.fromRGB(254, 255, 255)
				statFolder.HairColor.Value = Color3.fromRGB(255, 0, 0)
				statFolder.Shirt.Value = "http://www.roblox.com/asset/?id=1067979931"
				statFolder.Pants.Value = "http://www.roblox.com/asset/?id=5290687543"
			end
		end
	end)
	guiClone.Rejuvenate.OnServerEvent:Connect(function(firingPlayer, selectedPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		if selectedPlayer and selectedPlayer:IsA("Player") then
			local echar = selectedPlayer.Character
			echar.Humanoid.Health = echar.Humanoid.MaxHealth
			echar.Effects.Chakra.Value = echar.Effects.Chakra.MaxValue
			echar.Effects.Hunger.Value = echar.Effects.Hunger.MaxValue
		end
	end)
	guiClone.Wipe.OnServerEvent:Connect(function(firingPlayer, selectedPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		if selectedPlayer and selectedPlayer:IsA("Player") then
			WipeModule.Wipe(selectedPlayer)
		end
	end)
	guiClone.AkatsukiHunt.OnServerEvent:Connect(function(firingPlayer, selectedPlayer)
		if firingPlayer ~= player then
			firingPlayer:Kick("Yeah, no")
			return
		end
		if selectedPlayer and selectedPlayer:IsA("Player") then
			local economyInfo = game.ReplicatedStorage.EconomyInfo.Villages:WaitForChild("Akatsuki", 30)

			local fStats = game.ServerStorage.PlayerData:FindFirstChild(firingPlayer.Name)
			local pStats = game.ServerStorage.PlayerData:FindFirstChild(selectedPlayer.Name)
			if not pStats or not fStats then
				return
			end

			local pCharacter = selectedPlayer.Character
			if not pCharacter then
				return
			end

			if pCharacter:FindFirstChild("Effects") and pCharacter.Effects:FindFirstChild("Carried") then
				return
			end
			if pCharacter:FindFirstChild("Effects") and pCharacter.Effects:FindFirstChild("Executable") then
				return
			end
			if pCharacter.Humanoid.Health <= pCharacter.Humanoid.MaxHealth / 2 then
				return
			end
			if economyInfo.AnbuHitStatus.Value == "In Progress" then
				warn("Anbu Hit already in progress")
				return
			end

			local cds = game:GetService("HttpService"):JSONDecode(economyInfo.Cooldowns.Value)
			local offCD = false
			if not cds["AkatsukiHit"] then
				offCD = true
			end
			if cds["AkatsukiHit"] and (tick() - cds["AkatsukiHit"]) > 345600 then
				offCD = true
			end

			if offCD then
				local msg = "The Akatsuki" .. " has started an hunt on " .. selectedPlayer.Name .. "."
				webHook:Send(webhookUrl, msg, "Anbu Hits Webhook")

				cds["AkatsukiHit"] = tick()
				economyInfo.Cooldowns.Value = game.HttpService:JSONEncode(cds)

				economyInfo.AnbuHitStatus.Value = "In Progress"

				game.CollectionService:AddTag(selectedPlayer, "BeingHunted")

				local BeingHunted = Instance.new("StringValue", pCharacter)
				BeingHunted.Name = "BeingHunted"
				BeingHunted.Value = "Akatsuki"

				spawn(function()
					wait(600)
					BeingHunted:Destroy()
					if game.CollectionService:HasTag(selectedPlayer, "BeingHunted") then
						game.CollectionService:RemoveTag(selectedPlayer, "BeingHunted")
					end
				end)
			end
		end
	end)

	guiClone.Parent = player.PlayerGui
end

local cmWhitelist = {}

local function playerAdded(player)
	if modMenuWhitelist.Owners[player.Name] or modMenuWhitelist.Mods[player.Name] then
		giveGui(player, cmWhitelist[player.Name])
	end
end
game.Players.PlayerAdded:Connect(playerAdded)

for i, player in game.Players:GetPlayers() do
	playerAdded(player)
end