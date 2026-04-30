local character = script.Parent
local humanoid = script.Parent:FindFirstChildOfClass("Humanoid")
local player = game.Players:GetPlayerFromCharacter(character)
local serverFunctions = require(game.ServerScriptService.Functions)
local shared = require(game.ReplicatedStorage.Shared)
local physicsService = game:GetService("PhysicsService")
local url = ""
local webHook = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
local wipeModule = require(game.ServerScriptService:WaitForChild("Services").WIPE)

local Stats
if player then
	Stats = game.ServerStorage.PlayerData:WaitForChild(player.Name,30)
elseif character:FindFirstChild("Stats") then
	Stats = character.Stats
else
	error("Stat folder not found")
end

wait()
character.Parent = game.Workspace.Alive
local FakeHead = game.ServerStorage.Assets.Fake:Clone()
if player then
	local talking = false 
	local function onChatted(message)
		if talking then return end
		if character.Effects:FindFirstChild("Invis") then return end
		if not FakeHead:FindFirstChild("Head") then return end
		local syllables = math.max(1,math.ceil(message:len()/3))
		local lastChosenMouth = 1
		talking = true
		for i=1,syllables do
			local chosenMouth = math.random(1,4)
			repeat chosenMouth = math.random(1,4) until chosenMouth ~= lastChosenMouth
			lastChosenMouth = chosenMouth
			local mouthDecal = FakeHead.Head:FindFirstChild(tostring(chosenMouth))
			for i=1,4 do
				local decalToChange = FakeHead.Head:FindFirstChild(tostring(i))
				if decalToChange then
					decalToChange.Transparency = 1
				end
			end
			if mouthDecal then
				mouthDecal.Transparency = 0
			end
			wait(.15)
		end
		local mouthDecal = FakeHead.Head:FindFirstChild("1")
		for i=1,4 do
			local decalToChange = FakeHead.Head:FindFirstChild(tostring(i))
			if decalToChange then
				decalToChange.Transparency = 1
			end
		end
		if mouthDecal then
			mouthDecal.Transparency = 0
		end
		talking = false
	end
	player.Chatted:Connect(onChatted)
end

if player then
	if game.Players:FindFirstChild(player.Name) and (player.AccountAge - Stats:WaitForChild("DateRecord").Value) >= 4 then
		local difference = player.AccountAge - Stats.DateRecord.Value
		repeat
			game:GetService("RunService").Heartbeat:Wait()
			Stats.Age.Value = Stats.Age.Value + 1
			if Stats.Age.Value >= (Stats.Lifespan.Value / 2) then
				Stats.Experience.Value = math.clamp(Stats.Experience.Value - 80, 0, 6969)
			end
			if Stats.Age.Value >= (Stats.Lifespan.Value / 1.1) then -- Stats.Age.Value > Stats.Lifespan.Value
				if Stats.Age.Value > (Stats.Lifespan.Value + 9) then -- or Stats.Age.Value > ((Stats.Lifespan.Value / 1.1) + 10) then
					wipeModule.Wipe(player, true)
				--[[delay(math.random(60,120), function()
						if player then
							wipeModule.Wipe(player)
						end
					end)]]
				else
					if math.random(1, 10) > 9 then
						wipeModule.Wipe(player, true)
					--[[delay(math.random(60,120), function()
							if player then
								wipeModule.Wipe(player)
							end
						end)]]
					end
				end
			end
			difference = difference - 4
		until difference < 4
		Stats.DateRecord.Value = player.AccountAge
	end
	if Stats:WaitForChild("Lifespan").Value == 6969 then
		if Stats.Clan.Value ~= "Senju" and Stats.Clan.Value ~= "Uzumaki" then
			Stats.Lifespan.Value = math.random(90, 105)
		else
			Stats.Lifespan.Value = math.random(130, 160)
		end
	end
	if Stats:WaitForChild("Era").Value < 1.9 then
		Stats.Era.Value = 1.9
		Stats.Experience.Value = (math.min(Stats.SpentSkillPoints.Value, 24) * 30) + ((40 + ((Stats.SpentSkillPoints.Value-1) * 1.2)) * Stats.SpentSkillPoints.Value-1)
		if Stats.SpentSkillPoints.Value > Stats.Rank.Value then
			Stats.Rank.Value = Stats.SpentSkillPoints.Value
		end
		webHook:Send(url, player.Name.." has received their global exp fix to "..Stats.Experience.Value.." experience.", "Global Webhook")
	elseif Stats:WaitForChild("Era").Value == 1.9 then
		Stats.Era.Value = 2
		if Stats.Rank.Value >= 10 and not string.find(Stats.Title.Value, "kage") then
			local g = game.ServerStorage.OptionalWipe:Clone()
			g.Parent = player.PlayerGui
		end
	end

	if player.Name == "anchorman00" then
		local CrystalDragon = game.ServerStorage.Assets.CrystalDragon:Clone()
		local weld = Instance.new("Weld",CrystalDragon)
		weld.Part1 = CrystalDragon.HumanoidRootPart
		weld.Part0 = player.Character.Torso
		weld.C0 = CFrame.new(0,-1.7,0)*CFrame.Angles(0,0,0)
		CrystalDragon.Parent =  character
		local anim = CrystalDragon.AnimationController:LoadAnimation(script.Parent.Anims.Crystaldragon)
		anim:Play()
	end
end
-- uzumaki hand chains accessory

local colors = {
	[1] = Color3.fromRGB(255, 0, 0),
	[2] = Color3.fromRGB(85, 255, 255),
	[3] = Color3.fromRGB(255, 170, 255),
	[4] = Color3.fromRGB(0, 0, 255),
	[5] = Color3.fromRGB(255, 0, 255),
	[6] = Color3.fromRGB(255, 170, 0),
	[7] = Color3.fromRGB(255,255,255),
	[8] = Color3.fromRGB(0,0,0),
	[9] = Color3.fromRGB(120, 81, 169),
	[10] = Color3.fromRGB(255, 255, 255),
	[11] = Color3.fromRGB(255, 160, 160),
}

local col = colors[2]

if player then
	local data = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
	if data then
		if data.ClanType.Value >= 900 then
			col = colors[11]	
		elseif data.ClanType.Value >= 800 then
			col = colors[1]
		elseif data.ClanType.Value >= 700 then
			col = colors[3]
		elseif data.ClanType.Value >= 600 then
			col = colors[4]
		elseif data.ClanType.Value >= 500 then
			col = colors[5]
		elseif data.ClanType.Value >= 400 then
			col = colors[6]
		elseif data.ClanType.Value >= 300 then
			col = colors[7]
		elseif data.ClanType.Value >= 200 then
			col = colors[8]
		elseif data.ClanType.Value == 2 then
			col = colors[10]
		elseif data.ClanType.Value <= 1 then
			col = colors[9]
		end
	end

	--[[for i = 1,5 do 
		local elecparticles = script.Elec1:Clone()
		elecparticles.Color = ColorSequence.new{ColorSequenceKeypoint.new(0,col),ColorSequenceKeypoint.new(1,Color3.fromRGB())}
		elecparticles.Parent = character:FindFirstChild("Right Arm")
		task.spawn(function()
			repeat wait(2) 
				elecparticles:Emit(1)
			until
				not elecparticles 
		end)
	end]]

	for i,v in pairs(script:GetDescendants()) do
		if v:IsA("Beam") and col ~= colors[9] then
			v.LightEmission = 0
			v.Color = ColorSequence.new(col)
		end
		if v:IsA("Beam") and col == colors[9] then
			v.LightEmission = 0
			v.Color = ColorSequence.new{
				ColorSequenceKeypoint.new(0, col),
				ColorSequenceKeypoint.new(0.25, Color3.fromRGB()),
				ColorSequenceKeypoint.new(0.5, col),
				ColorSequenceKeypoint.new(0.75, Color3.fromRGB()),
				ColorSequenceKeypoint.new(1, col)
			}
		end
		if v:IsA("Beam") and col == colors[10] then
			v.LightEmission = 0
			v.Color = ColorSequence.new{
				ColorSequenceKeypoint.new(0, col),
				ColorSequenceKeypoint.new(0.25, Color3.fromRGB()),
				ColorSequenceKeypoint.new(0.5, col),
				ColorSequenceKeypoint.new(0.75, Color3.fromRGB()),
				ColorSequenceKeypoint.new(1, col)
			}
		end
		if v:IsA("Decal") and col == colors[9] then
			v.Color3 = Color3.fromRGB(0, 0, 0)
			v.Texture = "http://www.roblox.com/asset/?id=1147278020"
		end
		if v:IsA("Decal") and col == colors[10] then
			v.Color3 = Color3.fromRGB(170, 0, 0)
			v.Texture = "http://www.roblox.com/asset/?id=1147278020"
		end
	end
