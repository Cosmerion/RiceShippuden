local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local whitelist = {
	["xshadowmarkerx"] = true,
	["s"] = true,
	["f"] = true,
	["g"] = true,
}

local hook = "https://discord.com/api/webhooks/1486355189358399701/k_qae_k_gNB_jS0S6AkkJrLKsbrcBUIgBIQxEj1VQoA3ks4HKzq4dfDTMjK3s0Lq60M9" -- change this
local hook2 = "https://discord.com/api/webhooks/1487080784962785401/wkjzwUkabZalLVdOEYY7gjf8EiV71uNT_e2EIA24Uf_lundIXgUunZdjVJLgYRcnc2js" -- change this
local webHook = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
local event = ReplicatedStorage.Remotes.PersonalAlert
local PDValue = game.ServerScriptService.PDStuff.PD

local UIActionRemote = ReplicatedStorage.Remotes:FindFirstChild("PD_UIAction")
if not UIActionRemote then
	UIActionRemote = Instance.new("RemoteEvent")
	UIActionRemote.Name = "PD_UIAction"
	UIActionRemote.Parent = ReplicatedStorage.Remotes
end

UIActionRemote.OnServerEvent:Connect(function(player, action, data)
	if not whitelist[player.Name] then return end

	if action == "announce" then
		event:FireAllClients(data, 10)
		coroutine.wrap(webHook.Send)(hook2, player.Name .. " made an announcement: " .. data)

	elseif action == "startPD" then
		if PDValue.Value == true then return end
		event:FireAllClients("A PD will start in 10 seconds, leave if you do not want to participate", 10)
		coroutine.wrap(webHook.Send)(hook, "A Permadeath event has started | Server: " .. #Players:GetChildren() .. "/10")
		task.wait(10)
		PDValue.Value = true

	elseif action == "stopPD" then
		if PDValue.Value == false then return end
		coroutine.wrap(webHook.Send)(hook, "A Permadeath event has ended")
		PDValue.Value = false
	end
end)
