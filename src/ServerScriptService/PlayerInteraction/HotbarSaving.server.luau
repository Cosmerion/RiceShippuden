local serverFunctions = require(game.ServerScriptService:WaitForChild("Functions"))
local validSlots = {
	["1"] = true,
	["2"] = true,
	["3"] = true,
	["4"] = true,
	["5"] = true,
	["6"] = true,
	["7"] = true,
	["8"] = true,
	["9"] = true,
	["10"] = true,
	["0"] = true,
}
game.ReplicatedStorage:WaitForChild("Remotes"):WaitForChild("UpdateHotbar").OnServerEvent:Connect(function(player,position,toolName)
	if not validSlots[position] then
		player:Kick("no exploits")
		return
	end
	local hotbarStat = serverFunctions.GetStat(player,"Hotbar")
	if hotbarStat and hotbarStat:FindFirstChild(position) then
		hotbarStat[position].Value = toolName
	end
end)