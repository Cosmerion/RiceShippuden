local ReplicatedStorage = game:GetService("ReplicatedStorage")
local NormalAccessories = ReplicatedStorage.Assets:WaitForChild("Accessories"):WaitForChild("Test"):GetChildren()
local AccessoriesFolder = ReplicatedStorage.Assets:WaitForChild("Accessories")
local AccessoryWeldsFolder = ReplicatedStorage.Assets:WaitForChild("AccessoryWelds")

local AccessoryModel = nil
local ColorSelected = nil

for i,v in pairs(workspace.AccessoryStore:GetDescendants()) do

	if v:IsA("BasePart") and v.Parent.Name == "Display" then
		local function RandomizeAccessories()
			if v:FindFirstChild("AccessoryOnDisplay") then
				v:FindFirstChild("AccessoryOnDisplay"):Destroy()
			end
			
			local NewAccessoryDisplay = Instance.new("StringValue")
			NewAccessoryDisplay.Name = "AccessoryOnDisplay"
			NewAccessoryDisplay.Value = NormalAccessories[math.random(1,#NormalAccessories)].Name
			NewAccessoryDisplay.Parent = v
		end
		
		local cd = 600
		local function Countdown()
			spawn(function()
				repeat
					wait(1)
					cd = cd -1
				until cd <= 0	
				cd = 600
				Countdown()
				RandomizeAccessories()
			end)
		end
		Countdown()
		RandomizeAccessories()
		
		if v:FindFirstChild("ClickDetector") == nil then

			local ShopOwner = v.Parent.Parent.Name

			local ClickDetector = Instance.new("ClickDetector",v)
			ClickDetector.Name = "removeme"
			
			ClickDetector.MouseClick:Connect(function(Player)
				local Character = Player.Character
				local PlayerGui = Player.PlayerGui
				local Stats = game.ServerStorage.PlayerData:FindFirstChild(Player.Name)

				if Stats.Village.Value ~= ShopOwner then
					return
				end

				local AccessoryShopFrame = PlayerGui:FindFirstChild("Shop").Accessory

				--We grab the Accessory Value located inside the part
				local AccessoryOnDisplay = v:FindFirstChild("AccessoryOnDisplay")

				if AccessoryOnDisplay == nil then
					return
				end

				--If the menu is already open and we click the box again we just close the menu
				if AccessoryShopFrame.Visible == true then
					if AccessoryModel ~= nil then
						AccessoryModel:Destroy()
						AccessoryModel = nil
					end
					AccessoryShopFrame.Visible = false
					return
				end

				local function Error(text)
					local s = script["Fail / Error SFX"]:Clone()
					s.Parent = Character.Head
					s:Play()
					spawn(function()
						wait(1)
						s:Destroy()
					end)
				end

				local function Success()
					local s = script.Bought:Clone()
					s.Parent = Character.Head
					s:Play()
					AccessoryShopFrame.Visible = false
					
					local Accessories = game.HttpService:JSONDecode(Stats.Accessories.Value)
					local AccessoryColor = tostring(AccessoryModel.Color)
					
					Accessories[AccessoryOnDisplay.Value] = AccessoryModel:WaitForChild("Stats"):WaitForChild("BasePos").Value
					Stats.Accessories.Value = game.HttpService:JSONEncode(Accessories)
					
					local AccessoryColors = game.HttpService:JSONDecode(Stats.AccessoryColors.Value)
					AccessoryColors[AccessoryOnDisplay.Value] = AccessoryColor
					Stats.AccessoryColors.Value = game.HttpService:JSONEncode(AccessoryColors)
					
					AccessoryModel = nil
					spawn(function()
						wait(1)
						s:Destroy()
					end)
				end

				if AccessoryOnDisplay.Value == "Cloth Sash" or AccessoryOnDisplay.Value == "Sand Vest" or AccessoryOnDisplay.Value == "Uzushio Cloak" or AccessoryOnDisplay.Value == "Strawhat" or AccessoryOnDisplay.Value == "Taki Cloak" or AccessoryOnDisplay.Value == "Fishnet" or AccessoryOnDisplay.Value == "Scarf" or AccessoryOnDisplay.Value == "Stone Jinbaori" or AccessoryOnDisplay.Value == "Beanie" or AccessoryOnDisplay.Value == "Feather Earrings" or AccessoryOnDisplay.Value == "Prayer Beads" or AccessoryOnDisplay.Value == "Snow Cape" or AccessoryOnDisplay.Value == "Full-Face Bandages" or AccessoryOnDisplay.Value == "Half-Face Bandages" or AccessoryOnDisplay.Value == "Hide Leg-Warmers" or AccessoryOnDisplay.Value == "Hide Wrist-Warmers" or AccessoryOnDisplay.Value == "Mist Strap" or AccessoryOnDisplay.Value == "Striped Leg-Warmers" or AccessoryOnDisplay.Value == "Striped Wrist-Warmers" or AccessoryOnDisplay.Value == "Frog Pouch" or AccessoryOnDisplay.Value == "Harness" or AccessoryOnDisplay.Value == "Leather Gloves" or AccessoryOnDisplay.Value == "Cloud Belt" or AccessoryOnDisplay.Value == "Cloud Breather" or AccessoryOnDisplay.Value == "Gauntlets" then
					--Village Accessories
					AccessoryShopFrame.Item.Text = string.upper(AccessoryOnDisplay.Value)
					AccessoryModel = AccessoriesFolder:WaitForChild(Stats.Village.Value):WaitForChild(AccessoryOnDisplay.Value):Clone()
					AccessoryModel.Anchored = false
					AccessoryModel.CanCollide = false
					AccessoryModel.CanTouch = false
					AccessoryModel.CanQuery = false
					AccessoryModel.Massless = true
					AccessoryModel.Parent = Character
					if AccessoryOnDisplay.Value == "Uzushio Cloak" then
						local AccessoryTorsoWeld = AccessoryWeldsFolder:WaitForChild(AccessoryOnDisplay.Value):WaitForChild("Torso"):Clone()
						AccessoryTorsoWeld.Part0 = AccessoryModel
						AccessoryTorsoWeld.Part1 = Character.Torso
						AccessoryTorsoWeld.Parent = AccessoryModel
						
						local AccessoryRAWeld = AccessoryWeldsFolder:WaitForChild(AccessoryOnDisplay.Value):WaitForChild("Right Arm"):Clone()
						AccessoryRAWeld.Part0 = AccessoryModel:WaitForChild("Right Arm")
						AccessoryRAWeld.Part1 = Character["Right Arm"]
						AccessoryRAWeld.Parent = AccessoryModel:WaitForChild("Right Arm")
						
						local AccessoryLAWeld = AccessoryWeldsFolder:WaitForChild(AccessoryOnDisplay.Value):WaitForChild("Left Arm"):Clone()
						AccessoryLAWeld.Part0 = AccessoryModel:WaitForChild("Left Arm")
						AccessoryLAWeld.Part1 = Character["Left Arm"]
						AccessoryLAWeld.Parent = AccessoryModel:WaitForChild("Left Arm")
					else
						local AccessoryWeld = AccessoryWeldsFolder:WaitForChild(AccessoryOnDisplay.Value):WaitForChild(AccessoryModel:WaitForChild("Stats"):WaitForChild("BasePos").Value):Clone()
						AccessoryWeld.Part0 = AccessoryModel
						AccessoryWeld.Part1 = Character[AccessoryModel:WaitForChild("Stats"):WaitForChild("BasePos").Value]
						AccessoryWeld.Parent = AccessoryModel
					end
					AccessoryShopFrame.Colors.Purchase.Text = "PURCHASE - "..AccessoryModel:WaitForChild("Stats"):WaitForChild("Cost").Value
					if AccessoryModel:WaitForChild("Stats"):WaitForChild("CanChangeColor").Value == true then

						for i,v in pairs(AccessoryShopFrame.Colors.ColorFolder:GetDescendants()) do
							if v:IsA("TextButton") then
								v.MouseButton1Down:Connect(function()
									--Clicked the Color
									ColorSelected = v.BackgroundColor3
								end)
							end
						end

						AccessoryShopFrame.Colors.Preview.MouseButton1Down:Connect(function()
							if ColorSelected ~= nil then
								for i,v in pairs(AccessoryModel:GetDescendants()) do
									if v:IsA("BasePart") or v:IsA("MeshPart") and v.Color == AccessoryModel.Color then
										v.Color = ColorSelected
									end
								end
								AccessoryModel.Color = ColorSelected
							end
						end)

						AccessoryShopFrame.Colors.Purchase.MouseButton1Down:Connect(function()

							if AccessoryModel == nil then
								return
							end

							local cost = AccessoryModel:WaitForChild("Stats"):WaitForChild("Cost").Value
							local tax = cost * (game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].MissionTax.Value/100)

							if Stats.Currency.Value < cost then
								Error("ERROR: Not enough Ryo!")
							else
								Stats.Currency.Value = Stats.Currency.Value - cost
								game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].Bank.Value + tax
								Success()
							end
						end)
					end
				else
					--Normal Accessories
					AccessoryShopFrame.Item.Text = string.upper(AccessoryOnDisplay.Value)
					AccessoryModel = AccessoriesFolder:WaitForChild("Test"):WaitForChild(AccessoryOnDisplay.Value):Clone()
					AccessoryModel.Anchored = false
					AccessoryModel.CanCollide = false
					AccessoryModel.CanTouch = false
					AccessoryModel.CanQuery = false
					AccessoryModel.Massless = true
					AccessoryModel.Parent = Character
					local AccessoryWeld = AccessoryWeldsFolder:WaitForChild(AccessoryOnDisplay.Value):WaitForChild(AccessoryModel:WaitForChild("Stats"):WaitForChild("BasePos").Value):Clone()
					AccessoryWeld.Part0 = AccessoryModel
					AccessoryWeld.Part1 = Character[AccessoryModel:WaitForChild("Stats"):WaitForChild("BasePos").Value]
					AccessoryWeld.Parent = AccessoryModel
					AccessoryShopFrame.Colors.Purchase.Text = "PURCHASE - "..AccessoryModel:WaitForChild("Stats"):WaitForChild("Cost").Value
					if AccessoryModel:WaitForChild("Stats"):WaitForChild("CanChangeColor").Value == true then

						for i,v in pairs(AccessoryShopFrame.Colors.ColorFolder:GetDescendants()) do
							if v:IsA("TextButton") then
								v.MouseButton1Down:Connect(function()
									--Clicked the Color
									ColorSelected = v.BackgroundColor3
								end)
							end
						end

						AccessoryShopFrame.Colors.Preview.MouseButton1Down:Connect(function()
							if ColorSelected ~= nil then
								for i,v in pairs(AccessoryModel:GetDescendants()) do
									if v:IsA("BasePart") or v:IsA("MeshPart") and v.Color == AccessoryModel.Color then
										v.Color = ColorSelected
									end
								end
								AccessoryModel.Color = ColorSelected
							end
						end)

						AccessoryShopFrame.Colors.Purchase.MouseButton1Down:Connect(function()

							if AccessoryModel == nil then
								return
							end

							local cost = AccessoryModel:WaitForChild("Stats"):WaitForChild("Cost").Value
							local tax = cost * (game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].MissionTax.Value/100)

							if Stats.Currency.Value < cost then
								Error("ERROR: Not enough Ryo!")
							else
								Stats.Currency.Value = Stats.Currency.Value - cost
								game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].Bank.Value + tax
								Success()
							end
						end)
					else
						AccessoryShopFrame.Colors.Purchase.MouseButton1Down:Connect(function()

							if AccessoryModel == nil then
								return
							end

							local cost = AccessoryModel:WaitForChild("Stats"):WaitForChild("Cost").Value
							local tax = cost * (game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].MissionTax.Value/100)

							if Stats.Currency.Value < cost then
								Error("ERROR: Not enough Ryo!")
							else
								Stats.Currency.Value = Stats.Currency.Value - cost
								game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].Bank.Value + tax
								Success()
							end
						end)
						
					end
				end	
				AccessoryShopFrame.Visible = true
			end)
		end
	end
end