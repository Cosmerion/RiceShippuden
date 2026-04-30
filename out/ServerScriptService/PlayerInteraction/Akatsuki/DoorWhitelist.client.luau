local UIS = game:GetService("UserInputService")
local gui = script.Parent
local toggled = false

task.spawn(function()
	local part = workspace.Map:WaitForChild("Akatsuki 1")
	part.CanCollide = false

	local part2 = workspace.Map:WaitForChild("Akatsuki 2")
	part2.CanCollide = false

	local part3 = workspace.Map:WaitForChild("Akatsuki 3")
	part3.CanCollide = false
end)

