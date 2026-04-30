if script.Parent:FindFirstChild("AI") or script.Parent:FindFirstChild("BeastAI")  then return end
local player = game.Players.LocalPlayer

workspace:WaitForChild('Alive'):WaitForChild(player.Name)
require(game.ReplicatedStorage.Client_Modules.SmartBone).Start()
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local VFXEvent = ReplicatedStorage.Remotes:WaitForChild("VFXEvent")
local RS = game:GetService('ReplicatedStorage')
local Modules = game:GetService("ReplicatedStorage"):WaitForChild("Modules")
local Configuration = require(Modules.Configuration)
local DashStateEvent = RS.Remotes.DashStateChanged

if not player.Character then player.CharacterAdded:Wait() end

local character = player.Character
local Humanoid = character:WaitForChild("Humanoid")
local DoneSetting = false
repeat wait() until character.Parent == workspace:WaitForChild('Alive')
delay(0.5,function()
	DoneSetting = true
end)

repeat wait(.1)
	workspace.CurrentCamera.CameraType = Enum.CameraType.Custom
	workspace.CurrentCamera.CameraSubject = Humanoid
until DoneSetting and workspace.CurrentCamera.CameraSubject == Humanoid

game:GetService('ReplicatedStorage'):WaitForChild('CameraPosington').OnClientEvent:Connect(function()
	workspace.CurrentCamera.CameraSubject = Humanoid
end)

game:GetService('TweenService'):Create(player.PlayerGui.Black.Frame,TweenInfo.new(0.3,Enum.EasingStyle.Quad),{Transparency = 1}):Play()
delay(0.5,function()
	player.PlayerGui.Black.Enabled = false
end)

local mouse = player:GetMouse()
Humanoid:SetStateEnabled(Enum.HumanoidStateType.FallingDown, false)
Humanoid:SetStateEnabled(Enum.HumanoidStateType.Ragdoll, false)
spawn(function()
	wait(5)
	game:GetService("StarterGui"):SetCore("ResetButtonCallback", false)
end)

local Root = character:WaitForChild("HumanoidRootPart")

local function PlaySoundOnce(soundTemplate, pitch)
	local soundClone = soundTemplate:Clone()
	soundClone.Pitch = pitch or 1 
	soundClone.Parent = Root
	soundClone:Play()

	soundClone.Ended:Connect(function()
		soundClone:Destroy()
	end)
end

local effects = character:WaitForChild("Effects")
local RS = game:GetService('ReplicatedStorage')
local UserInputService = game:GetService("UserInputService")
local shared = require(game.ReplicatedStorage.Shared)

local w = false
local a = false	
local s = false
local d = false

local dashCD = false
local jumpCD = false
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")

local sprintSpeedBoost = Instance.new("IntValue")
sprintSpeedBoost.Name = "Speed"
sprintSpeedBoost.Value = 10 + effects:WaitForChild("Rank").Value / 5
local sprintTick = 0
local sprinting = false

local sprintAnim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.Run)
local jinSprintAnim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.JinRun)
local kunaiSprint = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.KunaiRun)
local swordSprint = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.SwordRun)
local bigSwordSprint = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.BigSwordRun)
local fanSprint = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.FanRun)
local FallAnim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.FallAnim)
FallAnim.Priority = Enum.AnimationPriority.Movement
FallAnim.Looped = true
local function StopRunTracks()
	if sprintAnim.IsPlaying then sprintAnim:Stop(0.1) end
	if fanSprint.IsPlaying then fanSprint:Stop(0.1) end
	if jinSprintAnim.IsPlaying then jinSprintAnim:Stop(0.1) end

	for _, track in pairs(sprintAnims) do
		if track and track.IsPlaying then
			track:Stop(0.1)
		end
	end
end


local function ShouldAllowFallAnim()
	if character:GetAttribute("IsDashing") then
		return false
	end

	if Root:FindFirstChild("Mover") or Root:FindFirstChild("WallRunVelocity") or Root:FindFirstChild("MomentumMover") then
		return false
	end

	return true
end

local INITIAL_FOV = 70
local TARGET_FOV = 85
local connection
local camera = workspace.CurrentCamera
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
sprintAnim.Priority = Enum.AnimationPriority.Movement

local function sprintfov()

	if sprinting == true then

		TweenService:Create(camera, TweenInfo.new(0.3), {FieldOfView = TARGET_FOV}):Play()


	elseif sprinting == false then

		TweenService:Create(camera, TweenInfo.new(0.3), {FieldOfView = INITIAL_FOV}):Play()
	end
end

local sprintAnims = {
	["Kunai"] = kunaiSprint,
	["Tanto"] = kunaiSprint,
	["Katana"] = swordSprint,
	["Samehada"] = bigSwordSprint,
	["Release Samehada"] = bigSwordSprint,
	["Executioner's Blade"] = bigSwordSprint,
	["Hiramekarei"] = swordSprint,
	["Release Hiramekarei"] = swordSprint,
	["Thrust"] = swordSprint,
	["Chakra Scalpel"] = kunaiSprint,
	["Black Rod"] = swordSprint,
	["Scythe"] = swordSprint,
	["Lick"] = swordSprint,
	["Flash Cut"] = swordSprint,
	["Ice Sword"] = swordSprint,
	["Flashing Strikes"] = swordSprint,
	["Executioner Combo"] = bigSwordSprint,
	["Kabutowari"] = swordSprint,
	["Samura Katana"] = swordSprint,
	["Air Cutter"] = swordSprint,
	["Soaring Dragon Flash"] = swordSprint,
	["Tornado Dance"] = swordSprint,
}

--kunaiSprint:AdjustSpeed(99999)
--swordSprint:AdjustSpeed(99999)

local wallJump = 1
local wallJumpCD = false
local lastWall = nil

local crouched = false

local crouchSpeedBoost = Instance.new("IntValue")
crouchSpeedBoost.Name = "Speed"
crouchSpeedBoost.Value = -6

local crouchJumpBoost = Instance.new("IntValue")
crouchJumpBoost.Name = "Jump"
crouchJumpBoost.Value = -666666666

local treeSpeedBoost = Instance.new("IntValue")
treeSpeedBoost.Name = "Speed"
treeSpeedBoost.Value = -999999999

local crouchAnim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.Crouch)

for i,v in pairs(game:GetService('ReplicatedStorage').Anims:GetChildren()) do
	Humanoid:WaitForChild("Animator"):LoadAnimation(v)
end



local inAir = Humanoid.FloorMaterial == Enum.Material.Air
local canDouble = true
local canDash = true
local firstWall = true
local treeJumping = false
local lastTreeJump = 0 
local jumpCount = 0          
local HoukiJumpCD      = false
local HoukiJCooldown = 7
local fallingActive = false
Humanoid.StateChanged:Connect(function(_, newState)
	if newState == Enum.HumanoidStateType.Freefall then
		StopRunTracks()

		if ShouldAllowFallAnim() then
			if not FallAnim.IsPlaying then
				FallAnim:Play(0.1)
				FallAnim:AdjustWeight(0.85) 
			end
			fallingActive = true
		end

	elseif newState == Enum.HumanoidStateType.Landed
		or newState == Enum.HumanoidStateType.Running
		or newState == Enum.HumanoidStateType.RunningNoPhysics then

		if fallingActive then
			fallingActive = false
			if FallAnim.IsPlaying then
				FallAnim:Stop(0.12)
			end
		end
	end
end)
local clan = RS.Remotes.GetStat:InvokeServer("Clan")


local Sliding = false
local SlideCD = false

local MovementParams = RaycastParams.new()
MovementParams.FilterType = Enum.RaycastFilterType.Exclude
MovementParams.FilterDescendantsInstances = {character}

local WallRunParams = RaycastParams.new()
WallRunParams.FilterType = Enum.RaycastFilterType.Exclude
WallRunParams.FilterDescendantsInstances = {character, workspace.CurrentCamera, workspace.Debris, workspace.Effects, workspace.Projectiles}

local WallRunCooldown = false
local LastWallRunPart = nil

local SlideAnimTrack = Humanoid:WaitForChild("Animator"):LoadAnimation(game.ReplicatedStorage.Movement.Slide)
SlideAnimTrack.Priority = Enum.AnimationPriority.Action

local LongJump = Humanoid:WaitForChild("Animator"):LoadAnimation(game.ReplicatedStorage.Movement.SlideJump1)
LongJump.Priority = Enum.AnimationPriority.Action3

local LongJump2 = Humanoid:WaitForChild("Animator"):LoadAnimation(game.ReplicatedStorage.Movement.SlideJump2) 
LongJump2.Priority = Enum.AnimationPriority.Action3

local LongJump3 = Humanoid:WaitForChild("Animator"):LoadAnimation(game.ReplicatedStorage.Movement.SlideJump3) 
LongJump3.Priority = Enum.AnimationPriority.Action3

local AirForward1 = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.AirForward1)
local AirForward2 = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.AirForward2)

