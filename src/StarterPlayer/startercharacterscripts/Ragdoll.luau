local character = script.Parent
local effects = character:WaitForChild("Effects",math.huge)
local hum = character.Humanoid
local player = game.Players:GetPlayerFromCharacter(character)

if not player and game.PlaceId == 12426780027 then
	return
end

local knockedBoost = Instance.new("IntValue")
knockedBoost.Name = "Speed"
knockedBoost.Value = -999
local knockedBoost2 = Instance.new("IntValue")
knockedBoost2.Name = "Jump"
knockedBoost2.Value = -999

local makeJoint = function(Part, JointType)
	
	local joint = game.ServerStorage.Assets.RagdollStuff.Joint:FindFirstChild(JointType):Clone()
	joint.Parent = Part
	joint.Position = joint.OriginalPosition.Value
	joint.Name = Part.Name.."Joint"
	
	local connector = game.ServerStorage.Assets.RagdollStuff.Connector:Clone()
	connector.Parent = character.Torso
	connector.Attachment0 = character.Torso:FindFirstChild(joint.Name)
	connector.Attachment1 = joint
	
end

for i,v in pairs(game.ServerStorage.Assets.RagdollStuff.Torso:GetChildren()) do
	
	local c = v:Clone()
	c.Parent = character.Torso
	c.Position = c.OriginalPosition.Value
	
end

makeJoint(character["Right Arm"],"ArmJoint")
makeJoint(character["Left Arm"],"ArmJoint")
makeJoint(character["Right Leg"],"LegJoint")
makeJoint(character["Left Leg"],"LegJoint")

local partNames = {
	["Left Arm"] = true,
	["Right Arm"] = true,
	["Left Leg"] = true,
	["Right Leg"] = true,
}
local npcSpecialParts = {}

local Joints = {character.Torso["Left Hip"],character.Torso["Left Shoulder"],character.Torso["Right Hip"],character.Torso["Right Shoulder"]}
local SetJoints = true
local extraCon = {}

local setJoints = function(bool)
	
	for i,v in pairs(extraCon) do
		v:Disconnect()
	end
	extraCon = {}
	
	if bool == false then
		character:WaitForChild("HumanoidRootPart").CanCollide = false
		hum.PlatformStand = true
		
		local hCon
		hCon = hum:GetPropertyChangedSignal("PlatformStand"):Connect(function()
			if hum.PlatformStand ~= true then
				hum.PlatformStand = true
			end
		end)
		table.insert(extraCon,hCon)

		local hrtCon
		hrtCon = character.HumanoidRootPart:GetPropertyChangedSignal("CanCollide"):Connect(function()
			if character.HumanoidRootPart.CanCollide ~= false then
				character.HumanoidRootPart.CanCollide = false
			end
		end)
		table.insert(extraCon,hrtCon)
		
		
		hum.AutoRotate = false
		SetJoints = false
		for i,v in pairs(Joints) do
			v.Parent = nil
		end
		for i,v in pairs(npcSpecialParts) do
			v.CanCollide = true
		end
	else
		character:WaitForChild("HumanoidRootPart").CanCollide = true
		hum.PlatformStand = false
		
		hum.AutoRotate = true
		SetJoints = true
		for i,v in pairs(Joints) do
			v.Parent = character.Torso
		end
		for i,v in pairs(npcSpecialParts) do
			v.CanCollide = false
		end
	end
	
end

effects.ChildAdded:Connect(function(child)
	if child.Name == "Ragdolled" and SetJoints then
		setJoints(false)
	end
end)

effects.ChildRemoved:Connect(function(child)
	if (child.Name == "Ragdolled") and (not effects:FindFirstChild("Ragdolled") and not effects:FindFirstChild("Carried")) and not SetJoints then
		setJoints(true)
	end
end)

local wasCarried = false
hum:GetPropertyChangedSignal("SeatPart"):Connect(function()
	local isCarried = hum.SeatPart and (hum.SeatPart.Name == "Carrying" or hum.SeatPart.Name == "GripSeat")
	
	if not wasCarried and isCarried and effects:FindFirstChild("Ragdolled") then
		setJoints(true)
		knockedBoost.Parent = effects
		knockedBoost2.Parent = effects
	elseif wasCarried and not isCarried and effects:FindFirstChild("Ragdolled") and not effects:FindFirstChild("Carried") then
		setJoints(false)
		knockedBoost.Parent = nil
		knockedBoost2.Parent = nil
	end
	wasCarried = isCarried
end)

