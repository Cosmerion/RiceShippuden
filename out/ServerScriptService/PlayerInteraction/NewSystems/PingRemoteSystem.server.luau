local shared = require(game.ReplicatedStorage.Shared)
local partySystemFolder = game.ReplicatedStorage:WaitForChild("PartySystem")
local parties = partySystemFolder:WaitForChild("Parties")

game.ReplicatedStorage.pingremote.OnServerEvent:Connect(function(player,mouseposition,pingvalue)
	local Stats = game.ServerStorage.PlayerData:WaitForChild(player.Name, 30)
	
	local playerParty
	for i,v in pairs(parties:GetChildren()) do
		if v.Members:FindFirstChild(player.Name) then
			playerParty = v
		end
	end
	
	local Part = Instance.new("Part")
	Part.Name = player.Name .. "pingpart"
	Part.Transparency = 1
	Part.CanCollide = false
	Part.CanTouch = false
	Part.Anchored = true
	Part.Parent = workspace
	Part.Position = mouseposition
	game.Debris:AddItem(Part,1)
	
	for i,v in pairs(playerParty.Members:GetChildren()) do
		local plr = game.Players:FindFirstChild(v.Name)
		local char = plr.Character
		plr:RequestStreamAroundAsync(Part.Position)
		game.ReplicatedStorage.pingremote:FireClient(plr,{Part.Position,pingvalue,player.Name,shared.GetName(player)})
		wait()
	end
end)