local ReplicatedStorage = game:GetService("ReplicatedStorage")
print("CLIENT SCRIPT IS RUNNING!")

game.ReplicatedStorage.Remotes.CreateCrater.OnClientEvent:Connect(function(craterData)
	print("=== CLIENT RECEIVED CRATER EVENT ===")
	print("Raw crater data received:", craterData)
	print("Data type:", typeof(craterData))

	if typeof(craterData) == "table" then
		print("Crater data contents:")
		for key, value in pairs(craterData) do
			print(" ", key, "=", value, "(", typeof(value), ")")
		end
	end

	-- Check for CraterModule
	print("Looking for CraterModule...")
	local CraterModule = nil
	local success, result = pcall(function()
		-- Try the expected path first
		return require(ReplicatedStorage.RS_Package.Modules.CraterModule)
	end)

	if success then
		CraterModule = result
		print("Found CraterModule at expected path")
	else
		print("Failed to find at expected path:", result)

		-- Search for it elsewhere
		print("Searching for CraterModule in ReplicatedStorage...")
		for _, child in ReplicatedStorage:GetDescendants() do
			if child.Name:lower():find("crater") and child:IsA("ModuleScript") then
				print("Found crater module:", child:GetFullName())
				local testSuccess, testResult = pcall(function()
					return require(child)
				end)
				if testSuccess then
					CraterModule = testResult
					print("? Successfully loaded:", child:GetFullName())
					break
				else
					print("? Failed to load:", child:GetFullName(), testResult)
				end
			end
		end
	end

	if not CraterModule then
		warn("Could not find or load CraterModule anywhere!")
		-- Create a simple fallback crater
		local crater = Instance.new("Part")
		crater.Name = "FallbackCrater"
		crater.Size = Vector3.new(craterData.Radius * 2, 2, craterData.Radius * 2)
		crater.Position = craterData.Position + Vector3.new(0, 1, 0)
		crater.Anchored = true
		crater.Transparency = 0.5
		crater.BrickColor = BrickColor.new("Brown")
		crater.Parent = workspace
		print("Created fallback crater")
		return
	end

	-- Try to create the crater
	print("Attempting to create crater with CraterModule...")
	local craterSuccess, craterError = pcall(function()
		CraterModule.formCrater(craterData)
	end)

	if craterSuccess then
		print("Crater created successfully!")
	else
		warn("Error creating crater:", craterError)

		-- Create fallback crater on error
		local crater = Instance.new("Part")
		crater.Name = "ErrorFallbackCrater"
		crater.Size = Vector3.new(craterData.Radius * 2, 2, craterData.Radius * 2)
		crater.Position = craterData.Position + Vector3.new(0, 1, 0)
		crater.Anchored = true
		crater.Transparency = 0.5
		crater.BrickColor = BrickColor.new("Bright red")
		crater.Parent = workspace
		print("Created error fallback crater")
	end
end)