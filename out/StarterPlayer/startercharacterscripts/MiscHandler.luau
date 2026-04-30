local Character = script.Parent
local LocalPlayer = game.Players:GetPlayerFromCharacter(Character)
local Humanoid = Character.Humanoid
local Effects = Character:WaitForChild("Effects",30)
if not Character:FindFirstChild("Effects") then return end
local serverFunctions = require(game.ServerScriptService.Functions)
local webHook = require(game.ServerScriptService.Services.WebhookService)
local dojutsuUrl = ""
local rankUrl = ""
local flyUrl = ""
_G.HasHealed = {}

for i,v in pairs(Effects:GetChildren()) do
	if v.Name == "Stunned" or v.Name == "Attacking" or v.Name == "Speed" or v.Name == "Jump" or v.Name == "Ragdolled" then
		v:Destroy()
	end 
end

local TweenService = game:GetService("TweenService")

local Debris = game:GetService("Debris")
local DamageService = require(game.ServerScriptService.Services.DamageService)

local Assets = game.ServerStorage.Assets

local Stats
if LocalPlayer then
	Stats = game.ServerStorage.PlayerData:WaitForChild(LocalPlayer.Name)
elseif Character:FindFirstChild("Stats") then
	Stats = Character.Stats
else
	if game.Players:FindFirstChild(Character.Name) then
		Character:Destroy()
	end

	error("Stat folder not found")
end

if Stats:FindFirstChild("InBeserk") then
	Stats.InBeserk.Value = false
end

if Stats:FindFirstChild("InStage2") then
	Stats.InStage2.Value = false
end

local hunger = Stats:WaitForChild("Hunger")
Stats:WaitForChild("HealthStat")
Stats:WaitForChild("ChakraStat")
Effects.Hunger.Value = hunger.Value

repeat game:GetService("RunService").Heartbeat:Wait() until Character

if LocalPlayer then 
	if LocalPlayer.Name == "PotatoesDesu" then
		hunger.Value = math.huge
		LocalPlayer.CameraMaxZoomDistance = math.huge
		local ZetsuStuff = script.Zetsu
		local s = ZetsuStuff.LocalSense:Clone()
		s.Parent = LocalPlayer.Backpack
		s.Disabled = false
		local s2 = ZetsuStuff.LocalSensedd:Clone()
		s2.Parent = LocalPlayer.Backpack
		s2.Disabled = false
		reflex = Instance.new("BoolValue",Character.Effects)
		reflex.Name = "UchihaReflex"
		Character.Effects:FindFirstChild("Hunger").Value = math.huge
		local speedVal = Instance.new("NumberValue",Character.Effects)
		speedVal.Name = "Speed"
		speedVal.Value = 5
		local comboSpeedVal = Instance.new("NumberValue",Character.Effects)
		comboSpeedVal.Name = "ComboBoost"
		comboSpeedVal.Value = 0.05
		local handSignBoost = Instance.new("NumberValue")
		handSignBoost.Name = "HandSignBoost"
		handSignBoost.Value = 0.07
	end
end

if LocalPlayer and LocalPlayer.UserId == 781066 then
	reflex = Instance.new("BoolValue",Character.Effects)
	reflex.Name = "UchihaReflex"
end

-- Did a different way
--Character:WaitForChild("Health"):Destroy()

function sub(...)
	coroutine.wrap(...)()
end


local bodyAttach = Instance.new("Attachment",Character.Torso)
bodyAttach.Name = "BodyAttach"

local rank = Stats.Rank.Value
Effects.Rank.Value = rank

--Humanoid.MaxHealth = 100 + Stats.Rank.Value * 9
--Effects.Chakra.MaxValue = 100 + Stats.Rank.Value * 16.5

local taiboost = Instance.new("NumberValue",Effects)
taiboost.Name = "TaiBoost"
--taiboost.Value = Stats.Rank.Value / 9

local jutsuBoost = Instance.new("NumberValue",Effects)
jutsuBoost.Name = "HandSignBoost"
--jutsuBoost.Value = Stats.Rank.Value / 150


local expFixUrl = ""
local OldEXP = Stats.Experience.Value
function statsUpdated()
	--taiboost.Value = Stats.Rank.Value / 9
	--jutsuBoost.Value = Stats.Rank.Value / 150

	local dataFolder = Stats
	local exp = Stats.Experience.Value
	local newExp = math.min(exp, 2372)
	local rankExp = (math.min(dataFolder.SpentSkillPoints.Value + 1, 24) * 30) + ((40 + (dataFolder.SpentSkillPoints.Value * 1.2)) * dataFolder.SpentSkillPoints.Value)	
	-- print("Rank requirement for rank "..Stats.Rank.Value.." is "..rankExp..".")

	if tostring(Stats.Experience.Value) == "nan" then
		coroutine.wrap(webHook:Send(expFixUrl, LocalPlayer.Name.." has had their exp reset to their required rank exp.", "Experience Fix Webhook"))
		Stats.Experience.Value = rankExp / 2
	end

	if dataFolder.Village.Value == "Rogue" then
		rankExp = rankExp * 1.30
	end

	rank = Stats.Rank.Value
	local multi = 0 -- 0h
	if rank >= 5 then
		multi = 1 -- 1h
	end
	if rank >= 8 then
		multi = 2 -- 2h
	end
	if rank >= 14 then
		multi = 3 -- 3h
	end
	if rank >= 20 then
		multi = 4 -- 4h
	end

	-- changed the ranking times the above times are inaccurate
	local isready = true
	if rank >= 5 and Stats.Title.Value == "Academy Student" then
		isready = false
		newExp = math.min(newExp, rankExp)
	elseif rank >= 8 and (Stats.Title.Value == "Academy Student" or Stats.Title.Value == "Genin") then
		isready = false
		newExp = math.min(newExp, rankExp)
	elseif rank >= 14 and (Stats.Title.Value == "Academy Student" or Stats.Title.Value == "Genin" or Stats.Title.Value == "Chunin") then
		isready = false
		newExp = math.min(newExp, rankExp)
	elseif rank >= 20 and (Stats.Title.Value == "Academy Student" or Stats.Title.Value == "Genin" or Stats.Title.Value == "Chunin" or Stats.Title.Value == "Special Jounin") then
		isready = false
		newExp = math.min(newExp, rankExp)
	elseif rank >= 24 then
		isready = false
		newExp = math.min(newExp, rankExp)
	end
	if rank == 24 then	
		if exp <= 1000 then		
			dataFolder.Experience.Value = 1000
		end
	end



	if Stats.Title.Value == "Rogue" and Stats.Village.Value ~= "Rogue" then
		Stats.Title.Value = "Academy Student"
	end

	local blacklist = {}

	local function CheckWhitelist()
		if not LocalPlayer then
			return true
		end
		if LocalPlayer.Name == "VVasteAway" or LocalPlayer.Name == "Jtallex" then
			return true
		end
		if string.match(Stats.Title.Value, "kage") then
			Stats.Shirt.Value = ""
			Stats.Pants.Value = ""
			return true
		end
		if Stats.Jin.Value >= 1 then
			Stats.Shirt.Value = ""
			Stats.Pants.Value = ""
			return true
		end
		if Stats.Title.Value == "Akatsuki" then
			return true
		end
		if Stats.Title.Value == "Rogue" then
			return true
		end

		-- lol none of these apply to u

		return false
	end

	local isEligible = CheckWhitelist()

	local rankCd = (os.time() - dataFolder.LastRankUp.Value) > (60 * 60 * multi)

	if rankCd then
		if newExp >= rankExp and isready then
			dataFolder.LastRankUp.Value = os.time()
			dataFolder.Rank.Value = dataFolder.Rank.Value + 1
			dataFolder.SkillPoints.Value = dataFolder.SkillPoints.Value + 1
			dataFolder.AttributePoints.Value = dataFolder.AttributePoints.Value + 10
			dataFolder.SpentSkillPoints.Value = dataFolder.SpentSkillPoints.Value + 1
			rankExp = (math.min(dataFolder.SpentSkillPoints.Value + 1, 24) * 30) + ((40 + (dataFolder.SpentSkillPoints.Value * 1.2)) * dataFolder.SpentSkillPoints.Value)
			spawn(function()
				webHook:Send(rankUrl, LocalPlayer.Name.." has ranked up to "..rank..".")
			end)
			if dataFolder.Village.Value == "Rogue" then
				rankExp = rankExp * 1.3
			end
			game.ReplicatedStorage.Plays:FireClient(LocalPlayer, "Lev")
		end
	else

	end

	taiboost.Value = (Stats.Experience.Value / 937.5) * 0.75
	jutsuBoost.Value = Stats.HandsignExperience.Value / 31250

	local HealthFraction = Humanoid.Health / Humanoid.MaxHealth
	Humanoid.MaxHealth = 225 + (Stats.Experience.Value * 0.0864)
	Humanoid.MaxHealth = Humanoid.MaxHealth + (Stats.HealthStat.Value * 6)
	local ChakraFraction = Effects.Chakra.Value / Effects.Chakra.MaxValue
	Effects.Chakra.MaxValue = 250 + (Stats.Rank.Value * 16.5)
	Effects.Chakra.MaxValue = Effects.Chakra.MaxValue * 1.5
	Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + (Stats.ChakraStat.Value * 10)


	if string.find(Stats.Title.Value, "Akatsuki") and LocalPlayer then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 1850
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 3000
	end

	if string.find(Stats.Title.Value, "kage") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 900 --250
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 1450 --550
	end

	if string.find(Stats.Title.Value, "Jounin") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 200 --250
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 1000 --550
	end

	if string.find(Stats.Title.Value, "Chunin") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 150 --250
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 850 --550
	end

	if string.find(Stats.Title.Value, "Genin") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 100 --250
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 450 --550
	end

	if string.find(Stats.Title.Value, "Academy Student") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 75 --250
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 200 --550
	end

	if string.find(Stats.Title.Value, "Anbu") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 250 --250
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 1100 --550
	end

	if string.find(Stats.Title.Value, "Anbu Captain") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 300 --250
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 1150 --550
	end

	if string.find(Stats.Title.Value, "Clan Head") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 350 --250
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 1200 --550
	end

	if string.find(Stats.Title.Value, "Advisor") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 400 --250
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 1275 --550
	end


	if Stats.Clan.Value == "Bossraid" or string.find(Stats.Title.Value, "Raidboss") and LocalPlayer then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 260 --250
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 550 --550
	end

	if Stats.Morph.Value == "Hidan" then
		local spb = Instance.new("NumberValue")
		spb.Name = "SpeedBoost"
		spb.Value = 8
		spb.Parent = Effects
		Humanoid.MaxHealth = Humanoid.MaxHealth + 100000
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 400 --550
	end
	if Stats.Morph.Value == "Kisame" then
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 1000
	end
	if Stats.Morph.Value == "Pain" then
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 500
	end
	if Stats.Morph.Value == "Kakuzu" then
		local mask = game.ServerStorage.Assets.KakuzuHead:Clone()
		mask.Parent = Character
		local weld = mask.weld:Clone()
		weld.Part0 = mask
		weld.Part1 = Character.Head 
		weld.Parent = mask

		local face
		spawn(function()
			wait(10)
			for i,v in pairs(game.Workspace.Alive:FindFirstChild(Character.Name).Fake.Head:GetChildren()) do
				if v.Name == "LeftEyeWhites" or v.Name == "RightEyeWhites" or v.Name == "LeftColor" or v.Name == "RightColor" then
					v.Transparency = 1
					print(v)
				end
			end
			wait(1)
			for i,v in pairs(game.ServerStorage.Assets.Faces.Eyes.Kakuzu:GetChildren())  do
				face = v:Clone()	
				face.Parent = Character:FindFirstChild("Fake").Head
			end
		end)


		local s = game.ServerStorage.Tools["Wallet Swipe"]:Clone()
		s.Parent = LocalPlayer.Backpack


	end
	if Character:FindFirstChild("IS_FLAK") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 35
	end

	--[[if Stats.Morph.Value == "Kakashi" then
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue * 0.5
	end
	if Character.Name == "KillZoldk" then
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 150
	end
	
	if Character.Name == "YugutoChanBiggestFan" then
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue + 1000
	end]]


	if Stats.Skills:FindFirstChild("Senju Cells") or Effects:FindFirstChild("Rej") or Stats.Clan.Value == "Senju" then
		Humanoid.MaxHealth = Humanoid.MaxHealth * 1.2 -- 1.35
	end
	if Stats.Skills:FindFirstChild("Uzumaki Cells") or Stats.Clan.Value == "Uzumaki" then
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue * 1.5
	end

	if Stats.Skills:FindFirstChild("Immortal") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 1500
	end

	if Effects:FindFirstChild("Rej") then
		Effects.Chakra.MaxValue += 400
	end

	if Stats.Skills:FindFirstChild("Rock Cells") then
		Humanoid.MaxHealth = Humanoid.MaxHealth + 300
		if not Character:FindFirstChild("ROCK") and not Stats.Skills:FindFirstChild("Kamui") then
			local head = game.ServerStorage.Assets.ROCK:Clone()
			head.Parent = Character
			head.Torso.Part0 = Character.Torso
		end
	end

	Humanoid.Health = Humanoid.MaxHealth * HealthFraction
	Effects.Chakra.Value = Effects.Chakra.MaxValue * ChakraFraction
