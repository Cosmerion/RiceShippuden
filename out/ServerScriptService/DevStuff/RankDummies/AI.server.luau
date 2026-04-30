for i,v in pairs(game.StarterPlayer.StarterCharacterScripts:GetChildren()) do
	v:Clone().Parent = script.Parent
end
for i,v in pairs(game.ServerScriptService.DataStore.Handler.DefaultStats:GetChildren()) do
	if not script.Parent.Stats:FindFirstChild(v.Name) then
		v:Clone().Parent = script.Parent.Stats
	end
end

repeat wait() until script.Parent:FindFirstChildOfClass("Shirt") -- bad check but wahtever.. what if he is shirtless... :flushed:
wait()
local combatFunctions = require(game.ServerScriptService.Services.CombatFunctions.Fist)
local shared = require(game.ReplicatedStorage.Shared)
local character = script.Parent
local humanoid = character:FindFirstChildOfClass("Humanoid")
local root = character:FindFirstChild("HumanoidRootPart")
local effects = character:FindFirstChild("Effects")
humanoid.AutoRotate = false
humanoid:SetStateEnabled(Enum.HumanoidStateType.FallingDown, false)
humanoid:SetStateEnabled(Enum.HumanoidStateType.Ragdoll, false)

local physicsService = game:GetService("PhysicsService")
for i,v in pairs(character:GetDescendants()) do  
	if v:IsA("BasePart") then             
		v.CollisionGroup = "Players"
	end
end
root:SetNetworkOwner(nil)
wait(1)
for i,v in pairs(character:GetDescendants()) do  
	if v:IsA("Humanoid") then           
		v.HealthDisplayType = Enum.HumanoidHealthDisplayType.DisplayWhenDamaged
	end
end