local nextSlideAnim = 1
local nextAirAnim = 1
local NextMomentumGainTime = 0
local SFXAssets = RS:WaitForChild("SFXAssets")
local SlidingSoundTemplate = SFXAssets:WaitForChild("Sliding")
local SlideCancelSoundTemplate = SFXAssets:WaitForChild("Slide_Cancel")

local MomentumValue = 1.0
local MaxMomentum = 3.0
local MomentumThreshold = 1.2
local MomentumDecayPause = 0

local TrailParts = {}

local function UpdateMomentumState(active)
	if active then
		if #TrailParts == 0 then
			for i,v in pairs(character:GetChildren()) do
				if v:IsA("BasePart") and (v.Name == "Left Arm" or v.Name == "Right Arm") then
					local trail = game:GetService('ReplicatedStorage').Assets.TrailPart2:Clone()
					trail.Parent = v
					local weld = Instance.new("Weld",trail)
					weld.Part0 = trail
					weld.Part1 = v
					weld.C0 = CFrame.new(0,0,0)
					table.insert(TrailParts, trail)
				end
			end
		end

		if not character:FindFirstChild("roampart") and game.ReplicatedStorage:FindFirstChild("roampart") then
			local rp = game.ReplicatedStorage.roampart:Clone()
			rp.Name = "roampart"
			rp.Parent = character
			if character:FindFirstChild("Torso") and character:FindFirstChild("HumanoidRootPart") then
				rp.CFrame = CFrame.new(character.Torso.Position, character.Torso.Position + character.HumanoidRootPart.CFrame.lookVector)
			end
		end

	else
		for i, v in pairs(TrailParts) do
			if v and v:FindFirstChild("Trail") then
				v.Trail.Enabled = false
				game.Debris:AddItem(v, 1)
			end
		end
		TrailParts = {}

		if character:FindFirstChild("roampart") then
			character.roampart:Destroy()
		end
	end
end

local function AttemptWallRun()
	if Humanoid.FloorMaterial ~= Enum.Material.Air then return end
	if WallRunCooldown then return end
	if Root:FindFirstChild("WallRunVelocity") then return end

	local rightRay = workspace:Raycast(Root.Position, Root.CFrame.RightVector * 4, WallRunParams)
	local leftRay = workspace:Raycast(Root.Position, Root.CFrame.RightVector * -4, WallRunParams)

	local hitRay = rightRay or leftRay
	local direction = ""

	if rightRay then direction = "Right" 
	elseif leftRay then direction = "Left" end

	if not hitRay or direction == "" then return end
	if not hitRay.Instance.CanCollide or hitRay.Instance.Transparency == 1 then return end

	WallRunCooldown = true
	canDash = true

	VFXEvent:FireServer("WallRunStart", "All", character, nil)

	Humanoid.AutoRotate = false

	local wallCFrame = CFrame.new(hitRay.Position + hitRay.Normal, hitRay.Position) * CFrame.new(0, 0, 1)
	Root.CFrame = wallCFrame * CFrame.Angles(0, direction == "Right" and 1.57 or -1.57, 0)

	Root.Velocity = Vector3.new(0,0,0)

	local bv = Instance.new("BodyVelocity")
	bv.Name = "WallRunVelocity"
	bv.MaxForce = Vector3.new(1, 1, 1) * math.huge
	bv.Parent = Root

	local runAnim
	if direction == "Right" then
		runAnim = Humanoid:WaitForChild("Animator"):LoadAnimation(game.ReplicatedStorage.Movement.WallRunRight)
	else
		runAnim = Humanoid:WaitForChild("Animator"):LoadAnimation(game.ReplicatedStorage.Movement.WallRunLeft)
	end
	if runAnim then runAnim:Play() end

	local verticalSpeed = 0 
	local forwardSpeed = 70 
	local startTime = os.clock()

	task.spawn(function()
		while bv.Parent do
			if os.clock() - startTime > 0.2 then
				verticalSpeed = verticalSpeed - 0.6   
				forwardSpeed = forwardSpeed - 1.0   
			end
			task.wait(0.1)
		end
	end)

	local RunService = game:GetService("RunService")

	while UserInputService:IsKeyDown(Enum.KeyCode.Space) and (os.clock() - startTime < 2.9) do

		if effects:FindFirstChild("Stunned") or effects:FindFirstChild("Attacking") or effects:FindFirstChild("Ragdolled") then
			break 
		end

		local originOffset = Root.Position + (Root.CFrame.LookVector * 2.5)

		local checkDir
		if direction == "Right" then
			checkDir = Root.CFrame.RightVector * 5
		else
			checkDir = Root.CFrame.RightVector * -5
		end

		local wallCheck = workspace:Raycast(originOffset, checkDir, WallRunParams)

		local frontCheck = workspace:Raycast(Root.Position, Root.CFrame.LookVector * 3.5, WallRunParams)

		local groundCheck = workspace:Raycast(Root.Position, Vector3.new(0, -2.5, 0), WallRunParams)

		if not wallCheck or frontCheck or groundCheck then
			break 
		end

		bv.Velocity = Root.CFrame.LookVector * forwardSpeed + Vector3.new(0, verticalSpeed, 0)

		RunService.RenderStepped:Wait()
	end

	if runAnim then runAnim:Stop(0.1) end
	if bv then bv:Destroy() end

	VFXEvent:FireServer("WallRunStop", "All", character, nil)

	Humanoid.AutoRotate = true
	task.delay(0.2, function() WallRunCooldown = false end)

	VFXEvent:FireServer("SideWallHop", "All", character, {Side = direction})

	local exitVel = Instance.new("BodyVelocity")
	exitVel.Name = "Mover"
	exitVel.MaxForce = Vector3.new(math.huge, math.huge, math.huge)
	exitVel.P = 3000
	exitVel.Parent = Root
	game.Debris:AddItem(exitVel, 0.15)

	local jumpAnimName = (direction == "Right") and "WallJumpRight" or "WallJumpLeft"
	local jumpTrack = Humanoid:WaitForChild("Animator"):LoadAnimation(game.ReplicatedStorage.Movement[jumpAnimName])
	jumpTrack:Play(0.1)

	local sideMultiplier = (direction == "Left") and 1 or -1

	local lateralForce = Root.CFrame.RightVector * sideMultiplier * 30

	local verticalForce = Vector3.new(0, 45, 0)

	exitVel.Velocity = (Root.CFrame.RightVector * sideMultiplier * 30) + Vector3.new(0, 45, 0)
	NextMomentumGainTime = 0
	MomentumDecayPause = tick() + 5
	MomentumValue = math.clamp(MomentumValue + 0.3, 1.0, MaxMomentum)
	if MomentumValue >= MomentumThreshold then UpdateMomentumState(true) end

end

task.spawn(function()
	local RunService = game:GetService("RunService")
	local HadMomentum = false

	RunService.Heartbeat:Connect(function(dt)
		if not character or not Root then return end
		
		if effects:FindFirstChild("Combat") or effects:FindFirstChild("InCombat") or effects:FindFirstChild("Attacking") then
			MomentumValue = 1.0 
			UpdateMomentumState(false)
			HadMomentum = false
			return
		end

		local isMoving = Root.Velocity.Magnitude > 2
		local isSliding = Sliding

		local ray = workspace:Raycast(Root.Position, Vector3.new(0, -5, 0), MovementParams)
		local slopeFactor = 0

		if ray then
			local vector = ray.Normal
			if Root.Velocity.Y < -5 and isSliding then
				slopeFactor = 1
			end
		end

		if tick() < NextMomentumGainTime then
			MomentumValue = math.clamp(MomentumValue - (1.0 * dt), 1.0, MaxMomentum)
			UpdateMomentumState(false) 
		else
			if isSliding then
				if slopeFactor > 0 then
					MomentumValue = math.clamp(MomentumValue + (0.75 * dt), 1.0, MaxMomentum)
				else
					MomentumValue = math.clamp(MomentumValue + (0.15 * dt), 1.0, MaxMomentum) 
				end
			elseif isMoving and sprinting then
				if tick() > MomentumDecayPause then
					MomentumValue = math.clamp(MomentumValue - (0.05 * dt), 1.0, MaxMomentum)
				end
			else
				if tick() > MomentumDecayPause then
					MomentumValue = math.clamp(MomentumValue - (1.2 * dt), 1.0, MaxMomentum)
				end
			end

			if MomentumValue >= MomentumThreshold then
				HadMomentum = true 

				local isMoving = Root.Velocity.Magnitude > 5

				if (sprinting and isMoving) or (tick() < MomentumDecayPause and isMoving) then
					UpdateMomentumState(true)
					if character:FindFirstChild("roampart") and character:FindFirstChild("Torso") then
						character.roampart.CFrame = CFrame.new(character.Torso.Position, character.Torso.Position + character.HumanoidRootPart.CFrame.lookVector)
					end
				else
					UpdateMomentumState(false)
				end
			else
				UpdateMomentumState(false)

				if MomentumValue <= 1.05 and NextMomentumGainTime < tick() and HadMomentum then 
					NextMomentumGainTime = tick() + 1 
					HadMomentum = false
				end
			end
		end

	end)
end)


