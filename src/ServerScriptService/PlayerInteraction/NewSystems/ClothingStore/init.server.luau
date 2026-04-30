local SandClothing = {
	["Shirts"] = {
		[1] = "http://www.roblox.com/asset/?id=10540191378",
		[2] = "http://www.roblox.com/asset/?id=8209099725",
		[3] = "http://www.roblox.com/asset/?id=8230220963"
	},
	["Pants"] = {
		[1] = "http://www.roblox.com/asset/?id=10540197260",
		[2] = "http://www.roblox.com/asset/?id=8209108370",
		[3] = "http://www.roblox.com/asset/?id=8209106138"
	}
}
local LeafClothing = {
	["Shirts"] = {
		[1] = "http://www.roblox.com/asset/?id=15790589407",
		[2] = "http://www.roblox.com/asset/?id=18805757892",
		[3] = "http://www.roblox.com/asset/?id=8811281078"
		
	},
	["Pants"] = {
		[1] = "http://www.roblox.com/asset/?id=15790569779",
		[2] = "http://www.roblox.com/asset/?id=18805761897",
		[3] = "http://www.roblox.com/asset/?id=8811264933"
	}
}
local WhirlpoolClothing = {
	["Shirts"] = {
		[1] = "http://www.roblox.com/asset/?id=7525813988",
		[2] = "http://www.roblox.com/asset/?id=7525806483",
		[3] = "http://www.roblox.com/asset/?id=10524548200"
	},
	["Pants"] = {
		[1] = "http://www.roblox.com/asset/?id=7525807472",
		[2] = "http://www.roblox.com/asset/?id=7525807472",
		[3] = "http://www.roblox.com/asset/?id=10524551227"
	}
}
local StoneClothing = {
	["Shirts"] = {
		[1] = "http://www.roblox.com/asset/?id=10782606991",
		[2] = "http://www.roblox.com/asset/?id=7509242061",
		[3] = "http://www.roblox.com/asset/?id=8120965547"
	},
	["Pants"] = {
		[1] = "http://www.roblox.com/asset/?id=10782575767",
		[2] = "http://www.roblox.com/asset/?id=7526171776",
		[3] = "http://www.roblox.com/asset/?id=8120966486"
	}
}
local MistClothing = {
	["Shirts"] = {
		[1] = "http://www.roblox.com/asset/?id=6682876165",
		[2] = "http://www.roblox.com/asset/?id=8152278770",
		[3] = "http://www.roblox.com/asset/?id=8152283854"	
	},
	["Pants"] = {
		[1] = "http://www.roblox.com/asset/?id=6682939824",
		[2] = "http://www.roblox.com/asset/?id=8152282043",
		[3] = "http://www.roblox.com/asset/?id=8152287246"	
	}
}
local CloudClothing = {
	["Shirts"] = {
		[1] = "http://www.roblox.com/asset/?id=10238985464",
		[2] = "http://www.roblox.com/asset/?id=8169016157",
		[3] = "http://www.roblox.com/asset/?id=8168598041"
	},
	["Pants"] = {
		[1] = "http://www.roblox.com/asset/?id=10238993190",
		[2] = "http://www.roblox.com/asset/?id=8169018861",
		[3] = "http://www.roblox.com/asset/?id=8169035356"
	}
}

local SnowClothing = {
	["Shirts"] = {
		[1] = "http://www.roblox.com/asset/?id=9666430182",
		[2] = "http://www.roblox.com/asset/?id=9666417782",
		[3] = "http://www.roblox.com/asset/?id=10204570733"
	},
	["Pants"] = {
		[1] = "http://www.roblox.com/asset/?id=9666435801",
		[2] = "http://www.roblox.com/asset/?id=9666419496",
		[3] = "http://www.roblox.com/asset/?id=10204574360"
	}
}
local WaterfallClothing = {
	["Shirts"] = {
		[1] = "http://www.roblox.com/asset/?id=10229937968",
		[2] = "http://www.roblox.com/asset/?id=9996003415",
		[3] = "http://www.roblox.com/asset/?id=10229935853"	
	},
	["Pants"] = {
		[1] = "http://www.roblox.com/asset/?id=10229947142",
		[2] = "http://www.roblox.com/asset/?id=9996007123",
		[3] = "http://www.roblox.com/asset/?id=10229945823"	
	}
}

