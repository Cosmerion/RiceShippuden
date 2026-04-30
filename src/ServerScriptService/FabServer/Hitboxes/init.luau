local module = {}


module.GetTouchingParts = function(part,char)
	local connected ; connected = part.Touched:Connect(function()end)
	local Touching = part:GetTouchingParts()
	local targets = {}
	local blacklisted = {}
	for _ , v in pairs(Touching) do
		if v.Parent:FindFirstChild("Humanoid") then
			local target = v.Parent
			if blacklisted[target] == nil and target ~= char then
				blacklisted[target] = true
				table.insert(targets,target)
			else
				
			end
		elseif v.Parent.Parent:FindFirstChild("Humanoid") then
			local target = v.Parent.Parent
			if blacklisted[target] == nil and target ~= char then
				blacklisted[target] = true
				table.insert(targets,target)
			else
				
			end
		end
	end
	connected:Disconnect()
	return targets
end

return module
