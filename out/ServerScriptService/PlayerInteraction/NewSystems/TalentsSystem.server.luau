local Remotes = game:GetService("ReplicatedStorage"):WaitForChild("Remotes")
local TalentData = require(game:GetService("ReplicatedStorage").Modules.TalentData)
local Choices = {}

function GetCards(Rarity,Player)
	local PlayerData = game.ServerStorage.PlayerData:FindFirstChild(Player.Name)
	local Cards = {}
	for i,v in pairs(TalentData.Talents) do
		local Valid = true
		local has = v.onlyonce and PlayerData.Talents:FindFirstChild(i)
		if v.Rarity == Rarity and not has and Valid then
			table.insert(Cards,i)
		end
	end
	return Cards
end
function chooseRarity(Multiplier)
	local Luck = 1+(Multiplier/2)
	local Rarities = {
		{"Legendary",2},
		{"Rare",14},
		{"Common",88/Luck},
	}
	local TotalWeight = 0
	for _,ItemData in pairs(Rarities) do
		TotalWeight = TotalWeight + ItemData[2]
	end
	local Chance = math.random(1,TotalWeight)
	local Counter = 0
	for _,ItemData in pairs(Rarities) do
		Counter = Counter + ItemData[2]
		if Chance <= Counter then
			return ItemData[1]
		end
	end
end
function giveCards(Player)
	local PlayerData = game.ServerStorage.PlayerData:FindFirstChild(Player.Name)
	local plrChoices = Choices[Player.Name]
	local M = 1
	for i,v in pairs(plrChoices) do
		if v then
			M += 1
		end
	end
	if M > 1 then
		repeat wait(0.1)
			local M = 1
			for i,v in pairs(plrChoices) do
				if v then
					M += 1
				end
			end
		until M <= 1
	end
	local Cards = {}
	local Whisper = false

	local CardDraws = 4
	for i = 1, CardDraws do
		local Rarity = chooseRarity(PlayerData.Luck.Value)
		if Whisper then
			Rarity = "Whisper"
		end
		local Picked = GetCards(Rarity,Player)
		for i,v in pairs(Cards) do
			if table.find(Picked,v) then
				table.remove(Picked,table.find(Picked,v)	)
			end
		end
		local Card = nil
		if Picked[1] then
			Card = Picked[1]
			if Picked[2] then
				Card = Picked[math.random(1,#Picked)]
			end
		else
			if not Cards[1] and not Whisper then
				repeat
					local Rarity = chooseRarity(PlayerData.Luck.Value)
					local Picked = GetCards(Rarity,Player)
					for i,v in pairs(Cards) do
						if table.find(Picked,v) then
							table.remove(Picked,table.find(Picked,v)	)
						end
					end
					if Picked[1] then
						Card = Picked[1]
						if Picked[2] then
							Card = Picked[math.random(1,#Picked)]
						end
					end
				until Card
			end
		end
		if Card then
			table.insert(Cards,Card)
		end
	end
	if Whisper then
		table.insert(Cards,"Fold")
	else
		if math.random(1, 3) == 1 then
			table.insert(Cards,"Fold")
		end
	end
	local plrChoices = Choices[Player.Name]
	local M = 1
	for i,v in pairs(plrChoices) do
		if v then
			M += 1
		end
	end
	plrChoices[M] = {
		Selection = Cards,
		Type = "Talents",
	}
	if Whisper then
		plrChoices[M].Type = "Whisper"
	end
	Remotes.TalentChoiceChanged:FireClient(Player,plrChoices[1])
end

game.Players.PlayerAdded:Connect(function(Player)
	if Player.Name == "beetolz" or Player.Name == "bointambe" or Player.Name == "fxblez" or Player.Name == "SenDeluxe" or Player.Name == "mikstyy65" or Player.Name == "CS_Ohhey" or Player.Name == "TrikeGaming" or Player.Name == "kingchristian_111" then
		Player:Kick("Banned Grunts")
	end
	
	Remotes.GetTalents.OnServerInvoke = function(Player)
		return {}
	end

	Remotes.TalentChoice.OnServerInvoke = function(Player,Talent)
		local PlayersChoices = Choices[Player.Name]
		if PlayersChoices[1] then
			local Valid = false
			for i,v in pairs(PlayersChoices[1].Selection) do
				if v == Talent then
					Valid = true
					break
				end
			end
			if not TalentData.Talents[Talent] then
				Valid = false
			end
			if Valid then
				for i,v in pairs(PlayersChoices) do
					if v == PlayersChoices[1] then
						table.remove(Choices[Player.Name],i)
						break
					end
				end
				if Talent == "Fold" then
					local Check = Instance.new("Folder")
					Check.Name = "Folded"
					Check.Parent = game.ServerStorage.PlayerData[Player.Name]
				else
					local Card = Instance.new("Folder")
					Card.Name = Talent
					Card.Parent = game.ServerStorage.PlayerData[Player.Name].Talents
					for _,talent in pairs(game.ServerStorage.PlayerData[Player.Name].Talents:GetChildren()) do
						if string.find(game.ServerStorage.PlayerData[Player.Name].PlayerTalents.Value, talent.Name) then
							continue
						end
						game.ServerStorage.PlayerData[Player.Name].PlayerTalents.Value = game.ServerStorage.PlayerData[Player.Name].PlayerTalents.Value..talent.Name..","
					end
				end
			end
		end
		Remotes.TalentChoiceChanged:FireClient(Player,PlayersChoices[1])
	end
	
	Player.CharacterAdded:Connect(function(Character)
		local PlayerData = game.ServerStorage.PlayerData:WaitForChild(Player.Name, 60)

		if not Choices[Player.Name] or table.find(Choices, Player.Name) then
			Choices[Player.Name] = {}
		else
			local plrChoices = Choices[Player.Name]
			Remotes.TalentChoiceChanged:FireClient(Player,plrChoices[1])
		end
		
		task.spawn(function()

			repeat wait() until PlayerData ~= nil
			
			if PlayerData.TalentPoints.Value <= 0 then
				PlayerData.TalentPoints.Value = 5
				giveCards(Player)
				if PlayerData:FindFirstChild('Folded') then
					PlayerData:FindFirstChild('Folded'):Destroy()
					giveCards(Player)
				end
			end

			Character:SetAttribute("Village", PlayerData.Village.Value)

			PlayerData.TalentPoints.Changed:Connect(function()
				if PlayerData.TalentPoints.Value <= 0 then
					PlayerData.TalentPoints.Value = 5
					giveCards(Player)
					if PlayerData:FindFirstChild('Folded') then
						PlayerData:FindFirstChild('Folded'):Destroy()
						giveCards(Player)
					end
				end
			end)

			for _,i in string.split(PlayerData.PlayerTalents.Value, ",") do
				if not PlayerData.Talents:FindFirstChild(i) and i ~= "" then
					local Talent = Instance.new("Folder", PlayerData.Talents)
					Talent.Name = i
				end
			end

		end)
		
	end)
end)