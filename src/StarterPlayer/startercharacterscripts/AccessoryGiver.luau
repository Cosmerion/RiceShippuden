local character = script.Parent
local humanoid = script.Parent:FindFirstChildOfClass("Humanoid")
local player = game.Players:GetPlayerFromCharacter(character)
local serverFunctions = require(game.ServerScriptService.Functions)
local shared = require(game.ReplicatedStorage.Shared)
local physicsService = game:GetService("PhysicsService")
local webHook = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
local wipeModule = require(game.ServerScriptService:WaitForChild("Services").WIPE)
local ReplicatedStorage = game:WaitForChild("ReplicatedStorage")
local Accessories = ReplicatedStorage:WaitForChild("Assets"):WaitForChild("Accessories")
local AccessoryWelds = ReplicatedStorage:WaitForChild("Assets"):WaitForChild("AccessoryWelds")

local Stats
if player then
	Stats = game.ServerStorage.PlayerData:WaitForChild(player.Name,30)
elseif character:FindFirstChild("Stats") then
	Stats = character.Stats
else
	error("Stat folder not found")
end

wait()
--[[if player.Name == "xshadowmarkerx" then
	local Scarf = game.ReplicatedStorage.Assets.Accessories.Stone.Scarf:Clone()
	Scarf.Parent = character
	Scarf.Ext.torsoWeld.Part1 = character.Torso
	Scarf.Head.Part1 = character.Head
	local anim = Scarf.AnimationController:LoadAnimation(character.Anims.ScarfIdle):Play()
end]]--

if player.Name == "Kyrotuf" then
	local FurScarfAccessory = Accessories.Test["Fur Scarf"]:Clone()
	FurScarfAccessory.Anchored = false
	FurScarfAccessory.Parent = character
	FurScarfAccessory.Stats:Destroy()
	local isAccessoryFolder = Instance.new("Folder", FurScarfAccessory)
	isAccessoryFolder.Name = "IsAccessory"

	local Weld = AccessoryWelds["Fur Scarf"].Head:Clone()
	Weld.Parent = FurScarfAccessory
	Weld.Part0 = FurScarfAccessory
	Weld.Part1 = character.Head
	
	local LeftArmBandageAccessory = Accessories.Test["Bandages"]:Clone()
	LeftArmBandageAccessory.Anchored = false
	LeftArmBandageAccessory.Parent = character
	LeftArmBandageAccessory.Stats:Destroy()
	local isAccessoryFolder = Instance.new("Folder", LeftArmBandageAccessory)
	isAccessoryFolder.Name = "IsAccessory"

	local Weld = AccessoryWelds["Bandages"]["Left Arm"]:Clone()
	Weld.Parent = LeftArmBandageAccessory
	Weld.Part0 = LeftArmBandageAccessory
	Weld.Part1 = character["Left Arm"]
end