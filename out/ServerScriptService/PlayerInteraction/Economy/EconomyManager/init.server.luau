do
	local startTick = tick()
	repeat wait() until _G.AeroServer or tick() - startTick > 10
	if not _G.AeroServer then
		error("AeroServer not loading properly")
	end
end
local aeroData = _G.AeroServer.Modules.Data
local MessagingService = game:GetService("MessagingService")

local villageKeys = {
	["Leaf"] = "LeafData",
	["Mist"] = "MistData",
	["Stone"] = "StoneData",
	["Cloud"] = "CloudData",
	["Sand"] = "SandData",
	["Whirlpool"] = "WhirlpoolData",
	["Sound"] = "SoundData",
	["Rogue"] = "RogueData",
	["Akatsuki"] = "AkatsukiData"
}

local otherKeys = {
	["ShopTax"] = "ShopTaxData",
	["MissionTax"] = "MissionTaxData",
	["Bank"] = "BankData",
	["Enemies"] = "EnemiesData",
	["Allies"] = "AlliesData",
	["Warred"] = "WarredData",
	["Anbu"] = "AnbuData",
	["Cooldowns"] = "CooldownsData",
	["AnbuHitStatus"] = "AnbuHitStatusData",
	["MineLevel"] = "MineLevelData"
}

local MissionReward = { 
	["Water"] = 40, 
	["Trash"] = 40, 
	["Rats"] = 40, 
	--["Pizza"] = 130, 
	["Pixel"] = 40, 
	["Litter"] = 40, 
	["Forest"] = 130,
	["Antenna"] = 130,
	--["Pig"] = 125,
	["Dojo"] = 145,
	--["Letter"] = 140,
	["Scroll"] = 150,
	["Subdue"] = 145,
	["Headband"] = 150,
	["Escort"] = 150,
	["Bomb"] = 150,
	["Cart"] = 400,
	["Intelligence Run - Desert"] = 150,
	["Intelligence Run - Snow"] = 150,
	["Intelligence Run - Forest"] = 150
}

local AcademyMissions = { Trash = true, Water = true, Litter = true,}
local GeninMissions = {Forest = true, Pig = true, Antenna = true }
local ChuninMissions = { Dojo = true, Headband = true}
local JouninMissions = { Escort = true, Scroll = true, Subdue = true, Bomb = true, }
local ContractMissions = {
	["Intelligence Run - Desert"] = true,
	["Intelligence Run - Snow"] = true,
	["Intelligence Run - Forest"] = true,
	["Cart"] = true,

}


local webHook = require(game.ServerScriptService.Services.WebhookService)
local serverData = aeroData.ForServer()

local function checkTier(player, mission)
	local title = game.ServerStorage.PlayerData[player.Name].Title.Value
	local missiontier = "Academy Student"
	if GeninMissions[mission] then
		missiontier = "Genin"
		if title == "Chunin" or title == "Special Jounin" or title == "Jounin" then
			return true
		end
	elseif ChuninMissions[mission] then
		missiontier = "Chunin"
		if title == "Jounin" or title == "Special Jounin" then
			return true
		end
	elseif JouninMissions[mission] then
		missiontier = "Jounin"
	elseif ContractMissions[mission] then
		missiontier = "Contract"
	else
		if title ~= "Academy Student" then -- title == "Genin" or title == "Chunin" or title == "Jounin" or title:match("") or title:match("Advisor") then
			return true
		end
	end
end

local dontSaveVals = {}
local subscribedVals = {}
if not game:GetService("RunService"):IsStudio() then
	MessagingService:SubscribeAsync("ECONOMY_VALUE_UPDATE",function(message)
		local messageData = message.Data
		local updateValueName = messageData["ValueName"]
		local newValue = messageData["NewValue"]
		local forVillage = messageData["Village"]
		if updateValueName and newValue and forVillage then
			local villageVals = subscribedVals[forVillage]
			if villageVals then
				local foundVal = villageVals[updateValueName]
				if foundVal then
					dontSaveVals[foundVal] = true
					foundVal.Value = newValue
					wait()
					dontSaveVals[foundVal] = nil
				end
			end
		end
	end)
