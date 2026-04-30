local humanoidScaleValues = {"BodyDepthScale", "BodyWidthScale", "HeadScale"}

local function setCharacterScale(Player, size)
	local Percent = size
	local Motors = {}
	table.insert(Motors, Player.Character.HumanoidRootPart.RootJoint)
	for i,Motor in pairs(Player.Character.Torso:GetChildren()) do
		if Motor:IsA("Motor6D") == false then continue end
		table.insert(Motors, Motor)
	end
	for i,v in pairs(Motors) do
		v.C0 = CFrame.new((v.C0.Position * Percent)) * (v.C0 - v.C0.Position)
		v.C1 = CFrame.new((v.C1.Position * Percent)) * (v.C1 - v.C1.Position)
	end


	for i,Part in pairs(Player.Character:GetChildren()) do
		if Part:IsA("BasePart") == false then continue end
		Part.Size = Part.Size * Percent
	end


	--for i,Accessory in pairs(Player.Character:GetChildren()) do
	--	if Accessory:IsA("Accessory") == false then continue end

	--	Accessory.Handle.AccessoryWeld.C0 = CFrame.new((Accessory.Handle.AccessoryWeld.C0.Position * Percent)) * (Accessory.Handle.AccessoryWeld.C0 - Accessory.Handle.AccessoryWeld.C0.Position)
	--	Accessory.Handle.AccessoryWeld.C1 = CFrame.new((Accessory.Handle.AccessoryWeld.C1.Position * Percent)) * (Accessory.Handle.AccessoryWeld.C1 - Accessory.Handle.AccessoryWeld.C1.Position)
	--	Accessory.Handle:FindFirstChildOfClass("SpecialMesh").Scale *= Percent	
	--end
end

local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	if value == nil then return end
	for _,p in pairs(targets) do
		setCharacterScale(p,value)
	end
	return true
end

return module