local Sprint = function(state)
	if state then
		if not shared.CanAttack(character) and not effects:FindFirstChild("CanMove") then return end

		character:SetAttribute("Sprinting", true)

		sprintSpeedBoost.Parent = character.Effects
		sprinting = true
		sprintfov()

		if not inAir then
			if not effects:FindFirstChild("JinCloak2") then
				sprintAnim:Play()
				--sprintAnim:AdjustSpeed(effects:WaitForChild("Rank").Value / 30)
				fanSprint:Play()
			else
				jinSprintAnim:Play()
			end
		end

	else

		character:SetAttribute("Sprinting", false)

		sprintSpeedBoost:Remove()
		sprinting = false
		sprintfov()
		sprintAnim:Stop()
		fanSprint:Stop()
		jinSprintAnim:Stop()
	end
end

local latestVel = character.HumanoidRootPart.Velocity.Y
local lowestVel = character.HumanoidRootPart.Velocity.Y


local function drawRay(startPos, lookAt, distance, ignoreList)
	local ray = Ray.new(startPos, (lookAt - startPos).unit * distance)
	local hitPart, hitPos = workspace:FindPartOnRayWithIgnoreList(ray, ignoreList, false, true)
	return hitPart, hitPos
end

local function ClearMovers()
	if not character then return end
	local root = character:FindFirstChild("HumanoidRootPart")
	if root then
		for _, Velocity in pairs(root:GetChildren()) do
			if Velocity and (Velocity:IsA('BodyVelocity') or Velocity:IsA('LinearVelocity') or Velocity:IsA('BodyPosition')) then
				Velocity:Destroy()
			end
		end
	end
end

-- open source function used for ledge detection
function distanceToSegment(v,a, b)
	--Returns the distance from the point v to the line segment between the points a and b
	local ab = b - a
	local av = v - a

	if (av:Dot(ab) <= 0) then -- Point is lagging behind start of the segment, so
		--return av.Magnitude -- Use distance to start of segment instead.
	end

	local bv = v - b

	if (bv:Dot(ab) >= 0 ) then -- Point is advanced past the end of the segment, so
		--return bv.Magnitude -- Use distance to end of the segment instead
	end

	return (ab:Cross(av)).Magnitude / ab.Magnitude -- Perpendicular distance of point to segment
end

local MomentumJumpCD = false
local nextMomentumJumpAnim = 1 

local MomentumJump1Anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game.ReplicatedStorage.Movement.Jump1)
MomentumJump1Anim.Priority = Enum.AnimationPriority.Action

local MomentumJump2Anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game.ReplicatedStorage.Movement.Jump2)
MomentumJump2Anim.Priority = Enum.AnimationPriority.Action
local MomentumJumpSoundTemplate = SFXAssets:WaitForChild("Slide_Cancel")

local function StopParkourAnims()
	LongJump:Stop(0.1)
	LongJump2:Stop(0.1)
	LongJump3:Stop(0.1)

	AirForward1:Stop(0.1)
	AirForward2:Stop(0.1)

	MomentumJump1Anim:Stop(0.1)
	MomentumJump2Anim:Stop(0.1)

	local dashTracks = {"DashW", "DashA", "DashS", "DashD", "AirDashW", "AirDashA", "AirDashD"}
	for _, track in pairs(Humanoid:GetPlayingAnimationTracks()) do
		if table.find(dashTracks, track.Name) then
			track:Stop(0.1)
		end
	end
end

local function slide()

	if effects:FindFirstChild("Combat") or effects:FindFirstChild("InCombat") then return end

	if Sliding or SlideCD then return end 
	if Humanoid.FloorMaterial == Enum.Material.Air then return end
	local rootVel = Root.Velocity * Vector3.new(1,0,1)
	if rootVel.Magnitude < 15 then return end

	SlideCD = true 
	Sliding = true

	local slideSoundInstance = SlidingSoundTemplate:Clone()
	slideSoundInstance.Looped = true
	slideSoundInstance.Parent = Root
	slideSoundInstance:Play()

	local SlideSettings = {
		BaseSpeed = 45,
		MaxMultiplier = 2.0,
		SpeedChangeRate = {
			Forward = 1.2,
			Upward = 3,
			Downward = 1.2,
		}
	}

	local CurrentMultiplier = 1.7 
	local PreviousY = Root.Position.Y
	local currentSpeed = SlideSettings.BaseSpeed * CurrentMultiplier

	local BodyVelocity = Instance.new("BodyVelocity")
	BodyVelocity.Name = "SlideBV"
	BodyVelocity.MaxForce = Vector3.new(math.huge, 0, math.huge)
	BodyVelocity.Parent = Root

	local VoidRayCast = true

	while Sliding do
		local deltaTime = RunService.Heartbeat:Wait()

		if not SlideAnimTrack.IsPlaying then SlideAnimTrack:Play(0.15) end

		VoidRayCast = workspace:Raycast(Root.Position, Vector3.new(0, -10, 0), MovementParams)
		if not VoidRayCast or Humanoid.Jump or CurrentMultiplier < 0.1 then 
			Sliding = false
		end

		local Raycast = workspace:Raycast((Root.CFrame * CFrame.new(0, -2, 0)).Position, Root.CFrame.LookVector * 3, MovementParams)
		if Raycast and Raycast.Normal.Y < 0.25 and Raycast.Instance.CanCollide then 
			Sliding = false 
		end
		if character.Effects:FindFirstChild("Stunned") or character.Effects:FindFirstChild("Attacking") then
			Sliding = false 
		end

		local CurrentY = Root.Position.Y
		local VerticalChange = CurrentY - PreviousY
		PreviousY = CurrentY

		if VerticalChange > 0.05 then
			CurrentMultiplier = math.clamp(CurrentMultiplier - SlideSettings.SpeedChangeRate.Upward * deltaTime, 0, SlideSettings.MaxMultiplier)
		elseif VerticalChange < -0.05 then
			CurrentMultiplier = math.clamp(CurrentMultiplier + SlideSettings.SpeedChangeRate.Downward * deltaTime, 0, SlideSettings.MaxMultiplier)
		else
			CurrentMultiplier = math.clamp(CurrentMultiplier - SlideSettings.SpeedChangeRate.Forward * deltaTime, 0, SlideSettings.MaxMultiplier)
		end

		local momentumBonus = (MomentumValue - 1) * 10
		currentSpeed = (SlideSettings.BaseSpeed + momentumBonus) * CurrentMultiplier
		BodyVelocity.Velocity = Root.CFrame.LookVector * currentSpeed
	end

	slideSoundInstance:Stop()
	slideSoundInstance:Destroy()

	if Humanoid.Jump or not VoidRayCast then
		SlideAnimTrack:Stop()
		StopParkourAnims()
		if BodyVelocity then BodyVelocity:Destroy() end

		if tick() >= NextMomentumGainTime then
			if MomentumValue < MomentumThreshold then
				MomentumDecayPause = tick() + 5
			end

			MomentumValue = math.clamp(MomentumValue + 0.45, 1.0, MaxMomentum) 
		end

		if nextSlideAnim == 1 then
			LongJump:Play()
			nextSlideAnim = 2
		elseif nextSlideAnim == 2 then
			LongJump2:Play()
			nextSlideAnim = 3
		else
			LongJump3:Play()
			nextSlideAnim = 1
		end

		PlaySoundOnce(SlideCancelSoundTemplate, math.random(9, 11)/10)

		local mass = Root.AssemblyMass * 1000
		local attachment = Instance.new("Attachment", Root)
		local linearVel = Instance.new("LinearVelocity")
		linearVel.Attachment0 = attachment
		linearVel.MaxForce = math.huge
		linearVel.RelativeTo = Enum.ActuatorRelativeTo.World
		linearVel.ForceLimitsEnabled = true
		linearVel.ForceLimitMode = Enum.ForceLimitMode.PerAxis
		linearVel.MaxAxesForce = Vector3.new(mass, mass, mass)
		linearVel.Parent = Root

		local baseFwd = 45 
		local baseUp = 45

		local finalFwd = baseFwd * MomentumValue
		local finalUp = baseUp + (MomentumValue * 5)

		local connection
		connection = game:GetService("RunService").RenderStepped:Connect(function()
			if not linearVel.Parent then 
				if connection then connection:Disconnect() end
				return 
			end

			local moveDir = Root.CFrame.LookVector * Vector3.new(1,0,1)
			if moveDir.Magnitude > 0 then moveDir = moveDir.Unit end

			linearVel.VectorVelocity = (moveDir * finalFwd) + Vector3.new(0, finalUp, 0)
		end)

		task.delay(0.25, function()
			if connection then connection:Disconnect() end
			if linearVel then linearVel:Destroy() end
			if attachment then attachment:Destroy() end

		end)

	else
		SlideAnimTrack:Stop(0.2)
		if BodyVelocity then BodyVelocity:Destroy() end
	end

	task.delay(1.5, function() 
		SlideCD = false
	end)