for a,b in pairs(workspace.ClothingStore:GetChildren()) do

	local ShopOwner = b.Name

	for i,v in pairs(b:GetChildren()) do 	 
		if string.match(v.Name,"Stand") then


			local isPaired,clanSpecific
			local function RandomizeOutfits()

				isPaired,clanSpecific = false,nil
				if v.Shirt then
					if ShopOwner == "Sand" then
						local x = math.random(1,#SandClothing.Shirts)
						if x >= 3 then
							isPaired = true
							v.Shirt.ShirtTemplate = SandClothing["Shirts"][x]	
							v.Pants.PantsTemplate = SandClothing["Pants"][x]
						else
							v.Shirt.ShirtTemplate = SandClothing["Shirts"][math.random(1,3)]							
						end
					elseif ShopOwner == "Leaf" then
						v.Shirt.ShirtTemplate = LeafClothing["Shirts"][math.random(1,#LeafClothing.Shirts)]
					elseif ShopOwner == "Whirlpool" then -- outfits should match
						local x = math.random(1,#WhirlpoolClothing.Shirts)
						if x <= 2 then
							isPaired = true
							v.Shirt.ShirtTemplate = WhirlpoolClothing["Shirts"][x]
							v.Pants.PantsTemplate = WhirlpoolClothing["Pants"][x]	
						else
							v.Shirt.ShirtTemplate = WhirlpoolClothing["Shirts"][x]
							v.Pants.PantsTemplate = WhirlpoolClothing["Pants"][3]	
						end

					elseif ShopOwner == "Stone" then -- outfits should match

						local x = math.random(1,3)
						local unpairedRNG1 = math.random(1,3)
						local unpairedRNG2 = math.random(1,3)
						if x <= 3 then --paired
							isPaired = true
							v.Shirt.ShirtTemplate = StoneClothing["Shirts"][x]
							v.Pants.PantsTemplate = StoneClothing["Pants"][x]
						else
							isPaired = false
							v.Shirt.ShirtTemplate = StoneClothing["Shirts"][unpairedRNG1]
							v.Pants.PantsTemplate = StoneClothing["Pants"][unpairedRNG2]
						end

					elseif ShopOwner == "Mist" then -- outfits should match
						local x = math.random(1,3)
						local unpairedRNG1 = math.random(1,3)
						local unpairedRNG2 = math.random(1,3)
						if x <= 3 then
							isPaired = true
							v.Shirt.ShirtTemplate = MistClothing["Shirts"][x]
							v.Pants.PantsTemplate = MistClothing["Pants"][x]
						else
							v.Shirt.ShirtTemplate = MistClothing["Shirts"][unpairedRNG1]
							v.Pants.PantsTemplate = MistClothing["Pants"][unpairedRNG2]
						end

					elseif ShopOwner == "Cloud" then -- outfits should match 
						isPaired = true
						local x = math.random(1,3)
						v.Shirt.ShirtTemplate = CloudClothing["Shirts"][x]
						v.Pants.PantsTemplate = CloudClothing["Pants"][x]
					elseif ShopOwner == "Snow" then
						isPaired = true
						local x = math.random(1,3)
						if x >= 3 then
							clanSpecific = "Tenro"
							isPaired = true
							v.Shirt.ShirtTemplate = SnowClothing["Shirts"][x]
							v.Pants.PantsTemplate = SnowClothing["Pants"][x]
						else
							v.Shirt.ShirtTemplate = SnowClothing["Shirts"][x]
							v.Pants.PantsTemplate = SnowClothing["Pants"][x]
						end

					elseif ShopOwner == "Waterfall" then
						isPaired = true
						local x = math.random(1,3)
						v.Shirt.ShirtTemplate = WaterfallClothing["Shirts"][x]
						v.Pants.PantsTemplate = WaterfallClothing["Pants"][x]
					end
				end
				if v.Pants then
					if ShopOwner == "Sand" and not isPaired then
						v.Pants.PantsTemplate = SandClothing["Pants"][math.random(1,3)]
					elseif ShopOwner == "Leaf" then
						v.Pants.PantsTemplate = LeafClothing["Pants"][math.random(1,3)]	
					end

				end			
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
					RandomizeOutfits()
				end)
			end
			Countdown()
			RandomizeOutfits()


			for i,v in pairs(v:GetChildren()) do --stands

				local click = Instance.new("ClickDetector", v)
				click.MaxActivationDistance = 5
				click.MouseClick:Connect(function(player)

					local gui = script.ClothingGUI:Clone()
					local frame = gui.Frame
					if not player.PlayerGui:FindFirstChild("ClothingGUI") then
						gui.Parent = player.PlayerGui
						spawn(function()
							if gui then
								while gui do 
									wait(.1)
									if frame and frame:FindFirstChild("Timer") then
										frame.Timer.Text = "NEW DISPLAYS IN: " .. cd .."s"
									end
								end	
							end

						end)
					else
						player.PlayerGui:FindFirstChild("ClothingGUI"):Destroy()
						gui.Parent = player.PlayerGui
						spawn(function()					
							if gui then
								while gui do 
									wait(.1)
									if frame and frame:FindFirstChild("Timer") then
										frame.Timer.Text = "NEW DISPLAYS IN: " .. cd .."s"
									end
								end	
							end
						end)
					end

					local character = player.Character
					local Data = game.ServerStorage.PlayerData[player.Name]
					local ToBuy

					frame.SelectShirt.MouseButton1Down:Connect(function()
						ToBuy = "Shirt"

						if isPaired then -- matching pairs
							frame.SelectShirt.BackgroundColor3 = Color3.fromRGB(255,255,255)
							frame.SelectPants.BackgroundColor3 = Color3.fromRGB(255,255,255)
							frame.Buy.Text = "Purchase Full Outfit - $1000"
						else
							frame.SelectShirt.BackgroundColor3 = Color3.fromRGB(255,255,255)
							frame.SelectPants.BackgroundColor3 = Color3.fromRGB(187, 152, 136)
						end
					end)
					frame.SelectPants.MouseButton1Down:Connect(function()
						ToBuy = "Pants"

						if isPaired then -- matching pairs
							frame.SelectShirt.BackgroundColor3 = Color3.fromRGB(255,255,255)
							frame.SelectPants.BackgroundColor3 = Color3.fromRGB(255,255,255)
							frame.Buy.Text = "Purchase Full Outfit - $1000"
						else
							frame.SelectShirt.BackgroundColor3 = Color3.fromRGB(187, 152, 136)
							frame.SelectPants.BackgroundColor3 = Color3.fromRGB(255,255,255)
						end
					end)

					frame.Close.MouseButton1Down:Connect(function()
						gui:Destroy()
					end)
					local cost = 500
					local tax = cost * (game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].MissionTax.Value/100)

					local function Error(text)
						frame.ErrorText.Text = text
						frame.ErrorText.Visible = true
						local s = script["Fail / Error SFX"]:Clone()
						s.Parent = character.Head
						s:Play()
						spawn(function()
							wait(1)
							s:Destroy()
							frame.ErrorText.Visible = false
						end)
					end
					local function Success()
						local s = script.Bought:Clone()
						s.Parent = character.Head
						s:Play()
						gui:Destroy()
						spawn(function()
							wait(1)
							s:Destroy()
						end)
					end
					frame.Buy.MouseButton1Down:Connect(function()
						if Data.Currency.Value < 500 then
							Error("ERROR: Not enough Ryo!")
						elseif Data.Village.Value ~= ShopOwner then
							Error("ERROR: Not your village!")
						elseif clanSpecific then
							local playerClan = game.ServerStorage.PlayerData[player.Name].Clan.Value
							if playerClan ~= clanSpecific then
								Error("ERROR: Have to be "..clanSpecific)
							end
						elseif Data.Village.Value == ShopOwner and isPaired then --matching pairs

							cost = 1000
							if Data.Currency.Value < 1000 then
								Error("ERROR: Not enough Ryo!")
							else
								Data.Shirt.Value = click.Parent.Parent:FindFirstChild("Shirt").ShirtTemplate
								Data.Pants.Value = click.Parent.Parent:FindFirstChild("Pants").PantsTemplate
								Data.Currency.Value = Data.Currency.Value - 1000
								game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].Bank.Value + tax
								Success()
							end

						elseif ToBuy == nil then
							Error("ERROR: Nothing selected!")
						else			

							if Data.Currency.Value < 500 then
								Error("ERROR: Not enough Ryo!")
							else
								Data[ToBuy].Value = click.Parent.Parent:FindFirstChild(ToBuy)[ToBuy.."Template"]
								Data.Currency.Value = Data.Currency.Value - 500
								cost = 500
								game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].Bank.Value = game.ReplicatedStorage.EconomyInfo.Villages[ShopOwner].Bank.Value + tax
								Success()
							end

						end
					end)
				end)
			end
		end
	end
end

