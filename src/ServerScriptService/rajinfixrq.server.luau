game.Players.PlayerRemoving:Connect(function(plr)
	for i,v in pairs(workspace.Projectiles:GetChildren()) do
		if v.Name == plr.Name.."s Rajin" then
			v:Destroy()
		end
	end
end)