end


local function MomentumJump()
	StopParkourAnims()

	if MomentumJumpCD then return end

	MomentumJumpCD = true
	task.delay(2, function()
		MomentumJumpCD = false
	end)

	Sliding = false 
	SlideCD = true 
	task.delay(1, function() SlideCD = false end)

	if nextMomentumJumpAnim == 1 then
		MomentumJump1Anim:Play()
		nextMomentumJumpAnim = 2 
	else
		MomentumJump2Anim:Play()
		nextMomentumJumpAnim = 1 
	end

	PlaySoundOnce(MomentumJumpSoundTemplate, math.random(11, 13)/10)

	ClearMovers()

	local rootPart = character:WaitForChild("HumanoidRootPart")
	local mass = rootPart.AssemblyMass * 1000 

	local attachment = Instance.new("Attachment", rootPart)
	local linearVel = Instance.new("LinearVelocity")
	linearVel.Attachment0 = attachment
	linearVel.Name = "MomentumMover"
	linearVel.MaxForce = math.huge
	linearVel.RelativeTo = Enum.ActuatorRelativeTo.World
	linearVel.ForceLimitsEnabled = true 
	linearVel.ForceLimitMode = Enum.ForceLimitMode.PerAxis
	linearVel.MaxAxesForce = Vector3.new(mass, mass, mass) 
	linearVel.Parent = rootPart

	MomentumValue = math.clamp(MomentumValue + 0.45, 1.0, MaxMomentum)
	if MomentumValue >= MomentumThreshold then UpdateMomentumState(true) end

	local baseForward = 50 
	local baseUp = 30    

	local forwardSpeed = baseForward * MomentumValue
	local upwardSpeed = baseUp + (MomentumValue * 8) 

	local duration = 0.35

	local connection

	connection = game:GetService("RunService").RenderStepped:Connect(function()
		if not linearVel.Parent then 
			if connection then connection:Disconnect() end
			return 
		end

		local camCF = workspace.CurrentCamera.CFrame
		local moveDir = camCF.LookVector * Vector3.new(1,0,1) 

		if moveDir.Magnitude > 0 then
			moveDir = moveDir.Unit
		else
			moveDir = rootPart.CFrame.LookVector
		end

		linearVel.VectorVelocity = (moveDir * forwardSpeed) + Vector3.new(0, upwardSpeed, 0)
	end)

	task.delay(duration, function()
		if connection then connection:Disconnect() end
		linearVel:Destroy()
		attachment:Destroy()
	end)
end

local function newToolSprint(child)
	if not child:IsA("Tool") then return end
	if not child:FindFirstChild("Stats") then return end
	local toolSprintAnim
	local katana = false
	local kunai = false
	local giant = false
	if child.Stats:FindFirstChild("Katana") then
		toolSprintAnim = swordSprint
		katana = true
	elseif child.Stats:FindFirstChild("Kunai") then
		toolSprintAnim = kunaiSprint
		kunai = true
	elseif child.Stats:FindFirstChild("GiantSword") then
		toolSprintAnim = bigSwordSprint
		giant = true
	else
		return
	end
	if toolSprintAnim and sprinting then
		if not inAir then
			toolSprintAnim:Play(0)
		end
		for i,v in pairs(sprintAnims) do
			if v ~= toolSprintAnim then
				v:Stop()
			end
		end
		local gripPart
		repeat game:GetService("RunService").RenderStepped:Wait()
			--if child.Name == "Katana" or child.Name == "Thrust" or child.Name == "Flash Cut" or child.Name == "Black Rod" or child.Name == "Scythe" or child.Name == "Lick" or child.Name == "Ice Sword" or child.Name == "Hiramekarei" or child.Name == "Samehada" or child.Name == "Flashing Strikes" or child.Name == "Executioner's Blade" or child.Name == "Executioner Combo" or child.Name == "Air Cutter" or child.Name == "Soaring Dragon Flash" or child.Name == "Tornado Dance" then
			if katana or giant then
				if character:FindFirstChild("Katana") then
					for i,v in pairs(character:GetChildren()) do
						if v:IsA("BasePart") and v.Name == "Katana" and v:FindFirstChild("Wep") and v:FindFirstChild("GripWeld") or v.Name == "Katana2" then
							gripPart = v.GripWeld.Part1
						end
					end
				end
				--	elseif child.Name == "Kunai" or child.Name == "Chakra Scalpel" or child.Name == "Tanto" or child.Name == "Kabutowari" then
			elseif kunai then
				for i,v in pairs(character:GetChildren()) do
					if v:IsA("BasePart") and v.Name == "Kunai" and v:FindFirstChild("Wep") and v:FindFirstChild("GripWeld") then
						gripPart = v.GripWeld.Part1
					end
				end
			end
		until gripPart ~= nil or child.Parent ~= character or not sprinting
		--print(gripPart.Name)
		repeat game:GetService("RunService").RenderStepped:Wait()
			--print(inAir)
			if toolSprintAnim.IsPlaying and inAir then
				toolSprintAnim:Stop()
			elseif not toolSprintAnim.IsPlaying and not inAir then
				toolSprintAnim:Play(0)
			end
		until child.Parent ~= character or not sprinting
		spawn(function()
			local stopAnim
			repeat game:GetService("RunService").RenderStepped:Wait()
				--if child.Name == "Katana" or child.Name == "Thrust" or child.Name == "Flash Cut" or child.Name == "Black Rod" or child.Name == "Scythe" or child.Name == "Lick" or child.Name == "Ice Sword" or child.Name == "Hiramekarei" or child.Name == "Samehada" or child.Name == "Flashing Strikes" or child.Name == "Executioner's Blade" or child.Name == "Executioner Combo" or child.Name == "Air Cutter" or child.Name == "Soaring Dragon Flash" or child.Name == "Tornado Dance" then
				if katana or giant then
					for i,v in pairs(character:GetChildren()) do
						if v:IsA("BasePart") and v.Name == "Katana" and v:FindFirstChild("Wep") and v:FindFirstChild("GripWeld") then
							stopAnim = not v.GripWeld.Part1
						end
					end
					--	elseif child.Name == "Kunai" or child.Name == "Chakra Scalpel" or child.Name == "Tanto" or child.Name == "Kabutowari"  then
				elseif kunai then
					for i,v in pairs(character:GetChildren()) do
						if v:IsA("BasePart") and v.Name == "Kunai" and v:FindFirstChild("Wep") and v:FindFirstChild("GripWeld") then
							stopAnim = not v.GripWeld.Part1
						end
					end
				end
			until stopAnim or not sprinting
			--print("ok")
			toolSprintAnim:Stop()
		end)
	end

end

character.ChildAdded:Connect(newToolSprint)


task.spawn(function()
	local con
	local RunService = game:GetService("RunService")

	local roamStartTick = nil
	local roamMultiplier = 1
	local roamPart = nil
	local roamBoostApplied = false

	con = RunService.RenderStepped:Connect(function()

		if effects:FindFirstChild("Stunned") or effects:FindFirstChild("Attacking") or effects:FindFirstChild("Block") then
			Sprint(false)
		end

		local speed = 19 
		local jump = 50

		for i,v in pairs(effects:GetChildren()) do
			if v.Name == "Speed" then
				speed = speed + v.Value
			end
			if v.Name == "Jump" then
				jump = jump + v.Value
			end
		end
		for i,v in pairs(effects:GetChildren()) do
			if v.Name == "SpeedSet" then
				speed = v.Value
			end
			if v.Name == "JumpSet" then
				jump = v.Value
			end
		end

		if sprinting and not Sliding then
			speed = speed + ((MomentumValue - 1) * 8)
		end

		if character:FindFirstChild('Stolen Headband') then speed -= 7 end

		if jumpCD then
			jump = 0
		end
		if effects:FindFirstChild("Ragdolled") then
			speed = 0
			jump = 0
		end
		for i,v in pairs(effects:GetChildren()) do
			if v.Name == "Speed" and v.Value <= -100 then
				speed = 0
			end
			if v.Name == "SpeedSet" and v.Value <= 0 or v.Name == "NOJUMP" then
				speed = 0		
			end
		end

		local state = Humanoid:GetState()
		if state == Enum.HumanoidStateType.PlatformStanding or state == Enum.HumanoidStateType.Physics then
			if not effects:FindFirstChild("Executable") and not effects:FindFirstChild("Ragdolled") then
				Humanoid:ChangeState(Enum.HumanoidStateType.Physics)
				Humanoid:ChangeState(Enum.HumanoidStateType.GettingUp)
			end
		end

		local canRoamAccumulate = false
		if sprinting 
			and Humanoid.FloorMaterial ~= Enum.Material.Air
			and not game.ReplicatedStorage:FindFirstChild("roamcooldowns") or (not game.ReplicatedStorage.roamcooldowns:FindFirstChild(tostring(player.UserId))) then
		end

		if sprinting 
			and (not game.ReplicatedStorage.roamcooldowns:FindFirstChild(tostring(player.UserId))) 
			and not effects:FindFirstChild("Carrying") 
			and not effects:FindFirstChild("Stunned") 
			and not effects:FindFirstChild("NoRoam") 
			and not effects:FindFirstChild("Attacking") 
			and not effects:FindFirstChild("Block")
			and not effects:FindFirstChild("Combat")
			and not effects:FindFirstChild("Casting") then

			canRoamAccumulate = true
			if roamStartTick == nil then
				roamStartTick = tick()
			end
		end

		if canRoamAccumulate and roamStartTick and tick() - roamStartTick >= 5 then
			roamMultiplier = math.min(1.75, roamMultiplier + 0.0004)
		else
			roamMultiplier = math.max(1, roamMultiplier - 0.0003)
		end

		if not canRoamAccumulate then
			roamStartTick = nil
		end

		if canRoamAccumulate and roamStartTick and tick() - roamStartTick >= 5 and game.ReplicatedStorage:FindFirstChild("roampart") then
			if not roamPart or roamPart.Parent == nil then
				roamPart = game.ReplicatedStorage.roampart:Clone()
				roamPart.Parent = character
			end
		elseif roamPart and roamPart.Parent ~= nil and (not canRoamAccumulate or not (tick() - (roamStartTick or 0) >= 5)) then
			roamPart:Destroy()
			roamPart = nil
			if roamBoostApplied then
				if sprintSpeedBoost then
					sprintSpeedBoost.Value = sprintSpeedBoost.Value - 15
				end
				roamBoostApplied = false
			end
		end

		if roamPart and roamPart.Parent ~= nil then
			if not roamBoostApplied then
				if sprintSpeedBoost then
					sprintSpeedBoost.Value = sprintSpeedBoost.Value + 15
				end
				roamBoostApplied = true
			end

			if character:FindFirstChild("Torso") and character:FindFirstChild("HumanoidRootPart") then
				roamPart.CFrame = CFrame.new(character.Torso.Position, character.Torso.Position + character.HumanoidRootPart.CFrame.lookVector)
			end

		end

		Humanoid.WalkSpeed = speed
		Humanoid.JumpPower = jump

	end)
end)