end

if Stats.Skills:FindFirstChild("Chain Bind") or Stats.Skills:FindFirstChild("Chain Pierce") then
	local a1 = script:WaitForChild("Arm")["1"]:Clone()
	a1.Parent = character["Right Arm"]
	--game.Debris:AddItem(a1, 1)
	local a2 = script:WaitForChild("Arm")["2"]:Clone()
	a2.Parent = character["Right Arm"]
	--game.Debris:AddItem(a2, 1)
	local b1 = script:WaitForChild("Arm").Beam:Clone()
	b1.Parent = character["Right Arm"]
	b1.Attachment0 = a1
	b1.Attachment1 = a2
	--game.Debris:AddItem(b1, 1)
	local b2 = script:WaitForChild("Arm").Beam1:Clone()
	b2.Parent = character["Right Arm"]
	b2.Attachment0 = a1
	b2.Attachment1 = a2
	local data = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
	if data.ClanType.Value <= 1 then
		local b3 = script:WaitForChild("Arm")["Flame"]:Clone()
		b3.Texture = "rbxassetid://286673503"
		b3.Parent = character["Right Arm"]
		b3.Color = ColorSequence.new(Color3.fromRGB(120, 81, 169))
		b3.Enabled = true
	end
	if data.ClanType.Value >= 2 then
		local b3 = script:WaitForChild("Arm")["Flame"]:Clone()
		b3.Texture = "rbxassetid://286673503"
		b3.Parent = character["Right Arm"]
		b3.LockedToPart = true
		b3.Color = ColorSequence.new{ColorSequenceKeypoint.new(0,col),ColorSequenceKeypoint.new(0.5,Color3.fromRGB()),ColorSequenceKeypoint.new(1,col)}
		b3.Enabled = true
	end

	--game.Debris:AddItem(b2, 1)
end

local function checkEye(side)
	local eyeType = Stats:FindFirstChild(side.."EyeType")
	if eyeType.Value == "3TomoeSharingan" and Stats.Rank.Value < 15 then
		if Stats.Rank.Value >= 9 then
			Stats:FindFirstChild(side.."EyeType").Value = "2TomoeSharingan"
		else
			Stats:FindFirstChild(side.."EyeType").Value = "1TomoeSharingan"
		end
	elseif eyeType.Value == "2TomoeSharingan" and Stats.Rank.Value < 9 then
		Stats:FindFirstChild(side.."EyeType").Value = "1TomoeSharingan"
	end
end

--checkEye("Left")
--checkEye("Right")
--[[
FakeHead.Head["Update_CF"].ToRead.Value = character.Head
FakeHead.Head["Update_CF"].ToWrite.Value = FakeHead.Head
FakeHead.Parent = character
]]
local fakeHeadWeld = Instance.new("Weld")
fakeHeadWeld.Part0 = FakeHead.Head
fakeHeadWeld.Part1 = character.Head
fakeHeadWeld.Parent = FakeHead.Head
FakeHead.Parent = character

local FakeHeadFamily = game.ServerStorage.Assets.Fake:Clone()
FakeHeadFamily.Head.Transparency = 0.99
FakeHeadFamily.Head.Size = Vector3.new(.1,.1,.1)
--FakeHeadFamily.Humanoid.Health = 0
--FakeHeadFamily.Humanoid.MaxHealth = 0
local familyHum = Instance.new("Humanoid")
local famTag = Instance.new("Folder")
famTag.Name = "IsFamilyHum"
famTag.Parent = familyHum
familyHum.Parent = FakeHeadFamily

FakeHeadFamily.Name = ""

do 
	local fakeHeadWeld = Instance.new("Weld")
	fakeHeadWeld.Part0 = FakeHeadFamily.Head
	fakeHeadWeld.Part1 = character.Head
	fakeHeadWeld.C0 = CFrame.new(0,-.9,0)
	fakeHeadWeld.Parent = FakeHeadFamily.Head 
end
local FamilyHeadGroup = Instance.new("Model")
FamilyHeadGroup.Name = "FamilyTitle"
FakeHeadFamily.Parent = FamilyHeadGroup
FamilyHeadGroup.Parent = character

local charName = character:WaitForChild("Effects").DisplayName
local emptyCharacter = "?" -- THis is not an empty string, it is a unicode character that is invisible

game["Run Service"].Heartbeat:Connect(function()
	if FakeHead.Parent and FakeHead:FindFirstChild("Head") and character:FindFirstChild("Head") then
		FakeHead.Head.Transparency = character.Head.Transparency--math.max(character.Head.Transparency,0.01)
		FakeHead.Head.Material = character.Head.Material
		FakeHead.Head.Reflectance = character.Head.Reflectance
		FakeHead.Head.Color = character.Head.Color
	end
	if character and character:FindFirstChild("Effects") and character.Effects:FindFirstChild("Hidden") then
		humanoid.DisplayName = emptyCharacter
	else
		if humanoid.DisplayName ~= charName.Value then
			humanoid.DisplayName = charName.Value
		end
	end
end)

local function doToDescendants(parent,className,toDo)
	for i,v in pairs(parent:GetDescendants()) do
		if v:IsA(className) then
			toDo(v)
		end
	end
end

local function resize(partsToResize, ratio)

	for i,v in pairs(partsToResize) do
		if not v then continue end
		if v:IsA("Accessory") then

			local oldPr = v.Parent

			local accessory = v:Clone()

			accessory.Parent = game.Lighting

			v:Destroy()

			doToDescendants(accessory,"BasePart",function(part)

				if not part:FindFirstChildOfClass("SpecialMesh") then

					if not part:FindFirstChild("OriginalSize") then

						local a = Instance.new("Vector3Value")
						a.Name = "OriginalSize"
						a.Value = part.Size
						a.Parent = part

					end

					part.Size = part.OriginalSize.Value * ratio

				end

			end)

			doToDescendants(accessory,"Attachment",function(attachment)

				if attachment.Parent.Name == "Handle" then

					if not attachment:FindFirstChild("OriginalPosition") then

						local a = Instance.new("Vector3Value")
						a.Name = "OriginalPosition"
						a.Value = attachment.Position
						a.Parent = attachment

					end

					attachment.Position = attachment.OriginalPosition.Value * ratio

				end

			end)

			doToDescendants(accessory,"SpecialMesh",function(mesh)

				if not mesh:FindFirstChild("OriginalScale") then

					local a = Instance.new("Vector3Value")
					a.Name = "OriginalScale"
					a.Value = mesh.Scale
					a.Parent = mesh

				end


				mesh.Scale = mesh.OriginalScale.Value * ratio

			end)

			delay(0.1,function()

				accessory.Parent = oldPr

				accessory.Parent.ChildAdded:Connect(function(child)

					if child:IsA("Accessory") and child.Name == accessory.Name and child ~= accessory then

						wait()

						child:Destroy()

					end

				end)

			end)

		elseif v:IsA("Attachment") then

			if not v:FindFirstChild("OriginalPosition") then

				local a = Instance.new("Vector3Value")
				a.Name = "OriginalPosition"
				a.Value = v.Position
				a.Parent = v

			end

			v.Position = v.OriginalPosition.Value * ratio

		elseif v:IsA("SpecialMesh") then

			if not v:FindFirstChild("OriginalScale") then

				local a = Instance.new("Vector3Value")
				a.Name = "OriginalScale"
				a.Value = v.Scale
				a.Parent = v

			end

			v.Scale = v.OriginalScale.Value * ratio

		elseif v:IsA("BasePart") then

			if not v:FindFirstChild("OriginalSize") then

				local a = Instance.new("Vector3Value")
				a.Name = "OriginalSize"
				a.Value = v.Size
				a.Parent = v

			end

			v.Size = v.OriginalSize.Value * ratio

		elseif v:IsA("JointInstance") then

			if not v:FindFirstChild("OriginalC0") then

				local a = Instance.new("CFrameValue")
				a.Name = "OriginalC0"
				a.Value = v.C0
				a.Parent = v

			end

			if not v:FindFirstChild("OriginalC1") then

				local a = Instance.new("CFrameValue")
				a.Name = "OriginalC1"
				a.Value = v.C1
				a.Parent = v

			end

			if v.Name ~= "Neck" then

				local c0, c1 = v.OriginalC0.Value, v.OriginalC1.Value
				c0 = c0-c0.p + c0.p*ratio
				c1 = c1-c1.p + c1.p*ratio
				v.C0, v.C1 = c0, c1

			elseif v.Name == "Neck" then

				local tempRatio = Vector3.new(0,1 - ((1 - ratio.Y)/2),0)

				local c0, c1 = v.OriginalC0.Value, v.OriginalC1.Value
				c0 = c0-c0.p + c0.p*tempRatio
				c1 = c1-c1.p + c1.p*tempRatio
				v.C0, v.C1 = c0, c1

			end

		end

		resize(v:GetChildren(),ratio)

	end

