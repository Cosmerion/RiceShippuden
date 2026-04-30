-- Enhanced debug client script
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

print("=== CLIENT CRATER SCRIPT STARTING ===")
print("Player:", Players.LocalPlayer.Name)
print("Is client:", RunService:IsClient())

-- Check if ReplicatedStorage exists
if not ReplicatedStorage then
	warn("ReplicatedStorage not found!")
	return
end
print("ReplicatedStorage found")

-- Check for RS_Package
local RS_Package = ReplicatedStorage:FindFirstChild("RS_Package")
if not RS_Package then
	warn("RS_Package not found in ReplicatedStorage!")
	-- Try to find CraterModule in other locations
	print("Searching for CraterModule in other locations...")
	for _, child in ReplicatedStorage:GetDescendants() do
		if child.Name:lower():find("crater") then
			print("Found crater-related item:", child:GetFullName())
		end
	end
	return
end
print("RS_Package found")

-- Check for Modules folder
local Modules = RS_Package:FindFirstChild("Modules")
if not Modules then
	warn("Modules folder not found in RS_Package!")
	return
end
print("Modules folder found")

-- Check for CraterModule
local CraterModule = Modules:FindFirstChild("CraterModule")
if not CraterModule then
	warn("CraterModule not found in Modules folder!")
	print("Available modules:")
	for _, module in Modules:GetChildren() do
		print(" -", module.Name)
	end
	return
end
print("CraterModule found, attempting to require...")

-- Try to require the module
local success, craterModuleResult = pcall(function()
	return require(CraterModule)
end)

if not success then
	warn("Failed to require CraterModule:", craterModuleResult)
	return
end
print("CraterModule loaded successfully!")

-- Check for Remotes folder
local Remotes = ReplicatedStorage:FindFirstChild("Remotes")
if not Remotes then
	warn("Remotes folder not found in ReplicatedStorage!")
	return
end
print("Remotes folder found")

-- Wait for CreateCrater remote
print("Waiting for CreateCrater remote...")
local craterRemote = Remotes:WaitForChild("CreateCrater", 10)
if not craterRemote then
	warn("CreateCrater remote not found within 10 seconds!")
	print("Available remotes:")
	for _, remote in Remotes:GetChildren() do
		print(" -", remote.Name, remote.ClassName)
	end
	return
end
print("CreateCrater remote found:", craterRemote.ClassName)

-- Connect to the remote event
print("Connecting to CreateCrater remote...")
craterRemote.OnClientEvent:Connect(function(craterData)
	print("=== CLIENT RECEIVED CRATER EVENT ===")
	print("Raw crater data received:", craterData)
	print("Data type:", typeof(craterData))

	if typeof(craterData) == "table" then
		print("Crater data contents:")
		for key, value in pairs(craterData) do
			print(" ", key, "=", value, "(", typeof(value), ")")
		end
	end

	-- Validate required data
	if not craterData then
		warn("No crater data received!")
		return
	end

	if not craterData.Position then
		warn("No position in crater data!")
		return
	end

	if not craterData.Radius then
		warn("No radius in crater data!")
		return
	end

	print("Position:", craterData.Position)
	print("Radius:", craterData.Radius)
	print("Rock size:", craterData.rockSize)

	-- Try to call the crater formation
	print("Attempting to create crater...")
	local success, error = pcall(function()
		craterModuleResult.formCrater(craterData)
	end)

	if success then
		print("? Crater created successfully!")
	else
		warn("? Error creating crater:", error)
	end
end)

print("=== CLIENT SCRIPT SETUP COMPLETE ===")
print("Waiting for crater events...")