local function floorMatChanged()
	if Humanoid.FloorMaterial == Enum.Material.Air then

		latestVel = character.HumanoidRootPart.Velocity.Y
		lowestVel = character.HumanoidRootPart.Velocity.Y

		local lastPos = character.HumanoidRootPart.CFrame.Position.Y

		inAir = true

		local dealtFall = false
		repeat wait()
			if not character:FindFirstChild("HumanoidRootPart") then return end
			local currentVel = character.HumanoidRootPart.Velocity.Y

			if currentVel < lowestVel then
				lowestVel = currentVel
			else
				if lowestVel < -135 and dealtFall == false then
					dealtFall = true
					if lowestVel > -170 then
						script.Fall:FireServer(-lowestVel - -lowestVel * 0.8)
					else
						script.Fall:FireServer(-lowestVel - -lowestVel * 0.5)
					end
				end
			end
		until Humanoid.FloorMaterial ~= Enum.Material.Air

		if lowestVel < -135 and dealtFall == false then
			dealtFall = true
			if lowestVel > -170 then
				script.Fall:FireServer(-lowestVel - -lowestVel * 0.8)
			else
				script.Fall:FireServer(-lowestVel - -lowestVel * 0.5)
			end
		end

		inAir = false
		firstWall = true
		lastWall = nil
		jumpCount = 0 

		if sprinting then
			if not effects:FindFirstChild("JinCloak2") then
				sprintAnim:Play()
				fanSprint:Play()
			else
				jinSprintAnim:Play()
			end
		end

		--if lowestVel <= -60 then
		--	Humanoid:WaitForChild("Animator")
		--		:LoadAnimation(game:GetService('ReplicatedStorage').Anims.Land)
		--		:Play()

		--	player.PlayerGui.Landing.Playing = true 

		--	local speedBoost = Instance.new("IntValue", effects)
		--	speedBoost.Name = "Speed"
		--	speedBoost.Value = -8
		--	game.Debris:AddItem(speedBoost, 0.35)

		--	task.delay(0.261, function() 
		--		player.PlayerGui.Landing.Playing = false
		--	end)
		--end

	end
end

Humanoid:GetPropertyChangedSignal("FloorMaterial"):Connect(floorMatChanged)
floorMatChanged()

Humanoid:GetPropertyChangedSignal("FloorMaterial"):Connect(floorMatChanged)
floorMatChanged()



Humanoid:GetPropertyChangedSignal("Jump"):Connect(function()

	if Humanoid.Jump then
		repeat wait() until Humanoid:GetState() == Enum.HumanoidStateType.Landed

		if effects:FindFirstChild("Combat") then

			jumpCD = true
			delay(0.5,function()
				jumpCD = false
			end)

		end

	end

end)

local canDash2 = true
character.HumanoidRootPart.ChildAdded:Connect(function(child)
	if child.Name == "AirComboVelocity" and canDash2 then
		canDash2 = false
		repeat wait() until Humanoid.FloorMaterial ~= Enum.Material.Air
		canDash2 = true
	end
end)


local function ApplySmoothDash(directionString, duration, isAirDash, speedMultiplier)
	ClearMovers()

	local rootPart = character:WaitForChild("HumanoidRootPart")
	local baseSpeed = 40

	local dashSpeed = baseSpeed * (speedMultiplier or 1)

	local mass = rootPart.AssemblyMass * 1000 

	local attachment = Instance.new("Attachment", rootPart)
	local linearVel = Instance.new("LinearVelocity")
	linearVel.Attachment0 = attachment
	linearVel.Name = "Mover"
	linearVel.MaxForce = math.huge
	linearVel.RelativeTo = Enum.ActuatorRelativeTo.World
	linearVel.ForceLimitsEnabled = true
	linearVel.ForceLimitMode = Enum.ForceLimitMode.PerAxis

	if isAirDash then
		linearVel.MaxAxesForce = Vector3.new(mass, mass, mass)
	else
		linearVel.MaxAxesForce = Vector3.new(mass, 0, mass)
	end

	linearVel.Parent = rootPart

	local speedValue = Instance.new("NumberValue")
	speedValue.Value = dashSpeed

	local LowFrictionProperties = PhysicalProperties.new(0.0001, 0.0001, 0.0001, 0.0001, 0.0001)
	local connection

	connection = game:GetService("RunService").RenderStepped:Connect(function()
		if not linearVel.Parent then return end

		local camCF = workspace.CurrentCamera.CFrame
		local moveDir = Vector3.new(0,0,0)

		if directionString == "Front" then
			moveDir = camCF.LookVector
		elseif directionString == "Back" then
			moveDir = -camCF.LookVector
		elseif directionString == "Left" then
			moveDir = -camCF.RightVector
		elseif directionString == "Right" then
			moveDir = camCF.RightVector
		end

		local finalVelocityVector

		if isAirDash and directionString == "Front" then
			finalVelocityVector = moveDir.Unit
		else
			local flatDir = Vector3.new(moveDir.X, 0, moveDir.Z)
			if flatDir.Magnitude > 0 then
				finalVelocityVector = flatDir.Unit
			else
				finalVelocityVector = Vector3.new(0,0,0)
			end
		end

		linearVel.VectorVelocity = finalVelocityVector * speedValue.Value

		if not isAirDash then
			local rayParams = RaycastParams.new()
			rayParams.FilterDescendantsInstances = {character}
			rayParams.FilterType = Enum.RaycastFilterType.Exclude

			local ray = workspace:Raycast(rootPart.Position, Vector3.new(0, -5, 0), rayParams)
			if ray and ray.Instance and ray.Instance:IsA("BasePart") then
				local oldProps = ray.Instance.CustomPhysicalProperties
				ray.Instance.CustomPhysicalProperties = LowFrictionProperties
				task.delay(game:GetService("RunService").Heartbeat:Wait(), function()
					if ray and ray.Instance then
						ray.Instance.CustomPhysicalProperties = oldProps
					end
				end)
			end
		end
	end)

	if directionString == "Front" then
		TweenService:Create(speedValue, TweenInfo.new(duration * 0.15), {Value = dashSpeed * 1.03}):Play()
		task.delay(duration * 0.15, function()
			if speedValue.Parent then
				TweenService:Create(speedValue, TweenInfo.new(duration * 0.25), {Value = dashSpeed / 1.25}):Play()
			end
		end)
	else
		TweenService:Create(speedValue, TweenInfo.new(duration / 2), {Value = dashSpeed + 5}):Play()
		task.delay(duration / 2, function()
			if speedValue.Parent then
				TweenService:Create(speedValue, TweenInfo.new(duration), {Value = dashSpeed / 2}):Play()
			end
		end)
	end

	task.delay(duration, function()
		if connection then connection:Disconnect() end
		linearVel:Destroy()
		attachment:Destroy()
		speedValue:Destroy()
	end)