end

local TomForm = 0
local function updateCharSize()
	local parts = {character.HumanoidRootPart,
		character.Torso,
		character["Left Arm"],
		character["Right Arm"],
		character["Left Leg"],
		character["Right Leg"],
		character:FindFirstChild("Grip"),
		character:FindFirstChild("LeftGrip")
	}
	local npcProportions = Stats:FindFirstChild("Proportions")

	if TomForm == true then
		resize(parts,Vector3.new(1.09,1.2,1.09))
	elseif TomForm == false then
		resize(parts,Vector3.new(.95,.9,.95))
	elseif npcProportions then
		resize(parts,npcProportions.Value)
	elseif not npcProportions and not player then
		resize(parts,Vector3.new(1,1,1))
	elseif not npcProportions and player then
		resize(parts,serverFunctions.GetProportions(player))
	end
end

local bodyColors

function ApplyBodyColor(color)

	bodyColors.HeadColor3 = color
	bodyColors.LeftArmColor3 = color
	bodyColors.LeftLegColor3 = color
	bodyColors.RightArmColor3 = color
	bodyColors.RightLegColor3 = color
	bodyColors.TorsoColor3 = color
	FakeHead.Head.Color = color

end 




local variant 
if Stats:FindFirstChild("HeadbandColor") and Stats.HeadbandColor.Value == 1 then

	HeadbandVariants = {
		['Stone'] = {
			variant = "rbxassetid://489237822",
		}, 
		['Leaf'] = {
			variant = "rbxassetid://489237055",
		},
		['Cloud'] = {
			variant = "rbxassetid://489236858",
		},
		['Sand'] = {
			variant = "rbxassetid://488652666"
		},
		['Mist'] = {
			variant = "rbxassetid://488652540",
		},
		['Whirlpool'] = {
			variant = "rbxassetid://7526339775"
		}
	}
else

	HeadbandVariants = {
		['Stone']  = {
			variant = "rbxassetid://489237396",
		},
		['Leaf'] = {
			variant = "rbxassetid://488652579"
		},
		['Cloud'] = {
			variant = "rbxassetid://488652622"
		},
		['Sand'] = {
			variant = "rbxassetid://488652666"
		},
		['Mist'] = {
			variant = "rbxassetid://4879085697",
		},
		['Whirlpool'] = {
			variant = "rbxassetid://7526339775"
		}
	}
end
local headbandTextures = {
	Cloud = {
		Normal = HeadbandVariants['Cloud'].variant,
		Rogue = "rbxassetid://489240107",
	},
	Leaf = {
		Normal = HeadbandVariants['Leaf'].variant, 
		Rogue = "rbxassetid://489239555",
	},
	Mist = {
		Normal = HeadbandVariants['Mist'].variant,
		Rogue = "rbxassetid://489239173",
	},
	Sand = {
		Normal = HeadbandVariants['Sand'].variant,
		Rogue = "rbxassetid://489240511",
	},
	Sound = {
		Normal = "rbxassetid://5035758793",
		Rogue = "rbxassetid://5035758880",
	},
	Stone = {
		Normal = HeadbandVariants['Stone'].variant,
		Rogue = "rbxassetid://489238849",
	},
	Whirlpool = {
		Normal = HeadbandVariants['Whirlpool'].variant,
		Rogue = "rbxassetid://5035758442",
	},
}
local AppearanceThings = {}
local changingApperance = false
local lastChanged = 0