end

local function addValue(data)
	-- Convert table values into variables
	local valueType = data.valueType
	local valueName = data.valueName
	local key = data.key
	local defaultValue = data.defaultValue
	local dataFolder = data.dataFolder
	local village = data.village

	-- Print error message and return if certain key variables are not given
	if not valueName or not valueType or not key or defaultValue == nil or not village then
		local errString = "Expected<"
		if not valueName then
			errString = errString.. "valueName,"
		elseif not valueType then
			errString = errString.. "valueType,"
		elseif not key then
			errString = errString.. "key,"
		elseif not defaultValue then
			errString = errString.. "defaultValue,"
		elseif not village then
			errString = errString.. "village,"
		end
		errString = errString:sub(1,errString:len() - 1).. ">"
		print("[DataStore Error]:addValue:".. (valueName and valueName or "").. errString.. ":Got<nil>")
		return
	end
	
	if not subscribedVals[village] then
		subscribedVals[village] = {}
	end
	
	local value = Instance.new(valueType)
	value.Name = valueName
	subscribedVals[village][valueName] = value

	local dontSave = false

	local success, firstValue = serverData:Get(key,defaultValue):Await()
	value.Value = firstValue
	value.Parent = dataFolder

	value:GetPropertyChangedSignal("Value"):Connect(function()
		if not dontSave and not dontSaveVals[value] then
			if not game:GetService("RunService"):IsStudio() then
				MessagingService:PublishAsync("ECONOMY_VALUE_UPDATE",{
					["ValueName"] = valueName,
					["NewValue"] = value.Value,
					["Village"] = village,
				})
			end
			serverData:Set(key,value.Value)
		end
	end)

	return value
end


