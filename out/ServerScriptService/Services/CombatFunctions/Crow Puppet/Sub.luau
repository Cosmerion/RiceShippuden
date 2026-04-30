local shared = require(game.ReplicatedStorage.Shared)
local Remote = game:GetService("ReplicatedStorage"):WaitForChild("Remotes"):FindFirstChild("JutsuFX")


function sub(playerOrCharacter)
	
	local character
	if playerOrCharacter:IsA("Player") then
		character = playerOrCharacter.Character
	else
		character = playerOrCharacter
	end
	local effects = character.Effects
	
	if playerOrCharacter.Name == "iElek" then
		Remote:FireAllClients(character, "SpideySense")

	end
	if effects:FindFirstChild("SubCD") or effects:FindFirstChild("Gripping") or effects:FindFirstChild("ChakraSealed") or effects:FindFirstChild("Executable") then
		return
	end
	
	local dodgetime = 0.25
	if effects:FindFirstChild("UchihaReflex") then
		dodgetime = 0.5
	end
	local jutsudodge = 0.5
	if effects:FindFirstChild("UchihaReflex") then
		jutsudodge = 1
	end
	local val = Instance.new("BoolValue",effects)
	val.Name = "Sub"
	game.Debris:AddItem(val, 0.5) 
	
	local val = Instance.new("BoolValue",effects)
	val.Name = "SubCD"
	game.Debris:AddItem(val, 6)
	
	local d = Instance.new("BoolValue",effects)
	d.Name = "Dodge"
	game.Debris:AddItem(d, dodgetime) --0.25
	
	local de = Instance.new("BoolValue",effects)
	de.Name = "JutsuDodge"
	game.Debris:AddItem(de, jutsudodge) --.05
	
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