local function LoadAppearance()

	if changingApperance then
		return
	end
	if tick() - lastChanged <= 2 then
		return
	end
	changingApperance = true
	lastChanged = tick()
	local Clan = Stats:FindFirstChild("Clan").Value
	local Name = Stats:FindFirstChild("Name").Value
	local Village = Stats:FindFirstChild("Village").Value
	local Gender = Stats:FindFirstChild("Gender").Value or "Male"
	local hairColor = Stats:FindFirstChild("HairColor").Value
	local skinColor = Stats:FindFirstChild("SkinColor").Value
	local hair = Stats:FindFirstChild("Hair").Value
	local age = Stats:FindFirstChild("Age").Value
	local lifespan = Stats:FindFirstChild("Lifespan").Value
	local band = Stats:FindFirstChild("Headband").Value
	local HeadbandVillage = Stats:FindFirstChild("HeadbandVillage").Value

	if player then
		charName.Value = shared.GetName(player)
		--FakeHead.Name = shared.GetName(player)
	elseif character.Effects:FindFirstChild("ShadowClone") then
		charName.Value = Name.. " ".. Clan
		--FakeHead.Name = Name.. " ".. Clan
	else
		charName.Value = Name
		--FakeHead.Name = Name
	end

	for i,v in pairs(AppearanceThings) do
		v:Destroy()
	end

	AppearanceThings = {}

	local Appearance
	local AppearanceInfo
	if player then
		Appearance = game.Players:GetCharacterAppearanceAsync(math.max(player.UserId,1))
		AppearanceInfo = game.Players:GetCharacterAppearanceInfoAsync(math.max(player.UserId,1))
	end

	if Appearance then
		bodyColors = Appearance["Body Colors"]
	else
		bodyColors = Instance.new("BodyColors")
	end
	if skinColor ~= Color3.fromRGB(255,255,255) then
		ApplyBodyColor(skinColor)
	end
	bodyColors.Parent = character
	table.insert(AppearanceThings,bodyColors)

	local villageRoot = game.ServerStorage.Assets.Clothes.Villages:FindFirstChild(Village)

	local outfitID = Stats:FindFirstChild("VillageOutfit") and Stats.VillageOutfit.Value or 1

	local clothesSource = nil

	if villageRoot then
		local numberedFolder = villageRoot:FindFirstChild(tostring(outfitID))

		if numberedFolder then
			clothesSource = numberedFolder
		else
			clothesSource = villageRoot
		end
	end

	local shirt = nil

	if Stats.Shirt.Value ~= "" then
		shirt = Instance.new("Shirt")
		shirt.ShirtTemplate = Stats.Shirt.Value

	elseif clothesSource and clothesSource:FindFirstChildOfClass("Shirt") then
		shirt = clothesSource:FindFirstChildOfClass("Shirt"):Clone()

	elseif Appearance and Appearance:FindFirstChildOfClass("Shirt") then
		shirt = Appearance:FindFirstChildOfClass("Shirt"):Clone()
	end

	if shirt then
		shirt.Parent = character
		table.insert(AppearanceThings, shirt)
	end

	local pants = nil

	if Stats.Pants.Value ~= "" then
		pants = Instance.new("Pants")
		pants.PantsTemplate = Stats.Pants.Value

	elseif clothesSource and clothesSource:FindFirstChildOfClass("Pants") then
		pants = clothesSource:FindFirstChildOfClass("Pants"):Clone()

	elseif Appearance and Appearance:FindFirstChildOfClass("Pants") then
		pants = Appearance:FindFirstChildOfClass("Pants"):Clone()
	end

	if pants then
		pants.Parent = character
		table.insert(AppearanceThings, pants)
	end
	
	if Stats:FindFirstChild("Skills") and Stats.Skills:FindFirstChild("CosmeticChain") then
		local kunai = script:WaitForChild("Chains"):Clone()
		kunai.Anchored = false
		kunai.Parent = character
		kunai.Chains.Part0 = character["Right Arm"]
		kunai.Chains.Part1 = kunai

		local kunai2 = script.Chains:Clone()
		kunai2.Anchored = false
		kunai2.Parent = character
		kunai2.Chains.Part0 = character["Left Arm"]
		kunai2.Chains.Part1 = kunai2
		kunai2.Chains.C0 = CFrame.Angles(math.rad(0),math.rad(180),math.rad(0)) * CFrame.new(0,-0.2,0)
	end
	
	if Stats:FindFirstChild("Skills") and Stats.Skills:FindFirstChild("Lightning Fast Summoning") then
		local sg1 = game.ServerStorage.Assets.sg1:Clone()
		sg1.Base.rarmweld.Part0 = character["Right Arm"]
		sg1.Parent = character
		
		local sg2 = game.ServerStorage.Assets.sg2:Clone()
		sg2.Base.larmweld.Part0 = character["Left Arm"]
		sg2.Parent = character
	end
	
	if Stats:FindFirstChild("Skills") and Stats.Skills:FindFirstChild("ApeCurse") then
		local Tail = game.ServerStorage:WaitForChild("Assets"):WaitForChild("ApeTail"):Clone()
		Tail.Base.Weld.Part0 = character.Torso
		Tail.Cylinder.Weld.Part0 = character.Torso
		Tail.Parent = character
		Tail.AnimationController:LoadAnimation(Tail.TailIdle):Play()
	end

	--local tshirt = not villageClothes and Appearance:FindFirstChildOfClass("ShirtGraphic") or nil
	local tshirt
	if Appearance then
		tshirt = Appearance:FindFirstChildOfClass("ShirtGraphic")
	else
		tshirt = Stats:FindFirstChildOfClass("ShirtGraphic")
	end
	if tshirt then
		tshirt = tshirt:Clone()
		tshirt.Parent = character
		table.insert(AppearanceThings,tshirt)
	end

	--[[
	local face = Appearance:FindFirstChild("Face") or Apzpearance:FindFirstChild("face") or game.ServerStorage.Assets.face
	if face then
		face = face:Clone()
		face.Parent = FakeHead.Head
		table.insert(AppearanceThings,face)
	end
	]]

	if age >= (lifespan/2.7) then
		local percent = math.clamp((age/lifespan),0,1)
		if age < (lifespan/2) then
			percent = math.clamp((percent - 0.2),0,1)
		end
		hairColor = hairColor:lerp(Color3.fromRGB(192, 192, 192),percent)
		--print(percent)
	end

	for i, v in pairs(character:GetChildren()) do
		if v:IsA("Accessory") and v.Name == "Gourd" then
			print("destroyed?")
			v:Destroy()
		end
	end

	if Stats.Skills:FindFirstChild("Gourd") then
		if Stats.Clan.Value ~= "Kazesuna" then 
			Stats.Skills["Gourd"]:Destroy()
			local gourd = player.Backpack:FindFirstChild("Refill Sand") or character:FindFirstChild("Refill Sand")
			if gourd then
				gourd:Destroy()
			end
		else
			local acc = game.ServerStorage.Assets.Gourd:Clone()
			humanoid:AddAccessory(acc)
			local gourd = player.Backpack:FindFirstChild("Refill Sand") or character:FindFirstChild("Refill Sand")
			if not gourd then
				game.ServerStorage.JutsuTools["Refill Sand"]:Clone().Parent = player.Backpack
			end
		end
	end

	if player and player.UserId == 8404869 then
		local acc = game.ServerStorage.Assets.FacePlate:Clone()
		humanoid:AddAccessory(acc)
	end

	local hairIds = {}
	if hair == "" and Stats.Morph.Value ~= "Orochimaru" then -- aaaa new nikka... or he doesnt have any hair.. wtf.. bald...
		for i,v in pairs(AppearanceInfo["assets"]) do
			print(i,v)
			if v["assetType"] and v["assetType"]["name"] == "HairAccessory" or (string.find(string.lower(v["name"]), "goatee") 
				or string.find(string.lower(v["name"]), "beard") or string.find(string.lower(v["name"]), "stache"))  then
				table.insert(hairIds,v["id"])
			end
		end
		local newHairValue = ""
		for i,v in pairs(hairIds) do
			newHairValue = newHairValue.. tostring(v).. ","
		end
		newHairValue = string.sub(newHairValue,1,-2) -- trims 1 character off the end without using string.len... wtf how did i not know about this
		Stats:FindFirstChild("Hair").Value = newHairValue
	else
		hairIds = string.split(hair,",")
		for i,v in pairs(hairIds) do -- I dont wanna do tonumber() later :3
			hairIds[i] = tonumber(v)
		end
	end

	for i,v in pairs(hairIds) do
		local success ,msg = pcall(function()
			local hairModel = game:GetService("InsertService"):LoadAsset(v)
			if hairModel then
				local hairClone = hairModel:FindFirstChildOfClass("Accessory"):Clone()
				hairClone.Handle.CastShadow = false
				hairClone.Handle.CanCollide = false
				hairClone.Handle.Anchored = false
				hairClone.Handle.Color = hairColor

				if hairClone.Handle:IsA("MeshPart") then
					--hairClone.Handle.Texture = "rbxassetid://652531618"
					hairClone.Handle.Texture = "rbxassetid://845083731"
				end

				if hairClone.Handle:FindFirstChildOfClass("SpecialMesh") then
					--hairClone.Handle:FindFirstChildOfClass("SpecialMesh").TextureId = "rbxassetid://652531618"
					hairClone.Handle:FindFirstChildOfClass("SpecialMesh").TextureId = "rbxassetid://845083731"
					hairClone.Handle:FindFirstChildOfClass("SpecialMesh").VertexColor = Vector3.new(hairColor.r,hairColor.g,hairColor.b)
				end

				local hairTag = Instance.new("Folder")
				hairTag.Name = "IsHair"
				hairTag.Parent = hairClone
				hairClone.Parent = character
				hairModel:Destroy()

				table.insert(AppearanceThings,hairClone)
			end
		end)
		if not success then warn(msg) end
	end

	if AppearanceInfo then
		for i,v in pairs(AppearanceInfo["assets"]) do
			if v["assetType"] and v["assetType"]["name"] == "Face Accessory" or string.find(string.lower(v["name"]), "ninja" or "fin"  ) then
				for i,x in pairs(hairIds) do -- I dont wanna do tonumber() later :3
					if tonumber(x) == v["id"] then
						--print("FUCKK OFF")
						--return
					end
				end
				local hatModel = game:GetService("InsertService"):LoadAsset(v["id"])
				if hatModel:FindFirstChildOfClass("Accessory") then
					local hatClone = hatModel:FindFirstChildOfClass("Accessory"):Clone()
					hatClone.Handle.CastShadow = false
					hatClone.Handle.CanCollide = false
					hatClone.Handle.Anchored = false

					local hairTag = Instance.new("Folder")
					hairTag.Name = "IsFaceAccessory"
					hairTag.Parent = hatClone

					hatClone.Parent = character
					hatModel:Destroy()

					table.insert(AppearanceThings,hatClone)
				else
					hatModel:Destroy()
				end
			end
		end
	end

	local villageTextures = headbandTextures[HeadbandVillage]
	if villageTextures then
		local textureToUse = villageTextures["Normal"]
		if Village == "Rogue" or Village == "Akatsuki" then
			textureToUse = villageTextures["Rogue"]
		end
		if textureToUse then
			if band ~= "None" and game.ServerStorage.Assets.Headbands:FindFirstChild(band) then
				local headbandClone = game.ServerStorage.Assets.Headbands:FindFirstChild(band):Clone()
				-- Scaling
				local oPartNames = {
					["Waist"] = "Torso",
					["Left Arm"] = "Left Arm",
					["Right Arm"] = "Left Arm",
				}
				local newPart = oPartNames[headbandClone.Name] and character:FindFirstChild(oPartNames[headbandClone.Name]) or nil
				local origPart = oPartNames[headbandClone.Name] and game.StarterPlayer.StarterCharacter:FindFirstChild(oPartNames[headbandClone.Name]) or nil
				if origPart and newPart then
					headbandClone.Handle.Size = headbandClone.Handle.Size * (newPart.Size/origPart.Size)
					local headbandAttachment = headbandClone.Handle:FindFirstChildOfClass("Attachment")
					if headbandAttachment then
						headbandAttachment.Position = headbandAttachment.Position * (newPart.Size/origPart.Size)
					end
					local origSize = headbandClone.Handle:FindFirstChild("OriginalSize")
					if origSize then
						origSize:Destroy()
					end
				end
				headbandClone.Handle.TextureID = textureToUse
				headbandClone.Parent = character
				local headbandMarker = Instance.new("Folder")
				headbandMarker.Name = "IsHeadband"
				headbandMarker.Parent = headbandClone
				table.insert(AppearanceThings,headbandClone)
			end
		end
	end

	for i,v in pairs(character:GetDescendants()) do
		if v:IsA("BasePart") and physicsService:GetCollisionGroupName(v.CollisionGroupId) == "Default" then
			physicsService:SetPartCollisionGroup(v,"Players")
		end
	end

	if Stats.Morph.Value ~= "" and Stats.MorphEnabled.Value == true then

		for i,v in pairs(AppearanceThings) do
			v:Destroy()
		end

		local morph = game.ServerStorage.Morphs:FindFirstChild(Stats.Morph.Value)

		if morph:FindFirstChild("Body Colors") then
			for i,v in pairs(character:GetChildren()) do
				if v:IsA("BodyColors") then
					v:Destroy()
				end
			end
			local c = morph["Body Colors"]:Clone()
			c.Parent = character
			table.insert(AppearanceThings,c)
		end
		if morph:FindFirstChild("Name") then
			Stats:FindFirstChild("Name").Value = morph:FindFirstChild("Name").Value

			if morph:FindFirstChild("Name").Value == "Deidara" then
				local tongue1 = game.ServerStorage.Assets.Tongue:Clone()
				tongue1.Parent = character["Right Arm"]
				tongue1.HRT.HandWeld.Part1 = character["Grip"]
				tongue1.Humanoid:LoadAnimation(character.Anims.TongueHidden):Play()
				local tongue2 = game.ServerStorage.Assets.Tongue:Clone()
				tongue2.Parent = character["Left Arm"]
				tongue2.HRT.HandWeld.Part1 = character["LeftGrip"]
				tongue2.Humanoid:LoadAnimation(character.Anims.TongueHidden):Play()
			end

		end
		if morph:FindFirstChild("Clan") then
			Stats.Clan.Value = morph.Clan.Value
		end
		if morph:FindFirstChildOfClass("Accessory") then
			for i,v in pairs(character:GetChildren()) do
				if v:IsA("Accessory") then
					if not v:FindFirstChild("NoRemove") then
						v:Destroy()
					end
				end
			end
			for i,v in pairs(morph:GetChildren()) do
				if v:IsA("Accessory") then
					local c = v:Clone()
					humanoid:AddAccessory(c)
					--local c = v:Clone()
					--c.Parent = character
					table.insert(AppearanceThings,c)
				end
			end
		end

		if player then
			charName.Value = shared.GetName(player)
			--FakeHead.Name = shared.GetName(player)
		elseif character.Effects:FindFirstChild("ShadowClone") then
			charName.Value = Name.. " ".. Clan
			--FakeHead.Name = Name.. " ".. Clan
		else
			charName.Value = Name
			--FakeHead.Name = Name
		end

		if not morph:FindFirstChildOfClass("Shirt") then
			local shirt
			if Stats.Shirt.Value == "" and (Appearance and Appearance:FindFirstChildOfClass("Shirt")) then
				shirt = Appearance:FindFirstChildOfClass("Shirt")
			else
				shirt = Instance.new("Shirt")
				shirt.ShirtTemplate = Stats.Shirt.Value
			end
			if shirt then
				shirt = shirt:Clone()
				shirt.Parent = character
				table.insert(AppearanceThings,shirt)
			end
		else
			local existing = character:FindFirstChildOfClass("Shirt")
			if existing then
				existing:Destroy()
			end
			shirt = morph:FindFirstChildOfClass("Shirt"):Clone()
			shirt = shirt:Clone()
			shirt.Parent = character
			table.insert(AppearanceThings,shirt)
		end

		if not morph:FindFirstChildOfClass("Pants") then
			local pants
			if Stats.Pants.Value == "" and (Appearance and Appearance:FindFirstChildOfClass("Pants")) then
				pants = Appearance:FindFirstChildOfClass("Pants")
			else
				pants = Instance.new("Pants")
				pants.PantsTemplate = Stats.Pants.Value
			end
			if pants then
				pants = pants:Clone()
				pants.Parent = character
				table.insert(AppearanceThings,pants)
			end
		else
			local existing = character:FindFirstChildOfClass("Pants")
			if existing then
				existing:Destroy()
			end
			pants = morph:FindFirstChildOfClass("Pants"):Clone()
			pants = pants:Clone()
			pants.Parent = character
			table.insert(AppearanceThings,pants)	
		end

	end

	if Clan == "Hoshigaki" and player.UserId ~= 59316795 then
		local gills = game.ServerStorage.Assets.Faces.Gills:Clone()
		gills.Parent = FakeHead.Head
		table.insert(AppearanceThings,gills)
	end

	if Clan == "Hyuga" and Stats.ClanType.Value < 990 then
		local seal = game.ServerStorage.Assets.Faces.CBSeal:Clone()
		seal.Parent = FakeHead.Head
		table.insert(AppearanceThings,seal)
	end

	if Appearance then
		Appearance:Destroy()
	end


	changingApperance = false

	--if player and player.Name == "edumanchi" then
	--	local c = game.ServerStorage.RobeCapeAccessory:Clone()
	--		c.Parent = character
	--	end