end

function autopromotion()
	if Stats.Title.Value ~= "Academy Student" then return end

	if Stats.Rank.Value >= 4 and Stats.Title.Value == "Academy Student" then
		Stats.Title.Value = "Genin"
		if Stats.Skills:FindFirstChild("Clone") == nil then
			local newSkill = Instance.new("Folder")
			newSkill.Name = "Clone"
			newSkill.Parent = Stats.Skills	
		end
	end
end


Stats.Rank.Changed:Connect(autopromotion)
Stats.Experience.Changed:Connect(statsUpdated)
Stats.HandsignExperience.Changed:Connect(statsUpdated)
statsUpdated()

if string.find(Stats.Clan.Value, "Bossraid") and LocalPlayer then
	local robe = game.ServerStorage.Tools["Spider Cloak"]:Clone()
	robe.Parent = LocalPlayer.Backpack
	local lbow = game.ServerStorage.JutsuTools["Lightning Elbow"]:Clone()
	lbow.Parent = LocalPlayer.Backpack
	local ldrop = game.ServerStorage.JutsuTools["Lightning Drop"]:Clone()
	ldrop.Parent = LocalPlayer.Backpack
	local ignis = game.ServerStorage.JutsuTools["Ignis"]:Clone()
	ignis.Parent = LocalPlayer.Backpack
	--	local pf = game.ServerStorage.JutsuTools["Phoenix Feather"]:Clone()
	--	pf.Parent = LocalPlayer.Backpack
end

if string.find(Stats.Title.Value, "Akatsuki") and LocalPlayer then
	local hat = game.ServerStorage.Tools["Akatsuki Hat"]:Clone()
	hat.Parent = LocalPlayer.Backpack
	local robe = game.ServerStorage.Tools["Akatsuki Robe"]:Clone()
	robe.Parent = LocalPlayer.Backpack
end
if string.find(Stats.Title.Value, "kage") and LocalPlayer then
	local hat = game.ServerStorage.Tools["Kage Hat"]:Clone()
	hat.Parent = LocalPlayer.Backpack
end

if Stats.Clan.Value == "Sarutobi" then
	local boost = Instance.new("NumberValue",Effects)
	boost.Name = "FireBoost"
	boost.Value = 1.1
end



