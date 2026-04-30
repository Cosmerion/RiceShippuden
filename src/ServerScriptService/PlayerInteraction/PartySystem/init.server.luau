local ReplicatedStorage = game:GetService("ReplicatedStorage")
local partySystemFolder = ReplicatedStorage:WaitForChild("PartySystem")
local parties = partySystemFolder:WaitForChild("Parties")
local remotes = partySystemFolder:WaitForChild("Remotes")
local HttpService = game:GetService("HttpService")
local serverFunctions = require(game.ServerScriptService.Functions)
local shared = require(ReplicatedStorage.Shared)

local colorTable = {
	[1] = Color3.fromRGB(103,58,183),
	[2] = Color3.fromRGB(52,168,83),
	[3] = Color3.fromRGB(251,188,5),
	[4] = Color3.fromRGB(234,67,53),
	[5] = Color3.fromRGB(66,133,244),
	[6] = Color3.fromRGB(104, 69, 52),
	[7] = Color3.fromRGB(255, 170, 255),
	[8] = Color3.fromRGB(131, 187, 255)
}

local outgoingRequests = {}

remotes.CreateParty.OnServerInvoke = function(player)

	for i,v in pairs(parties:GetChildren()) do
		
		if v.Members:FindFirstChild(player.Name) then
			
			return "Already In Squad"
			
		end
		
	end
	
	local Stats = game.ServerStorage.PlayerData:FindFirstChild(player.Name, 30)
	
	local partyFolder = script.PartyTemplate:Clone()
	partyFolder.Name = player.Name.. "'s Squad"
	
	local memberFolder = script.MemberTemplate:Clone()
	memberFolder.Name = player.Name
	memberFolder.IsLeader.Value = true
	memberFolder.Position.Value = 1
	memberFolder.Color.Value = colorTable[memberFolder.Position.Value]
	memberFolder.DisplayName.Value = shared.GetName(player)
	memberFolder.Parent = partyFolder.Members
	
	partyFolder.Parent = parties
	
	return partyFolder
	
end

remotes.LeaveParty.OnServerInvoke = function(player)
	
	for i,v in pairs(parties:GetChildren()) do
		
		if v.Members:FindFirstChild(player.Name) then
			
			for i,m in pairs(v.Members:GetChildren()) do
				
				if m.Name ~= player.Name and m.Position.Value > v.Members:FindFirstChild(player.Name).Position.Value then
					
					m.Position.Value = m.Position.Value - 1
					m.Color.Value = colorTable[m.Position.Value]
					
					if m.Position.Value == 1 then
						
						m.IsLeader.Value = true
						
					end
					
				end
				
			end
			
			v.Members:FindFirstChild(player.Name):Destroy()
			
			if #v.Members:GetChildren() == 0 then
				
				v:Destroy()
				
			end
			
			return "Success"
			
		end
		
	end
	
	return "Not In Squad"
	
end

remotes.SendRequest.OnServerInvoke = function(player,sendToName)

	local playerParty
	local isLeader
	local sendTo = game.Players:FindFirstChild(sendToName)
	if not sendTo then
		return "Invalid Name"
	end

	for i,v in pairs(parties:GetChildren()) do

		if v.Members:FindFirstChild(player.Name) then

			playerParty = v
			isLeader = v.Members:FindFirstChild(player.Name).IsLeader.Value

		end

	end

	if not playerParty then

		return "You aren't in a Squad!"
	elseif playerParty and playerParty:FindFirstChild("Disabled") then
		return "You are currently in a mission."

	elseif playerParty and not isLeader then

		return "You aren't the leader!"

	elseif playerParty and isLeader and #playerParty.Members:GetChildren() >= 8 then

		return "Squad Is Full!"

	end

	if outgoingRequests[sendTo.Name] then

		return "Player already has a Pending Request"

	end

	if sendTo and sendTo:IsA("Player") and sendTo ~= player then

		local fromVillage = serverFunctions.GetStat(player,"Village")
		local sentVillage = serverFunctions.GetStat(sendTo,"Village")

		local EconomyInfo = game.ReplicatedStorage.EconomyInfo.Villages:FindFirstChild(fromVillage.Value)
		local Allies = EconomyInfo.Allies.Value

		if fromVillage and sentVillage then

			if fromVillage.Value == sentVillage.Value or string.find(Allies, sentVillage.Value) then
				outgoingRequests[sendTo.Name] = playerParty

				remotes.Client.ResponseGui:InvokeClient(sendTo,player.Name)

				return "Sent!"
			else
				return "Player not in your village, nor allied!"
			end

		else

			return "Player not fully loaded yet!"

		end

	elseif not sendTo or not sendTo:IsA("Player") then

		return "Invalid Player"

	elseif sendTo and sendTo == player then

		return "You can't Invite yourself :)" -- epic easter egg

	end

