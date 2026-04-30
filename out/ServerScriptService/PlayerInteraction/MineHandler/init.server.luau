function Format(Int)
	return string.format("%02i", Int)
end
function convertToMS(Seconds)
	local Minutes = (Seconds - Seconds%60)/60
	Seconds = Seconds - Minutes*60
	return Format(Minutes)..":"..Format(Seconds)
end

local ServerFunctions = require(game.ServerScriptService:WaitForChild("Functions"))


local convertTools = {
	["Raw Iron"] = game.ServerStorage.Tools:WaitForChild("Iron"),
	["Raw Steel"] = game.ServerStorage.Tools:WaitForChild("Steel"),
	["Gunbai Ore"] = "Gunbai",
	["Hiramekarei Ore"] = "Hiramekarei",
	["Garian Ore"] = "Garian Blade"
}

local plrJoins = {}
game.Players.PlayerAdded:Connect(function(player)
	plrJoins[player] = tick()
end)
local oreTiers = {
	[1] = {
		[70] = game.ServerStorage.Tools.Coal,
		[30] = game.ServerStorage.Tools["Raw Iron"],
	},
	[2] = {
		[5] = game.ServerStorage.Tools["Raw Steel"],
	},
	[3] = {
		[6] = game.ServerStorage.Tools.Sulfur
	}
}
local plrMined = {

}

local function canMine(player)
	if not game:GetService("RunService"):IsStudio() then
		if not plrJoins[player] then
			return false
		elseif tick() - plrJoins[player] < 120 then
			return false
		end
	end
	
	if not plrMined[player] then
		plrMined[player] = 0
		return true
	elseif plrMined[player] < 5 then
		return true
	else
		return false
	end
end
script.CanMine.OnInvoke = canMine

script.GiveFromOre.Event:Connect(function(player,ore)
	if not canMine(player) then
		return
	end
	local plrStats = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
	if not plrStats or not plrStats:FindFirstChild("Village") then
		return
	end
	local villageStats = game.ReplicatedStorage.EconomyInfo.Villages:FindFirstChild(plrStats.Village.Value)
	if not villageStats or not villageStats:FindFirstChild("MineLevel") then
		return
	end
	local currentTier = villageStats.MineLevel.Value
	local ores = {}
	for i,v in pairs(oreTiers) do
		if currentTier >= i then
			for i,v in pairs(v) do
				ores[i] = v
			end
		end
	end
	print(unpack(ores))
	local oreTool = ServerFunctions.ChooseRarity(ores)
	if string.find(oreTool.Name,"Raw") then
		plrMined[player] += 1
	end
	if oreTool then
		local newTool = oreTool:Clone()
		newTool.Parent = player.Backpack
	end
end)

local function setupOre(v,levelNeeded,levelVal)
	if v:IsA("BasePart") then
		local minedVal = v:FindFirstChild("IsMined")
		if not minedVal then
			minedVal = Instance.new("BoolValue")
			minedVal.Name = "IsMined"
			minedVal.Value = false
			minedVal.Parent = v
		end
		if minedVal.Value then
			return
		end
		local origSize = v:FindFirstChild("OriginalSize")
		if not origSize then
			origSize = Instance.new("Vector3Value")
			origSize.Name = "OriginalSize"
			origSize.Value = v.Size
			origSize.Parent = v
		end
		local origCF = v:FindFirstChild("OriginalCFrame")
		if not origCF then
			origCF = Instance.new("CFrameValue")
			origCF.Name = "OriginalCFrame"
			origCF.Value = v.CFrame
			origCF.Parent = v
		end
		local hitsTaken = v:FindFirstChild("HitsTaken")
		if not hitsTaken then
			hitsTaken = Instance.new("IntValue")
			hitsTaken.Name = "HitsTaken"
			hitsTaken.Value = 0
			hitsTaken.Parent = v
		end
		local maxHits = v:FindFirstChild("MaxHits")
		if not maxHits then
			maxHits = Instance.new("IntValue")
			maxHits.Name = "MaxHits"
			maxHits.Value = 5
			maxHits.Parent = v
		end
		if not (levelVal.Value >= levelNeeded) then
			v.Transparency = 1
			hitsTaken.Value = maxHits.Value
			minedVal.Value = true
			v.Size = Vector3.new(0,0,0)
			v.CFrame = v.CFrame * CFrame.new(0,-8,0)
		end
		minedVal:GetPropertyChangedSignal("Value"):Connect(function()
			if minedVal.Value == true then
				wait(math.random(40,60))
				if levelVal.Value >= levelNeeded then
					minedVal.Value = false
					v.Transparency = 0
					v.Size = origSize.Value
					v.CFrame = origCF.Value
					hitsTaken.Value = 0
				end
			end
		end)
	end
end