for villageName,villageKey in pairs(villageKeys) do
	spawn(function()
		local villageFolder = game.ReplicatedStorage.EconomyInfo.Villages:FindFirstChild(villageName)
		if not villageFolder then
			villageFolder = Instance.new("Folder")
			villageFolder.Name = villageName
			villageFolder.Parent = game.ReplicatedStorage.EconomyInfo.Villages
		end

		local villageShopTax = villageFolder:FindFirstChild("ShopTax") or addValue({
			valueName = "ShopTax",
			valueType = "IntValue",
			defaultValue = 10,
			key = villageKey.. otherKeys.ShopTax,
			dataFolder = villageFolder,
			village = villageName
		})
		local villageMissionTax = villageFolder:FindFirstChild("MissionTax") or addValue({
			valueName = "MissionTax",
			valueType = "IntValue",
			defaultValue = 10,
			key = villageKey.. otherKeys.MissionTax,
			dataFolder = villageFolder,
			village = villageName
		})
		local villageMissionTax = villageFolder:FindFirstChild("MineLevel") or addValue({
			valueName = "MineLevel",
			valueType = "IntValue",
			defaultValue = 1,
			key = villageKey.. otherKeys.MineLevel,
			dataFolder = villageFolder,
			village = villageName
		})
		local villageBank = villageFolder:FindFirstChild("Bank") or addValue({
			valueName = "Bank",
			valueType = "NumberValue",
			defaultValue = 15000,
			key = villageKey.. otherKeys.Bank,
			dataFolder = villageFolder,
			village = villageName
		})
		local Anbu = villageFolder:FindFirstChild("Anbu") or addValue({
			valueName = "Anbu",
			valueType = "NumberValue",
			defaultValue = 0,
			key = villageKey.. otherKeys.Anbu,
			dataFolder = villageFolder,
			village = villageName
		})
		local Enemies = villageFolder:FindFirstChild("Enemies") or addValue({
			valueName = "Enemies",
			valueType = "StringValue",
			defaultValue = "{}",
			key = villageKey.. otherKeys.Enemies,
			dataFolder = villageFolder,
			village = villageName
		})
		local Allies = villageFolder:FindFirstChild("Allies") or addValue({
			valueName = "Allies",
			valueType = "StringValue",
			defaultValue = "{}",
			key = villageKey.. otherKeys.Allies,
			dataFolder = villageFolder,
			village = villageName
		})
		local Warred = villageFolder:FindFirstChild("Warred") or addValue({
			valueName = "Warred",
			valueType = "StringValue",
			defaultValue = "{}",
			key = villageKey.. otherKeys.Warred,
			dataFolder = villageFolder,
			village = villageName
		})
		local Wipe = villageFolder:FindFirstChild("Wipe") or addValue({
			valueName = "Wipe",
			valueType = "StringValue",
			defaultValue = "{}",
			key = villageKey.. otherKeys.Enemies,
			dataFolder = villageFolder,
			village = villageName
		})
		local Cooldowns = villageFolder:FindFirstChild("Cooldowns") or addValue({
			valueName = "Cooldowns",
			valueType = "StringValue",
			defaultValue = "{}",
			key = villageKey.. otherKeys.Cooldowns,
			dataFolder = villageFolder,
			village = villageName
		})
		local AnbuHitStatus = villageFolder:FindFirstChild("AnbuHitStatus") or addValue({
			valueName = "AnbuHitStatus",
			valueType = "StringValue",
			defaultValue = "",
			key = villageKey.. otherKeys.AnbuHitStatus,
			dataFolder = villageFolder,
			village = villageName
		})
		local AnbuHitStatus = villageFolder:FindFirstChild("AnbuHitStatus") or addValue({
			valueName = "AnbuHitStatus",
			valueType = "StringValue",
			defaultValue = "",
			key = villageKey.. otherKeys.AnbuHitStatus,
			dataFolder = villageFolder,
			village = villageName
		})

		local itemInfoFolder = Instance.new("Folder")
		itemInfoFolder.Name = "Items"
		itemInfoFolder.Parent = villageFolder
		for i,itemModule in pairs(script.Items:GetChildren()) do
			spawn(function()
				local itemInfo = require(itemModule)
				local itemVal
				if (villageName ~= "Rogue" and villageName ~= "Akatsuki") then
					itemVal = addValue({
						valueName = itemModule.Name,
						valueType = "IntValue",
						defaultValue = 0,
						key = villageKey.. itemModule.Name.. "1",
						dataFolder = itemInfoFolder,
						village = villageName
					})
				else
					itemVal = Instance.new("IntValue")
					itemVal.Name = itemModule.Name
					itemVal.Value = 999
					itemVal.Parent = itemInfoFolder
				end
				local kagePriceVal = Instance.new("NumberValue")
				kagePriceVal.Name = "KagePrice"
				kagePriceVal.Value = itemInfo.KagePrice
				kagePriceVal.Parent = itemVal
				local shopsFolder = workspace.Shops:FindFirstChild(villageName)
				if shopsFolder then
					for i,v in pairs(shopsFolder:GetChildren()) do
						if v:IsA("BasePart") and v.Name == itemModule.Name then
							local shopClone = script.ShopTemplate:Clone()
							shopClone.Value.Value = itemModule.Name
							local clickable = true
							local truecolor = shopClone.Head.Color
							local grayColor = Color3.fromRGB(163, 162, 165)
							local cost = itemInfo.SellPrice
							if villageName == "Akatsuki" then
								cost = 0
							end
							local function updateName()
								if itemVal.Value > 0 then
									shopClone.Head.Color = truecolor
									shopClone.Name = itemModule.Name.. " | ".. "$".. tostring(cost).. " (+$".. tostring(math.floor(cost * (villageShopTax.Value/100))).. ") | (".. tostring(itemVal.Value).. ")"
									clickable = true
								else
									shopClone.Name = "[OUT OF STOCK]"
									shopClone.Head.Color = Color3.fromRGB(252, 38, 27)
									clickable = true
								end
							end
							updateName()
							shopClone.Head.ClickDetector.MouseClick:Connect(function(player)

								if not clickable then return end

								if itemVal.Value <= 0 then updateName() return end
								clickable = false

								local stats = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
								local currency = stats.Currency
								local taxAmount = cost * (villageShopTax.Value/100)
								local buyingPrice = cost + taxAmount
								buyingPrice = math.max(0,buyingPrice)
								taxAmount = math.max(0,taxAmount)
								
								local function deductMoney()
									stats.Currency.Value -= buyingPrice
									if stats.Village.Value == villageName then
										stats.PaidToEco.Value += taxAmount
									end
								end

								shopClone.Head["Fail / Error SFX"].Playing = false
								shopClone.Head["Cha Ching"].Playing = false
							
								if currency.Value < buyingPrice or (stats.Village.Value ~= villageName and villageName ~= "Rogue") or (itemModule.Name == "Chakra Paper" and game.ServerStorage.PlayerData[player.Name].Element1Known.Value == true and (game.ServerStorage.PlayerData[player.Name].Title.Value == "Academy Student" or game.ServerStorage.PlayerData[player.Name].Title.Value == "Genin"))  or (itemModule.Name == "Flak" and (game.ServerStorage.PlayerData[player.Name].Title.Value == "Academy Student" or game.ServerStorage.PlayerData[player.Name].Title.Value == "Genin")) or ((itemModule.Name == "Pouch Upgrade 3" or itemModule.Name == "Pouch Upgrade 4") and (game.ServerStorage.PlayerData[player.Name].Title.Value == "Academy Student" or game.ServerStorage.PlayerData[player.Name].Title.Value == "Genin")) then
									shopClone.Head["Fail / Error SFX"].Playing = true
									shopClone.Head.BrickColor = BrickColor.new("Really red")
									if stats.Village.Value ~= villageName and (villageName ~= "Rogue") then
										shopClone.Name = "This village does not sell to you."
									elseif  currency.Value < buyingPrice then
										shopClone.Name = "Not enough cash!"
									else
										shopClone.Name = "The vendor is refusing to sell to a low rank."
									end
									wait(1)
									updateName()
									return
								end
								
								if itemInfo.Type == "Gourd" and not stats.Skills:FindFirstChild("Gourd") then
									if stats.Clan.Value ~= "Kazesuna" then
										shopClone.Head["Fail / Error SFX"].Playing = true
										shopClone.Head.BrickColor = BrickColor.new("Really red")
										shopClone.Name = "You need to be kazesuna to purchase this."
										wait(1)
										updateName()
										return
									end
									local newjutsu = Instance.new("Folder")
									newjutsu.Name = "Gourd"
									newjutsu.Parent = stats.Skills
									local acc = game.ServerStorage.Assets.Gourd:Clone()
									local character = player.Character
									local humanoid = character.Humanoid
									humanoid:AddAccessory(acc)
									local gourd = player.Backpack:FindFirstChild("Refill Sand") or character:FindFirstChild("Refill Sand")
									if not gourd then
										game.ServerStorage.JutsuTools["Refill Sand"]:Clone().Parent = player.Backpack
									end
									deductMoney()
									villageBank.Value = villageBank.Value + taxAmount
									itemVal.Value = math.max(0,itemVal.Value - 1)
								end

								local amountCarrying = 0
								local amountMax = 20
								local amountAll = 0
								
								if stats.Skills:FindFirstChild("Pouch Upgrade 1") then
									amountMax += 15
								end
								if stats.Skills:FindFirstChild("Pouch Upgrade 2") then
									amountMax += 10
								end
								if stats.Skills:FindFirstChild("Pouch Upgrade 3") then
									amountMax += 20
								end
								if stats.Skills:FindFirstChild("Pouch Upgrade 4") then
									amountMax += 10
								end

								for i,v in pairs(player.Backpack:GetChildren()) do
									if v.Name == itemModule.Name then
										amountCarrying = amountCarrying + 1
									end
								end
								for i,v in pairs(player.Character:GetChildren()) do
									if v.Name == itemModule.Name then
										amountCarrying = amountCarrying + 1
									end
								end
								

								
								if amountCarrying < itemInfo.AmountAllowed or itemInfo.Type == "Throwable" or (itemInfo.Type == "Pouch" and not stats.Skills:FindFirstChild(itemInfo.Tool)) then
									if itemInfo.Type ~= "Throwable" and itemInfo.Type ~= "Pouch" then
										if itemInfo.SkillNeeded ~= nil and not stats.Skills:FindFirstChild(itemInfo.SkillNeeded) then
											shopClone.Head["Fail / Error SFX"].Playing = true
											shopClone.Head.BrickColor = BrickColor.new("Really red")
											shopClone.Name = "You need to have learned "..itemInfo.SkillNeeded.." to buy this!"
											wait(1)
											updateName()
											return
										end
										local item = itemInfo.Tool:Clone()
										item.Parent = player.Backpack
										deductMoney()
										villageBank.Value = villageBank.Value + taxAmount
										itemVal.Value = math.max(0,itemVal.Value - 1)
									elseif itemInfo.Type == "Throwable" then
										local adding = nil
										for i,v in pairs(player.Backpack:GetChildren()) do
											if v.Name == itemModule.Name and v.Amount.Value < amountMax then
												adding = v
											end
											if v:FindFirstChild("Amount") then
												amountAll += v.Amount.Value
											end
										end
										for i,v in pairs(player.Character:GetChildren()) do
											if v.Name == itemModule.Name and v.Amount.Value < amountMax then
												adding = v
											end
											if v:FindFirstChild("Amount") then
												amountAll += v.Amount.Value
											end
										end

										if amountAll > amountMax then
											shopClone.Head["Fail / Error SFX"].Playing = true
											shopClone.Head.BrickColor = BrickColor.new("Really red")
											shopClone.Name = "Not enough pouch space left!"
											wait(1)
											updateName()
											return
										end

										if not adding then
											if amountCarrying < itemInfo.AmountAllowed then
												local item = itemInfo.Tool:Clone()
												item.Parent = player.Backpack
												deductMoney()
												villageBank.Value = villageBank.Value + taxAmount
												itemVal.Value = math.max(0,itemVal.Value - 1)
											end
										else
											adding.Amount.Value = math.clamp(adding.Amount.Value + 5, 0, amountMax)
											deductMoney()
											villageBank.Value = villageBank.Value + taxAmount
											itemVal.Value = math.max(0,itemVal.Value - 1)
										end
									elseif itemInfo.Type == "Pouch" then
										if itemInfo.ItemNeeded ~= nil and not stats.Skills:FindFirstChild(itemInfo.ItemNeeded) then
											shopClone.Head["Fail / Error SFX"].Playing = true
											shopClone.Head.BrickColor = BrickColor.new("Really red")
											shopClone.Name = "You need the previous pouch upgrade!"
											wait(1)
											updateName()
											return
										end
										if stats.Skills:FindFirstChild(itemInfo.Tool) then
											shopClone.Head["Fail / Error SFX"].Playing = true
											shopClone.Head.BrickColor = BrickColor.new("Really red")
											shopClone.Name = "You already have this!"
											wait(1)
											updateName()
											return
										end
										local item = Instance.new("Folder") 
										item.Name = itemInfo.Tool
										item.Parent = stats.Skills 
										
										if item.Name == "Pouch Upgrade 3" then
											if player.Character:FindFirstChild("Pouch1") then
												player.Character.Pouch1:Destroy()
											end
											player.Character.Humanoid:AddAccessory(game.ServerStorage.Assets.Pouches.Pouch3:Clone())
										elseif item.Name == "Pouch Upgrade 1" then
											player.Character.Humanoid:AddAccessory(game.ServerStorage.Assets.Pouches.Pouch1:Clone())
										end
										if item.Name == "Pouch Upgrade 2" then
											player.Character.Humanoid:AddAccessory(game.ServerStorage.Assets.Pouches.Pouch2:Clone())
										end
										if item.Name == "Pouch Upgrade 4" then
											player.Character.Humanoid:AddAccessory(game.ServerStorage.Assets.Pouches.Pouch4:Clone())
										end
										deductMoney()
										villageBank.Value = villageBank.Value + taxAmount
										itemVal.Value = math.max(0,itemVal.Value - 1)
									end
								else
									shopClone.Head["Fail / Error SFX"].Playing = true
									shopClone.Head.BrickColor = BrickColor.new("Really red")
									shopClone.Name = "Only".. tostring(itemInfo.AmountAllowed).. " allowed!"
									wait(1)
									updateName()
									return
								end
								
								shopClone.Head["Cha Ching"].Playing = true

								clickable = false
								shopClone.Head.BrickColor = BrickColor.new("Bright green")
								shopClone.Name = "Bought"
								wait(1)
								updateName()
							end)
							itemVal:GetPropertyChangedSignal("Value"):Connect(function()
								if clickable then
									updateName()
								end
							end)
							villageShopTax:GetPropertyChangedSignal("Value"):Connect(function()
								if clickable or shopClone.Head.Color == grayColor then
									updateName()
								end
							end)
							shopClone.Parent = v.Parent
							shopClone.Head.CFrame = v.CFrame
							v:Destroy()
						end
					end
				end
			end)
		end
	end)