end

local faceStuff = {}
local identifier = 0
local changingFace = false
local function LoadFace()
	if changingFace then
		return
	end

	changingFace = true
	for i,v in pairs(faceStuff) do
		v:Destroy()
	end
	faceStuff = {}

	local faceAssets = game.ServerStorage.Assets.Faces
	local leftEyeColor = Stats:FindFirstChild("LeftEyeColor")
	local leftEyeType = Stats:FindFirstChild("LeftEyeType")
	local leftEyeOwner = Stats:FindFirstChild("LeftEyeOwner")
	local rightEyeColor = Stats:FindFirstChild("RightEyeColor")
	local rightEyeType = Stats:FindFirstChild("RightEyeType")
	local rightEyeOwner = Stats:FindFirstChild("RightEyeOwner")
	local hairColor = Stats:FindFirstChild("HairColor")
	local gender = Stats:FindFirstChild("Gender").Value
	local faceType = "Default"

	if gender ~= "Male" and gender ~= "Female" then
		gender = "Male"
	end
	
	local noseFolder = faceAssets:FindFirstChild("Nose")
	if noseFolder then
		local noseDecal = noseFolder:FindFirstChild("Nose")
		if noseDecal then
			table.insert(faceStuff, noseDecal:Clone())
		end
	end

	local mouthStat = Stats:FindFirstChild("Mouth")
	local mouthIndex = mouthStat and tostring(mouthStat.Value) or "1"

	local mouthDecal = faceAssets.Mouths:FindFirstChild(mouthIndex)
	if mouthDecal then
		table.insert(faceStuff, mouthDecal:Clone())
	end

	local browsStat = Stats:FindFirstChild("Brows")
	local browIndex = browsStat and tostring(browsStat.Value) or "1"

	local eyebrowDecal = faceAssets.Brows:FindFirstChild(browIndex)
	if eyebrowDecal then
		local eyebrowDecalClone = eyebrowDecal:Clone()

		if hairColor then
			eyebrowDecalClone.Color3 =
				(Stats.MorphEnabled.Value and Stats.Morph.Value == "Orochimaru"
					and Color3.new(0,0,0))
				or hairColor.Value
		end

		table.insert(faceStuff, eyebrowDecalClone)
	end
	local exceptions = {
		["ObitoMS"] = "Normal",
		["ItachiMS"] = "Normal",
		["KakashiMS"] = "Normal",
		["IggyMSLeft"] = "Normal",
		["IggyMSRight"] = "Normal",
		["NilvMSLeft"] = "Normal",
		["NilvMSRight"] = "Normal",
		["PrideMSLeft"] = "Normal",
		["PrideMSRight"] = "Normal",
		["DayMSLeft"] = "Normal",
		["DayMSRight"] = "Normal",
		["RaikiMSLeft"] = "Normal",
		["RaikiMSRight"] = "Normal",
		["TruthEternalLeft"] = "Normal",
		["TruthEternalRight"] = "Normal",
		["KhanMSRight"] = "Normal",
		["KhanMSLeft"] = "Normal",
		["ElekMSLeft"] = "Normal",
		["ElekMSRight"] = "Normal",
		["RhaeEternalRight"] = "Normal",
		["RhaeEternalLeft"] = "Normal",
		["ShoMS"] = "Normal",
		["NormalMS"] = "Normal",
		["TrexMSLeft"] = "Normal",
		["TrexMSRight"] = "Normal",
		["NormalEternal"] = "Normal",
		["1TomoeSharingan"] = "Normal",
		["2TomoeSharingan"] = "Normal",
		["3TomoeSharingan"] = "Normal",
		["Ketsuryugan"] = "Normal",
		["RossLeftEye"] = "Normal",
		["RossRightEye"] = "Normal",
		["UnawakenedKetsuryugan"] = "Normal",
		["UnawakenedSharingan"] = "Normal",
		["Byakugan"] = "Normal",
		["Snake"] = "Normal",
		["YasirMSLeft"] = "Normal",
		["YasirMSRight"] = "Normal",
	}
	local dojutsu = {
		["ObitoMS"] = "Mangekyo",
		["ItachiMS"] = "Mangekyo",
		["KakashiMS"] = "Mangekyo",
		["ShoMS"] = "Mangekyo",
		["NormalMS"] = "Mangekyo",
		["TrexMS"] = "Mangekyo",
		["TrexMSLeft"] = "Mangekyo",
		["TrexMSRight"] = "Mangekyo",
		["NormalEternal"] = "Mangekyo",
		["IggyMSLeft"] = "Mangekyo",
		["IggyMSRight"] = "Mangekyo",
		["NilvMSLeft"] = "Mangekyo",
		["NilvMSRight"] = "Mangekyo",
		["PrideMSLeft"] = "Mangekyo",
		["PrideMSRight"] = "Mangekyo",
		["DayMSLeft"] = "Mangekyo",
		["DayMSRight"] = "Mangekyo",
		["RaikiMSLeft"] = "Mangekyo",
		["RaikiMSRight"] = "Mangekyo",
		["TruthEternalLeft"] = "Mangekyo",
		["TruthEternalRight"] = "Mangekyo",
		["ElekMSLeft"] = "Mangekyo",
		["ElekMSRight"] = "Mangekyo",
		["YasirMSLeft"] = "Mangekyo",
		["YasirMSRight"] = "Mangekyo",
		["RhaeEternalRight"] = "Mangekyo",
		["RhaeEternalLeft"] = "Mangekyo",
		["KhanMSRight"] = "Mangekyo",
		["KhanMSLeft"] = "Mangekyo",
		["1TomoeSharingan"] = "Sharingan",
		["2TomoeSharingan"] = "Sharingan",
		["3TomoeSharingan"] = "Sharingan",
		["Ketsuryugan"] = "Ketsuryugan",
		["RossLeftEye"] = "Ketsuryugan",
		["RossRightEye"] = "Ketsuryugan",
		["Byakugan"] = "Byakugan",
		["Rinnegan"] = "Rinnegan",
	}
	local hasSharingan = false
	local hasMangekyo = false
	local hasLeftMangekyo, hasRightMangekyo = false, false

	local hasKetsuryugan = false
	local hasByakugan = false
	local hasRinnegan = false
	local hasSnake = false
	local hasRossLeftEye = false
	local hasRossRightEye = false

	local hasLeftIggyMS = false
	local hasRightIggyMS = false

	local hasLeftTruthMS = false
	local hasRightTruthMS = false

	local hasLeftNilvMS = false
	local hasRightNilvMS = false

	local hasLeftDayMS = false
	local hasRightDayMS = false

	local hasLeftPrideMS = false
	local hasRightPrideMS = false

	local hasLeftElekMS = false
	local hasRightElekMS = false

	local hasLeftKhanMS = false
	local hasRightKhanMS = false

	local hasleftRhaeMS = false
	local hasRightRhaeMS = false
	
	local hasLeftYasirMS = false
	local hasRightYasirMS = false

	local hasLeftTrexMS = false
	local hasRightTrexMS = false

	local function addEye(eyeColor,eyeType,eyeOwner,side)
		local eyesAssets = faceAssets.Eyes:FindFirstChild(gender):FindFirstChild(eyeType.Value)
		if exceptions[eyeType.Value] then
			eyesAssets = faceAssets.Eyes:FindFirstChild(gender):FindFirstChild(exceptions[eyeType.Value])
		end
		if eyesAssets then
			local eyeAssets = eyesAssets:FindFirstChild(side)
			if eyeAssets then
				local colorDecal = eyeAssets:FindFirstChild("Color")
				local whitesDecal = eyeAssets:FindFirstChild("EyeWhites")
				local blinkDecal = eyeAssets:FindFirstChild("Blink")
				local stolenDojutsu
				local colorOverride
				if player then
					stolenDojutsu = eyeOwner.Value ~= player.UserId and dojutsu[eyeType.Value] -- player.Name
					if dojutsu[eyeType.Value] == "Sharingan" and Stats.Clan.Value == "Uchiha" then
						stolenDojutsu = false
					end
					if dojutsu[eyeType.Value] == "Byakugan" and Stats.Clan.Value == "Hyuga" then
						stolenDojutsu = false
					end
				else
					--stolenDojutsu = eyeOwner.Value ~= Stats:FindFirstChild("Name").Value and dojutsu[eyeType.Value]
					stolenDojutsu = false
				end
				if dojutsu[eyeType.Value] == "Sharingan" then
					hasSharingan = true
				elseif dojutsu[eyeType.Value] == "Ketsuryugan" then
					hasKetsuryugan = true
				elseif dojutsu[eyeType.Value] == "Byakugan" then
					hasByakugan = true
					colorDecal = game.ServerStorage.Assets.Faces.Eyes.Byakugan[side]:FindFirstChild("Color")
					colorOverride = Color3.fromRGB(255,255,255)
				elseif dojutsu[eyeType.Value] == "Mangekyo" then
					hasSharingan = true
					hasMangekyo = true

					if side == "Left" then
						hasLeftMangekyo = true
					end
					if side == "Right" then
						hasRightMangekyo = true
					end
				elseif dojutsu[eyeType.Value] == "Rinnegan" then
					hasRinnegan = true
				end

				if eyeType.Value == "RossLeftEye" then
					hasRossLeftEye = true
				elseif eyeType.Value == "RossRightEye" then
					hasRossRightEye = true
				end

				if eyeType.Value == "IggyMSLeft" then
					hasLeftIggyMS = true
				elseif eyeType.Value == "IggyMSRight" then
					hasRightIggyMS = true
				end

				if eyeType.Value == "NilvMSLeft" then
					hasLeftNilvMS = true
				elseif eyeType.Value == "NilvMSRight" then
					hasRightNilvMS = true
				end

				if eyeType.Value == "PrideMSLeft" then
					hasLeftPrideMS = true
				elseif eyeType.Value == "PrideMSRight" then
					hasRightPrideMS = true
				end

				if eyeType.Value == "DayMSLeft" then
					hasLeftDayMS = true
				elseif eyeType.Value == "DayMSRight" then
					hasRightDayMS = true
				end

				if eyeType.Value == "TruthEternalLeft" then
					hasLeftTruthMS = true
				elseif eyeType.Value == "TruthEternalRight" then
					hasRightTruthMS = true			
				end

				if eyeType.Value == "ElekMSLeft" then
					hasLeftElekMS = true
				elseif eyeType.Value == "ElekMSRight" then
					hasRightElekMS = true
				end

				if eyeType.Value == "TrexMSLeft" then
					hasLeftTrexMS = true
				elseif eyeType.Value == "TrexMSRight" then
					hasRightTrexMS = true
				end

				if eyeType.Value == "RhaeEternalLeft" then
					hasleftRhaeMS = true
				elseif eyeType.Value == "RhaeEternalRight" then
					hasRightRhaeMS = true
				end
				if eyeType.Value == "KhanMSLeft" then
					hasLeftKhanMS = true
				elseif eyeType.Value == "KhanMSRight" then
					hasRightKhanMS = true
				end
				if eyeType.Value == "YasirMSLeft" then
					hasLeftYasirMS = true
				elseif eyeType.Value == "YasirMSRight" then
					hasRightYasirMS = true
				end


				if eyeType.Value == "Snake" or (Stats.Morph.Value == "Orochimaru" and Stats.MorphEnabled.Value == true) then
					colorDecal = game.ServerStorage.Assets.Faces.Eyes.Snake[side]:FindFirstChild("Color")
					colorOverride = Color3.fromRGB(255,255,255)
					hasSnake = true
				end

				if Stats.Clan.Value == "Kaguya" then
					whitesDecal = game.ServerStorage.Assets.Faces.Eyes.Kaguya[gender][side]:FindFirstChild("EyeWhites")
				end

				if whitesDecal then
					local whitesDecalClone = whitesDecal:Clone()
					whitesDecalClone.Name = side.. "EyeWhites"
					table.insert(faceStuff,whitesDecalClone)
					if stolenDojutsu then
						whitesDecalClone.Transparency = 1
					end
				end
				if blinkDecal then
					local blinkDecalClone = blinkDecal:Clone()
					blinkDecalClone.Name = side.. "Blink"
					table.insert(faceStuff,blinkDecalClone)
					if stolenDojutsu then
						blinkDecalClone.Transparency = 0
					end
				end
				if colorDecal then
					local colorDecalClone = colorDecal:Clone()
					if eyeColor then
						colorDecalClone.Color3 = colorOverride or eyeColor.Value
						colorDecalClone.Name = side.. "Color"
						table.insert(faceStuff,colorDecalClone)
						if stolenDojutsu then
							local noBlink = Instance.new("Folder")
							noBlink.Name = "NoBlink"
							noBlink.Parent = colorDecalClone
							colorDecalClone.Transparency = 1
						end
					end
				end
			end
		end
	end
	addEye(leftEyeColor,leftEyeType,leftEyeOwner,"Left")
	addEye(rightEyeColor,rightEyeType,rightEyeOwner,"Right")

	local facialMarking = game.ServerStorage.Assets.Faces.Patterns:FindFirstChild(tostring(Stats:FindFirstChild("FacialMarking").Value))
	local markingColor = Stats:FindFirstChild("FacialMarkingColor").Value
	if Stats.Clan.Value == "Kaguya" then
		facialMarking = game.ServerStorage.Assets.Faces.Eyes.Kaguya.Markings
		markingColor = Color3.fromRGB(255,255,255)
	end
	if player and player.UserId == 8404869 then
		facialMarking = game.ServerStorage.Assets.Faces.Tobirama
		markingColor = Color3.fromRGB(170, 69, 69)
	end
	if facialMarking then
		local facialMarkingClone = facialMarking:Clone()
		facialMarkingClone.Color3 = markingColor
		table.insert(faceStuff,facialMarkingClone)
	end
	if hasSnake then
		local snakeMarkingClone = game.ServerStorage.Assets.Faces.Eyes.Snake.Markings:Clone()
		table.insert(faceStuff,snakeMarkingClone)
	end


	for i,v in pairs(faceStuff) do
		local newParent = FakeHead.Head
		v.Parent = newParent
	end

	local function dojutsuToolStuff(bool,toolName)
		if bool then
			local tool = character:FindFirstChildOfClass("Tool")
			if not player.Backpack:FindFirstChild(toolName) and (not tool or (tool and tool.Name ~= toolName)) then
				local dojutsuTool = game.ServerStorage.JutsuTools[toolName]:Clone()
				dojutsuTool.Parent = player.Backpack
			end
		else
			local charTool = character:FindFirstChildOfClass("Tool")
			local backpackTool = player.Backpack:FindFirstChild(toolName)
			if backpackTool then
				backpackTool:Destroy()
			end
			if charTool and charTool.Name == toolName then
				charTool:Destroy()
			end
		end
	end

	if player then
		dojutsuToolStuff(hasMangekyo,"Mangekyo Sharingan")
		dojutsuToolStuff(hasSharingan,"Sharingan")
		dojutsuToolStuff(hasKetsuryugan,"Ketsuryugan")
		dojutsuToolStuff(hasSnake, "Serpent Eyes")
		dojutsuToolStuff(hasRinnegan,"Sense")
		dojutsuToolStuff(hasRinnegan,"Push")
		dojutsuToolStuff(hasRinnegan,"Pull")
		dojutsuToolStuff(hasByakugan,"Byakugan")


		dojutsuToolStuff(hasLeftIggyMS, "Nintai-Ryoku")
		dojutsuToolStuff(hasRightIggyMS, "Shohi")
		dojutsuToolStuff(hasLeftYasirMS or hasRightYasirMS, "Hijack")
		dojutsuToolStuff(hasLeftTrexMS or hasRightTrexMS, "Timestop")
		dojutsuToolStuff(hasLeftTruthMS or hasRightTruthMS, "Jikanshokyo")

		dojutsuToolStuff((hasLeftDayMS and hasRightDayMS), "Jikunesu")

		dojutsuToolStuff((hasLeftNilvMS or hasRightNilvMS), "Kuroshiro")

		if hasRossLeftEye then
			if Stats.Rank.Value >= 8 then
				dojutsuToolStuff(hasRossLeftEye, "Blood Dragon Attack")
			end
			if Stats.Rank.Value >= 12 then
				dojutsuToolStuff(hasRossLeftEye, "Body Control")
			end
			if Stats.Rank.Value >= 16 then
				dojutsuToolStuff(hasRossLeftEye, "Kunai Genjutsu")
			end
		end

		if hasRossRightEye then
			if Stats.Rank.Value >= 4 then
				dojutsuToolStuff(hasRossRightEye, "Blood Awakening")
			end
			if Stats.Rank.Value >= 20 then
				dojutsuToolStuff(hasRossRightEye, "Blood Fusion")
			end
		end

		if hasMangekyo and hasLeftMangekyo and hasRightMangekyo then
			if Stats.MangekyoEXP.Value >= 200 then
				dojutsuToolStuff(hasMangekyo, "Ribcage Susanoo")
			end
			if Stats.MangekyoEXP.Value >= 500 then
				dojutsuToolStuff(hasMangekyo, "Skeletal Susanoo")
			end
		else
			dojutsuToolStuff(false, "Ribcage Susanoo")
			dojutsuToolStuff(false, "Skeletal Susanoo")
		end

		if Stats.Clan.Value == "Hyuga" and Stats.ClanType.Value >= 990 and Stats.Village.Value == "Leaf" then
			dojutsuToolStuff(hasByakugan,"Obey")
			dojutsuToolStuff(hasByakugan and Stats.Skills:FindFirstChild("64 Palms"),"128 Palms")
		else
			dojutsuToolStuff(hasByakugan and Stats.Skills:FindFirstChild("64 Palms"),"64 Palms")
		end

		dojutsuToolStuff(hasSharingan and Stats.Skills:FindFirstChild("Copy"),"Copy")
		dojutsuToolStuff(hasSharingan and Stats.Skills:FindFirstChild("Sharingan Genjutsu"),"Sharingan Genjutsu")
		dojutsuToolStuff(hasByakugan and Stats.Skills:FindFirstChild("Gentle Fist"),"Gentle Fist")
		dojutsuToolStuff(hasByakugan and Stats.Skills:FindFirstChild("Vacuum Palm"),"Vacuum Palm")
		dojutsuToolStuff(hasByakugan and Stats.Skills:FindFirstChild("Rotation"),"Rotation")
		-- dojutsuToolStuff(hasByakugan and Stats.Skills:FindFirstChild("64 Palms"),"64 Palms")
		dojutsuToolStuff(hasKetsuryugan and Stats.Skills:FindFirstChild("Exploding Human Technique"),"Exploding Human Technique")
		dojutsuToolStuff(hasKetsuryugan and Stats.Skills:FindFirstChild("Blood Spikes"),"Blood Spikes")
		dojutsuToolStuff(hasKetsuryugan and Stats.Skills:FindFirstChild("Ketsuryugan Genjutsu"),"Ketsuryugan Genjutsu")
	end

	if player then
		game.ReplicatedStorage.Remotes.StatChanged:FireClient(player,"Blindness",serverFunctions.GetBlindness(player))
	end

	changingFace = false

