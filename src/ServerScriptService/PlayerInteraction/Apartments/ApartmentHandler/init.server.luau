
local ServerFunctions = require(game.ServerScriptService:WaitForChild("Functions"))

local Services = game.ServerScriptService:WaitForChild("Services")
local Create = require(Services:WaitForChild("Create"))

game.ReplicatedStorage:WaitForChild("Remotes").MakeFood.OnServerEvent:Connect(function(player,foodname)

	local recipe = game.ReplicatedStorage.Recipes:FindFirstChild(foodname)

	if not recipe then return end

	local recipeInfo = require(recipe)
	local requiredIngredients = recipeInfo.Ingredients
	local toolToGive = recipeInfo.Tool

	if not requiredIngredients or not toolToGive then return end

	local hasIngredients = true
	for ingredientName,amtNeeded in pairs(requiredIngredients) do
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

	if not hasIngredients then return end

	for ingredientName,v in pairs(requiredIngredients) do
		for i=1,v do
			local toolToDelete = player.Backpack:FindFirstChild(ingredientName)
			if toolToDelete then
				toolToDelete:Destroy()
			else
				return
			end
		end
	end

	local toolClone = toolToGive:Clone()
	toolClone.Parent = player.Backpack

end)

local function setupKitchen(kitchen,owner)
	local clickDetector = kitchen:FindFirstChildOfClass("ClickDetector")
	if not clickDetector then
		clickDetector = Instance.new("ClickDetector")
		clickDetector.Parent = kitchen
	end
	clickDetector.MouseClick:Connect(function(player)
		if owner then
			if player ~= owner.Value then return end
		end
		if player.PlayerGui:FindFirstChild("KitchenGui") then return end
		local char = player.Character
		if char and char:FindFirstChild("HumanoidRootPart") then
			local hrt = char.HumanoidRootPart
			if (hrt.Position - kitchen.PrimaryPart.Position).magnitude >= 10 then
				return
			end
			local gui = script.KitchenGui:Clone()
			gui.Parent = player.PlayerGui
			repeat wait()
				local dist = (hrt.Position - kitchen.PrimaryPart.Position).magnitude
				if dist >= 10 then
					gui:Destroy()
				end
			until not gui.Parent or not char.Parent or not player.Parent or not hrt.Parent

		end
	end)
end

if workspace:WaitForChild("PublicKitchens") then
	for i,v in pairs(workspace.PublicKitchens:GetChildren()) do
		setupKitchen(v)
	end
