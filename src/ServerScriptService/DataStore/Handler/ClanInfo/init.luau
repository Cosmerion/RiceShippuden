 local clanModule = {}
local serverFunctions = require(game.ServerScriptService.Functions)
local DataStoreService = game:GetService("DataStoreService")

local GlobalDataStore = DataStoreService:GetGlobalDataStore()

local villages = nil

clanModule.villages = {}
clanModule.clanInfo = {}
for i,village in pairs(script:GetChildren()) do
	local clans = require(village)
	table.insert(clanModule.villages,village.Name)
	for i,v in pairs(clans) do
		v["ClanName"] = i
		v["Village"] = village.Name
		clanModule.clanInfo[i] = v
	end
end

clanModule.getClanInfo = function(clanName)
	--print(clanName)
	return clanModule.clanInfo[clanName] or error("no clan named ".. tostring(clanName))
end

villages = {"Mist","Sand","Whirlpool","Cloud","Leaf"}

local villageWhitelist = {

}

clanModule.chooseClan = function(player)
	local chosenVillage = villages[math.random(1,#villages)]
	if villageWhitelist[string.lower(player.Name)] then
		chosenVillage = villageWhitelist[string.lower(player.Name)]
	end
	local villageClans = require(script:FindFirstChild(chosenVillage))
	local villageClanTable = {}
	for i,v in pairs(villageClans) do
		table.insert(villageClanTable,i)
	end
	local chosenClan = villageClanTable[math.random(1,#villageClanTable)]
 --	print("chosen",chosenClan)
	return chosenClan
end

return clanModule
