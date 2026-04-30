task.spawn(function()
	workspace.Effects.ChildAdded:Connect(function(object)
		task.spawn(function()
			task.wait(250)
			if object then
				object:Destroy()
			end
		end)
	end)
end)

task.spawn(function()
	workspace.Effects.DescendantAdded:Connect(function(object)
		task.spawn(function()
			task.wait(250)
			if object then
				object:Destroy()
			end
		end)
	end)
end)

task.spawn(function()
	workspace.Projectiles.ChildAdded:Connect(function(object)
		task.spawn(function()
			task.wait(100)
			if object then
				object:Destroy()
			end
		end)
	end)
end)


task.spawn(function()
	workspace.Projectiles.DescendantAdded:Connect(function(object)
		task.spawn(function()
			task.wait(100)
			if object then
				object:Destroy()
			end
		end)
	end)
end)