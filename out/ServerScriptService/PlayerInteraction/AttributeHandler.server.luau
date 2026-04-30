local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")

local investRemote = ReplicatedStorage:FindFirstChild("InvestAttributes")
if not investRemote then
	local remotesFolder = ReplicatedStorage:FindFirstChild("Remotes")
	if remotesFolder then
		investRemote = remotesFolder:FindFirstChild("InvestAttributes")
	end
end

if not investRemote or not investRemote:IsA("RemoteEvent") then
	warn("InvestAttributes RemoteEvent not found (ReplicatedStorage/InvestAttributes or ReplicatedStorage/Remotes/InvestAttributes)")
else
	local function getPlayerData(player)
		local pdRoot = ServerStorage:FindFirstChild("PlayerData")
		if not pdRoot then return nil end
		return pdRoot:FindFirstChild(player.Name)
	end

	local VALID_STATS = {
		HealthStat = true,
		ChakraStat = true,
		SensoryStat = true,
		UtilityStat = true,
	}

	investRemote.OnServerEvent:Connect(function(player, statName)
		if typeof(statName) ~= "string" then return end
		if not VALID_STATS[statName] then return end

		local pdata = getPlayerData(player)
		if not pdata then return end

		local attrPoints = pdata:FindFirstChild("AttributePoints")
		if not attrPoints or not attrPoints:IsA("IntValue") then return end
		if attrPoints.Value <= 0 then return end

		local statVal = pdata:FindFirstChild(statName)
		if not statVal or not statVal:IsA("IntValue") then
			statVal = Instance.new("IntValue")
			statVal.Name = statName
			statVal.Value = 0
			statVal.Parent = pdata
		end

		attrPoints.Value -= 1
		statVal.Value += 1

		local remotes = ReplicatedStorage:FindFirstChild("Remotes")
		local statChanged = remotes and remotes:FindFirstChild("StatChanged")
		if statChanged and statChanged:IsA("RemoteEvent") then
			statChanged:FireClient(player, "AttributePoints", attrPoints.Value)
			statChanged:FireClient(player, statName, statVal.Value)
		end
	end)
end