end

function _G.MissionWon(a,b,c)
	local village = nil
	local pay = MissionReward[b]
	if pay == nil then
		warn("[MissionWon] Missing MissionReward for:", b)
		pay = 0
	end

	print(a, b, c)
	
	local village = nil
	local partyLeader
	local partyMembers = {}
	for i, v in pairs(a.Members:GetChildren()) do
		village = game.ServerStorage.PlayerData[v.Name].Village.Value
	end
	local tax = pay*(game.ReplicatedStorage.EconomyInfo.Villages[village].MissionTax.Value/100)

	local missionPay
	if c == "EnemyQ" then
		missionPay = math.random(14, 18) * 10
	elseif c == "NormalQ" then
		missionPay = math.random(3,5) * 10
	else
		missionPay = math.random(13,16) * 10
	end
	print("Original mission pay: " .. tostring(missionPay))
	
	for i, v in pairs(a.Members:GetChildren()) do
		local plr = game.Players:FindFirstChild(v.Name)
		if plr then
			table.insert(partyMembers, plr.Name)
			if v.IsLeader.Value == true then
				partyLeader = plr
			end
			local data = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
			if data then
				data.Currency.Value = data.Currency.Value + pay-tax
				print(pay-tax)
				if data:FindFirstChild("Associates") and not AcademyMissions[b] then
					local accs = game.HttpService:JSONDecode(data.Associates.Value)
					for _, plra in next, a.Members:children() do
						if plra.Name ~= v.Name then
							local key = "ID1" .. game.Players[plra.Name].UserId
							local timer = accs[key] and accs[key] + 180 or 180
							accs[key] = timer
							--	print(v, " gained 180 seconds with ", plra)
						end
					end

					data.Associates.Value = game.HttpService:JSONEncode(accs)
				end
			end
			
			local Kages = {"Hokage", "Tsuchikage", "Mizukage", "Uzukage", "Raikage", "Kazekage", "Takikage", "Yukikage"}
			
			local toPay = missionPay;
			if checkTier(v, b) == true then
				-- toPay = missionPay / 4 -- / 2
				if AcademyMissions[b] then
					if data and data.Title.Value == "Genin" or table.find(Kages, data.Title.Value) and data.Rank.Value <= 8 then
						toPay = toPay / 2
						tax = tax / 2
					else
						toPay = 0
						tax = 0
					end
				elseif GeninMissions[b] then
					toPay = missionPay / 3
				elseif ChuninMissions[b] then
					toPay = missionPay / 2
				else					
				end
			end
			local multi = 1
			if game.Players[v.Name].Character.Effects:FindFirstChild("Weights") and game.Players[v.Name].Character.Effects:FindFirstChild("Weights").Value == true then
				game.Players[v.Name].Character.Effects.Weights.Value = false
				multi = 1.25
			end
			
			if b == "Intelligence Run - Forest" then
				local randomize = math.random(150,180)
				game.ServerStorage.PlayerData[v.Name].MissionExperience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].MissionExperience.Value + (randomize*multi), 0, 2000)
			elseif b == "Intelligence Run - Snow" then
				local randomize = math.random(180,200)
				game.ServerStorage.PlayerData[v.Name].MissionExperience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].MissionExperience.Value + (randomize*multi), 0, 2000)
			elseif b == "Intelligence Run - Desert" then
				local randomize = math.random(200,300)
				game.ServerStorage.PlayerData[v.Name].MissionExperience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].MissionExperience.Value + (randomize*multi), 0, 2000)
		    elseif b == "Cart" then
			    local randomize = math.random(200,300)
			    game.ServerStorage.PlayerData[v.Name].MissionExperience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].MissionExperience.Value + (randomize*multi), 0, 2000)
			end
			
			if game.ServerStorage.PlayerData[v.Name].Title.Value == "Jounin" or game.ServerStorage.PlayerData[v.Name].Title.Value == "Rogue" or game.ServerStorage.PlayerData[v.Name].Title.Value == "Advisor" or table.find(Kages, game.ServerStorage.PlayerData[v.Name].Title.Value) and game.ServerStorage.PlayerData[v.Name].Rank.Value >= 20 and not AcademyMissions[b] and b ~= "Intelligence Run - Desert" or "Intelligence Run - Snow" or "Intelligence Run - Forest" or "Cart" then
				--	print("mission won and jounin+")
				if game.ServerStorage.PlayerData[v.Name].Clan.Value == "Senju" and b ~= "Intelligence Run - Desert" or "Intelligence Run - Snow" or "Intelligence Run - Forest" or "Cart" then
					game.ServerStorage.PlayerData[v.Name].Experience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].Experience.Value + math.random(16,18), 0, 3100)
				else
					if b ~= "Intelligence Run - Desert" or "Intelligence Run - Snow" or "Intelligence Run - Forest" or "Cart" then
						return
					end
					game.ServerStorage.PlayerData[v.Name].Experience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].Experience.Value + math.random(16,18), 0, 2600)
				end
				game.ServerStorage.PlayerData[v.Name].MissionExperience.Value = math.clamp( game.ServerStorage.PlayerData[v.Name].MissionExperience.Value + (toPay*multi), 0, 2000)
			elseif game.ServerStorage.PlayerData[v.Name].Rank.Value > 23 and b ~= "Intelligence Run - Desert" or "Intelligence Run - Snow" or "Intelligence Run - Forest" or "Cart" then
				--print(",ax")
				if game.ServerStorage.PlayerData[v.Name].Clan.Value == "Senju" and b ~= "Intelligence Run - Desert" or "Intelligence Run - Snow" or "Intelligence Run - Forest" or "Cart" then
					game.ServerStorage.PlayerData[v.Name].Experience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].Experience.Value + math.random(16,18), 0, 3100)
				else
					if b ~= "Intelligence Run - Desert" or "Intelligence Run - Snow" or "Intelligence Run - Forest" or "Cart" then
						return
					end
					game.ServerStorage.PlayerData[v.Name].Experience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].Experience.Value + math.random(16,18), 0, 2600)
				end
				game.ServerStorage.PlayerData[v.Name].MissionExperience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].MissionExperience.Value + (toPay*multi), 0, 2000)
			else			
				if b ~= "Intelligence Run - Desert" or "Intelligence Run - Snow" or "Intelligence Run - Forest" or "Cart" then
					return
				end
				if table.find(Kages, game.ServerStorage.PlayerData[v.Name].Title.Value) then
					game.ServerStorage.PlayerData[v.Name].Experience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].Experience.Value + math.random(16,18), 0, 2600)
				end
				game.ServerStorage.PlayerData[v.Name].MissionExperience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].MissionExperience.Value + (toPay*multi), 0, 2000)
			end
		end	
	end
	game.ReplicatedStorage.EconomyInfo.Villages[village].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[village].Bank.Value + tax
