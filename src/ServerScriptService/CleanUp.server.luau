for i,v in pairs(game.ServerStorage.Jutsus:GetDescendants()) do
	if v:IsA("ModuleScript") and v.Parent:IsA("Folder") then
		v.Parent = game.ServerStorage.Jutsus
	end
end

for i,v in pairs(game.ServerStorage.Jutsus:GetChildren()) do
	if not v:IsA("ModuleScript") then
		v:Destroy()
	end
end

for i,v in pairs(game.ServerStorage.Tools:GetDescendants()) do
	if v:IsA("Tool") and v.Parent:IsA("Folder") then
		v.Parent = game.ServerStorage.Tools
	end
end

for i,v in pairs(game.ServerStorage.Tools:GetChildren()) do
	if not v:IsA("Tool") then
		v:Destroy()
	end
end

local Players = game:GetService("Players")

game:GetService('ServerStorage').FireSkill.Event:Connect(function(player, skill)
	--coroutine.wrap(require(game:GetService('ServerStorage').Jutsus[skill]).Jutsu)(player)
	task.spawn(function() 
		local m = require(game:GetService('ServerStorage').Jutsus[skill])
		m.Jutsu(player)
		m = nil
	end)
end)
--n
game:GetService('ServerStorage').DoFunction.Event:Connect(function(func, args)
	func(unpack(args))
end)