end
remotes.RequestResponse.OnServerInvoke = function(player,response)
	
	if outgoingRequests[player.Name] then
		
		local partyToJoin = outgoingRequests[player.Name]
				
		if response == true then
			
			if #partyToJoin.Members:GetChildren() < 8 then
				
				for i,v in pairs(parties:GetChildren()) do
					
					if v.Members:FindFirstChild(player.Name) then
						
						for i,m in pairs(v.Members:GetChildren()) do
							
							if m.Name ~= player.Name and m.Position.Value > v.Members:FindFirstChild(player.Name).Position.Value then
								
								m.Position.Value = m.Position.Value - 1
								m.Color.Value = colorTable[m.Position.Value]
								
								if m.Position.Value == 1 then
									
									m.IsLeader.Value = true							
								end							
							end				
						end
						
						v.Members:FindFirstChild(player.Name):Destroy()
						
						if #v.Members:GetChildren() == 0 then							
							v:Destroy()					
							outgoingRequests[player.Name] = nil
						end						
					end					
				end
				
				local memberFolder = script.MemberTemplate:Clone()
				memberFolder.Position.Value = #partyToJoin.Members:GetChildren() + 1
				memberFolder.Color.Value = colorTable[memberFolder.Position.Value]
				memberFolder.Name = player.Name
				memberFolder.DisplayName.Value = shared.GetName(player)
				memberFolder.Parent = partyToJoin.Members
				
				remotes.Client.Update:InvokeClient(player,partyToJoin.Name)
				
				outgoingRequests[player.Name] = nil
				
				return "Success"
				
			elseif #partyToJoin.Members:GetChildren() >= 7 then
				
				outgoingRequests[player.Name] = nil
				
				return "Squad Full!"
				
			end
			
		elseif response == false then
				
			outgoingRequests[player.Name] = nil
			
			return "Success"
			
		end
			
	elseif not outgoingRequests[player.Name] then
			
		return "too lazy to put reason"	
		
	end
	
end

remotes.KickRequest.OnServerInvoke = function(player,sendToName)
	
	local playerParty
	local isLeader
	local sendTo = game.Players:FindFirstChild(sendToName)
	if not sendTo then
		return "Invalid Name"
	end
	
	for i,v in pairs(parties:GetChildren()) do
		
		if v.Members:FindFirstChild(player.Name) then
			
			playerParty = v
			isLeader = v.Members:FindFirstChild(player.Name).IsLeader.Value
			
		end
		
	end
	
	if not playerParty then
		
		return "You aren't in a Squad!"
		
	elseif playerParty and not isLeader then
		
		return "You aren't the leader!"
		
	end
	
	if sendTo and sendTo:IsA("Player") and sendTo ~= player then
		
		if playerParty.Members:FindFirstChild(sendTo.Name) then

			playerParty.Members:FindFirstChild(sendTo.Name):Destroy()
			remotes.Client.Update:InvokeClient(sendTo,"None")
			
			return "Kicked!"
			
		elseif not playerParty.Members:FindFirstChild(sendTo.Name) then
			
			return "That Player isn't in your Squad!"
			
		end
		
	elseif not sendTo or not sendTo:IsA("Player") then
		
		return "Invalid Player"
		
	elseif sendTo and sendTo == player then
		
		return "You can't kick yourself :)" -- epic easter egg v2
		
	end
	
end

game:GetService("Players").PlayerRemoving:Connect(function(player)
	
	for i,v in pairs(parties:GetChildren()) do
		
		if v.Members:FindFirstChild(player.Name) then
			
			for i,m in pairs(v.Members:GetChildren()) do
				
				if m.Name ~= player.Name and m.Position.Value > v.Members:FindFirstChild(player.Name).Position.Value then
					
					m.Position.Value = m.Position.Value - 1
					m.Color.Value = colorTable[m.Position.Value]
					
					if m.Position.Value == 1 then
						
						m.IsLeader.Value = true
						
					end
					
				end
				
			end
			
			v.Members:FindFirstChild(player.Name):Destroy()
			
			if #v.Members:GetChildren() == 0 then
				
				v:Destroy()
				
			end
			
		end
		
	end
	
end)