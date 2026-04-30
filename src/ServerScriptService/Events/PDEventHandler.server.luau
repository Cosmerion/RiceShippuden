game.ReplicatedStorage.UpdateServer.OnServerEvent:Connect(function(plr, tab)
	local uno = tab[1]
	local dos = tab[2]
	local tres = tab[3]
	
	if uno and dos then
		game.ServerStorage.KillMultiplier.Value = uno
		print("rewards multipled by "..uno)
		game.ServerStorage.PermadeathChance.Value = dos
		print("Chance of dying "..uno.."%")
		if tres then
			game.Lighting.WipeLog.Value = tres
			print("pd logging updated :sunglasses: and on")
		else
			game.Lighting.WipeLog.Value = tres
			print("pd logging updated :sunglasses: and off")
		end
		
	end
end)

game.ServerStorage.PermadeathChance.Changed:Connect(function()
	if game.ServerStorage.PermadeathChance.Value > 0 then
		game.Lighting.Permadeath.Value = true
	else
		game.Lighting.Permadeath.Value = false
	end
end)