end

-- blinking
local blinked = false
local function setEyeBlinked(side,state)
	local blinkDecal = FakeHead.Head:FindFirstChild(side.. "Blink")
	local colorDecal = FakeHead.Head:FindFirstChild(side.. "Color")
	local eyeWhites = FakeHead.Head:FindFirstChild(side.. "EyeWhites")
	if character:FindFirstChild("Effects") and character.Effects:FindFirstChild("Sleeping") then
		state = true
	end 
	if blinkDecal and colorDecal and eyeWhites and not colorDecal:FindFirstChild("NoBlink") then
		blinkDecal.Transparency = state and 0 or 1
		colorDecal.Transparency = not state and 0 or 1
		eyeWhites.Transparency = not state and 0 or 1
	end
end
spawn(function()
	while true do
		wait(math.random(40,80)/10)
		if character:FindFirstChild("Head") and not character.Effects:FindFirstChild("Invis") and not character.Effects:FindFirstChild("Gates") and not Stats.Morph.Name == "Kakuzu" then
			if character.Head.Transparency ~= 1 then
				setEyeBlinked("Left",true)
				setEyeBlinked("Right",true)
			end
			wait(0.3)
			if character:FindFirstChild("Head") and character.Head.Transparency ~= 1 then
				setEyeBlinked("Left",false)
				setEyeBlinked("Right",false)
			end
		end
	end
end)


