-- Services --
local ReplicatedStorage = game:GetService('ReplicatedStorage')
local StarterPlayer = game:GetService('StarterPlayer')
local ServerStorage = game:GetService('ServerStorage')
local Players = game:GetService('Players')
local TweenService = game:GetService('TweenService')
local Debris = game:GetService('Debris')

local ModulesFolder = ReplicatedStorage:WaitForChild('Modules')
local RemotesFolder = ReplicatedStorage:WaitForChild('Remotes')

local ReplicateEvent = RemotesFolder:WaitForChild('Replicate')
local VFXEvent = RemotesFolder:WaitForChild('VFXEvent')


ReplicateEvent.OnServerEvent:Connect(function(Player, RequestType, Data)
	local Character = Player.Character
	
	if RequestType == 'VFX' then
		if Data.SpawnType == 'All' then
			VFXEvent:FireAllClients(Data.VFXName, Data.ReplicateTo, Data.Extra)
		elseif Data.SpawnType == 'Single' then
			VFXEvent:FireClient(Player, Data.VFXName, Data.ReplicateTo, Data.Extra)
		end
		
	end
	
	if RequestType == 'StopSprint' then
		ReplicateEvent:FireClient(Player, 'StopSprinting', {AnimationTweenTime = Data.AnimationTweenTime})
	end
end)

VFXEvent.OnServerEvent:Connect(function(Player, VFXName, SpawnType, Character, Extra)

	if SpawnType == 'All' then
		VFXEvent:FireAllClients(VFXName, Character, Extra)

	elseif SpawnType == 'Single' then
		VFXEvent:FireClient(Player, VFXName, Character, Extra)
	end
end)