end

task.spawn(function()

	UserInputService.InputBegan:connect(function(input,gameProcessed)

		if gameProcessed == true then return end

		local key = input.KeyCode

		if key == Enum.KeyCode.Space then


			--WallJumpz d:

			if Humanoid.FloorMaterial == Enum.Material.Air then

				if not shared.CanAttack(character) and not effects:FindFirstChild("CanMove") then return end

				local sideWall = workspace:Raycast(Root.Position, Root.CFrame.RightVector * 4, MovementParams) or workspace:Raycast(Root.Position, Root.CFrame.RightVector * -4, MovementParams)

				if sideWall then
					AttemptWallRun()
					return
				end

				if wallJumpCD then return end
				if treeJumping then return end

				local ignore = {workspace.Alive, workspace.Projectiles}
				local wallRay = Ray.new(character.HumanoidRootPart.CFrame.Position, character.HumanoidRootPart.CFrame.lookVector * 3)
				--local wallHit, wallPos = workspace:FindPartOnRay(wallRay, character)
				local wallHit, wallPos = workspace:FindPartOnRayWithIgnoreList(wallRay,ignore)

				local treeHit,treePos

				if not effects:FindFirstChild("Combat2") then
					for i=0,60,1 do
						local rotatedCF = Root.CFrame * CFrame.Angles(math.rad(-i),0,0)
						local treeRay = Ray.new(Root.CFrame.Position,rotatedCF.LookVector * 20)
						local tempHit,tempPos = workspace:FindPartOnRayWithIgnoreList(treeRay,{workspace.Alive,workspace.Projectiles})
						if tempHit and tempHit.Anchored and (tempHit.Name == "Leaves" or tempHit.Name == "Branch" or tempHit.Name == "BranchPart" or tempHit.Name == "Leafs" or tempHit.Name == "Leaf") and tempHit.Transparency <= 1 then
							treeHit,treePos = tempHit,tempPos
							break
						end
					end
				end
				if treeHit then

					treeSpeedBoost.Parent = effects
					local recentTreeJump = tick() - lastTreeJump < .8
					print(tick() - lastTreeJump)
					treeJumping = true
					treePos = treePos + Vector3.new(0,3,0) -- to account for char's size so it actually looks like they are on the tree
					local treeJumpAnim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.TreeJump)
					treeJumpAnim:Play()
					script.TreeJump:FireServer(recentTreeJump)

					local tween = game:GetService("TweenService"):Create(Root,TweenInfo.new(0.3),{CFrame = CFrame.new(treePos,treePos + Root.CFrame.LookVector)})
					tween:Play()
					treeJumpAnim:Play(.1,1,0) -- fadeTime,weight,speed

					local velCon
					velCon = game:GetService("RunService").RenderStepped:Connect(function() -- basically anchored, but roblox doesn't replicate physics of locally anchored parts so gotta do this
						if Root then
							Root.Velocity = Vector3.new(0,0,0)
							Root.RotVelocity = Vector3.new(0,0,0)
						end
					end)
					wait(0.3)

					treeJumpAnim:AdjustSpeed(1)
					if recentTreeJump then
						treeJumpAnim.TimePosition = 0.3
						wait(.1)
					else
						treeJumpAnim.TimePosition = 0.2
						wait(.2)
					end

					velCon:Disconnect()
					treeSpeedBoost:Remove()

					local tickThing = tick()
					local moveDirAdd = Humanoid.MoveDirection
					local bodyVel = Instance.new("BodyVelocity")
					bodyVel.MaxForce = Vector3.new(100000,100000,100000)
					bodyVel.P = 3000
					bodyVel.Velocity = moveDirAdd * 100 + Vector3.new(0,25,0)
					bodyVel.Parent = Root
					game:GetService("Debris"):AddItem(bodyVel,0.4)
					local rCon
					rCon = game:GetService("RunService").RenderStepped:Connect(function()
						if bodyVel and bodyVel.Parent ~= nil then
							moveDirAdd = moveDirAdd:lerp(Humanoid.MoveDirection,0.1)
							local velToSet = moveDirAdd * 70
							if tick() - tickThing < .2 then
								velToSet = velToSet + Vector3.new(0,45,0)
							else
								velToSet = (velToSet + Vector3.new(0,45,0)):lerp(velToSet,math.clamp(((tick() - tickThing)-.2) * 5,0,1))
							end
							bodyVel.Velocity = velToSet
						else
							rCon:Disconnect()
						end
					end)
					wait(0.4)
					treeJumping = false
					lastTreeJump = tick()
					canDouble = true
					local speed = Instance.new("IntValue",effects)
					speed.Name = "Speed"
					speed.Value = 15

					local land
					land = game["Run Service"].RenderStepped:connect(function()
						if Humanoid.FloorMaterial ~= Enum.Material.Air then
							print("LANDDE")
							speed:Destroy()
							land:Disconnect()
						end
					end)
					spawn(function()
						wait(1)
						speed:Destroy()
						land:Disconnect()
					end)

				elseif wallHit and wallHit.Name ~= "NoClimb" and wallHit.Name ~= "No_Climb" then
					-- WallJump
					if wallHit.Anchored and wallHit.CanCollide then

						latestVel = 0
						lowestVel = 0

						local top = false

						-- old
					--[[
					if (wallHit.Position.Y + (wallHit.Size.Y / 2)) - character.HumanoidRootPart.Position.Y <= 4 then
						top = (wallHit.Position.Y + (wallHit.Size.Y / 2)) - character.HumanoidRootPart.Position.Y
					end
					]]
						local edges = { -- Info on edge/corner vectors

							-- "Top"
							{
								Vector3.new(1,1,1),
								Vector3.new(-1,1,1),
							},
							{
								Vector3.new(1,1,1),
								Vector3.new(1,1,-1),
							},
							{
								Vector3.new(-1,1,-1),
								Vector3.new(1,1,-1),
							},
							{
								Vector3.new(-1,1,-1),
								Vector3.new(-1,1,1),
							},

							-- "Bottom"
							{
								Vector3.new(1,-1,1),
								Vector3.new(-1,-1,1),
							},
							{
								Vector3.new(1,-1,1),
								Vector3.new(1,-1,-1),
							},
							{
								Vector3.new(-1,-1,-1),
								Vector3.new(1,-1,-1),
							},
							{
								Vector3.new(-1,-1,-1),
								Vector3.new(-1,-1,1),
							},

							-- "Middle"
							{
								Vector3.new(1,1,1),
								Vector3.new(1,-1,1),
							},
							{
								Vector3.new(1,1,-1),
								Vector3.new(1,-1,-1),
							},
							{
								Vector3.new(-1,1,-1),
								Vector3.new(-1,-1,-1),
							},
							{
								Vector3.new(-1,1,1),
								Vector3.new(-1,-1,1),
							},
						}

						local closestEdge = math.huge

						for i,v in pairs(edges) do
							local point1 = (wallHit.CFrame * CFrame.new(wallHit.Size * (v[1]/2))).p
							local point2 = (wallHit.CFrame * CFrame.new(wallHit.Size * (v[2]/2))).p
							local v = (point1 - point2)
							local centerPoint = CFrame.new(point2 + 0.5*v, point1).Position
							local partCenter = (wallHit.CFrame + Vector3.new(0,1,0)).p
							if centerPoint.Y > partCenter.Y then
								local edgeMag = distanceToSegment(Root.CFrame.Position,point1,point2)
							--[[
							local visualPart = Instance.new("Part")
							local v = (point1 - point2)
							visualPart.CFrame = CFrame.new(point2 + 0.5*v, point1)
							visualPart.Size = Vector3.new(1, 1,v.Magnitude)
							visualPart.Parent = workspace
							visualPart.Color = Color3.fromRGB(255, 0, 4)
							visualPart.Transparency = 0.5
							visualPart.CanCollide = false
							visualPart.Anchored = true
							game:GetService("Debris"):AddItem(visualPart,2)
							]]
								if edgeMag < closestEdge then
									closestEdge = edgeMag
								end
							end
						end

						if closestEdge <= 9 then
							top = closestEdge
						end
						print(closestEdge)

						if lastWall == wallHit and not top then return end

						if not top then
							lastWall = wallHit
						end

						wallJumpCD = true

						if not top then
							if not firstWall then
								if wallJump == 1 then
									local anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.WallJump1):Play()
									wallJump = 2
								else
									local anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.WallJump2):Play()
									wallJump = 1
								end
							else
								local anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.WallStart):Play()
								firstWall = false
							end
						else
							local anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.Top):Play()
						end

						script.WallJump:FireServer(top)

						local bvel = Instance.new("BodyVelocity",character.HumanoidRootPart)
						bvel.MaxForce = Vector3.new(100000,100000,100000)
						local bpos = Instance.new("BodyPosition")
						bpos.MaxForce = Vector3.new(100000,100000,100000)
						bpos.D = 400
						if not top then
							bvel.Velocity = Vector3.new(0,0,0)
						else
							bvel.Velocity = Vector3.new(0,0,0)
							bvel:Remove()
							bpos.Position = (Root.CFrame + Vector3.new(0,top - 1,0)).p
							bpos.Parent = Root
						end
						wait(0.2)
						bpos:Destroy()
						bvel.Parent = Root

						if not top then
							local newVector = character.HumanoidRootPart.CFrame:VectorToObjectSpace(Humanoid.MoveDirection) * Vector3.new(1,0,1)
							print(newVector.X)
							bvel.Velocity = (-character.HumanoidRootPart.CFrame.lookVector * 30) + Vector3.new(0,45,0)-- + (character.HumanoidRootPart.CFrame.rightVector * (newVector.X * 20)) + Vector3.new(0,45,0)
							game.Debris:AddItem(bvel, 0.01)
						else
							bvel.Velocity = Vector3.new(0,40,0)
							game.Debris:AddItem(bvel, 0.01)
						end

						wait(0.2)

						wallJumpCD = false

					end

				else

					if Humanoid.FloorMaterial == Enum.Material.Air then
						if jumpCount < 1 then

							StopParkourAnims()

							Humanoid:WaitForChild("Animator")
								:LoadAnimation(RS.Anims.Double):Play()
							local bv = Instance.new("BodyVelocity", Root)
							bv.MaxForce = Vector3.new(0,100000,0)
							bv.Velocity = Vector3.new(0,40,0)
							game.Debris:AddItem(bv, 0.1)
							jumpCount = jumpCount + 1

						elseif jumpCount == 1 and clan == "Houki" then
							if not HoukiJumpCD then

								StopParkourAnims()

								local track = Humanoid:WaitForChild("Animator")
									:LoadAnimation(RS.Anims.Jump4)

								track:Play()
								track:AdjustSpeed(1.2)
								local bv = Instance.new("BodyVelocity", Root)
								bv.MaxForce = Vector3.new(0,100000,0)
								bv.Velocity = Vector3.new(0,80,0)
								game.Debris:AddItem(bv, 0.1)
								jumpCount = jumpCount + 1
								canDash = true  

								HoukiJumpCD = true
								task.delay(HoukiJCooldown, function()
									HoukiJumpCD = false
								end)
							end
						else
							return
						end

					end
				end


			end

		end

		if key == Enum.KeyCode.LeftControl then

			if sprinting then
				slide()
				return 
			end

			if crouched == false then
				crouched = true
				crouchAnim:Play()
				crouchAnim:AdjustSpeed(0)
				crouchJumpBoost.Parent = effects
				crouchSpeedBoost.Parent = effects
				Sprint(false)
				script.Crouch:FireServer(true)
				local c
				c = game["Run Service"].RenderStepped:connect(function()
					if w or a or s or d then
						crouchAnim:AdjustSpeed(1)
					else
						crouchAnim:AdjustSpeed(0)
					end
				end)
				repeat wait() until not crouched
				c:Disconnect()
			else
				crouched = false
				crouchAnim:Stop()
				crouchJumpBoost.Parent = nil
				crouchSpeedBoost.Parent = nil
				script.Crouch:FireServer(false)
			end

		end

		if key == Enum.KeyCode.W then
			w = true

			if not crouched and tick() - sprintTick < 0.5 then
				Sprint(true)
				local charTool = character:FindFirstChildOfClass("Tool")
				if charTool then
					newToolSprint(charTool)
				end
			end
			sprintTick = tick()
		end

		if key == Enum.KeyCode.A then
			a = true
		end

		if key == Enum.KeyCode.S then
			s = true
			Sprint(false)
		end

		if key == Enum.KeyCode.D then
			d = true
		end

		if key == Enum.KeyCode.Q then

			if not w and not a and not s and not d then return end

			if Sliding and not MomentumJumpCD and not effects:FindFirstChild("Combat") then
				MomentumJump()
				return 
			end

			if dashCD then return end
			if not shared.CanAttack(character) and not effects:FindFirstChild("CanMove") then return end
			if not canDash then 
				return 
			end			
			if not canDash2 then return end

			if effects:FindFirstChild("Monster") then return end
			if effects:FindFirstChild("JinBeserk") then return end

			local oldBV = Root:FindFirstChildOfClass("BodyVelocity")
			if oldBV then
				if oldBV.Name == "WallRunVelocity" or oldBV.Name == "Mover" then
					oldBV:Destroy()
				else
					print("Dash Bloqueado: BodyVelocity Desconhecido -> " .. oldBV.Name)
					return
				end
			end

			if w and Humanoid.FloorMaterial == Enum.Material.Air then
				MomentumValue = math.clamp(MomentumValue + 0.5, 1.0, MaxMomentum)
			end

			if effects:FindFirstChild("Flicker") or effects:FindFirstChild("LC") or effects:FindFirstChild("Gates") or effects:FindFirstChild("Lee") then
				dashCD = true
				DashStateEvent:FireServer(true)
				character:SetAttribute("IsDashing", true)

				local cd = 0.5
				local step = 0

				if effects:FindFirstChild("Stunned") then
					step = 0
				end
				if effects:FindFirstChild("LC") and not effects:FindFirstChild("Stunned") then
					local LC = effects:FindFirstChild("LC").Value
					if LC == 1 then step = 3; cd = 1.4 end
					if LC == 2 then step = 4; cd = 0.9 end
					if LC == 3 then step = 7; cd = 0.3 end
					if LC == 4 then step = 12; cd = 0.1 end
				elseif effects:FindFirstChild("Flicker") and not effects:FindFirstChild("Stunned") then
					step = 20
					if effects.Parent:FindFirstChild("InCombat") and effects:FindFirstChild("Flicker") and not effects:FindFirstChild("Stunned") then
						step = 12; cd = 1
					end
					cd = 1
				elseif effects:FindFirstChild("Lee") and not effects:FindFirstChild("Stunned") then
					step = 7
					if effects.Parent:FindFirstChild("InCombat") and effects:FindFirstChild("Lee") and not effects:FindFirstChild("Stunned") then
						step = 9; cd = 1.4
					end
					cd = 1
				elseif effects:FindFirstChild("Gates") and not effects:FindFirstChild("Stunned") then
					local gate = effects:FindFirstChild("Gates").Value
					if gate == 1 and not effects:FindFirstChild("Stunned") then step = 3; cd = 1 end
					if gate == 2 and not effects:FindFirstChild("Stunned") then step = 4; cd = 0.9 end
					if gate == 3 and not effects:FindFirstChild("Stunned") then step = 4; cd = 0.8 end
					if gate == 4 and not effects:FindFirstChild("Stunned") then step = 6; cd = 0.6 end
					if gate == 5 and not effects:FindFirstChild("Stunned") then step = 7; cd = 0.5 end
					if gate == 6 then step = 7; cd = 0.4 end
					if gate == 7 and not effects:FindFirstChild("Stunned") then step = 7; cd = 0.3 end
					if gate == 8 and not effects:FindFirstChild("Stunned") then step = 7; cd = 0.1 end
				end

				local dashed = false
				if effects.Chakra.Value < 4 then dashCD = false; return end

				if w and not dashed then
					local ray = Ray.new(character.HumanoidRootPart.CFrame.Position, character.HumanoidRootPart.CFrame.lookVector * step)
					local ignore = {workspace.Alive,workspace.Projectiles}
					local hit = workspace:FindPartOnRayWithIgnoreList(ray,ignore)
					if not hit then
						dashed = true
						if Humanoid.FloorMaterial ~= Enum.Material.Air then
							script.Dash:FireServer(true,character.HumanoidRootPart.CFrame,character.HumanoidRootPart.CFrame * CFrame.new(0,0,-step - 4))
							character.HumanoidRootPart.CFrame = character.HumanoidRootPart.CFrame * CFrame.new(0,0,-step)
						else
							script.Dash:FireServer(true,character.HumanoidRootPart.CFrame,character.HumanoidRootPart.CFrame * CFrame.new(0,8,-8))
							character.HumanoidRootPart.CFrame = character.HumanoidRootPart.CFrame * CFrame.new(0,5,-5)
						end
					end	
				end
				if a and not dashed then
					local ray = Ray.new(character.HumanoidRootPart.CFrame.Position, character.HumanoidRootPart.CFrame.rightVector * -step)
					local ignore = {workspace.Alive,workspace.Projectiles}
					local hit = workspace:FindPartOnRayWithIgnoreList(ray,ignore)
					if not hit then
						dashed = true
						script.Dash:FireServer(true,character.HumanoidRootPart.CFrame,character.HumanoidRootPart.CFrame * CFrame.new(-step - 4,0,0))
						character.HumanoidRootPart.CFrame = character.HumanoidRootPart.CFrame * CFrame.new(-step,0,0)
					end
				end
				if s and not dashed then
					local ray = Ray.new(character.HumanoidRootPart.CFrame.Position, character.HumanoidRootPart.CFrame.lookVector * -step)
					local ignore = {workspace.Alive,workspace.Projectiles}
					local hit = workspace:FindPartOnRayWithIgnoreList(ray,ignore)
					if not hit then
						dashed = true
						script.Dash:FireServer(true,character.HumanoidRootPart.CFrame,character.HumanoidRootPart.CFrame * CFrame.new(0,0,step + 4))
						character.HumanoidRootPart.CFrame = character.HumanoidRootPart.CFrame * CFrame.new(0,0,step)
					end
				end
				if d and not dashed then
					local ray = Ray.new(character.HumanoidRootPart.CFrame.Position, character.HumanoidRootPart.CFrame.rightVector * step)
					local ignore = {workspace.Alive,workspace.Projectiles}
					local hit = workspace:FindPartOnRayWithIgnoreList(ray,ignore)
					if not hit then
						dashed = true
						script.Dash:FireServer(true,character.HumanoidRootPart.CFrame,character.HumanoidRootPart.CFrame * CFrame.new(step + 4,0,0))
						character.HumanoidRootPart.CFrame = character.HumanoidRootPart.CFrame * CFrame.new(step,0,0)
					end
				end
				DashStateEvent:FireServer(false)
				wait(cd)
				dashCD = false
				return
			end

			dashCD = true
			DashStateEvent:FireServer(true)

			canDash = false
			canDouble = false
			spawn(function()
				repeat wait() until not inAir
				canDash = true
				canDouble = true
			end)

			local wannaAir = (Humanoid.FloorMaterial == Enum.Material.Air)
			script.Dash:FireServer(wannaAir)

			local dashType = "Front"
			local currentDashDuration = 0.5

			if w then
				dashType = "Front"
				currentDashDuration = 0.4

				if wannaAir then
					if tick() >= NextMomentumGainTime then

						if MomentumValue < MomentumThreshold then
							MomentumDecayPause = tick() + 5
						end

						MomentumValue = math.clamp(MomentumValue + 0.45, 1.0, MaxMomentum) 

						if MomentumValue >= MomentumThreshold then
							UpdateMomentumState(true)
						end
					end
				end

			elseif s then
				dashType = "Back"
				currentDashDuration = 0.4
			elseif a then
				dashType = "Left"
				currentDashDuration = 0.4
			elseif d then
				dashType = "Right"
				currentDashDuration = 0.4
			end

			local speedBoost = 1 

			if character.Effects:FindFirstChild("Sub") and character.Effects.Chakra.Value > 8 then
				speedBoost = 1.5 

				local s = script:WaitForChild('Chakra'):Clone()
				s.Parent = character.Torso
				s.Playing = true
				game:GetService('Debris'):AddItem(s, 2)
			end

			ApplySmoothDash(dashType, currentDashDuration, wannaAir, speedBoost)

			local anim
			local isAirborne = (Humanoid:GetState() == Enum.HumanoidStateType.Freefall) or (Humanoid.FloorMaterial == Enum.Material.Air)

			local function SpawnTrail()

				if MomentumValue >= MomentumThreshold then return end

				task.spawn(function()
					for i,v in pairs(character:GetChildren()) do
						if v:IsA("BasePart") and (v.Name == "Left Arm" or v.Name == "Right Arm") then
							local trail = game:GetService('ReplicatedStorage').Assets.TrailPart2:Clone()
							trail.Parent = v

							if character.Effects:FindFirstChild("Sub") then
								local colorsq = ColorSequence.new(Color3.new(0.2, 0.513725, 0.901961))
								trail.Trail.Color = colorsq
								trail.Trail.Transparency = NumberSequence.new{NumberSequenceKeypoint.new(0,0),NumberSequenceKeypoint.new(1,1)}
							end

							local weld = Instance.new("Weld",trail); weld.Part0 = trail; weld.Part1 = v; weld.C0 = CFrame.new(0,1,0)
							task.spawn(function() task.wait(0.5); trail.Trail.Enabled = false; task.wait(1); trail:Destroy() end)
						end
					end
				end)
			end

			if w then
				if isAirborne then 
					if nextAirAnim == 1 then
						anim = AirForward1
						nextAirAnim = 2
					else
						anim = AirForward2
						nextAirAnim = 1
					end
				else 
					anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.DashW) 
				end
				SpawnTrail()
			elseif a then
				if isAirborne then anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.AirDashA)
				else anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.DashA) end
				SpawnTrail()
			elseif s then
				anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.DashS)
				SpawnTrail()
			elseif d then
				if isAirborne then anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.AirDashD)
				else anim = Humanoid:WaitForChild("Animator"):LoadAnimation(game:GetService('ReplicatedStorage').Anims.DashD) end
				SpawnTrail()
			end

			if anim then StopParkourAnims() anim:Play() end

			task.delay(currentDashDuration + 0.1, function()
				DashStateEvent:FireServer(false)
				character:SetAttribute("IsDashing", false)
				if anim then anim:Stop(0.2) end

				task.wait(Configuration.GameData.DashCooldown or 1) 
				dashCD = false
			end)
		end

	end)