end

function _G.MissionLost(a,b)
	local missionPay = math.random(12, 16) * -10
	local village = nil
	local partyLeader
	local partyMembers = {}
	for i,v in pairs(a.Members:GetChildren()) do
		local plr = game.Players:FindFirstChild(v.Name)
		table.insert(partyMembers, plr.Name)
		if v.IsLeader.Value == true then
			partyLeader = plr
			village = game.ServerStorage.PlayerData[v.Name].Village.Value
		end
		local data = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
		if data then
		--	game.ServerStorage.PlayerData[v.Name].Experience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].Experience.Value - 10, 0, 696969)
			data.MissionExperience.Value = math.clamp(data.MissionExperience.Value - missionPay, -200, 2000)
			if data.MissionExperience.Value <= -200 then
				data.MissionExperience.Value = 0
				data.Experience.Value = math.clamp(data.Experience.Value - 20, 0, 696969)
			end
		end
	end
end

function _G.JobLost(player,job)
	local missionPay = math.random(12, 16) * -10
	local data = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
	if data then
		--	game.ServerStorage.PlayerData[v.Name].Experience.Value = math.clamp(game.ServerStorage.PlayerData[v.Name].Experience.Value - 10, 0, 696969)
		data.MissionExperience.Value = math.clamp(data.MissionExperience.Value - missionPay, -200, 2000)
		if data.MissionExperience.Value <= -200 then
			data.MissionExperience.Value = 0
			data.Experience.Value = math.clamp(data.Experience.Value - 20, 0, 696969)
		end
	end
