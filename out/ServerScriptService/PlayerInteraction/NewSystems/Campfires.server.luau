for a,b in pairs(workspace.Campfires:GetChildren()) do
	if string.match(b.Name,"CAMPFIRE") then
		for i,v in pairs(b:GetChildren()) do
			if v:IsA("ProximityPrompt") then
				v.Triggered:Connect(function(player)
					local Character = player.Character
					local PlayerGui = player.PlayerGui
					local Humanoid = Character.Humanoid
					local sitAnim = Humanoid:LoadAnimation(Character.Anims.Sit)
					local isOnCampFire = false
					if Humanoid.MoveDirection.Magnitude <= 0 and isOnCampFire == false then
						isOnCampFire = true
						sitAnim:Play()
						Humanoid.AutoRotate = false
						
						local stun = Instance.new("BoolValue", Character.Effects)
						stun.Name = "Stunnedd"
						
						if PlayerGui.Talents.Enabled == false then
							PlayerGui.Talents.Enabled = true
						end
						
						task.spawn(function()
							repeat wait(0.65)
								if Humanoid.Health < Humanoid.MaxHealth then
									Humanoid.Health = Humanoid.Health + Humanoid.MaxHealth / 75
								end
							until not isOnCampFire
						end)
						
						repeat wait() until Humanoid.MoveDirection.Magnitude > 0 or Character.Effects:FindFirstChild("Stunned") ~= nil
						
						if PlayerGui.Talents.Enabled == true then
							PlayerGui.Talents.Enabled = false
						end
						
						stun:Destroy()
						sitAnim:Stop()
						isOnCampFire = false
						Humanoid.AutoRotate = true
					else
						return
					end
				end)
			end
		end
	end
end