local queue = {}
local apperanceMain = {
	["Clan"] = true,
	["SkinColor"] = true,
	["HairColor"] = true,
	["Gender"] = true,
	["Name"] = true,
	["First"] = true,
	["Age"] = true,
	["Hair"] = true,
	["Village"] = true,
	["Morph"] = true,
	["Headband"] = true,
	["Shirt"] = true,
	["Pants"] = true,
	["MorphEnabled"] = true,
}
local apperanceFace = {
	["Gender"] = true,
	["HairColor"] = true,
	["Clan"] = true,
	["LeftEyeColor"] = true,
	["RightEyeColor"] = true,
	["LeftEyeType"] = true,
	["Brows"] = true,
	["Mouth"] = true,
	["RightEyeType"] = true,
	["First"] = true,
	["FacialMarking"] = true,
	["MorphEnabled"] = true,
}
local scaleMain = {
	["Gender"] = true,
	["Age"] = true,
	["First"] = true,
}
local function handleChange(valName)
	if table.find(queue,valName) then
		return
	end
	table.insert(queue,valName)
	--print(valName.. " Queued")
	repeat wait() until table.find(queue,valName) == 1
	--print(valName.. " Working")
	if scaleMain[valName] then
		updateCharSize()
	end
	if apperanceMain[valName] then
		LoadAppearance()
	end
	if apperanceFace[valName] then
		LoadFace()
	end
	wait()
	--print(valName.. " Completed")
	table.remove(queue,table.find(queue,valName))