local function getSpawnCFThing(selectedCF)
	if selectedCF ~= CFrame.new() then
		return selectedCF
	end
	local spawns = {}
	for i,v in pairs(workspace:GetDescendants()) do
		if v:IsA("SpawnLocation") then
			table.insert(spawns,v)
		end
	end
	if #spawns >= 1 then
		local randomSpawn = spawns[math.random(1,#spawns)]
		return CFrame.new(randomSpawn.Position) + Vector3.new(0,5,0)
	else
		return CFrame.new(Vector3.new(0,5,0))
	end
end

if LocalPlayer then
	for _, v in next, Character:GetChildren() do
		if v:IsA("ForceField") then v:Destroy() end
	end

	delay(1, function()
		local ff = Instance.new("ForceField",Character); _G.AddItem(ff, 30)

		spawn(function()
			local lastcf = Character.HumanoidRootPart.CFrame
			repeat game:GetService("RunService").Heartbeat:Wait() until (lastcf.p - Character.HumanoidRootPart.Position).magnitude < 10

			ff.Parent = nil

			local V1 = Vector3.new(148,-276,-340)
			local V2 = Vector3.new(2,-256,-9)
			while wait(1) do 
				if Character:FindFirstChild("HumanoidRootPart") then
					local lastcf = Character.HumanoidRootPart.CFrame
					if (lastcf.p - V1).Magnitude < 200 and (lastcf.p - V2).Magnitude < 200 then 
						print("Saved??")

						local clanSpawn = workspace.ClanSpawn:FindFirstChild(Stats.Clan.Value) or workspace.ClanSpawn:FindFirstChild("Test")
						if Stats.Village.Value == "Rogue" then
							clanSpawn = game.Workspace.ClanSpawn["Rogue"..math.random(1,4)]
						elseif Stats.Village.Value == "Sound" then
							clanSpawn = game.Workspace.ClanSpawn["Sound"..math.random(1,2)]
						elseif Stats.Village.Value == "Akatsuki" then
							clanSpawn = game.Workspace.ClanSpawn["Akatsuki"..math.random(1,2)]
						elseif game.ServerScriptService.DataStore.Handler.ClanInfo:FindFirstChild(Stats.Village.Value) and not game.ServerScriptService.DataStore.Handler.ClanInfo[Stats.Village.Value]:FindFirstChild(Stats.Clan.Value) then
							clanSpawn = game.Workspace.ClanSpawn[Stats.Village.Value]
						end
						Stats.LastCF.Value = clanSpawn.CFrame		
						Stats.PlayerCF.Value = CFrame.new()
						Character:WaitForChild("HumanoidRootPart").CFrame = Stats.LastCF.Value
					end
				end
			end
		end)
	end)

	if Stats:FindFirstChild("FirstHPLoad") then
		Stats.FirstHPLoad:Destroy()
		Humanoid.Health = Stats.Health.Value
		Effects.Chakra.Value = Stats.Chakra.Value

		if not game.ReplicatedStorage:FindFirstChild("IsChuninExams") then
			Character:WaitForChild("HumanoidRootPart").CFrame = getSpawnCFThing(Stats.PlayerCF.Value)
		end	
	else
		Humanoid.Health = Stats.LastHealth.Value
		Effects.Chakra.Value = Stats.LastChakra.Value
		if not game.ReplicatedStorage:FindFirstChild("IsChuninExams") then
			Character:WaitForChild("HumanoidRootPart").CFrame = getSpawnCFThing(Stats.LastCF.Value)
		end
	end


end

if Stats.Village.Value == "Sound" then
	Stats.WasInSound.Value = true
	Stats.Village.Value = "Rogue"
	Stats.Title.Value = "Rogue"
end

if Stats.Skills:FindFirstChild("Curse Mark 1") and Stats.WasInSound.Value == true then
	Stats.Skills["Curse Mark 1"]:Destroy()
end

if Stats.Skills:FindFirstChild("Soaring Uppercut") then
	local ojutsu = Stats.Skills:FindFirstChild("Soaring Uppercut")
	if ojutsu then
		ojutsu:Destroy()
		local new = Instance.new("Folder")
		new.Name = "Dragon Fist"
		new.Parent = Stats.Skills
	end
end

if Stats.Skills:FindFirstChild("Pyramid") then
	Stats.Skills.Pyramid:Destroy()
end

if Stats.Skills:FindFirstChild("Cat Bowl") then
	Stats.Skills["Cat Bowl"]:Destroy()
end

if Stats.Skills:FindFirstChild("Pouch Upgrade 3") then
	Humanoid:AddAccessory(game.ServerStorage.Assets.Pouches.Pouch3:Clone())
elseif Stats.Skills:FindFirstChild("Pouch Upgrade 1") then
	Humanoid:AddAccessory(game.ServerStorage.Assets.Pouches.Pouch1:Clone())
end
if Stats.Skills:FindFirstChild("Pouch Upgrade 2") then
	Humanoid:AddAccessory(game.ServerStorage.Assets.Pouches.Pouch2:Clone())
end
if Stats.Skills:FindFirstChild("Pouch Upgrade 4") then
	Humanoid:AddAccessory(game.ServerStorage.Assets.Pouches.Pouch4:Clone())
end

if LocalPlayer then
	if LocalPlayer:IsA("Player") and LocalPlayer.UserId == 59316795 then
		Character.Effects:FindFirstChild("Hunger").Value = math.huge
		reflex = Instance.new("BoolValue",Character.Effects)
		reflex.Name = "UchihaReflex"
		local speedVal = Instance.new("NumberValue",Character.Effects)
		speedVal.Name = "Speed"
		speedVal.Value = 2.5
		local comboSpeedVal = Instance.new("NumberValue",Character.Effects)
		comboSpeedVal.Name = "ComboBoost"
		comboSpeedVal.Value = 0.05
		local handSignBoost = Instance.new("NumberValue")
		handSignBoost.Name = "HandSignBoost"
		handSignBoost.Value = 0.07
		handSignBoost.Parent = Character.Effects
		local sharingan = script.Zetsu.LocalSharingan:Clone()
		sharingan.Parent = LocalPlayer.Backpack
		sharingan.Disabled = false
		local sharingan2 = script.Zetsu.LocalSharingandd:Clone()
		sharingan2.Parent = LocalPlayer.Backpack
		sharingan2.Disabled = false
		LocalPlayer.CameraMaxZoomDistance = math.huge
	end

	if LocalPlayer:IsA("Player") and LocalPlayer.UserId == 17799828 then
		local laksdjev = Instance.new("StringValue",Character.Effects)
		laksdjev.Name = "Rej"
		laksdjev.Parent = Character.Effects
		reflex = Instance.new("BoolValue",Character.Effects)
		reflex.Name = "UchihaReflex"
	end
	if LocalPlayer:IsA("Player") and LocalPlayer.UserId == 17040016 then
		hunger.Value = math.huge
		Humanoid.MaxHealth = Humanoid.MaxHealth * 1.1
		Effects.Chakra.MaxValue = Effects.Chakra.MaxValue * 1.1
		LocalPlayer.CameraMaxZoomDistance = math.huge
		local ZetsuStuff = script.Zetsu
		local s = ZetsuStuff.LocalSense:Clone()
		s.Parent = LocalPlayer.Backpack
		s.Disabled = false
		local s2 = ZetsuStuff.LocalSensedd:Clone()
		s2.Parent = LocalPlayer.Backpack
		s2.Disabled = false
		reflex = Instance.new("BoolValue",Character.Effects)
		reflex.Name = "UchihaReflex"
		Character.Effects:FindFirstChild("Hunger").Value = math.huge
		local handSignBoost = Instance.new("NumberValue")
		handSignBoost.Name = "HandSignBoost"
		handSignBoost.Value = 0.03
		local sharingan = script.Zetsu.LocalSharingan:Clone()
		sharingan.Parent = LocalPlayer.Backpack
		sharingan.Disabled = false
		local sharingan2 = script.Zetsu.LocalSharingandd:Clone()
		sharingan2.Parent = LocalPlayer.Backpack
		sharingan2.Disabled = false
		local laksdjev = Instance.new("StringValue",Character.Effects)
		laksdjev.Name = "Rej"
		laksdjev.Parent = Character.Effects
	end
end

local parentStuff = {--[[
	{Assets.charStuff.Block,bodyAttach},
	{Assets.charStuff.Break,bodyAttach},
	{Assets.charStuff.Heavy,bodyAttach},
	{Assets.charStuff.Parry,bodyAttach},
	{Assets.charStuff.Blood,bodyAttach},
	{Assets.charStuff.Spark,bodyAttach},
	{Assets.charStuff.MeleeHit,bodyAttach},
	{Assets.charStuff.OldBlood,Character.Torso},
	{Assets.charStuff.Boil,Character.Torso},
	{Assets.charStuff.Fire,Character.Torso},
	{Assets.charStuff.Burn,Character.Torso},
	{Assets.charStuff.Poison,Character.Torso},
	{Assets.charStuff.Skill,bodyAttach},
	{Assets.charStuff.Electricity,Character.Torso},
	{Assets.charStuff.Critical,bodyAttach},]]
}

local throwables = {
	["Kunais"] = true,
	["Poisoned Kunais"] = true,
	["Explosive Kunais"] = true,
	["Shurikens"] = true,
	["Senbons"] = true,
	["Smoke Bombs"] = true,
	["Flash Bombs"] = true,
	["Explosive Seals"] = true
}

for i,v in pairs(parentStuff) do
	local cln = v[1]:Clone()
	cln.Parent = v[2]
end

local chakraValue = Effects.Chakra
local currentChakra = chakraValue.Value
chakraValue.Changed:connect(function()
	if chakraValue.Value < currentChakra then
		--print("Used Chakra")
		if not Effects:FindFirstChild("NoChakraRegen") then
			local NO = Instance.new("BoolValue",Effects)
			NO.Name = "NoChakraRegen"
			game.Debris:AddItem(NO,15)
		end
	end
	currentChakra = chakraValue.Value
end)

sub(function()
	while true do
		wait(0.65)

		LocalPlayer = LocalPlayer or Character

		if Character.Effects:FindFirstChild("Combat") or Character.Effects:FindFirstChild("Kamui") or game.CollectionService:HasTag(LocalPlayer, "BeingHunted") then
			if Stats:FindFirstChild("InCombat") then
				Stats.InCombat.Value = true
			end
			if game.CollectionService:HasTag(LocalPlayer, "BeingHunted") and Stats:FindFirstChild("Hunted") then
				Stats.Hunted.Value = true
			end
		else
			if Stats:FindFirstChild("InCombat") then
				Stats.InCombat.Value = false
			end
			if Stats:FindFirstChild("Hunted") then
				Stats.Hunted.Value = false
			end
		end

		if Character.Effects:FindFirstChild("Hunger") then
			Stats.Hunger.Value = Character.Effects.Hunger.Value
		end

		if Humanoid.Health < Humanoid.MaxHealth and Stats.Skills:FindFirstChild("Rock Cells") then
			Humanoid.Health = Humanoid.Health + Humanoid.MaxHealth / 75

			if not Stats:FindFirstChild("Name").Value == "Tobi" then
				for i,v in pairs(Character:GetChildren()) do
					if string.match(v.Name, "Arm" or string.match(v.Name, "Leg") or string.match(v.Name, "Torso") or string.match(v.Name, "Head")) then
						local smoke = script.Smoke:Clone()
						smoke.Parent = v
						smoke:Emit(2)
						game.Debris:AddItem(smoke,3)
					end
				end
			else
				for i,v in pairs(Character:GetChildren()) do
					if string.match(v.Name, "Left Arm" or string.match(v.Name, "Torso") or string.match(v.Name, "Head")) then
						local smoke = script.Smoke:Clone()
						smoke.Parent = v
						smoke:Emit(2)
						game.Debris:AddItem(smoke,3)
					end
				end
			end


			local s = script.Sizzle:Clone()
			s.Parent = Character.Torso
			s:Play()
			game.Debris:AddItem(s,3)
		end

		if Humanoid.Health < Humanoid.MaxHealth and (Stats.Skills:FindFirstChild("Senju Cells")) then
			if not Effects:FindFirstChild("NoRegen") then
			else
				Humanoid.Health = Humanoid.Health + Humanoid.MaxHealth / 800
			end
		end
		if Humanoid.Health < Humanoid.MaxHealth and (Stats.Skills:FindFirstChild("Uzumaki Cells")) then
			if not Effects:FindFirstChild("NoRegen") then
			else
				Effects.Chakra.Value = Effects.Chakra.Value + Effects.Chakra.MaxValue / 800
			end
		end
		if Effects:FindFirstChild("SunBuff") then
			if not Effects:FindFirstChild("NoRegen") then
				if Humanoid.Health < Humanoid.MaxHealth then
					Humanoid.Health = Humanoid.Health + 2
				end
			else
				Effects.Chakra.Value = Effects.Chakra.Value + Effects.Chakra.MaxValue / 600
			end
		end

		if Stats.Morph.Value == "Orochimaru" then
			Effects.Chakra.Value = Effects.Chakra.Value + 4
		end

		if Stats.Skills:FindFirstChild("Sustained") then
			Effects.Hunger.Value = Effects.Hunger.MaxValue
		end

		if Stats.Skills:FindFirstChild("Natural Regeneration") then
			Humanoid.Health = Humanoid.Health + Humanoid.MaxHealth / 75
		end

		if not Effects:FindFirstChild("NoRegen") then
			if Effects.Hunger.Value > 0.4 then
				if Humanoid.Health < Humanoid.MaxHealth then
					Effects.Hunger.Value = Effects.Hunger.Value - 0.4
					if Stats.Skills:FindFirstChild("Senju Cells") or Stats.Skills:FindFirstChild("Uzumaki Cells") then
						Humanoid.Health = Humanoid.Health + Humanoid.MaxHealth / 65
					else
						Humanoid.Health = Humanoid.Health + Humanoid.MaxHealth / 75
					end
				end
				if not Effects:FindFirstChild("NoChakraRegen") and Effects:FindFirstChild("Chakra") then
					if Effects.Chakra.Value < Effects.Chakra.MaxValue then
						Effects.Chakra.Value = Effects.Chakra.Value + Effects.Chakra.MaxValue / 90
					end
				end
			else
				if Humanoid.Health < Humanoid.MaxHealth then
					Effects.Hunger.Value = Effects.Hunger.Value - 0.4
					if Stats.Skills:FindFirstChild("Senju Cells") or Stats.Skills:FindFirstChild("Uzumaki Cells") then
						Humanoid.Health = Humanoid.Health + Humanoid.MaxHealth / 300
					else
						Humanoid.Health = Humanoid.Health + Humanoid.MaxHealth / 350
					end
				end
				if not Effects:FindFirstChild("NoChakraRegen") and Effects:FindFirstChild("Chakra") then
					if Effects.Chakra.Value < Effects.Chakra.MaxValue then
						Effects.Chakra.Value = Effects.Chakra.Value + Effects.Chakra.MaxValue / 420
					end
				end
			end
		end
	end
end)

local ragdolledVal = Instance.new("Folder")
ragdolledVal.Name = "Ragdolled"
local executableVal = Instance.new("Folder")
executableVal.Name = "Executable"

local oldHp = Humanoid.Health

Humanoid:GetPropertyChangedSignal("Health"):Connect(function()
	local newHp = Humanoid.Health
	local hpGained = newHp > oldHp
	local knockedAlready = (ragdolledVal.Parent == Effects)

	if newHp < 5 and not hpGained and not knockedAlready then

		if Effects:FindFirstChild("KisameClone") then
			local val = Instance.new("Folder", Effects)
			val.Name = "iFrame"
			game.Debris:AddItem(val, 1)

			local smokePart = Instance.new("Part")
			smokePart.Size = Character.Torso.Size
			smokePart.Transparency = 1
			smokePart.CanCollide = false
			smokePart.CFrame = Character.Torso.CFrame
			smokePart.Anchored = true
			smokePart.Parent = workspace

			local water = script.Water:Clone()
			water.Parent = smokePart
			water:Emit(6)
			game.Debris:AddItem(water, 2)

			local s = script["Poof"]:Clone()
			s.Parent = smokePart
			s.Playing = true
			game:GetService("Debris"):AddItem(smokePart,3)

			for i,v in pairs(Character:GetChildren()) do
				if v.Name == "Right Arm" or v.Name == "Left Arm" or v.Name == "Right Leg" or v.Name == "Left Leg" or v.Name == "Torso" or v.Name == "Head" then
					local cln = v:Clone()
					for i,v in pairs(cln:GetChildren()) do
						if v.Name ~= "Mesh" and v.Name ~= "Weld" and v.Name ~= "SpecialMesh" then
							v:Destroy()
						end
					end
					cln.CanCollide = true
					cln.Material = Enum.Material.Plastic
					cln.Parent = workspace
					cln.Transparency = 0.5
					cln.Anchored = true
					cln.Reflectance = 0
					cln.Color = Color3.fromRGB(9, 137, 207)
					game.Debris:AddItem(cln,1)
					cln.Size = cln.Size + Vector3.new(0.01,0.01,0.01)
					TweenService:Create(cln, TweenInfo.new(.5), {Transparency=1}):Play()
					game.Debris:AddItem(cln,10)
				end
			end
			Effects.KisameClone:Destroy()
			return
		end		

		if Humanoid:GetState() == Enum.HumanoidStateType.Dead then return end

		local s = script.Died:Clone()
		s.Parent = Character:WaitForChild("Head")
		local rand = math.random(8,12)/10
		s.Pitch = rand
		s.Playing = true
		game.Debris:AddItem(s,3)

		local HighestDmg = 0
		local HighestDmgPlayer = nil
		for _,v in pairs(Effects.HitBy:GetChildren()) do 
			if v.Value > HighestDmg and tick() - v:FindFirstChild("LastHit").Value <= 60 and v.Name ~= "PuppetModel" then
				HighestDmg = v.Value
				HighestDmgPlayer = workspace.Alive:FindFirstChild(v.Name)
			end
		end


		local CanHeal = true

		local KageTitles = {"Hokage", "Tsuchikage", "Mizukage", "Uzukage", "Raikage", "Kazekage", "Yukikage", "Takikage"}
		local BL = {"1Tails","2Tails","3Tails","4Tails","5Tails","6Tails","7Tails","8Tails","9Tails",}



		if HighestDmgPlayer ~= nil and CanHeal == true and not table.find(BL, HighestDmgPlayer.Name) and HighestDmgPlayer ~= "PuppetModel" then
			local HighestStats = game.ServerStorage.PlayerData:WaitForChild(HighestDmgPlayer.Name)
			local economyInfo = game.ReplicatedStorage.EconomyInfo.Villages:WaitForChild(Stats.Village.Value)
			if table.find(KageTitles, HighestStats.Title.Value) or HighestStats.Title.Value == "Akatsuki" or HighestStats.Title.Value == "Raidboss" or HighestStats.Clan.Value == "Bossraid" or HighestDmgPlayer:FindFirstChild("Effects"):FindFirstChild("JinBerserk") or HighestDmgPlayer:FindFirstChild("Effects"):FindFirstChild("JinCloak") then CanHeal = false end
			if HighestStats.Village.Value == Stats.Village.Value then CanHeal = false end
			if economyInfo.Allies.Value == HighestStats.Village.Value then CanHeal = false end

			if _G.HasHealed[Character] then
				if tick() - _G.HasHealed[Character].LastHealed <= 350 then CanHeal = false end
				_G.HasHealed[Character].CanHeal = false
			end

			if CanHeal == true then

				if not _G.HasHealed[Character] then
					_G.HasHealed[Character] = {LastHealed = tick(), CanHeal = false}
				else
					_G.HasHealed[Character] = {LastHealed = tick(), CanHeal = false}
				end

				HighestDmgPlayer.Humanoid.Health += HighestDmgPlayer.Humanoid.MaxHealth / 4
				HighestDmgPlayer:WaitForChild("Effects").Chakra.Value += HighestDmgPlayer:WaitForChild("Effects").Chakra.MaxValue / 4
				--if HighestDmgPlayer == string.find(Stats.Title.Value, "kage") then CanHeal = false
				local HealVFXFolder = game.ReplicatedStorage.Assets:WaitForChild("HealVFX")
				local HealVFXSound = HealVFXFolder.Sound:Clone()
				HealVFXSound.Parent = HighestDmgPlayer.HumanoidRootPart
				HealVFXSound:Play()
				local HealVFXH = HealVFXFolder.H.a1:Clone()
				HealVFXH.Parent = HighestDmgPlayer.Head
				HealVFXH.e1.Enabled = true
				local HealVFXH1 = HealVFXFolder.H1:Clone()
				HealVFXH1.Parent = HighestDmgPlayer
				HealVFXH1.ManualWeld.Part1 = HighestDmgPlayer.HumanoidRootPart
				for i,v in pairs(HealVFXH1:GetChildren()) do
					if v:IsA("ParticleEmitter") then
						v.Enabled = true
					end
				end
				local HealVFXT = HealVFXFolder.T.a1:Clone()
				HealVFXT.Parent = HighestDmgPlayer.Torso
				HealVFXT.e1.Enabled = true
				game.Debris:AddItem(HealVFXH1, 2)
				game.Debris:AddItem(HealVFXT, 2)
				game.Debris:AddItem(HealVFXSound, 2)
				game.Debris:AddItem(HealVFXH, 2)

				HighestDmgPlayer = nil
				CanHeal = false

				for _,v in pairs(Effects.HitBy:GetChildren()) do 
					v:Destroy()
				end
			end
		end


		ragdolledVal.Parent = Effects
		executableVal.Parent = Effects

		sub(function()
			local stillKnocked = true
			local Con; Con = Effects.ChildRemoved:Connect(function(child)
				if child == ragdolledVal then
					stillKnocked = false
				end
			end)

			local startTick = tick(); knockedAlready = (ragdolledVal.Parent == Effects)
			while tick() - startTick < 10 and knockedAlready do
				knockedAlready = (ragdolledVal.Parent == Effects)

				if Effects:FindFirstChild("Carried") then
					startTick = tick()

				end
				wait()
			end
			Con:Disconnect()

			if stillKnocked then
				local state = Humanoid:GetState()
				repeat 
					game:GetService("RunService").Heartbeat:Wait() 
					state = Humanoid and Humanoid:GetState()
				until not Effects:FindFirstChild("Carried") and state ~= Enum.HumanoidStateType.Seated and not Effects:FindFirstChild("NoGetUp") and not Effects:FindFirstChild("BeingLooted")

				ragdolledVal.Parent = nil
				executableVal.Parent = nil
				Humanoid.Health = math.max(Humanoid.Health + 0.1,0.1)
			end
		end)

		if Effects:FindFirstChild("Carried") then

		end
	end
	oldHp = newHp
end)

Humanoid.Died:Connect(function()
	if LocalPlayer and game.ReplicatedStorage:FindFirstChild("IsChuninExams") then
		wait(1)
		LocalPlayer:Kick()
	end
	wait(5)
	LocalPlayer:LoadCharacter()
end)

local readyToRag = Instance.new("BoolValue",Character)
readyToRag.Name = "RagdollReady"

local function getBoost(boostName)
	local char = Character
	if char then
		local effectFolder = char:FindFirstChild("Effects")
		if effectFolder then
			local boost = 0
			for i,v in pairs(effectFolder:GetChildren()) do

				if v.Name == boostName then
					boost = boost + v.Value
				end

			end
			return boost
		end
		return 0
	end
	return 0
end

Effects.ChildAdded:Connect(function(child)
	--Health Boost
	--if child.Name == "HealthBoost" then
	--	local currentHpPercent = Humanoid.Health/Humanoid.MaxHealth
	--	Humanoid.MaxHealth = 100 + getBoost("HealthBoost")
	--	Humanoid.Health = Humanoid.MaxHealth * currentHpPercent
	--end

	if child.Name == "NOJUMP" then
		Humanoid.JumpPower = -99999999999999
	end
end)

Effects.ChildRemoved:Connect(function(child)

	--Health Boost

	--if child.Name == "HealthBoost" then
	--	local currentHpPercent = Humanoid.Health/Humanoid.MaxHealth
	--	Humanoid.MaxHealth = 100 + getBoost("HealthBoost")
	--	Humanoid.Health = Humanoid.MaxHealth * currentHpPercent
	--end

	if child.Name == "NOJUMP" then
		Humanoid.JumpPower = 50
	end

end)

local blindfolds = {
	['oNoodlez'] = true,
}

if LocalPlayer then
	local wipeModule = require(game.ServerScriptService.Services.WIPE)

	--[[
	for i,v in pairs(Stats.Skills:GetChildren()) do -- Destroy old skills on death, this is for testing purposes (players will get skill points in accordance with their rank, and they will buy skills from the skill tree to fight for testing)
		v:Destroy()
	end
	Stats.SkillPoints.Value = Stats.Rank.Value
	]]
	local function hasToolWithName(toolName)
		for i,v in pairs(LocalPlayer.Backpack:GetChildren()) do
			if v:IsA("Tool") and v.Name == toolName then
				return true
			end
		end
		for i,v in pairs(Character:GetChildren()) do
			if v:IsA("Tool") and v.Name == toolName then
				return true
			end
		end
		return false
	end

	local function connectSkillFolder(folder)
		local givenByScript = {}
		local valuesAccountedFor = {}
		local function updateSkills()
			for tool,tValue in pairs(givenByScript) do
				if not tValue or not tValue.Parent then
					givenByScript[tool] = nil
					valuesAccountedFor[tValue] = nil
					tool:Destroy()
				end
			end
			local charTool = Character:FindFirstAncestorOfClass("Tool")
			for i,v in pairs(folder:GetChildren()) do
				if not valuesAccountedFor[v] then
					local jutsuTool = game.ServerStorage.JutsuTools:FindFirstChild(v.Name)
					if jutsuTool and not jutsuTool:FindFirstChild("DontGive") and not hasToolWithName(v.Name) then
						local newTool = jutsuTool:Clone()
						newTool.Parent = LocalPlayer.Backpack
						givenByScript[newTool] = v
						valuesAccountedFor[v] = true
					end
				end
			end
		end
		updateSkills()
		folder.DescendantAdded:Connect(function()
			game:GetService("RunService").Heartbeat:Wait()
			updateSkills()
		end)
		folder.DescendantRemoving:Connect(function()
			game:GetService("RunService").Heartbeat:Wait()
			updateSkills()
		end)
	end
	connectSkillFolder(Stats.Skills)

	-- Anbu Cloaks
	local mask 
	local scarf
	local suit
	if  LocalPlayer.Name == "" then
		mask = game.ServerStorage.Tools.Mask:Clone()
		mask.Parent = LocalPlayer.Backpack

	end
	if LocalPlayer.Name == "" then
		suit = game.ServerStorage.Tools.Suit:Clone()
		suit.Parent = LocalPlayer.Backpack
		local s = game.ServerStorage.Tools["Wallet Swipe"]:Clone()
		s.Parent = LocalPlayer.Backpack
	end
	if LocalPlayer.Name == "Jalishada" then
		local s = game.ServerStorage.Tools["Monkey Cloak"]:Clone()
		s.Parent = LocalPlayer.Backpack
	end
	if LocalPlayer.Name == "Boundamnesty" then
		local s = game.ServerStorage.Tools["Uchiha Armor"]:Clone()
		s.Parent = LocalPlayer.Backpack
	end
	if LocalPlayer.Name == "" then
		local s = game.ServerStorage.Tools["Storm Armor"]:Clone()
		s.Parent = LocalPlayer.Backpack
	end
	if LocalPlayer.Name == "BoostedFaceless" then
		scarf = game.ServerStorage.Assets.TobiramaScarf:Clone()
		scarf.weld.Part0 = Character.Head
		scarf.weld.Part1 = scarf
		scarf.Parent = Character
		local s = game.ServerStorage.Tools["Senju Armor"]:Clone()
		s.Parent = LocalPlayer.Backpack
	end
	if blindfolds[LocalPlayer.Name] and not Character:FindFirstChild("BlindfoldHair") then
		mask = game.ServerStorage.Assets.BlindfoldHair:Clone()
		mask.Hair.Weld.Part1 = Character.Head
		mask.Parent = Character
	end





	local cloakTool
	local flakTool
	local function onAnbuChanged()
		if Stats.Anbu.Value then
			if string.find(Stats.Title.Value, "kage") and LocalPlayer then
				Stats.Anbu.Value = false
			end

			if not cloakTool then
				if Stats.Village.Value == "Sand" then
					cloakTool = game.ServerStorage.Tools["Light Cloak"]:Clone()
				else
					cloakTool = game.ServerStorage.Tools["Dark Cloak"]:Clone()
				end
				cloakTool.Parent = LocalPlayer.Backpack
			end
			if not flakTool then
				flakTool = game.ServerStorage.Tools["Anbu Flak"]:Clone()
				flakTool.Parent = LocalPlayer.Backpack
			end
		else
			if cloakTool then
				if cloakTool:FindFirstChild("Unload") then
					cloakTool.Unload:Fire()
				end
				cloakTool:Destroy()
			end	
			if flakTool then
				if flakTool:FindFirstChild("Unload") then
					flakTool.Unload:Fire()
				end
				flakTool:Destroy()
			end
		end
	end
	onAnbuChanged()
	Stats.Anbu:GetPropertyChangedSignal("Value"):Connect(onAnbuChanged)

	local toolsAdded = {}
	local function addInventoryTool(statVal)
		if not game.ServerStorage.Tools:FindFirstChild(statVal.Name) then
			statVal:Destroy()
			return
		end
		local toolClone = game.ServerStorage.Tools:FindFirstChild(statVal.Name):Clone()
		toolsAdded[toolClone] = true
		if throwables[statVal.Name] then -- statVal.Name == "Kunais" or statVal.Name == "Shurikens" or statVal.Name == "Explosive Kunais" or statVal.Name == "Senbons" or statVal.Name == "Smoke Bombs"
			if statVal:FindFirstChild("Amount") then
				toolClone.Amount.Value = statVal.Amount.Value
				toolClone.Amount:GetPropertyChangedSignal("Value"):Connect(function()
					statVal.Amount.Value = toolClone.Amount.Value
				end)
			end
		elseif statVal.Name == "Sealed Beast" then
			toolClone.Data.Beast.Value = statVal.Beast.Value
			toolClone.Data.SealType.Value = statVal.SealType.Value

			toolClone.Data.Beast:GetPropertyChangedSignal("Value"):Connect(function()
				statVal.Beast.Value = toolClone.Data.Beast.Value
			end)
			toolClone.Data.SealType:GetPropertyChangedSignal("Value"):Connect(function()
				statVal.SealType.Value = toolClone.Data.SealType.Value
			end)
		end
		toolClone.Parent = LocalPlayer.Backpack
		toolClone:GetPropertyChangedSignal("Parent"):Connect(function()
			if toolClone.Parent ~= LocalPlayer.Backpack and toolClone.Parent ~= Character then
				statVal:Destroy()
				toolsAdded[toolClone] = nil
			end
		end)
	end

	LocalPlayer.Backpack.ChildAdded:Connect(function(child)
		wait()
		for i,itemModule in pairs(game.ServerScriptService.PlayerInteraction.Economy.EconomyManager.Items:GetChildren()) do
			spawn(function()
				local itemInfo = require(itemModule)

				local amountCarrying = 0
				local amountMax = itemInfo.AmountAllowed
				local amountAll = 0

				if Stats.Skills:FindFirstChild("Pouch Upgrade 1") then
					amountMax += 15
				end
				if Stats.Skills:FindFirstChild("Pouch Upgrade 2") then
					amountMax += 10
				end
				if Stats.Skills:FindFirstChild("Pouch Upgrade 3") then
					amountMax += 20
				end
				if Stats.Skills:FindFirstChild("Pouch Upgrade 4") then
					amountMax += 10
				end

				local carriedItems = {}
				for i,v in pairs(LocalPlayer.Backpack:GetChildren()) do
					if v.Name == itemModule.Name then
						amountCarrying = amountCarrying + 1
						carriedItems[v] = amountCarrying
					end
				end

				if amountCarrying > amountMax and (itemInfo.Type == "Weapon" or itemInfo.Type == "Tool" or itemInfo.Type == "Armor") then -- wth?
					for item, amount in pairs(carriedItems) do
						if amount > amountMax then
							item:Destroy()
						end
					end
				end
			end)
		end

		if Humanoid.Health > 0 and child:IsA("Tool") and child:FindFirstChild("CanSave") and not toolsAdded[child] then
			local newStat = Instance.new("Folder")
			newStat.Name = child.Name
			if throwables[child.Name] then -- child.Name == "Kunais" or child.Name == "Shurikens" or child.Name == "Explosive Kunais" or child.Name == "Senbons" or child.Name == "Smoke Bombs"
				local amtVal = Instance.new("IntValue")
				amtVal.Name = "Amount"
				amtVal.Value = child.Amount.Value
				amtVal.Parent = newStat
				child.Amount:GetPropertyChangedSignal("Value"):Connect(function()
					amtVal.Value = child.Amount.Value
				end)
			elseif child.Name == "Sealed Beast" then
				local amtVal = Instance.new("IntValue")
				amtVal.Name = "Beast"
				amtVal.Value = child.Data.Beast.Value
				amtVal.Parent = newStat

				local sealVal = Instance.new("StringValue")
				sealVal.Name = "SealType"
				sealVal.Value = child.Data.SealType.Value
				sealVal.Parent = newStat
				child.Data.Beast:GetPropertyChangedSignal("Value"):Connect(function()
					amtVal.Value = child.Data.Beast.Value
				end)
				child.Data.SealType:GetPropertyChangedSignal("Value"):Connect(function()
					sealVal.Value = child.Data.SealType.Value
				end)

			elseif string.lower(child.Name):match("eye") then
				local blindval = Instance.new("NumberValue")
				blindval.Name = "Blindness"
				blindval.Value = child.Data.Blindness.Value
				blindval.Parent = newStat

				child.Data.Blindness:GetPropertyChangedSignal("Value"):Connect(function()
					blindval.Value = child.Data.Blindness.Value
				end)

				local ownerval = Instance.new("StringValue")
				ownerval.Name = "EyeOwner"
				ownerval.Value = child.Data.EyeOwner.Value
				ownerval.Parent = newStat

				child.Data.EyeOwner:GetPropertyChangedSignal("Value"):Connect(function()
					ownerval.Value = child.Data.EyeOwner.Value
				end)

				local eyeTypeVal = Instance.new("StringValue")
				eyeTypeVal.Name = "EyeType"
				eyeTypeVal.Value = child.Data.EyeType.Value
				eyeTypeVal.Parent = newStat

				child.Data.EyeType:GetPropertyChangedSignal("Value"):Connect(function()
					eyeTypeVal.Value = child.Data.EyeType.Value
				end)

				local eyeColorVal = Instance.new("Color3Value")
				eyeColorVal.Name = "EyeColor"
				eyeColorVal.Value = child.Data.EyeColor.Value
				eyeColorVal.Parent = newStat

				child.Data.EyeColor:GetPropertyChangedSignal("Value"):Connect(function()
					eyeColorVal.Value = child.Data.EyeColor.Value
				end)
			end
			newStat.Parent = Stats.Inventory
			toolsAdded[child] = true
			child:GetPropertyChangedSignal("Parent"):Connect(function()
				if Humanoid.Health > 0 then
					if not child.Parent then
						newStat:Destroy()
						toolsAdded[child] = nil
					end
				end
			end)
		end
	end)

	for i,v in pairs(Stats.Inventory:GetChildren()) do
		addInventoryTool(v)
	end

	if Stats.CopiedJutsu.Value ~= "" then

		if Stats.Skills:FindFirstChild(Stats.CopiedJutsu.Value) then
			Stats.CopiedJutsu.Value = ""
		else
			local t = game.ServerStorage.JutsuTools:FindFirstChild(Stats.CopiedJutsu.Value)
			if t then
				if t:FindFirstChild("Skills") and t.Skills:FindFirstChild("NoCopy") then
					Stats.CopiedJutsu.Value = ""
				else
					t2 = t:Clone()
					t2.Parent = LocalPlayer.Backpack
				end
			end
		end
	end

	local jinAbilities = {
		[1] = "Pyramid",
		[2] = "Cat Bowl",
		[3] = "Coral Wave",
		[4] = "Volcano",
		[5] = "Steam Release",
		[6] = "Acid Bath",
		[7] = "Insect Flight",
		[8] = "Ink Mode",
		[9] = nil,
	}

	local function onJinEXPChanged()
		if Stats.JinEXP.Value >= 250 and not LocalPlayer.Backpack:FindFirstChild("Tailed Beast Cloak") and not Character:FindFirstChild("Tailed Beast Cloak") then
			game.ServerStorage.JutsuTools["Tailed Beast Cloak"]:Clone().Parent = LocalPlayer.Backpack
		end

		if Stats.JinEXP.Value >= 450 and not LocalPlayer.Backpack:FindFirstChild("Tailed Beast Bomb") and not Character:FindFirstChild("Tailed Beast Bomb") then
			game.ServerStorage.JutsuTools["Tailed Beast Bomb"]:Clone().Parent = LocalPlayer.Backpack
		end

		if Stats.JinEXP.Value >= 650 then
			local ability = jinAbilities[Stats.Jin.Value]
			if ability~=nil and not LocalPlayer.Backpack:FindFirstChild(ability) and not Character:FindFirstChild(ability)  then
				game.ServerStorage.JutsuTools[ability]:Clone().Parent = LocalPlayer.Backpack
			end
		end

		if Stats.JinEXP.Value >= 10 and not LocalPlayer.Backpack:FindFirstChild("Meditate") and not Character:FindFirstChild("Meditate") then
			game.ServerStorage.JutsuTools["Meditate"]:Clone().Parent = LocalPlayer.Backpack
		end

		if Stats.Skills:FindFirstChild("Strength Of A Hundred") then
			if Stats.Skills:FindFirstChild("Focus") then
				warn(LocalPlayer.Name .. " already owns the focus tool.")
			end
			if not Stats.Skills:FindFirstChild("Focus") then
				local f = Instance.new("Folder")
				f.Name = "Focus"
				f.Parent = Stats.Skills
				warn(LocalPlayer.Name .. " has been awarded the Focus tool.")
			end
		else
			warn(LocalPlayer.Name .. " does not meet the requirements for Focus.")
		end

	end

	if Stats.Skills:FindFirstChild("Dragon Fist") then
		if Stats.Skills:FindFirstChild("Spiral Kick") and Stats.Skills:FindFirstChild("Gate of Healing") then
			if not Stats.Skills:FindFirstChild("Strong Fist") then
				local s = Instance.new("Folder")
				s.Name = "Strong Fist"
				s.Parent = Stats.Skills
			end

		end
	end
	onJinEXPChanged()
	Stats.JinEXP:GetPropertyChangedSignal("Value"):Connect(onJinEXPChanged)

	if Stats.Village.Value == "Sound" or Stats.WasInSound.Value == true then
		local success, msg = pcall(function()
			--game.ServerStorage.Tools["Sound Gate 1"]:Clone().Parent = LocalPlayer.Backpack
			--game.ServerStorage.Tools["Sound Gate 2"]:Clone().Parent = LocalPlayer.Backpack
			game.ServerStorage.Tools["Sound Rope"]:Clone().Parent = LocalPlayer.Backpack

			if not Stats.Skills:FindFirstChild("Clone") then
				game.ServerStorage.JutsuTools:FindFirstChild("Clone"):Clone().Parent = LocalPlayer.Backpack
			end
			if not Stats.Skills:FindFirstChild("Transformation") then
				game.ServerStorage.JutsuTools.Transformation:Clone().Parent = LocalPlayer.Backpack
			end
		end)
		if not success then
			warn(msg)
		end
	end

	--if Stats.Morph.Value == "Orochimaru" or (Stats.Village.Value == "Sound" and Stats.Title.Value == "Advisor" and LocalPlayer.UserId == 63268937) then
	--	--game.ServerStorage.Tools:FindFirstChild("Red Vial"):Clone().Parent = LocalPlayer.Backpack
	--	--game.ServerStorage.Tools:FindFirstChild("Green Vial"):Clone().Parent = LocalPlayer.Backpack
	--	game.ServerStorage.Tools:FindFirstChild("Empty Vial"):Clone().Parent = LocalPlayer.Backpack
	--end


	-- Health Saving

	local LastHealth = Humanoid.Health / Humanoid.MaxHealth
	local LastAwakenChance = tick()
	local function onHealthChanged()
		local HealthFraction = Humanoid.Health / Humanoid.MaxHealth
		local HealthGained = HealthFraction > LastHealth

		local JinCloak = Effects:FindFirstChild("JinCloak")
		if HealthFraction < .4 or JinCloak then
			if Stats.Jin.Value ~= -1 then
				if Stats.JinEXP.Value < 600 and (not HealthGained or JinCloak) then
					local BeserkChance = (math.random(1,100)>95)
					local JinStat = Stats.Jin.Value

					if JinCloak then
						BeserkChance = math.random(1,1000)<((JinCloak.Value/2+1)*.1*(800-math.min(Stats.JinEXP.Value, 800)))
					else
						BeserkChance = math.random(1,1000)<((1)*.1*(800-math.min(Stats.JinEXP.Value, 800)))
					end

					if not Effects:FindFirstChild("JinBerserk") and not Effects:FindFirstChild("Executable") and (tick() - Stats.LastBerserk.Value > 60*15) and BeserkChance then
						Stats.InBeserk.Value = true
						Stats.LastBerserk.Value = tick()
						coroutine.wrap(require(game.ServerStorage.Jutsus["Tailed Beast Cloak"]).Jutsu)(LocalPlayer, false)

						local val = Instance.new("Folder")
						val.Name = "GenjutsuRelease"
						val.Parent = Effects
						game.Debris:AddItem(val, 1)


						local val = Instance.new("Folder")
						val.Name = "JinBerserk"
						val.Parent = Effects

						local inputFreeze = Instance.new("Folder")
						inputFreeze.Name = "FreezeInput"
						inputFreeze.Parent = Effects


						local tool = Character:FindFirstChild("Tailed Beast Cloak")
						if tool then
							tool.State.Value = true
						end

						local stun = Instance.new("BoolValue",Effects)
						stun.Name = "Attacking"
						local move = Instance.new("IntValue",Effects)
						move.Name = "Speed"
						move.Value = -9999
						local jump = Instance.new("IntValue",Effects)
						jump.Name = "Jump"
						jump.Value = -9999

						local iframe = Instance.new("IntValue",Effects)
						iframe.Name = "SuperArmor"

						Humanoid.Health = Humanoid.MaxHealth
						Humanoid.AutoRotate = false
						local anim = Humanoid:LoadAnimation(Character.Anims.JinRoar)
						anim:Play()
						anim:AdjustSpeed(.6)

						delay(.75, function()
							local Sound = script.JinRoar:Clone()
							Sound.Parent = Character.Head 
							Sound:Play()

							game.Debris:AddItem(Sound, 3)
						end)

						coroutine.wrap(require(game.ServerStorage.Jutsus["Tailed Beast Cloak"]).Jutsu)(LocalPlayer, true)
						--local Idle = Humanoid:LoadAnimation(Character.Anims.JinIdle)
						--Idle:Play()

						local Animate = Character:FindFirstChild("Animate")
						local prevWalk = Animate.walk.WalkAnim.AnimationId
						local prevRun = Animate.run.RunAnim.AnimationId
						local prevIdle = Animate.idle.Animation1.AnimationId
						local prevIdle2 = Animate.idle.Animation2.AnimationId
						if Animate then
							Animate.idle.Animation1.AnimationId = Character.Anims.JinIdle.AnimationId
							Animate.idle.Animation2.AnimationId = Character.Anims.JinIdle.AnimationId
							Animate.walk.WalkAnim.AnimationId = Character.Anims.JinRun.AnimationId
							Animate.run.RunAnim.AnimationId = Character.Anims.JinRun.AnimationId
						end


						for i,v in pairs(game.Workspace.Alive:GetChildren()) do
							local p =game.Players:GetPlayerFromCharacter(v) 
							if p and v:FindFirstChild("HumanoidRootPart") then

								local mag = (Character.HumanoidRootPart.Position - v.HumanoidRootPart.Position).magnitude

								if mag < 100 then
									game.ReplicatedStorage.screenShake:FireClient(p,185,50)
									game.ReplicatedStorage.Remotes.JinBerserk:FireClient(p)	
								end

							end
						end

						wait(2 / .6)
						stun:Destroy()
						iframe:Destroy()
						move:Destroy()
						jump:Destroy()
						Humanoid.AutoRotate = true

						--start AI 
						local ai = game.ServerStorage.Assets.BerserkAI:Clone()
						ai.Disabled = false
						ai.Parent = Character
						local c; 
						local function endBerserk()
							Stats.InBeserk.Value = false
							Stats.InStage2.Value = false

							Animate.walk.WalkAnim.AnimationId = prevWalk
							Animate.run.RunAnim.AnimationId = prevRun
							Animate.idle.Animation1.AnimationId = prevIdle
							Animate.idle.Animation2.AnimationId = prevIdle2

							for _, v in next, Humanoid:GetPlayingAnimationTracks() do
								v:Stop()
							end

							--Idle:Stop()
							inputFreeze:Destroy()
							c:Disconnect()
							coroutine.wrap(require(game.ServerStorage.Jutsus["Tailed Beast Cloak"]).Jutsu)(LocalPlayer, false)
							if Effects:FindFirstChild("JinBerserk") then
								Effects.JinBerserk:Destroy()
							end	

							Stats.JinEXP.Value = math.min(Stats.JinEXP.Value + math.random(15,25), 1000)
						end
						c= Effects.ChildAdded:Connect(function(child)
							wait()
							if child.Name == "Executable" then
								endBerserk()
							end
							if child.Name == "FiveElementsSeal" then
								endBerserk()
								local ragdollVal = Instance.new("Folder")
								ragdolledVal.Name = "Ragdolled"
								ragdolledVal.Parent = Effects
								_G.AddItem(ragdolledVal,10)
							end
						end)


						local s1Passed = false
						spawn(function()
							while val and val.Parent == Effects do
								if not Effects:FindFirstChild("SuperArmor") and s1Passed and not Effects:FindFirstChild("FiveElementsSeal") then
									local anim = Humanoid:LoadAnimation(Character.Anims.JinNearWipe)
									anim:Play()
									--anim:AdjustSpeed(.6)

									local stun = Instance.new("BoolValue",Effects)
									stun.Name = "Attacking"
									local move = Instance.new("IntValue",Effects)
									move.Name = "Speed"
									move.Value = -9999
									local r= Instance.new("IntValue",Effects)
									r.Name = "JinRoar"
									local jump = Instance.new("IntValue",Effects)
									jump.Name = "Jump"
									jump.Value = -9999

									wait(4)
									stun:Destroy()
									move:Destroy()
									jump:Destroy()
									r:Destroy()
									anim:Stop()
								end
								wait(25)
							end
						end)

						wait(120)
						s1Passed = true
						wait(200)
						if val.Parent == Effects and not Effects:FindFirstChild("FiveElementsSeal") then
							Humanoid.Health = 0
							wipeModule.Wipe(LocalPlayer, true)
							--wipe
						end
					end
				end
			end
		end

		if HealthFraction < .5 then
			if (LocalPlayer) and (Effects:FindFirstChild("Combat")) and (Stats.Rank.Value >= 6) and (tick() - LastAwakenChance >= 4) then
				if not (Stats.ClanType.Value < 0) then
					LastAwakenChance = tick()

					local sharingan = false
					local ketsuryugan = false
					local toChange = {}

					-- shadow buff :troll:
					local rankVal = serverFunctions.GetStat(LocalPlayer,"Rank").Value
					local rankUnlockChanceThing = math.abs((rankVal/24) - 1) * 900

					local canSharingan = math.random(1,rankUnlockChanceThing + 200) == 1
					local canSharinganTomoe = math.random(1,200) == 1
					local canRinnegan = math.random(1,30000) > 29999
					local canKetsu = math.random(1,200) == 1
					local function processEye(side)
						local eyeType = serverFunctions.GetStat(LocalPlayer,side.."EyeType")
						local eyeOwner = serverFunctions.GetStat(LocalPlayer,side.. "EyeOwner")
						local stolen = eyeOwner.Value ~= LocalPlayer.UserId
						if not stolen then
							if canSharinganTomoe then
								if eyeType.Value == "1TomoeSharingan" and Stats.Rank.Value >= 9 then
									sharingan = true
									table.insert(toChange,{ToChange = eyeType, ChangeTo = "2TomoeSharingan"})
									spawn(function()
										webHook:Send(dojutsuUrl, LocalPlayer.Name.." advanced their "..side.." Sharingan to 2 Tomoe.", "Dojutsu Webhook")
									end)
								elseif eyeType.Value == "2TomoeSharingan" and Stats.Rank.Value >= 15 then
									sharingan = true
									table.insert(toChange,{ToChange = eyeType, ChangeTo = "3TomoeSharingan"})
									spawn(function()
										webHook:Send(dojutsuUrl, LocalPlayer.Name.." advanced their "..side.." Sharingan to 3 Tomoe.", "Dojutsu Webhook")
									end)
								end
							end
							if canSharingan then
								if eyeType.Value == "UnawakenedSharingan" then
									sharingan = true
									table.insert(toChange,{ToChange = eyeType, ChangeTo = "1TomoeSharingan"})
									spawn(function()
										webHook:Send(dojutsuUrl, LocalPlayer.Name.." awakened their "..side.." Sharingan.", "Dojutsu Webhook")
									end)
								end
							end
							if canKetsu then
								if eyeType.Value == "UnawakenedKetsuryugan" then
									ketsuryugan = true
									table.insert(toChange,{ToChange = eyeType, ChangeTo = "Ketsuryugan"})
									spawn(function()
										webHook:Send(dojutsuUrl, LocalPlayer.Name.." awakened their "..side.." Ketsuryugan.", "Dojutsu Webhook")
									end)
								end
							end
						end
					end
					processEye("Left")
					processEye("Right")

					if sharingan then
						spawn(function()
							local sharinganTool = LocalPlayer.Backpack:WaitForChild("Sharingan",3)
							if sharinganTool and sharinganTool.State.Value ~= true then
								local forcedVal = Instance.new("Folder")
								forcedVal.Name = "ForcedSharingan"
								forcedVal.Parent = Effects
								game:GetService("Debris"):AddItem(forcedVal,60)
								wait(.1)
								sharinganTool.State.Value = true
								require(game.ServerStorage.Jutsus.Sharingan).Jutsu(LocalPlayer,true)
							end
						end)
					end
					if ketsuryugan then
						spawn(function()
							local ketsuryuganTool = LocalPlayer.Backpack:WaitForChild("Ketsuryugan",3)
							if ketsuryuganTool then
								local forcedVal = Instance.new("Folder")
								forcedVal.Name = "ForcedKetsuryugan"
								forcedVal.Parent = Effects
								game:GetService("Debris"):AddItem(forcedVal,60)
								wait(.1)
								ketsuryuganTool.State.Value = true
								require(game.ServerStorage.Jutsus.Ketsuryugan).Jutsu(LocalPlayer,true)
							end
						end)
					end
					for i,v in pairs(toChange) do
						v.ToChange.Value = v.ChangeTo
					end
				end

				if math.random(1, 550) == 1 and Stats.Skills:FindFirstChild("Curse Mark 1") and Effects:FindFirstChild("CurseMark1") then
					if not Stats.Skills:FindFirstChild("CMUpgrade1") then
						local val = Instance.new("Folder")
						val.Name = "CMUpgrade1"
						val.Parent = Stats.Skills
					elseif not Stats.Skills:FindFirstChild("CMUpgrade2") then
						local val = Instance.new("Folder")
						val.Name = "CMUpgrade2"
						val.Parent = Stats.Skills
					elseif not Stats.Skills:FindFirstChild("CMUpgrade3") then
						local val = Instance.new("Folder")
						val.Name = "CMUpgrade3"
						val.Parent = Stats.Skills
					elseif not Stats.Skills:FindFirstChild("CMUpgrade4") then
						local val = Instance.new("Folder")
						val.Name = "CMUpgrade4"
						val.Parent = Stats.Skills
					elseif not Stats.Skills:FindFirstChild("CMUpgrade5") then
						local val = Instance.new("Folder")
						val.Name = "CMUpgrade5"
						val.Parent = Stats.Skills
					end
				end
			end
		end
		if Humanoid.Health > 0 then
			Stats.LastHealth.Value = Humanoid.Health
		else
			Stats.LastHealth.Value = 9999999
			Stats.Health.Value = 9999999
			Stats.LastChakra.Value = 9999999
			Stats.Chakra.Value = 9999999


			if not game.ReplicatedStorage:FindFirstChild("IsChuninExams") then
				local clanSpawn = workspace.ClanSpawn:FindFirstChild(Stats.Clan.Value) or workspace.ClanSpawn:FindFirstChild("Test") or workspace.ClanSpawn:FindFirstChild(Stats.Village.Value)
				if Stats.Village.Value == "Rogue" then
					clanSpawn = game.Workspace.ClanSpawn["Rogue"..math.random(1,4)]
				elseif Stats.Village.Value == "Sound" then
					clanSpawn = game.Workspace.ClanSpawn["Sound"..math.random(1,2)]
				elseif game.ServerScriptService.DataStore.Handler.ClanInfo:FindFirstChild(Stats.Village.Value) and not game.ServerScriptService.DataStore.Handler.ClanInfo[Stats.Village.Value]:FindFirstChild(Stats.Clan.Value) then
					clanSpawn = game.Workspace.ClanSpawn[Stats.Village.Value]
				end
				Stats.LastCF.Value = clanSpawn.CFrame		
				Stats.PlayerCF.Value = CFrame.new()
			end

			local x
			if Stats.Title.Value == "Chunin" then
				x = 2
			elseif Stats.Title.Value == "Special Jounin" then
				x = 3
			elseif Stats.Title.Value == "Jounin" then
				x = 4
			elseif Stats.Title.Value == "Advisor" then
				x = 5
			elseif  string.find(Stats.Title.Value, "kage") then
				x = 999
			else
				x = 0
			end
			for i,v in pairs(Stats.Inventory:GetChildren()) do
				local items 
				if Stats.FlakGrips.Value <= x then
					items = v.Name == "Flak" or v.Name == "Fishing Rod" or v.Name == "Pickaxe" or (v.Name == "Katana" or v.Name == "Kunai" ) and Stats.Skills:FindFirstChild("Iron Grip")
				else
					items = v.Name == "Fishing Rod" or v.Name == "Pickaxe" or (v.Name == "Katana" or v.Name == "Kunai" ) and Stats.Skills:FindFirstChild("Iron Grip")
				end
				if Stats.InCombat.Value and not Stats.InChuninExams.Value then
					local removeItem = true
					if removeItem then
						if Stats.Skills:FindFirstChild("Iron Grip") and v.Name == "Katana" then
							return
						end
						v:Destroy()
					end
				end
			end
		end
		LastHealth = Humanoid.Health / Humanoid.MaxHealth
	end
	onHealthChanged()
	Humanoid:GetPropertyChangedSignal("Health"):Connect(onHealthChanged)

	local function onChakraChanged()
		if Humanoid.Health > 0 then
			Stats.LastChakra.Value = Effects.Chakra.Value
		end
	end
	onChakraChanged()
	Effects.Chakra:GetPropertyChangedSignal("Value"):Connect(onChakraChanged)

	local function onPlayerPosChanged()
		if Humanoid.Health > 0 then
			if Character:FindFirstChild("HumanoidRootPart") and Stats:FindFirstChild("LastCF") then
				-- local pos = Character.HumanoidRootPart.Position
				Stats.LastCF.Value = Character.HumanoidRootPart.CFrame
			end
		end
	end

	game:GetService("RunService").Stepped:Connect(function()
		onPlayerPosChanged()
	end)

end

if LocalPlayer and game:GetService("RunService"):IsStudio() then
	pcall(function()
		Character:WaitForChild("HumanoidRootPart").CFrame = CFrame.new(workspace.StudioSpawn.CFrame.p) + Vector3.new(0,5,0)
	end)
end