for i,village in pairs(workspace.MineStuff:GetChildren()) do
	local villageFolder = game.ReplicatedStorage.EconomyInfo.Villages:WaitForChild(village.Name,60)
	local villageShopTax = villageFolder:WaitForChild("ShopTax",60)
	local mineLevel = villageFolder:WaitForChild("MineLevel",60)
	
	if village:FindFirstChild("Ores") then
		for i,v in pairs(village.Ores:GetChildren()) do
			local levelNeeded = tonumber(v.Name)
			for i,v in pairs(v:GetChildren()) do
				setupOre(v,levelNeeded,mineLevel)
			end
		end
		mineLevel:GetPropertyChangedSignal("Value"):Connect(function()
			for i,v in pairs(village.Ores:GetChildren()) do
				local levelNeeded = tonumber(v.Name)
				if mineLevel.Value >= levelNeeded then
					for i,v in pairs(v:GetChildren()) do
						if v.Transparency == 1 then
							v.IsMined.Value = false
							task.delay(.1,function()
								v.IsMined.Value = true
							end)
						end
					end
				end
			end
		end)
	end
	
	if village:FindFirstChild("Furnaces") then
		for i,furnace in pairs(village.Furnaces:GetChildren()) do
			coroutine.wrap(function()
				local inputPart = furnace:FindFirstChild("Input")
				local timerPart = furnace:FindFirstChild("Display")
				if not inputPart then
					return
				end
				local amtLeftVal = Instance.new("IntValue")
				amtLeftVal.Name = "AmountLeft"
				amtLeftVal.Value = 0
				amtLeftVal.Parent = furnace
				inputPart.Touched:Connect(function(hit)
					local char = hit.Parent
					if char:FindFirstChild("Humanoid") then
						local tool = char:FindFirstChildOfClass("Tool")
						local player = game:GetService("Players"):GetPlayerFromCharacter(char)
						if tool and player then
							if tool.Name == "Coal" then
								-- add fuel
								amtLeftVal.Value += 2
								local sound = script.Ignite:Clone()
								sound.Parent = inputPart
								sound:Play()
								furnace.FireParticle.Burn:Emit(10)
								game:GetService("Debris"):AddItem(sound,1)
								tool:Destroy()
							end
							if convertTools[tool.Name] and amtLeftVal.Value > 0 then
								plrMined[player] = 0
								amtLeftVal.Value -= 1
								local sound = script.Ignite:Clone()
								sound.Parent = inputPart
								sound:Play()
								furnace.FireParticle.Burn:Emit(10)
								game:GetService("Debris"):AddItem(sound,1)
								if tool.Name == "Gunbai Ore" then
									local stats = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
									local Gunbai = Instance.new("Folder")
									Gunbai.Name = convertTools[tool.Name]
									Gunbai.Parent = stats.Skills
									
									local GunbaiHurricane = Instance.new("Folder")
									GunbaiHurricane.Name = "Gunbai Hurricane"
									GunbaiHurricane.Parent = stats.Skills
									tool:Destroy()
								elseif tool.Name == "Hiramekarei Ore" then
									local stats = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
									local Hiramekarei = Instance.new("Folder")
									Hiramekarei.Name = convertTools[tool.Name]
									Hiramekarei.Parent = stats.Skills

									local ReleaseHiramekarei = Instance.new("Folder")
									ReleaseHiramekarei.Name = "Release Hiramekarei"
									ReleaseHiramekarei.Parent = stats.Skills
									tool:Destroy()
								elseif tool.Name == "Garian Ore" then
									local stats = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
									local Hiramekarei = Instance.new("Folder")
									Hiramekarei.Name = convertTools[tool.Name]
									Hiramekarei.Parent = stats.Skills

									local ReleaseHiramekarei = Instance.new("Folder")
									ReleaseHiramekarei.Name = "Garian Attack"
									ReleaseHiramekarei.Parent = stats.Skills
									tool:Destroy()	
								else
									local newTool = convertTools[tool.Name]:Clone()
									newTool.Parent = player.Backpack
									tool:Destroy()
								end
							end
						end
					end
				end)

				local countdown = false
				local flameAudio = script.Flame:Clone()
				flameAudio.Parent = furnace.NeonPart
				flameAudio.Playing = false
				amtLeftVal:GetPropertyChangedSignal("Value"):Connect(function()
					if timerPart then
						timerPart.SurfaceGui.TextLabel.Text = tostring(amtLeftVal.Value)
					end
					if amtLeftVal.Value > 0 then
						furnace.NeonPart.Color = Color3.fromRGB(213, 115, 61)
						furnace.SmokeParticle.ParticleEmitter.Enabled = true
						flameAudio.Playing = true
						if not countdown then
							countdown = true
							wait(20)
							amtLeftVal.Value = 0
							countdown = false
						end
					else
						furnace.NeonPart.Color = Color3.fromRGB(0, 0, 0)
						furnace.SmokeParticle.ParticleEmitter.Enabled = false
						flameAudio.Playing = false
					end
				end)
			end)()
		end
	end
	
	if village:FindFirstChild("Craft") then
		for i,v in pairs(village.Craft:GetChildren()) do
			if script.Recipes:FindFirstChild(v.Name) and game.ServerScriptService.PlayerInteraction.Economy.EconomyManager.Items:FindFirstChild(v.Name) then
				local buyPlate = script.ShopTemplate:Clone()
				buyPlate.Head.CFrame = v.CFrame
				local itemInfo = require(game.ServerScriptService.PlayerInteraction.Economy.EconomyManager.Items:FindFirstChild(v.Name))
				local recipeInfo = require(script.Recipes:FindFirstChild(v.Name))
				local itemName = v.Name
				local defaultName = itemName.. ":"
				local truecolor = buyPlate.Head.Color
				local int = 0
				for i,v in pairs(recipeInfo) do
					defaultName = defaultName.. " ".. tostring(v).. " ".. i
					if int ~= 0 then
						defaultName = defaultName.. ","
					end
					int += 1
				end
				buyPlate.Name = defaultName

				buyPlate.Parent = v.Parent
				v:Destroy()

				local clickable = true
				local function updateName()
					buyPlate.Head.Color = truecolor
					buyPlate.Name = defaultName
					clickable = true
				end

				buyPlate.Head.ClickDetector.MouseClick:Connect(function(player)
					if not clickable then return end
					clickable = false

					local stats = game.ServerStorage.PlayerData:FindFirstChild(player.Name)

					local hasIngredients = true
					for ingredientName,amtNeeded in pairs(recipeInfo) do
						local has = 0
						local needed = amtNeeded
						for i,v in pairs(player.Backpack:GetChildren()) do
							if v.Name == ingredientName then
								has += 1
							end
						end
						if has < needed then
							hasIngredients = false
						end
						print(ingredientName,has,needed)
					end

					if not hasIngredients then
						buyPlate.Head["Fail / Error SFX"].Playing = true
						buyPlate.Head.BrickColor = BrickColor.new("Really red")
						buyPlate.Name = "Insufficient Ingredients"
						wait(1)
						updateName()
						return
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
						if v.Name == itemName then
							amountCarrying = amountCarrying + 1
						end
					end
					for i,v in pairs(player.Character:GetChildren()) do
						if v.Name == itemName then
							amountCarrying = amountCarrying + 1
						end
					end

					if amountCarrying < itemInfo.AmountAllowed or itemInfo.Type == "Throwable" or (itemInfo.Type == "Pouch" and not stats.Skills:FindFirstChild(itemInfo.Tool)) then
						if itemInfo.Type ~= "Throwable" and itemInfo.Type ~= "Pouch" then
							if itemInfo.SkillNeeded ~= nil and not stats.Skills:FindFirstChild(itemInfo.SkillNeeded) then
								buyPlate.Head["Fail / Error SFX"].Playing = true
								buyPlate.Head.BrickColor = BrickColor.new("Really red")
								buyPlate.Name = "You need to have learned "..itemInfo.SkillNeeded.." to buy this!"
								wait(1)
								updateName()
								return
							end
							local item = itemInfo.Tool:Clone()
							item.Parent = player.Backpack
						elseif itemInfo.Type == "Throwable" then
							local adding = nil
							for i,v in pairs(player.Backpack:GetChildren()) do
								if v.Name == itemName and v.Amount.Value < amountMax then
									adding = v
								end
								if v:FindFirstChild("Amount") then
									amountAll += v.Amount.Value
								end
							end
							for i,v in pairs(player.Character:GetChildren()) do
								if v.Name == itemName and v.Amount.Value < amountMax then
									adding = v
								end
								if v:FindFirstChild("Amount") then
									amountAll += v.Amount.Value
								end
							end

							if amountAll > amountMax then
								buyPlate.Head["Fail / Error SFX"].Playing = true
								buyPlate.Head.BrickColor = BrickColor.new("Really red")
								buyPlate.Name = "Not enough pouch space left!"
								wait(1)
								updateName()
								return
							end

							if not adding then
								if amountCarrying < itemInfo.AmountAllowed then
									local item = itemInfo.Tool:Clone()
									item.Parent = player.Backpack
								end
							else
								adding.Amount.Value = math.clamp(adding.Amount.Value + 5, 0, amountMax)
							end
						end
					else
						buyPlate.Head["Fail / Error SFX"].Playing = true
						buyPlate.Head.BrickColor = BrickColor.new("Really red")
						buyPlate.Name = "Only".. tostring(itemInfo.AmountAllowed).. " allowed!"
						wait(1)
						updateName()
						return
					end

					for ingredientName,amtNeeded in pairs(recipeInfo) do
						for i=1,amtNeeded do
							local toolToDelete = player.Backpack:FindFirstChild(ingredientName)
							if toolToDelete then
								toolToDelete:Destroy()
							end
						end
					end

					buyPlate.Head["Cha Ching"].Playing = true
					buyPlate.Head.BrickColor = BrickColor.new("Bright green")
					buyPlate.Name = "Bought"
					wait(1)
					updateName()

				end)
			end
		end
	end
end