end
if workspace:WaitForChild("Apartments") then
	for i,village in pairs(workspace.Apartments:GetChildren()) do
		local villageFolder = game.ReplicatedStorage.EconomyInfo.Villages:WaitForChild(village.Name,60)
		local villageShopTax = villageFolder:WaitForChild("ShopTax",60)
		
		for i,apt in pairs(village:GetChildren()) do
			local currentOwner = Instance.new("ObjectValue")
			currentOwner.Name = "Owner"
			currentOwner.Parent = apt
			currentOwner.Value = nil
			local price = 5
			
			-- Kick out non owner
			if apt:FindFirstChild("Areas") and apt.Areas:FindFirstChild("Outside") then
				for i,v in pairs(apt.Areas:GetChildren()) do
					if v:IsA("BasePart") and v.Name ~= "Outside" then
						v.Touched:Connect(function(hit)
							local char = hit.Parent
							if char:FindFirstChild("HumanoidRootPart") then
								local player = game.Players:GetPlayerFromCharacter(char)
								local canEnter = false
								if player then
									canEnter = player == currentOwner.Value
								end
								if not canEnter then
									Create:Create("TPSafe", 1, char)
									char.HumanoidRootPart.CFrame = CFrame.new(apt.Areas.Outside.Position)
								end
							end
						end)
					end
				end
			end
			
			if apt:FindFirstChild("Bed") then
				local clickDetector = apt.Bed:FindFirstChildOfClass("ClickDetector")
				if not clickDetector then
					clickDetector = Instance.new("ClickDetector")
					clickDetector.Parent = apt.Bed
				end
				clickDetector.MouseClick:Connect(function(player)
					if not player.Character then return end
					if player ~= currentOwner.Value then return end
					-- sleep
					local character = player.Character
					local effects = character:FindFirstChild("Effects")
					if not effects or effects:FindFirstChild("Combat") then return end
					
					if effects:FindFirstChild("Sleeping") then
						effects.Sleeping:Destroy()
						return
					end
					
					local sleepStuff = {}
					
					local sleepAnim = character.Humanoid:LoadAnimation(character.Anims.Sleeping)
					sleepAnim:Play()
					
					local sleepingVal = Instance.new("Folder")
					sleepingVal.Name = "Sleeping"
					sleepingVal.Parent = effects
					table.insert(sleepStuff,sleepingVal)
					
					local stunned = Instance.new("Folder")
					stunned.Name = "Stunned"
					stunned.Parent = effects
					table.insert(sleepStuff,stunned)
					
					local speed = Instance.new("IntValue")
					speed.Value = -999999999
					speed.Name = "Speed"
					speed.Parent = effects
					table.insert(sleepStuff,speed)
					
					local jump = Instance.new("IntValue")
					jump.Value = -999999999
					jump.Name = "Jump"
					jump.Parent = effects
					table.insert(sleepStuff,jump)
					
					local iframeVal = Instance.new("Folder")
					iframeVal.Name = "IFrame"
					iframeVal.Parent = effects
					table.insert(sleepStuff,iframeVal)
					
					local cfSet = apt.Bed.PrimaryPart.CFrame * CFrame.new(0,(apt.Bed.PrimaryPart.Size.Y/2) + (character.HumanoidRootPart.Size.Y/2),0)
					character.HumanoidRootPart.CFrame = cfSet
					
					character.HumanoidRootPart.Anchored = true
					character.Humanoid.AutoRotate = false
					
					local effPart = script.SleepingEffects:Clone()
					effPart.Parent = character.Head
					effPart.music:Play()
					local c 
					c = game:GetService("RunService").Heartbeat:Connect(function()
						if effPart.Parent then
							effPart.CFrame = CFrame.new(character.Head.CFrame.p + Vector3.new(0,.5,0))
						end
					end)
					table.insert(sleepStuff,effPart)
					
					--[[
					local bPos = Instance.new("BodyPosition")
					bPos.Position = cfSet.p
					bPos.MaxForce = Vector3.new(100000,100000,100000)
					bPos.D = 400
					bPos.Parent = character.HumanoidRootPart
					table.insert(toDel,bPos)
					
					local bGyro = Instance.new("BodyGyro")
					bGyro.CFrame = cfSet
					bGyro.MaxTorque = Vector3.new(100000,100000,100000)
					bGyro.D = 400
					bGyro.Parent = character.HumanoidRootPart
					table.insert(toDel,bGyro)
					]]
					repeat wait() until not sleepingVal.Parent
					
					for i,v in pairs(sleepStuff) do
						print(v)
						v:Destroy()
					end
					c:Disconnect()
					sleepAnim:Stop()
					character.HumanoidRootPart.Anchored = false
					character.Humanoid.AutoRotate = true
					
				end)
			end
			
			if apt:FindFirstChild("BuyButton") then
				local clickDetector = apt.BuyButton:FindFirstChildOfClass("ClickDetector")
				if not clickDetector then
					clickDetector = Instance.new("ClickDetector")
					clickDetector.Parent = apt.BuyButton
				end
				for i,v in pairs(script.Sounds:GetChildren()) do
					v:Clone().Parent = apt.BuyButton.Head
				end
				local function updateName()
					if not currentOwner.Value then
						apt.BuyButton.Head.Color = Color3.fromRGB(31, 128, 29)
						apt.BuyButton.Humanoid.DisplayName = "Apartment".. " | ".. "$".. tostring(price).. " (+$".. tostring(math.floor(price * (villageShopTax.Value/100))).. ")"
					else
						apt.BuyButton.Humanoid.DisplayName = "[OUT OF STOCK]"
						apt.BuyButton.Head.Color = Color3.fromRGB(252, 38, 27)
					end
				end
				local function checkCanBuy(player)
					local currencyVal = ServerFunctions.GetStat(player,"Currency")
					local villageVal = ServerFunctions.GetStat(player,"Village")
					if not currencyVal or not villageVal then return end
					local realPrice = math.floor(price + (price * (villageShopTax.Value/100)))
					if villageVal.Value ~= village.Name and village.Name ~= "Rogue" then
						apt.BuyButton.Humanoid.DisplayName = "This village does not sell to you."
						apt.BuyButton.Head.Error:Play()
						apt.BuyButton.Head.BrickColor = BrickColor.new("Really red")
						return false
					elseif currencyVal.Value < realPrice then
						apt.BuyButton.Humanoid.DisplayName = "Not enough cash!"
						apt.BuyButton.Head.Error:Play()
						apt.BuyButton.Head.BrickColor = BrickColor.new("Really red")
						return false
					elseif currentOwner.Value then
						return false
					else
						apt.BuyButton.Humanoid.DisplayName = "Bought!"
						apt.BuyButton.Head.BrickColor = BrickColor.new("Really red")
						apt.BuyButton.Head.Bought:Play()
						return true
					end
				end
				villageShopTax:GetPropertyChangedSignal("Value"):Connect(function()
					updateName()
				end)
				local clickable = true
				clickDetector.MouseClick:Connect(function(player)
					if not clickable then return end
					clickable = false
					local currencyVal = ServerFunctions.GetStat(player,"Currency")
					local realPrice = math.floor(price + (price * (villageShopTax.Value/100)))
					if checkCanBuy(player) then
						currencyVal.Value -= realPrice
						currentOwner.Value = player
					end
					wait(1)
					clickable = true
					updateName()
				end)
				updateName()
			end
			
			if apt:FindFirstChild("fbb") then
				local clickDetector = apt.fbb:FindFirstChildOfClass("ClickDetector")
				if not clickDetector then
					clickDetector = Instance.new("ClickDetector")
					clickDetector.Parent = apt.fbb
				end
				clickDetector.MouseClick:Connect(function(player)
					if currentOwner.Value then return end
					currentOwner.Value = player
				end)
			end
			
			if apt:FindFirstChild("Kitchen") then
				setupKitchen(apt.Kitchen)
			end
			
		end
	end
end