end)

UserInputService.InputEnded:connect(function(input)

	local key = input.KeyCode

	if key == Enum.KeyCode.W then
		w = false
		Sprint(false)
	end

	if key == Enum.KeyCode.A then
		a = false
	end

	if key == Enum.KeyCode.S then
		s = false
	end

	if key == Enum.KeyCode.D then
		d = false
	end

end)




local ContextActionService = game:GetService("ContextActionService")
local FREEZE_ACTION = "freezeMovement"

effects.ChildAdded:Connect(function(child)
	wait()

	if child.Name == "Combat" then
		RS.Client_Remotes.RemoteEvent:FireServer(true)
	end

	if child.Name == "Hidden" then
		RS.Client_Remotes.Updatey:FireServer()
	end

	if child.Name == "JinBeserk" then
		wait(50)

		if effects:FindFirstChild("JinBeserk") then
			script.JinWhisper:Play()
		end
		wait(50)
		script.Heartbeats.PlaybackSpeed = 1

		if effects:FindFirstChild("JinBeserk") then
			script.Heartbeats:Play()
		end
		if effects:FindFirstChild("JinBeserk") then
			game:GetService("TweenService"):Create(script.Heartbeats, TweenInfo.new(70), {PlaybackSpeed=3}):Play()
		end		
	end

	if child.Name == "FreezeInput" then
		ContextActionService:BindAction(
			FREEZE_ACTION,
			function() return Enum.ContextActionResult.Sink end,
			false,
			unpack(Enum.PlayerActions:GetEnumItems())
		)
	end
end)

