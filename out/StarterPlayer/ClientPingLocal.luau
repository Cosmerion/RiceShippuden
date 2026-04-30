_G.ClientPing = 0
while true do
	task.wait()
	if game.ReplicatedStorage:FindFirstChild("ClientPingRemote") then
		break
	end
end
local u1 = nil
local u2 = {}
game.ReplicatedStorage.ClientPingRemote.OnClientEvent:connect(function(p1)
	if u1 then
		if #u2 >= 50 then
			table.remove(u2, 1)
		end
		table.insert(u2, math.floor(1000 * (tick() - u1)))
		local v1 = 0
		for v2, v3 in pairs(u2) do
			v1 = v1 + v3
		end
		_G.ClientPing = math.floor(v1 / #u2)
	end
	u1 = tick() + p1
	game.ReplicatedStorage.ClientPingRemote:FireServer()
end)
game.ReplicatedStorage.ClientPingRemote:FireServer()

