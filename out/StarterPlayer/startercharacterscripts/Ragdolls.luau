local player = game.Players.LocalPlayer
local character = player.Character or player.CharacterAdded:Wait()
local effects = character:WaitForChild("Effects")
local hum = character:WaitForChild("Humanoid")

effects.ChildAdded:Connect(function(child)
	
	if child.Name == "Ragdolled" then
		
		hum:SetStateEnabled(Enum.HumanoidStateType.Ragdoll, true)
		hum:SetStateEnabled(Enum.HumanoidStateType.GettingUp, false)
		hum:ChangeState(Enum.HumanoidStateType.FallingDown)
		
		--print(hum:GetState())
		
		repeat wait()
			local state = hum:GetState()
			
			if state ~= Enum.HumanoidStateType.Seated then
				hum:ChangeState(Enum.HumanoidStateType.FallingDown)
			end
			
		until child.Parent ~= effects
		
		hum:SetStateEnabled(Enum.HumanoidStateType.Ragdoll, false)
		hum:SetStateEnabled(Enum.HumanoidStateType.GettingUp, true)
		hum:ChangeState(Enum.HumanoidStateType.GettingUp)
				
	end
	
end)