effects.ChildRemoved:Connect(function(child)

	if child.Name == "Hidden" then
		RS.Client_Remotes.Updatey:FireServer()
	end

	if child.Name == "Combat" then
		RS.Client_Remotes.RemoteEvent:FireServer(false)
	end

	if not effects:FindFirstChild("FreezeInput") then
		ContextActionService:UnbindAction(FREEZE_ACTION)
	end
end)

Humanoid.Died:Connect(function()
	if character:FindFirstChild("Head") then
		workspace.CurrentCamera.CameraType = Enum.CameraType.Track
		workspace.CurrentCamera.CameraSubject = character.Head
	end
end)

local AkatDoors = {}
local SoundDoors = {}

for i,v in pairs(workspace:WaitForChild('Alive'):GetDescendants()) do
	if string.find(v.Name,"OrochiGate") then
		table.insert(SoundDoors,v)
	end
	if string.find(v.Name,"AkatsukiDoor") then
		table.insert(AkatDoors,v)
	end
end

local function WorldDoors(bool)
	if player:WaitForChild("Backpack"):FindFirstChild("Sound Door") or character:FindFirstChild("Sound Door") then
		for i,v in pairs(SoundDoors) do
			v.CanCollide = false
		end
	end
	if player:WaitForChild("Backpack"):FindFirstChild("Akatsuki Door") or character:FindFirstChild("Akatsuki Door") then
		for i,v in pairs(AkatDoors) do
			for _,b in pairs(v:GetDescendants()) do
				if b:IsA("BasePart") then
					b.CanCollide = false
				end
			end
		end
	end
end

--[[task.delay(5,function()
    WorldDoors()
end)]]


effects.ChildAdded:Connect(function(v)
	if v.Name == "Carrying" then
		for i,v in pairs(SoundDoors) do
			v.CanCollide = true
		end
		for i,v in pairs(AkatDoors) do
			for _,b in pairs(v:GetDescendants()) do
				if b:IsA("BasePart") then
					b.CanCollide = true
				end
			end
		end
	end
end)
effects.ChildRemoved:Connect(function(v)
	if v.Name == "Carrying" then
		WorldDoors()
	end
end)

--[[
game.ReplicatedStorage.Remotes.FixFace.OnClientEvent:Connect(function(decals,parent)
	print("YAY")
	wait(3)
	for i=1,10 do
		print("OK")
		for i,v in pairs(decals) do
			if v then
				v.Parent = nil
			end
		end
		wait()
		for i,v in pairs(decals) do
			if v then
				v.Parent = parent
			end
		end
		wait(1)
	end
	
end)]]
