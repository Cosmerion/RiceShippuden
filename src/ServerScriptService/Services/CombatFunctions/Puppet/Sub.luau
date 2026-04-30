local shared = require(game.ReplicatedStorage.Shared)
function sub(playerOrCharacter)
	
	local character
	if playerOrCharacter:IsA("Player") then
		character = playerOrCharacter.Character
	else
		character = playerOrCharacter
	end
	local effects = character.Effects
	
	if effects:FindFirstChild("SubCD") then
		return
	end
	
	local val = Instance.new("BoolValue",effects)
	val.Name = "Sub"
	game.Debris:AddItem(val, 0.5)
	
	local val = Instance.new("BoolValue",effects)
	val.Name = "SubCD"
	game.Debris:AddItem(val, 6) --8
	
	local d = Instance.new("BoolValue",effects)
	d.Name = "Dodge"
	game.Debris:AddItem(d, 0.2)
	
	local de = Instance.new("BoolValue",effects)
	de.Name = "JutsuDodge"
	game.Debris:AddItem(de, 0.5)
	
	if character.HumanoidRootPart:FindFirstChild("AirComboVel") then
		--character.HumanoidRootPart:FindFirstChild("AirComboVel"):Destroy()
	end
	if effects:FindFirstChild("AirCombo") then
		--effects:FindFirstChild("AirCombo"):Destroy()
	end
	if effects:FindFirstChild("KnockedUp") then
		--effects:FindFirstChild("KnockedUp"):Destroy()
	end
	
end

return sub