end

function _G.CheckVil(a,b,c)
	if a ~= "Akatsuki" then
		return game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[a]:WaitForChild(b).Value)[c]
	end
end

function _G.AddWarXP(a,b,c)
	local v = game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[a].Warred.Value)
	v[b] = v[b] + c
	game.ReplicatedStorage.EconomyInfo.Villages[a].Warred.Value = game:GetService("HttpService"):JSONEncode(v)
	if v[b] > 5000 then
		local v = game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[a].Warred.Value)
		v[b] = nil
		game.ReplicatedStorage.EconomyInfo.Villages[a].Warred.Value = game:GetService("HttpService"):JSONEncode(v)
		local v = game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[b].Warred.Value)
		v[a] = nil
		game.ReplicatedStorage.EconomyInfo.Villages[b].Warred.Value = game:GetService("HttpService"):JSONEncode(v)
		game.ReplicatedStorage.EconomyInfo.Villages[a].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[a].Bank.Value + game.ReplicatedStorage.EconomyInfo.Villages[b].Bank.Value/2
		game.ReplicatedStorage.EconomyInfo.Villages[b].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[b].Bank.Value - game.ReplicatedStorage.EconomyInfo.Villages[b].Bank.Value/2
		for i,v in pairs(game.ReplicatedStorage.EconomyInfo.Villages[b].Items:GetChildren()) do
			game.ReplicatedStorage.EconomyInfo.Villages[a].Items[v.Name].Value = game.ReplicatedStorage.EconomyInfo.Villages[a].Items[v.Name].Value + math.floor(v.Value/2)
			v.Value = math.floor(v.Value/2)
		end
	end
end

function WinWar(a)
	game.ReplicatedStorage.EconomyInfo.Villages[a].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[a].Bank.Value + 25000
end