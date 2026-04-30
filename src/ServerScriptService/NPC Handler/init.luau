local module = {}
local RotatedRegion3 = require(game.ReplicatedStorage.Service.RotatedRegion3)
local Attacks = require(game.ServerScriptService.NPCAttacks)
local Combat = require(game.ServerScriptService.NPCCombat)


function executecheck(char)

	if char:FindFirstChild("Action") then
		return true
	end

	if char:FindFirstChild("Slow") then
		return true
	end

	if char:FindFirstChild("LightAttack") then
		return true
	end

	if char:FindFirstChild("Casting") then
		return true
	end

	if char:FindFirstChild("LastExecute") then
		return true
	end
end

function isCharacterOnPart(checkedRoot, bol)
	local ray = Ray.new(checkedRoot.Position, CFrame.new(checkedRoot.Position, checkedRoot.Position - Vector3.new(0, 5, 0)).lookVector * 8)
	local hit, position, normal = workspace:FindPartOnRayWithIgnoreList(ray, workspace.Live:GetChildren())

	if bol then
		return hit, position, normal
	end

	return hit
end

function create(n, t, p)
	local f = Instance.new("Folder")
	f.Name = n
	f.Parent = p

	if t then
		game.Debris:AddItem(f, t)
	end
	return f
end

function execute(char)
	if executecheck(char) then
		return
	end

	local root = char:FindFirstChild("HumanoidRootPart")

	local distance = 7
	local target = nil

	for a, b in pairs(workspace.Live:GetChildren()) do
		if b ~= char and b:FindFirstChild("HumanoidRootPart") and game.CollectionService:HasTag(b, "Knocked") then
			if (b.HumanoidRootPart.Position - root.Position).magnitude <= distance then
				distance = (b.HumanoidRootPart.Position - root.Position).magnitude
				target = b
			end
		end
	end

	if target and target.Humanoid.Health > 0 and not char:FindFirstChild("Executing") then
		local state = char.Humanoid:GetState()
		if state == Enum.HumanoidStateType.PlatformStanding then
			return
		end

		if state == Enum.HumanoidStateType.Freefall then
			return
		end

		if state == Enum.HumanoidStateType.Jumping then
			return
		end

		if executecheck(char) then
			return
		end

		if target:FindFirstChild("BeingExecuted") then
			return
		end

		local pos = target.HumanoidRootPart.Position
		local h, p, s = isCharacterOnPart(target.HumanoidRootPart, true)

		if not h then
			return
		end

		if target:FindFirstChild("IsHidan") or target:FindFirstChild("EdoTensei") then
			target.Humanoid.Health = target.Humanoid.MaxHealth
			local awa = Instance.new("Folder",target)
			awa.Name = "Awakening"
			game.Debris:AddItem(awa, 0.05)
			return
		end

		create("LastExecute", .75, char)

		target.HumanoidRootPart.Anchored = true

		local executionAction = create("Action", nil, char)

		local executing = Instance.new("ObjectValue")
		executing.Name = "Executing"
		executing.Value = target
		executing.Parent = char

		local execution = create("BeingExecuted", nil, target)

		wait(.01)

		game.ServerStorage.Bindables.ChangeCollisionGroup:Fire(target, true)

		target.HumanoidRootPart.CFrame = CFrame.new(p) * CFrame.new(0, 3, 0)

		root.CFrame = target.HumanoidRootPart.CFrame * CFrame.new(0, 0, -2.7) * CFrame.Angles(0, math.rad(180), 0)
		target.Humanoid.PlatformStand = true
		target.Humanoid.AutoRotate = false

		local bodyMovers = {}

		for i = 1, 2 do
			local rootPart = root
			if i == 2 then
				rootPart = target.HumanoidRootPart
			end

			local bodyGyro = Instance.new("BodyGyro")
			bodyGyro.Name = "ExecutionGyro"
			bodyGyro.MaxTorque = Vector3.new(400000, 400000, 400000)
			bodyGyro.D = 500
			bodyGyro.P = 3000
			bodyGyro.CFrame = rootPart.CFrame
			bodyGyro.Parent = rootPart

			local bodyPos = Instance.new("BodyPosition")
			bodyPos.Name = "ExecutionPos"
			bodyPos.MaxForce = Vector3.new(400000, 400000, 400000)
			bodyPos.P = 10000
			bodyPos.D = 1250
			bodyPos.Position = rootPart.Position
			bodyPos.Parent = rootPart

			bodyMovers[#bodyMovers + 1] = bodyGyro
			bodyMovers[#bodyMovers + 1] = bodyPos
		end 

		local stunAnimation = target.Humanoid:LoadAnimation(game.ServerStorage.Animations.Executed)
		stunAnimation:Play()

		task.spawn(function()
			local exeTest = char.Humanoid:LoadAnimation(game.ServerStorage.Animations.Executer)
			exeTest:Play()

			task.spawn(function()
				task.wait(.45)
				target.HumanoidRootPart.Choke:Play()
			end)

			local timer = tick()

			while task.wait() do
				if not target then
					break
				end

				if tick() - timer > 3.5 then
					break
				end

				if char:FindFirstChild("Stunned") then
					break
				end

				if executing.Parent ~= char then
					break
				end

				if execution.Parent ~= target then
					break
				end

				if game.CollectionService:HasTag(char, "Ragdoll") then
					break
				end

				if game.CollectionService:HasTag(char, "Knocked") then
					break
				end

				if target.Humanoid.Health == 0 then
					break
				end

				if char.Humanoid.Health == 0 then
					break
				end

				task.wait()

				target.HumanoidRootPart.Anchored = true
				char.Humanoid.AutoRotate = false
				target.Humanoid.AutoRotate = false
				target.Humanoid.PlatformStand = true
			end

			stunAnimation:Stop()
			exeTest:Stop()

			for i, v in pairs(bodyMovers) do
				if v then
					v:Destroy()
				end
			end

			if executionAction then
				executionAction:Destroy()
			end

			if executing then
				executing:Destroy()
			end

			if execution then
				execution:Destroy()
			end

			if target then
				target.HumanoidRootPart.Choke:Stop()
				target.Humanoid.AutoRotate = true
				target.HumanoidRootPart.Anchored = false
				game.ServerStorage.Bindables.ChangeCollisionGroup:Fire(target, false)
				if tick() - timer > 3.5 then
					if not target:FindFirstChild("IsHidan") and not target:FindFirstChild("EdoTensei") then
						target:BreakJoints()
					else
						target.Humanoid.Health = target.Humanoid.MaxHealth
						local f = Instance.new("Folder")
						f.Name = "Awakening"
						f.Parent = target
						game.Debris:AddItem(f, 1)
					end
				end

			end

			char.Humanoid.AutoRotate = true
		end)
	elseif char:FindFirstChild("Executing") then
		create("LastExecute", .75, char)
		char.Executing:Destroy()
	end
end
-- Made By ian_2006

--[[Useage:
[Spawning Npcs]
- Require Module
- Create a Data Table, Exaple: ]] 
local ExampleData = {
	["CFrame"] = "CFrame"; -- Starting CFrame 
	["MaxHealth"] = "IntValue"; -- Amt of starting Health
	["DeathFuncton"] = "Function"; -- Option, Calls Function on Death
}--[[
- Fire The Function Module.SpawnNPC(Data)]]


module.NPCS = {}

module.Fits = {
	[1] = {
		["Shirt"] = 7429055240;
		["Pants"] = 7429061758;
		["Hats"] = {
			13172068583;
		}

	},

	[2] = {
		["Shirt"] = 7429055240;
		["Pants"] = 7429061758;
		["Hats"] = {
			11206050734;
		}

	}
}

local Storage = {}

module.SpawnNPC	= function(Data)

	Data.Fit = Data.Fit or 1

	local NPC = script.BaseNPC:Clone()

	table.insert(module.NPCS,NPC)

	NPC.Name = "NPC #"..tostring(#module.NPCS)
	NPC.Parent = game.Workspace.Live

	NPC.HumanoidRootPart.CFrame = Data.CFrame

	NPC.Humanoid.MaxHealth = Data.MaxHealth
	NPC.Humanoid.Health = NPC.Humanoid.MaxHealth

	pcall(function()
		local FitTable = module.Fits[Data.Fit] or module.Fits[1]

		if Storage[FitTable.Shirt] == nil then 
			local Asset = game:GetService("InsertService"):LoadAsset(FitTable.Shirt)
			Storage[FitTable.Shirt] = Asset:FindFirstChildWhichIsA("Shirt")
			Storage[FitTable.Shirt].Parent = script.Stored
			Storage[FitTable.Shirt]:Clone().Parent = NPC
		else 
			Storage[FitTable.Shirt]:Clone().Parent = NPC
		end

		if Storage[FitTable.Pants] == nil then 
			local Asset = game:GetService("InsertService"):LoadAsset(FitTable.Pants)
			Storage[FitTable.Pants] = Asset:FindFirstChildWhichIsA("Pants")
			Storage[FitTable.Pants].Parent = script.Stored
			Storage[FitTable.Pants]:Clone().Parent = NPC
		else 
			Storage[FitTable.Pants]:Clone().Parent = NPC
		end

		if Storage[FitTable.Pants] == nil then 
			local Asset = game:GetService("InsertService"):LoadAsset(FitTable.Pants)
			Storage[FitTable.Pants] = Asset:FindFirstChildWhichIsA("Pants")
			Storage[FitTable.Pants].Parent = script.Stored
			Storage[FitTable.Pants]:Clone().Parent = NPC
		else 
			Storage[FitTable.Pants]:Clone().Parent = NPC
		end

		for i,v in pairs(FitTable.Hats) do

			if Storage[v] == nil then 
				local Asset = game:GetService("InsertService"):LoadAsset(v)
				Storage[v] = Asset:FindFirstChildWhichIsA("Accessory") or Asset:FindFirstChildWhichIsA("Hat")
				Storage[v].Parent = script.Stored
				Storage[v]:Clone().Parent = NPC
			else 
				Storage[v]:Clone().Parent = NPC
			end

		end
	end)

	local HearBeatConnection
	local Root = NPC.HumanoidRootPart
	local Humanoid = NPC.Humanoid
	local JumpCD = false
	local DjCD = false
	local DashCd = false
	local RunningCD = false
	local MaxRange = 65
	local RunningRange = 15
	local DashRange = 25
	local Running = false

	local Gyro = Instance.new("BodyGyro")
	Gyro.Name = "Tracking"
	Gyro.Parent = NPC.HumanoidRootPart
	Gyro.MaxTorque = Vector3.new(math.huge,math.huge,math.huge)

	local Active = Instance.new("BoolValue")
	Active.Name = "Active"
	Active.Value = true 
	Active.Parent = NPC

	local Target = Instance.new("ObjectValue")
	Target.Name = "Target"
	Target.Parent = NPC

	local AI = Instance.new("Folder")
	AI.Name = "AI"
	AI.Parent = NPC

	local Animations = script.Animations

	local SprintAnimation = Humanoid:LoadAnimation(Animations.Sprint)
	local CrouchAnimation = Humanoid:LoadAnimation(Animations.Crouch)
	local LandingAnimation =  Humanoid:LoadAnimation(Animations.Landing)
	local DoubleJumpAnim =  Humanoid:LoadAnimation(Animations.Flip)

	local SwingCD = false
	NPC.Humanoid.Died:Connect(function()
		if Data.DeathFuncton then 
			Data.DeathFuncton()
		end
		if Active.Value then 
			HearBeatConnection:Disconnect()
		end
	end)

	game:BindToClose(function()
		if Active.Value then 
			HearBeatConnection:Disconnect()
		end
	end)

	local function GetNearest() 
		local CheckedCharacters = {}
		local CharacterDistances = {}
		local CheckedChars = 0
		local Region = RotatedRegion3.new(NPC.HumanoidRootPart.CFrame,Vector3.new(MaxRange,MaxRange,MaxRange))
		for _,Part in pairs(Region:Cast(nil,math.huge)) do
			local EnemyHumanoid = Part.Parent:FindFirstChild("Humanoid") or Part.Parent.Parent:FindFirstChild("Humanoid")
			if EnemyHumanoid and CheckedCharacters[EnemyHumanoid.Parent] == nil and EnemyHumanoid.Parent ~= NPC and EnemyHumanoid.Health > 0 and not EnemyHumanoid.Parent:FindFirstChild("AI") then 
				local EnemyCharacter = EnemyHumanoid.Parent
				CheckedCharacters[EnemyCharacter] = true
				local Hit = workspace:FindPartOnRayWithIgnoreList(Ray.new(NPC.HumanoidRootPart.Position, (EnemyCharacter.HumanoidRootPart.Position - NPC.HumanoidRootPart.Position).Unit * 1000000000),{NPC})
				if Hit and Hit:IsDescendantOf(EnemyCharacter) then
					CheckedChars += 1
					local Distance = (NPC.HumanoidRootPart.Position - EnemyCharacter.HumanoidRootPart.Position).Magnitude
					CharacterDistances[EnemyCharacter] = {["Distance"] = Distance,["Character"] = EnemyCharacter}
				end
			end
		end
		if CheckedChars > 0 then 
			table.sort(CharacterDistances,function(A,B)
				return A["Distance"] < B["Distance"]
			end)
			for i,v in pairs(CharacterDistances) do
				return v["Character"]
			end
		end
	end

	local function HeartBeat()
		if NPC == nil then
			return 
		end

		if NPC.Humanoid.Health > 0 and not game:GetService("CollectionService"):HasTag(NPC,"BeingGripped") and not game:GetService("CollectionService"):HasTag(NPC,"Knocked") then
			if Target.Value == nil then 
				local Closest = GetNearest()
				if Closest then 
					Target.Value = Closest
				end
			end
			if Target.Value ~= nil then 
				local Enemy = Target.Value
				if (Root.Position - Enemy.HumanoidRootPart.Position).Magnitude < 50 then 
					Gyro.CFrame = CFrame.new(Root.Position,Enemy.HumanoidRootPart.Position)
					if (Root.Position - Enemy.HumanoidRootPart.Position).Magnitude > RunningRange and not Running and not RunningCD and not (NPC:FindFirstChild("Stunned") or NPC:FindFirstChild("NoRun")) then 
						Running = true
						SprintAnimation:Play()
					elseif (Root.Position - Enemy.HumanoidRootPart.Position).Magnitude < RunningRange and Running then 
						Running = false
						SprintAnimation:Stop()
					end

					if (Root.Position - Enemy.HumanoidRootPart.Position).Magnitude > 5 then  
						Humanoid:MoveTo(Enemy.HumanoidRootPart.Position)
						if (Root.Position.Y - Enemy.HumanoidRootPart.Position.Y) < -3 and JumpCD == false and not (NPC:FindFirstChild("Stunned") or NPC:FindFirstChild("NoJump")) then 
							JumpCD = true
							Humanoid.Jump = true
							task.delay(1,function() JumpCD = false end)
							coroutine.wrap(function()
								if DjCD then return end
								task.wait(.1)
								if (Root.Position.Y - Enemy.HumanoidRootPart.Position.Y) < -4 and DjCD == false and Humanoid:GetState() == Enum.HumanoidStateType.Freefall and not (NPC:FindFirstChild("Stunned") or NPC:FindFirstChild("NoJump")) then
									DjCD = true
									Humanoid.Jump = true
									Humanoid:ChangeState(Enum.HumanoidStateType.Jumping)
									DoubleJumpAnim:Play()
									local bv = Instance.new("BodyVelocity")
									bv.MaxForce = Vector3.new(0,math.huge,0)
									bv.Velocity = Root.CFrame.UpVector * (Humanoid.JumpPower * .5)
									bv.Parent = Root
									task.delay(.5,game.Destroy,bv)
									task.delay(2,function() DjCD = false end)
								end
							end)()
						end
					else
						if not Enemy:FindFirstChild("AITracked") then
							local AITracked = Instance.new("ObjectValue")
							AITracked.Name = "AITracked"
							AITracked.Value = NPC
							AITracked.Parent = Enemy
							task.delay(3,game.Destroy,AITracked)
						end
						if Enemy:FindFirstChild("AITracked") and Enemy:FindFirstChild("AITracked").Value == NPC and not SwingCD and not game.CollectionService:HasTag(Enemy, "Knocked") then 
							SwingCD = true
							pcall(function()
								
							end)
							task.delay(.5,function()
								SwingCD = false
							end)
						end
					end

					if (Root.Position - Enemy.HumanoidRootPart.Position).Magnitude > DashRange and not DashCd and not NPC:FindFirstChild("NoDash") then  

						pcall(function()

							local dodgeVelocity = Instance.new("BodyVelocity")

							game:GetService("CollectionService"):AddTag(dodgeVelocity, "Safe")

							local distance = 50
							local lookVector = Root.CFrame.lookVector * Vector3.new(1, 0, 1)

							if NPC:FindFirstChild("Athletic") then
								distance = distance * 1.5
							end

							local ForwardDash = Humanoid:LoadAnimation(Animations.ForwardDash)
							ForwardDash:Play()

							Root.Dash:Play()

							dodgeVelocity.Name = "DodgeVel"
							dodgeVelocity.MaxForce = Vector3.new(80000, 0, 80000)
							dodgeVelocity.Velocity = (CFrame.new(Root.Position, Root.Position + lookVector) * CFrame.Angles(0, math.rad(0), 0)).lookVector * distance
							if game:GetService("CollectionService"):HasTag(NPC,"Stage1") then
								distance *= 3
								dodgeVelocity.MaxForce = Vector3.new(math.huge, 0, math.huge)
								dodgeVelocity.Velocity = (CFrame.new(Root.Position, Root.Position + lookVector) * CFrame.Angles(0, math.rad(0), 0)).lookVector * distance
							elseif game:GetService("CollectionService"):HasTag(NPC,"Stage2") then
								distance *= 5
								dodgeVelocity.MaxForce = Vector3.new(math.huge, 0, math.huge)
								dodgeVelocity.Velocity = (CFrame.new(Root.Position, Root.Position + lookVector) * CFrame.Angles(0, math.rad(0), 0)).lookVector * distance

							end
							dodgeVelocity.Parent = Root

							local timer = tick()

							while tick() - timer < .4 and dodgeVelocity.Parent == Root do
								if NPC:FindFirstChild("ChakraDash") and NPC.Chakra.Value >= ((NPC.MaxChakra.Value / 100) * 5) then
									distance = 90
								end
								lookVector = Root.CFrame.lookVector * Vector3.new(1, 0, 1)
								Root.CFrame = CFrame.new(Root.Position, Root.Position + lookVector)
								dodgeVelocity.Velocity = (CFrame.new(Root.Position, Root.Position + lookVector) * CFrame.Angles(0, math.rad(0), 0)).lookVector * distance

								task.wait()
							end

							if dodgeVelocity then
								dodgeVelocity:Destroy()
								dodgeVelocity.Parent = nil
							end

							task.delay(1.8,function()
								DashCd = false
							end)

						end)

					end
				else 
					Target.Value = nil 
					if Enemy:FindFirstChild("AITracked") and Enemy:FindFirstChild("AITracked").Value == NPC then 
						Enemy:FindFirstChild("AITracked"):Destroy()
					end
				end
			else 
				if Running == true then
					Running = false
					SprintAnimation:Stop()
				end
			end
			if NPC:FindFirstChild("Stunned") or NPC:FindFirstChild("NoRun") or NPC:FindFirstChild("Stun") then
				if Running then 
					Running = false
					SprintAnimation:Stop()
				end
			end

			local Walkspeed = 16
			local JumpPower = 50

			for i,v in pairs(NPC:GetChildren()) do
				if v.Name == "SpeedBoost" then
					Walkspeed = Walkspeed + v.Value
				end
				if v.Name == "RunSpeedBoost" and Running then
					Walkspeed = Walkspeed + v.Value
				end
				if v.Name == "JumpBoost" then
					JumpPower = JumpPower + v.Value
				end
			end
			if NPC:FindFirstChild("NoJump") then
				Humanoid.Jump = false
			end
			if NPC:FindFirstChild("SetSpeedBoost") then
				Walkspeed = NPC.SetSpeedBoost.Value
			end

			if Running then 
				Walkspeed = Walkspeed + (12 + (5 * (Humanoid.Health / Humanoid.MaxHealth)))

			end

			if NPC:FindFirstChild("Stunned") or NPC:FindFirstChild("Stun") then
				Walkspeed = 0
			end


			Humanoid.JumpPower = JumpPower
			Humanoid.WalkSpeed = Walkspeed

		end
	end

	if Active.Value then
		HearBeatConnection = game:GetService("RunService").Heartbeat:Connect(HeartBeat)
	end

	Active:GetPropertyChangedSignal("Value"):Connect(function()
		if Active.Value then 
			HearBeatConnection = game:GetService("RunService").Heartbeat:Connect(HeartBeat)
		else 
			if HearBeatConnection then HearBeatConnection:Disconnect() end
		end
	end)

end

module.CurseSpawnNPC = function(Data)

	Data.Fit = Data.Fit or 2

	local NPC = script.BaseNPC:Clone()

	table.insert(module.NPCS,NPC)

	NPC.Name = "NPC #"..tostring(#module.NPCS)
	NPC.Parent = game.Workspace.Live

	NPC.HumanoidRootPart.CFrame = Data.CFrame

	NPC.Humanoid.MaxHealth = Data.MaxHealth
	NPC.Humanoid.Health = NPC.Humanoid.MaxHealth

	pcall(function()
		local FitTable = module.Fits[Data.Fit] or module.Fits[2]

		if Storage[FitTable.Shirt] == nil then 
			local Asset = game:GetService("InsertService"):LoadAsset(FitTable.Shirt)
			Storage[FitTable.Shirt] = Asset:FindFirstChildWhichIsA("Shirt")
			Storage[FitTable.Shirt].Parent = script.Stored
			Storage[FitTable.Shirt]:Clone().Parent = NPC
		else 
			Storage[FitTable.Shirt]:Clone().Parent = NPC
		end

		if Storage[FitTable.Pants] == nil then 
			local Asset = game:GetService("InsertService"):LoadAsset(FitTable.Pants)
			Storage[FitTable.Pants] = Asset:FindFirstChildWhichIsA("Pants")
			Storage[FitTable.Pants].Parent = script.Stored
			Storage[FitTable.Pants]:Clone().Parent = NPC
		else 
			Storage[FitTable.Pants]:Clone().Parent = NPC
		end

		if Storage[FitTable.Pants] == nil then 
			local Asset = game:GetService("InsertService"):LoadAsset(FitTable.Pants)
			Storage[FitTable.Pants] = Asset:FindFirstChildWhichIsA("Pants")
			Storage[FitTable.Pants].Parent = script.Stored
			Storage[FitTable.Pants]:Clone().Parent = NPC
		else 
			Storage[FitTable.Pants]:Clone().Parent = NPC
		end

		for i,v in pairs(FitTable.Hats) do

			if Storage[v] == nil then 
				local Asset = game:GetService("InsertService"):LoadAsset(v)
				Storage[v] = Asset:FindFirstChildWhichIsA("Accessory") or Asset:FindFirstChildWhichIsA("Hat")
				Storage[v].Parent = script.Stored
				Storage[v]:Clone().Parent = NPC
			else 
				Storage[v]:Clone().Parent = NPC
			end

		end
	end)

	local HearBeatConnection
	local Root = NPC.HumanoidRootPart
	local Humanoid = NPC.Humanoid
	local JumpCD = false
	local DjCD = false
	local DashCd = false
	local RunningCD = false
	local MaxRange = 65
	local RunningRange = 15
	local DashRange = 25
	local Running = false

	local Gyro = Instance.new("BodyGyro")
	Gyro.Name = "Tracking"
	Gyro.Parent = NPC.HumanoidRootPart
	Gyro.MaxTorque = Vector3.new(math.huge,math.huge,math.huge)

	local Active = Instance.new("BoolValue")
	Active.Name = "Active"
	Active.Value = true 
	Active.Parent = NPC

	local Target = Instance.new("ObjectValue")
	Target.Name = "Target"
	Target.Parent = NPC

	local AI = Instance.new("Folder")
	AI.Name = "AI"
	AI.Parent = NPC

	local Animations = script.Animations

	local SprintAnimation = Humanoid:LoadAnimation(Animations.Sprint)
	local CrouchAnimation = Humanoid:LoadAnimation(Animations.Crouch)
	local LandingAnimation =  Humanoid:LoadAnimation(Animations.Landing)
	local DoubleJumpAnim =  Humanoid:LoadAnimation(Animations.Flip)

	local SwingCD = false
	local MoveCD = false
	local MoveCD2 = false

	local function GetClosestPlayer(range)
		local List = {}
		local Target = nil
		for i, v in pairs(game.Players:GetPlayers()) do
			local dist = v:DistanceFromCharacter(NPC.HumanoidRootPart.Position)
			if dist <= range then
				table.insert(List, {dist, v})
			end
		end

		table.sort(List, function(A, B)
			return A[1] < B[1]
		end)

		pcall(function()
			Target = List[1][2]
		end)

		return Target
	end



	NPC.Humanoid.Died:Connect(function()
		if Data.DeathFuncton then 
			Data.DeathFuncton()
		end

		if Active.Value then 
			HearBeatConnection:Disconnect()
		end

		local target = GetClosestPlayer(50)
		local CharacterStuff = game.Workspace.Live:FindFirstChild(target.Name)
		local Player = game.Players:GetPlayerFromCharacter(CharacterStuff)
		local pdata = game.ServerStorage.PlayerData:FindFirstChild(target.Name)


		local random = math.random(1,15) 
		if random == 1 then
			local Angelheart = game.ServerStorage.Tools["CursedWomb"]:Clone()
			Angelheart.Parent = Player.Backpack
		end 



		local fingerchance = math.random(1,1000)
		
		if fingerchance == 1 then
		local reward = game.ServerStorage.RaidRewards.Loot["SG Cursed Object"]:Clone()
		reward.Parent = Player.Backpack		
		end

		pdata.EXP.Value = pdata.EXP.Value + 150

		
	end)

	game:BindToClose(function()
		if Active.Value then 
			HearBeatConnection:Disconnect()
		end
	end)

	local function GetNearest() 
		local CheckedCharacters = {}
		local CharacterDistances = {}
		local CheckedChars = 0
		local Region = RotatedRegion3.new(NPC.HumanoidRootPart.CFrame,Vector3.new(MaxRange,MaxRange,MaxRange))
		for _,Part in pairs(Region:Cast(nil,math.huge)) do
			local EnemyHumanoid = Part.Parent:FindFirstChild("Humanoid") or Part.Parent.Parent:FindFirstChild("Humanoid")
			if EnemyHumanoid and CheckedCharacters[EnemyHumanoid.Parent] == nil and EnemyHumanoid.Parent ~= NPC and EnemyHumanoid.Health > 0 and not EnemyHumanoid.Parent:FindFirstChild("AI") then 
				local EnemyCharacter = EnemyHumanoid.Parent
				CheckedCharacters[EnemyCharacter] = true
				local Hit = workspace:FindPartOnRayWithIgnoreList(Ray.new(NPC.HumanoidRootPart.Position, (EnemyCharacter.HumanoidRootPart.Position - NPC.HumanoidRootPart.Position).Unit * 1000000000),{NPC})
				if Hit and Hit:IsDescendantOf(EnemyCharacter) then
					CheckedChars += 1
					local Distance = (NPC.HumanoidRootPart.Position - EnemyCharacter.HumanoidRootPart.Position).Magnitude
					CharacterDistances[EnemyCharacter] = {["Distance"] = Distance,["Character"] = EnemyCharacter}
				end
			end
		end
		if CheckedChars > 0 then 
			table.sort(CharacterDistances,function(A,B)
				return A["Distance"] < B["Distance"]
			end)
			for i,v in pairs(CharacterDistances) do
				return v["Character"]
			end
		end
	end

	local function HeartBeat()
		if NPC == nil then
			return 
		end

		if NPC.Humanoid.Health > 0 and not game:GetService("CollectionService"):HasTag(NPC,"BeingGripped") and not game:GetService("CollectionService"):HasTag(NPC,"Knocked") then
			if Target.Value == nil then 
				local Closest = GetNearest()
				if Closest then 
					Target.Value = Closest
				end
			end
			if Target.Value ~= nil then 
				local Enemy = Target.Value
				if (Root.Position - Enemy.HumanoidRootPart.Position).Magnitude < 50 then 
					Gyro.CFrame = CFrame.new(Root.Position,Enemy.HumanoidRootPart.Position)
					if (Root.Position - Enemy.HumanoidRootPart.Position).Magnitude > RunningRange and not Running and not RunningCD and not (NPC:FindFirstChild("Stunned") or NPC:FindFirstChild("NoRun")) then 
						Running = true
						SprintAnimation:Play()
					elseif (Root.Position - Enemy.HumanoidRootPart.Position).Magnitude < RunningRange and Running then 
						Running = false
						SprintAnimation:Stop()
					end

					if (Root.Position - Enemy.HumanoidRootPart.Position).Magnitude > 5 then  
						Humanoid:MoveTo(Enemy.HumanoidRootPart.Position)
						if (Root.Position.Y - Enemy.HumanoidRootPart.Position.Y) < -3 and JumpCD == false and not (NPC:FindFirstChild("Stunned") or NPC:FindFirstChild("NoJump")) then 
							JumpCD = true
							Humanoid.Jump = true
							task.delay(1,function() JumpCD = false end)
							coroutine.wrap(function()
								if DjCD then return end
								task.wait(.1)
								if (Root.Position.Y - Enemy.HumanoidRootPart.Position.Y) < -4 and DjCD == false and Humanoid:GetState() == Enum.HumanoidStateType.Freefall and not (NPC:FindFirstChild("Stunned") or NPC:FindFirstChild("NoJump")) then
									DjCD = true
									Humanoid.Jump = true
									Humanoid:ChangeState(Enum.HumanoidStateType.Jumping)
									DoubleJumpAnim:Play()
									local bv = Instance.new("BodyVelocity")
									bv.MaxForce = Vector3.new(0,math.huge,0)
									bv.Velocity = Root.CFrame.UpVector * (Humanoid.JumpPower * .5)
									bv.Parent = Root
									task.delay(.5,game.Destroy,bv)
									task.delay(2,function() DjCD = false end)
								end
							end)()
						end
					else
						if not Enemy:FindFirstChild("AITracked") then
							local AITracked = Instance.new("ObjectValue")
							AITracked.Name = "AITracked"
							AITracked.Value = NPC
							AITracked.Parent = Enemy
							task.delay(3,game.Destroy,AITracked)
						end
					
                   
                     --M1
						if Enemy:FindFirstChild("AITracked") and Enemy:FindFirstChild("AITracked").Value == NPC and not SwingCD and not game.CollectionService:HasTag(Enemy, "Knocked") then 
							SwingCD = true
							pcall(function()
								Combat.light(NPC)
							end)
							task.delay(.53,function()
								SwingCD = false
							end)

                      --ATTACK
							if Enemy:FindFirstChild("AITracked") and Enemy:FindFirstChild("AITracked").Value == NPC and not MoveCD and not game.CollectionService:HasTag(Enemy, "Knocked") then
								MoveCD = true 
								SwingCD = true
								task.delay(1.5,function()
									SwingCD = false
								end)
								pcall(function()
									Attacks.attack1(NPC)
								end)
								task.delay(20,function()
									MoveCD = false
								end)							
								
							end									          
						end
					end


					if game.CollectionService:HasTag(Enemy, "Knocked") then
						if not NPC:FindFirstChild("Executing") then
							execute(NPC)
						end
					end

					if (Root.Position - Enemy.HumanoidRootPart.Position).Magnitude > DashRange and not DashCd and not NPC:FindFirstChild("NoDash") then  

						pcall(function()

							local dodgeVelocity = Instance.new("BodyVelocity")

							game:GetService("CollectionService"):AddTag(dodgeVelocity, "Safe")

							local distance = 50
							local lookVector = Root.CFrame.lookVector * Vector3.new(1, 0, 1)

							if NPC:FindFirstChild("Athletic") then
								distance = distance * 1.5
							end

							local ForwardDash = Humanoid:LoadAnimation(Animations.ForwardDash)
							ForwardDash:Play()

							Root.Dash:Play()

							dodgeVelocity.Name = "DodgeVel"
							dodgeVelocity.MaxForce = Vector3.new(80000, 0, 80000)
							dodgeVelocity.Velocity = (CFrame.new(Root.Position, Root.Position + lookVector) * CFrame.Angles(0, math.rad(0), 0)).lookVector * distance
							if game:GetService("CollectionService"):HasTag(NPC,"Stage1") then
								distance *= 3
								dodgeVelocity.MaxForce = Vector3.new(math.huge, 0, math.huge)
								dodgeVelocity.Velocity = (CFrame.new(Root.Position, Root.Position + lookVector) * CFrame.Angles(0, math.rad(0), 0)).lookVector * distance
							elseif game:GetService("CollectionService"):HasTag(NPC,"Stage2") then
								distance *= 5
								dodgeVelocity.MaxForce = Vector3.new(math.huge, 0, math.huge)
								dodgeVelocity.Velocity = (CFrame.new(Root.Position, Root.Position + lookVector) * CFrame.Angles(0, math.rad(0), 0)).lookVector * distance

							end
							dodgeVelocity.Parent = Root

							local timer = tick()

							while tick() - timer < .4 and dodgeVelocity.Parent == Root do
								if NPC:FindFirstChild("ChakraDash") and NPC.Chakra.Value >= ((NPC.MaxChakra.Value / 100) * 5) then
									distance = 90
								end
								lookVector = Root.CFrame.lookVector * Vector3.new(1, 0, 1)
								Root.CFrame = CFrame.new(Root.Position, Root.Position + lookVector)
								dodgeVelocity.Velocity = (CFrame.new(Root.Position, Root.Position + lookVector) * CFrame.Angles(0, math.rad(0), 0)).lookVector * distance

								task.wait()
							end

							if dodgeVelocity then
								dodgeVelocity:Destroy()
								dodgeVelocity.Parent = nil
							end

							task.delay(1.8,function()
								DashCd = false
							end)

						end)

					end
				else 
					Target.Value = nil 
					if Enemy:FindFirstChild("AITracked") and Enemy:FindFirstChild("AITracked").Value == NPC then 
						Enemy:FindFirstChild("AITracked"):Destroy()
					end
				end
			else 
				if Running == true then
					Running = false
					SprintAnimation:Stop()
				end
			end
			if NPC:FindFirstChild("Stunned") or NPC:FindFirstChild("NoRun") or NPC:FindFirstChild("Stun") then
				if Running then 
					Running = false
					SprintAnimation:Stop()
				end
			end

			local Walkspeed = 16
			local JumpPower = 50

			for i,v in pairs(NPC:GetChildren()) do
				if v.Name == "SpeedBoost" then
					Walkspeed = Walkspeed + v.Value
				end
				if v.Name == "RunSpeedBoost" and Running then
					Walkspeed = Walkspeed + v.Value
				end
				if v.Name == "JumpBoost" then
					JumpPower = JumpPower + v.Value
				end
			end
			if NPC:FindFirstChild("NoJump") then
				Humanoid.Jump = false
			end
			if NPC:FindFirstChild("SetSpeedBoost") then
				Walkspeed = NPC.SetSpeedBoost.Value
			end

			if Running then 
				Walkspeed = Walkspeed + (12 + (5 * (Humanoid.Health / Humanoid.MaxHealth)))

			end

			if NPC:FindFirstChild("Stunned") or NPC:FindFirstChild("Stun") then
				Walkspeed = 0
			end


			Humanoid.JumpPower = JumpPower
			Humanoid.WalkSpeed = Walkspeed

		end
	end

	if Active.Value then
		HearBeatConnection = game:GetService("RunService").Heartbeat:Connect(HeartBeat)
	end

	Active:GetPropertyChangedSignal("Value"):Connect(function()
		if Active.Value then 
			HearBeatConnection = game:GetService("RunService").Heartbeat:Connect(HeartBeat)
		else 
			if HearBeatConnection then HearBeatConnection:Disconnect() end
		end
	end)

end


return module