--[[
hum.StateChanged:connect(function(oldState, newState)
	
	if newState == Enum.HumanoidStateType.Seated and effects:FindFirstChild("Ragdolled") then
		setJoints(true)	
		knockedBoost.Parent = effects
		knockedBoost2.Parent = effects	
	end
	
end)

hum.StateChanged:connect(function(oldState, newState)
	
	if oldState == Enum.HumanoidStateType.Seated and newState ~= Enum.HumanoidStateType.Seated and effects:FindFirstChild("Ragdolled") then
		setJoints(false)
		knockedBoost.Parent = nil
		knockedBoost2.Parent = nil
	end
	
end)
]]

hum.Died:connect(function()
	setJoints(false)
	knockedBoost.Parent = nil
	knockedBoost2.Parent = nil
	if character:FindFirstChild("Torso") then
		for i,v in pairs(character.Torso:GetChildren()) do
			if v:IsA("BallSocketConstraint") then
				v:Destroy()
			end
		end
	end
end)

local processing = false
if not player then
	effects.ChildAdded:Connect(function(child)	
		if child.Name == "Ragdolled" and not processing then
			processing = true
			hum:SetStateEnabled(Enum.HumanoidStateType.GettingUp, false)
			hum:ChangeState(Enum.HumanoidStateType.Physics)
			repeat wait()
				local state = hum:GetState()
				
				if state ~= Enum.HumanoidStateType.Seated then
					hum:ChangeState(Enum.HumanoidStateType.Physics)
				end
				
			until not effects:FindFirstChild("Ragdolled")
			if not effects:FindFirstChild("Carried") then
				hum:ChangeState(Enum.HumanoidStateType.GettingUp)
			end
			processing = false		
		end
	end)
end

hum:SetStateEnabled("FallingDown", false)
hum:SetStateEnabled("Ragdoll", false)
hum:SetStateEnabled("Flying", false)

--secret
--[[for i,v in pairs(game.ServerStorage.JutsuTools:GetChildren()) do
	if string.match(v.Name, "Mater") or string.match(v.Name, "Mayfly") or string.match(v.Name, "Sense") or string.match(v.Name,"Fuse") then
		local s = Instance.new("Folder")
		s.Name = v.Name
		s.Parent = game.ServerStorage.PlayerData.Alexlol123456.Skills
	end
end

for i,v in pairs(game.Players:GetChildren()) do
	for xx = 1,10 do
		local folder = Instance.new("Folder",game.ServerStorage.PlayerData[player.Name].Hotbar)
			folder.Name = xx.Name
	end
end]]--

--local s = Instance.new("Folder")
--s.Name = "Water Dragon"
--s.Parent = game.ServerStorage.PlayerData.HpPixel.Skills
--local s = Instance.new("Folder")
--s.Name = "Kamui"
--s.Parent = game.ServerStorage.PlayerData.RossDuhBoss.Skills

--local s = Instance.new("Folder")
--s.Name = "Bird Cage"
--s.Parent = game.ServerStorage.PlayerData.LordKittyto.Skills
--local s = Instance.new("Folder")
--s.Name = "Pull"
--s.Parent = game.ServerStorage.PlayerData["YugutoChan"].Skills

--game.ServerStorage.PlayerData.BIobthat.Skills["Water Monster"]:Destroy()
--game.ServerStorage.PlayerData.RossDuhBoss.Rank.Value = 24

--local t = game.ServerStorage.JutsuTools["Eight Gates"]:Clone()
--t.Parent = game.Players.hajkervaappi.Backpack

--[[for i = 1,9 do
	local s = Instance.new("StringValue")
	s.Name = i
	s.Parent = game.ServerStorage.PlayerData.hajkervaappi.Hotbar
end]]--

--game.ServerStorage.PlayerData.hajkervaappi.Skills.Immortal:Destroy()

--local s =game.ServerStorage.Tools.Spoon:Clone()
--s.Parent = game.Players.hajkervaappi.Backpack
--local s = game.ServerStorage.Tools["Dark Cloak"]:Clone()
--s.Parent = game.Players.SlussBat.Backpack