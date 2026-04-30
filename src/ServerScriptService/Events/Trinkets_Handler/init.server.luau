local Trinketspawntime = 10
local RareChance = 175
local ArtifactChance = 4000
local SS = game:GetService('ServerStorage')
local TrinketSpawns = workspace.Trinkets:GetChildren()
local Trinkets = SS.Models.Trinkets:GetChildren()
local RareTrinkets = game:GetService('ServerStorage').Models.RareTrinket:GetChildren()
local Artifact = game:GetService('ServerStorage').Models.Artifact:GetChildren()

task.spawn(function()
	repeat
		local Trinket_Script = script['Script']:Clone()
		local Chosenspawn = TrinketSpawns[math.random(#TrinketSpawns)]
		if not Chosenspawn:FindFirstChildOfClass('UnionOperation') and not Chosenspawn:FindFirstChildOfClass('Part') then
			if Chosenspawn .Name == 'HighTierSpawn' and math.random(1,RareChance) == 1 then
				local Trinket = Trinkets[math.random(#RareTrinkets)]:Clone()
				Trinket_Script.Parent = Trinket.ClickDetector
				Trinket_Script.Enabled = true



				Trinket.Parent = Chosenspawn
				Trinket.Position = Chosenspawn.Position
				workspace.Debris:Fire(Trinket,100)
				return
			end

			if Chosenspawn .Name == 'Artifact' and math.random(1,ArtifactChance) == 1 then
				local Trinket = Trinkets[math.random(#Artifact)]:Clone()
				Trinket_Script.Parent = Trinket.ClickDetector
				Trinket_Script.Enabled = true



				Trinket.Parent = Chosenspawn
				Trinket.Position = Chosenspawn.Position
				workspace.Debris:Fire(Trinket,100)
				return
			end


			local Trinket = Trinkets[math.random(#Trinkets)]:Clone()
			Trinket_Script.Parent = Trinket.ClickDetector
			Trinket_Script.Enabled = true


			Trinket.Parent = Chosenspawn
			Trinket.Position = Chosenspawn.Position
			workspace.Debris:Fire(Trinket,100)
		end
		task.wait(Trinketspawntime)
	until nil
end)