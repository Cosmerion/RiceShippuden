local VFXHandler = {}

local ReplicatedStorage = game:GetService('ReplicatedStorage')
local DebrisService = game:GetService('Debris')
local TweenService = game:GetService("TweenService")
local Debris = game:GetService('Debris')
local RunService = game:GetService('RunService')
local Players = game:GetService('Players')
local Lighting = game:GetService('Lighting')

local VFXEvent = ReplicatedStorage.Remotes:WaitForChild('VFXEvent')
local ReplicatorEvent = ReplicatedStorage.Remotes.Replicate

local Player = Players.LocalPlayer
local Character = Player.Character or Player.CharacterAdded:Wait()
local Camera = workspace.CurrentCamera
local CameraConnection

local Config = require(ReplicatedStorage.Modules.Configuration)
local RaycastService = require(ReplicatedStorage.Modules.Packages.LocalControllers.RaycastService)

local VFXFolder = ReplicatedStorage.VFXAssets.Misc

local Event

function VFXHandler.SendVFX(VFX, SpawnType, Character, Extra)
	VFXEvent:FireServer(VFX, SpawnType, Character, Extra)
end

--

function VFXHandler.SpawnVFX(Name, ...)
	
	if Name == 'SideWallHop' then
		local Character, Extra = ...
		local Side = Extra.Side 

		local HRP = Character:FindFirstChild("HumanoidRootPart")
		if HRP then
			
			local SFXFolder = ReplicatedStorage:FindFirstChild("SFXAssets")
			local Sound = SFXFolder and SFXFolder:FindFirstChild("SideWallHop")
			if Sound then
				local s = Sound:Clone()
				s.Parent = HRP
				s:Play()
				DebrisService:AddItem(s, 1)
			end

			local AttachFolder = VFXFolder:FindFirstChild("WallRunAttachments")

			if AttachFolder then
				local Template = (Side == "Right") and AttachFolder:FindFirstChild("RightKick") or AttachFolder:FindFirstChild("LeftKick")

				if Template then
					local Attachment = Template:Clone()
					Attachment.Parent = HRP 

					for _, particle in pairs(Attachment:GetDescendants()) do
						if particle:IsA("ParticleEmitter") then
							particle:Emit(particle:GetAttribute("EmitCount") or 5)
						end
					end

					DebrisService:AddItem(Attachment, 2)
				end
			end
		end

	elseif Name == 'WallRunStart' then
		local Character = ...
		local HRP = Character:FindFirstChild("HumanoidRootPart")

		if HRP then
			local SFXFolder = ReplicatedStorage:WaitForChild("SFXAssets")

			local Clank = SFXFolder:FindFirstChild("WallRunClank" .. math.random(1, 3))
			if Clank then
				local s = Clank:Clone()
				s.Parent = HRP
				s:Play()
				DebrisService:AddItem(s, 1)
			end

			local RunSound = SFXFolder:FindFirstChild("WallRunningSound")
			if RunSound then
				local s = RunSound:Clone()
				s.Parent = HRP
				s:Play()
				DebrisService:AddItem(s, 3)
			end
		end
		
	elseif Name == 'WallRunStop' then
		local Character = ...
		local HRP = Character:FindFirstChild("HumanoidRootPart")
		if HRP then
			for _, sound in pairs(HRP:GetChildren()) do
				if sound.Name == "WallRunningSound" then
					sound:Stop()
					sound:Destroy()
				end
			end
		end	
	
	end	
	

end

--

return VFXHandler
