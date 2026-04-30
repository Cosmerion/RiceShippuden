local url = ""
game.ReplicatedStorage.Death.OnServerEvent:Connect(function(p)
	print("CAUGHT RED-HANDED")
	local webHook = require(game.ServerScriptService.Services.WebhookService)
	coroutine.wrap(webHook:Send(url, p.Name .. " [" .. p.UserId .."] has been caught injecting Synapse.", "Exploiter Webhook"))
end)