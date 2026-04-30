--if not game:GetService("RunService"):IsStudio() then
	for i,v in pairs(game.ServerStorage.Map:GetDescendants()) do
		if v:IsA("BasePart") then
		--	v.Position = v.Position + Vector3.new(15000,0,0)
		end
	end
	for i,v in pairs(game.ServerStorage.Areas:GetChildren()) do
		local c = v:Clone()
		c.Parent = workspace.Areas
	end
	for i,v in pairs(game.ServerStorage.Water:GetChildren()) do
		local c = v:Clone()
		c.Parent = workspace.Water
	end
	--game.ServerStorage.RossDuhBossMap.MAP_TP:Clone().Parent = workspace
	game.ServerStorage.LOD:Clone().Parent = workspace.Map
	game.ServerStorage.Map:Clone().Parent = workspace.Map
--end

local mapDoneLoading = Instance.new("Folder")
mapDoneLoading.Name = "MAP_LOAD_DONE"
mapDoneLoading.Parent = game.Lighting