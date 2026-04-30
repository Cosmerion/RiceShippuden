local function updatePlant(plantInstance,addOrRemove,info)
	local plantInfo = plantInstance:FindFirstChild("PlantInfo")
	if plantInfo then
		if not addOrRemove then
			plantInfo:Destroy()
		end
		return
	else
		if not addOrRemove then
			return
		end
		plantInfo = Instance.new("Folder")
		plantInfo.Name = "PlantInfo"
		plantInfo.Parent = plantInstance
	end
	local rotten = Instance.new("BoolValue")
	rotten.Value = false
	rotten.Name = "Rotten"
	rotten.Parent = plantInfo
	local plantType = Instance.new("StringValue")
	plantType.Name = "PlantType"
	plantType.Value = info.Name
	plantType.Parent = plantInfo
	local serverInfo = script.PlantModels:FindFirstChild(plantType.Value)
	local growthStage = Instance.new("IntValue")
	growthStage.Name = "GrowthStage"
	growthStage.Value = 1
	growthStage.Parent = plantInfo
	local maxStages = Instance.new("IntValue")
	maxStages.Name = "MaxStages"
	maxStages.Value = #serverInfo:GetChildren() - 1
	maxStages.Parent = plantInfo
	local stageTime = 60
	local currentModel
	local function updateModel(newModel)
		if currentModel and currentModel.Parent then
			currentModel:Destroy()
		end
		newModel = newModel:Clone()
		local dirtTopCF = plantInstance.CFrame * CFrame.new(0,plantInstance.Size.Y/2,0)
		newModel:SetPrimaryPartCFrame(dirtTopCF * CFrame.new(0,newModel.PrimaryPart.Size.Y/2,0))
		currentModel = newModel

		-- fix model maybe
		for i,v in pairs(newModel:GetDescendants()) do
			if v:IsA("BasePart") then
				v.CanCollide = false
				v.Anchored = true
			end
		end
		newModel.PrimaryPart.Transparency = 1

		newModel.Parent = plantInstance
	end
	local function onNewStage()
		-- Change Stage
		updateModel(serverInfo:FindFirstChild(tostring(growthStage.Value)))
		-- If Max Stage then add ClickDetector
		if currentModel and currentModel.Parent then
			currentModel:Destroy()
		end
		local newModel = serverInfo:FindFirstChild(tostring(growthStage.Value)):Clone()
		local dirtTopCF = plantInstance.CFrame * CFrame.new(0,plantInstance.Size.Y/2,0)
		newModel:SetPrimaryPartCFrame(dirtTopCF * CFrame.new(0,newModel.PrimaryPart.Size.Y/2,0))
		currentModel = newModel
		
		-- fix model maybe
		for i,v in pairs(newModel:GetDescendants()) do
			if v:IsA("BasePart") then
				v.CanCollide = false
				v.Anchored = true
			end
		end
		newModel.PrimaryPart.Transparency = 1
		
		newModel.Parent = plantInstance
		if growthStage.Value >= maxStages.Value then
			local clickDetector = Instance.new("ClickDetector")
			clickDetector.Parent = currentModel
			clickDetector.MouseClick:Connect(function(plr)
				if not rotten.Value then
					if plr ~= info.Player then return end
				end
				if not plantInfo.Parent then return end
				plantInfo:Destroy()
				if not rotten.Value then
					local tool = game.ServerStorage.Tools:FindFirstChild(plantType.Value)
					if tool then
						tool:Clone().Parent = plr.Backpack
					end
				end
			end)
		end
	end
	growthStage:GetPropertyChangedSignal("Value"):Connect(onNewStage)
	plantInfo:GetPropertyChangedSignal("Parent"):Connect(function()
		if not plantInfo.Parent then
			if currentModel and currentModel.Parent then
				currentModel:Destroy()
			end
		end
	end)
	onNewStage()
	coroutine.wrap(function()
		repeat wait(stageTime)
			if plantInfo.Parent then
				growthStage.Value += 1
			end
		until not plantInfo.Parent or growthStage.Value >= maxStages.Value
		task.delay(stageTime*6,function()
			if plantInfo.Parent then
				rotten.Value = true
				updateModel(serverInfo:FindFirstChild("Rotten"))
			end
		end)
	end)()
	return true
end

script.UpdatePlant.OnInvoke = updatePlant