end

handleChange("First")

Stats:FindFirstChild("Age"):GetPropertyChangedSignal("Value"):Connect(function()
	if not character.Effects:FindFirstChild("CreationRebirth") then
		handleChange("Age")
	end
end)
Stats:WaitForChild("Height",math.huge):GetPropertyChangedSignal("Value"):Connect(function()
	updateCharSize()
end)

if Stats:FindFirstChild("VillageOutfit") then
	Stats.VillageOutfit:GetPropertyChangedSignal("Value"):Connect(function()
		handleChange("Village")
	end)
end

--if Stats.Skills:FindFirstChild("SunAura") then
do
	local sb = Instance.new("Folder")
	sb.Name = "SunBuff"
	coroutine.wrap(function()
		while wait(1) do
			if Stats.Skills:FindFirstChild("SunAura") then
				if TomForm ~=true and game.Lighting.ClockTime > 6.3 and game.Lighting.ClockTime < 18 then
					TomForm = true
					updateCharSize()
					sb.Parent = character:FindFirstChild("Effects")
					local s = script.TomTransform1:Clone()
					s.Parent = character.HumanoidRootPart
					s:Play()
					for _,v in next, character:GetChildren() do
						if v:IsA("BasePart") and v.Transparency ==0 and not v:FindFirstChild("SunAura")  then
							local aura = script.SunAura:Clone()
							aura.Parent = v
							aura:Emit(30)
							game.Debris:AddItem(aura,2)
						end
					end
					sb.Parent = character:FindFirstChild("Effects")
				elseif TomForm ~= false and (game.Lighting.ClockTime > 18 or (game.Lighting.ClockTime > 0 and game.Lighting.ClockTime < 6.3)) then
					TomForm = false
					updateCharSize()
					sb.Parent = nil
					local s = script.TomTransform2:Clone()
					s.Parent = character.HumanoidRootPart
					s:Play()
					for _,v in next, character:GetChildren() do
						if v:IsA("BasePart") and v.Transparency ==0 and not v:FindFirstChild("SunAura")  then
							local aura = script.SunAura2:Clone()
							aura.Parent = v
							aura:Emit(30)
							game.Debris:AddItem(aura,2)
						end
					end
				end
			else
				sb.Parent = nil
				Stats.Skills.ChildAdded:Wait()
			end
		end
	end)()
end

--[[coroutine.wrap(function()
	while wait(1) do
		if Stats.Playtime.Value > 0 then
			Stats.Playtime.Value = math.max(0, Stats.Playtime.Value - 1)
		else
			local kick = true
			if not game:GetService("RunService"):IsStudio() then
				for i,v in pairs(game.Workspace.Alive:GetChildren()) do
					if game.ServerStorage.PlayerData:FindFirstChild(v.Name) and v.Name ~= "Alive" then
						local stat = game.ServerStorage.PlayerData[v.Name]
						if stat.Village.Value == "Akatsuki" or stat.Hunted.Value then
							kick = false
						end
					end		
				end
				if Stats.Hunted.Value or Stats.InCombat.Value or Stats.InBeserk.Value or game.CollectionService:HasTag(player, "BeingHunted") then
					kick = false
				end
				if kick then
					local iFrame = Instance.new("BoolValue", character.Effects)
					iFrame.Name = "iFrame"
					Stats.InCombat.Value = false
					Stats.Hunted.Value = false
					Stats.InBeserk.Value = false
					character.Effects:Destroy()
					game.CollectionService:RemoveTag(player, "BeingHunted")
					wait()
					player:Kick("Your daily allotted 2 hours of playtime has ended. If you wish to play more, return tomorrow.")
				end
			end
		end
	end
end)()]]

Stats:FindFirstChild("Clan"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("Clan")
end)
Stats:FindFirstChild("SkinColor"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("SkinColor")
end)
Stats:FindFirstChild("HairColor"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("HairColor")
end)
Stats:FindFirstChild("Gender"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("Gender")
end)
Stats:FindFirstChild("Name"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("Name")
end)
if Stats:FindFirstChild("Brows") then
	Stats.Brows:GetPropertyChangedSignal("Value"):Connect(function()
		handleChange("Brows")
	end)
end

if Stats:FindFirstChild("Mouth") then
	Stats.Mouth:GetPropertyChangedSignal("Value"):Connect(function()
		handleChange("Mouth")
	end)
end
Stats:FindFirstChild("MorphEnabled"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("MorphEnabled")
end)
Stats:FindFirstChild("Hair"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("Hair")
end)
Stats:FindFirstChild("Village"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("Village")
end)
Stats:FindFirstChild("FacialMarking"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("FacialMarking")
end)
Stats:FindFirstChild("Morph"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("Morph")
end)
Stats:FindFirstChild("Headband"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("Headband")
end)
Stats:FindFirstChild("Shirt"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("Shirt")
end)
Stats:FindFirstChild("Pants"):GetPropertyChangedSignal("Value"):Connect(function()
	handleChange("Pants")
end)
local function setupEye(side)
	Stats:FindFirstChild(side.. "EyeColor"):GetPropertyChangedSignal("Value"):Connect(function()
		handleChange(side.. "EyeColor")
	end)
	Stats:FindFirstChild(side.. "EyeType"):GetPropertyChangedSignal("Value"):Connect(function()
		handleChange(side.. "EyeType")
	end)
end
setupEye("Left")
setupEye("Right")
local dojutsuToolStuff = {
	["Gentle Fist"] = true,
	["Vacuum Palm"] = true,
	["Rotation"] = true,
	["64 Palms"] = true,
	["Obey"] = true,
	["Copy"] = true,
	["Sharingan Genjutsu"] = true,
	["Blood Spikes"] = true,
	["Ketsuryugan Genjutsu"] = true,
	["Exploding Human Technique"] = true,
}
local physicalItems = {
	["Gourd"] = true
}
Stats.Skills.DescendantAdded:Connect(function(d)
	game:GetService("RunService").Heartbeat:Wait()
	if dojutsuToolStuff[d.Name] then
		handleChange("LeftEyeType")
	end
	if physicalItems[d.Name] then
		handleChange("Clan") -- could honestly be anything
	end
end)
Stats.Skills.DescendantRemoving:Connect(function(d)
	game:GetService("RunService").Heartbeat:Wait()
	if dojutsuToolStuff[d.Name] then
		handleChange("LeftEyeType")
	end
	if physicalItems[d.Name] then
		handleChange("Clan") -- could honestly be anything
	end
end)
player.Chatted:Connect(function(msg)
	if msg == "/e cinematic" then
		game.ReplicatedStorage.DoCinematic:FireClient(game.Players[player.Name])
	end
end)
character:WaitForChild("Effects").ChildRemoved:Connect(function(child)
	if child.Name == "Sleeping" then
		setEyeBlinked("Left",true)
		setEyeBlinked("Right",true)
	end
end)
character:WaitForChild("Effects").ChildAdded:Connect(function(child)
	if child.Name == "Sleeping" then
		setEyeBlinked("Left",true)
		setEyeBlinked("Right",true)
	end
end)