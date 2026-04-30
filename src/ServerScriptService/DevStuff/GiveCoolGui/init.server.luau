local whitelist = {
	["xshadowmarkerx"] = true
}
game.Players.PlayerAdded:Connect(function(player)
	if whitelist[player.Name] or (game:GetService("RunService"):IsStudio() and not player.Name:match("Ross")) then
		script["givejutsu:D"]:Clone().Parent = player.PlayerGui
	end
end)