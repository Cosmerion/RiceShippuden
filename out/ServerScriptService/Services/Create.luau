local module = {}

function module:Create(name, delete, parent)
	local S = Instance.new("Folder")
	S.Name = name
	S.Parent = parent
	game:GetService("Debris"):AddItem(S, delete)
end

return module