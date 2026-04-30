local workingCodes = {}
for a,b in pairs(workspace["Reverse Summoners"]:GetChildren()) do
	if string.match(b.Name,"Teleporter") then
		for i,v in pairs(b:FindFirstChild("HumanoidRootPart"):GetChildren()) do
			if v:IsA("ProximityPrompt") then
				v.Triggered:Connect(function(player)
					local Character = player.Character
					local PlayerGui = player.PlayerGui
					if PlayerGui:FindFirstChild("CodeUI") ~= nil or PlayerGui:FindFirstChild("CodeUI2") ~= nil then
						return
					end
					local ScreenGui = script.CodeUI:Clone()
					ScreenGui.Parent = PlayerGui
					
					local Frame = ScreenGui.Frame
					
					local numbersOfUI = {"1", "2", "3", "4", "5", "6"}
					local codeEntered = {}

					local function codeClicked(codeTextButton)
						codeTextButton.TextColor3 = Color3.fromRGB(85, 255, 127)
					end
					
					for i,v in pairs(Frame:GetChildren()) do
						if v:IsA("TextButton") and table.find(numbersOfUI, v.Name) then
							v.MouseButton1Down:Connect(function()
								codeClicked(v)
								table.insert(codeEntered,v.Name)
							end)
						end
					end
					
					Frame.TelportButton.MouseButton1Down:Connect(function()
						if table.find(workingCodes, table.concat(codeEntered)) then
							for i,v in pairs(workspace.Scrolls:GetDescendants()) do
								if v:IsA("StringValue") and v.Name == "CodeEntered" then
									if v.Value == table.concat(codeEntered) then
										v.Parent.ScrollUses.Value -= 1
										Character.HumanoidRootPart.CFrame = v.Parent.Part.CFrame
										local poof = script.Poof:Clone()
										poof.Parent = Character.HumanoidRootPart
										poof:Play()
										game:GetService("Debris"):AddItem(poof,3)
										if v.Parent.ScrollUses.Value <= 0 then
											v.Parent:Destroy()
											table.remove(workingCodes, table.find(codeEntered))
										end
									end
								end
							end
							ScreenGui:Destroy()
						else
							print("failedtofindcode!")
						end
					end)

					Frame.CloseButton.MouseButton1Down:Connect(function()
						ScreenGui:Destroy()
					end)
					
				end)
			end
		end
	end
end

game.ReplicatedStorage.FabRep.Remotes.action.OnServerEvent:Connect(function(LocalPlayer,event)
	local Character = LocalPlayer.Character
	local PlayerGui = LocalPlayer.PlayerGui
	if event == true then
		local ignore = {game.Workspace.Alive,game.Workspace.Projectiles}
		local ray = Ray.new(Character.HumanoidRootPart.CFrame.p,Character.HumanoidRootPart.CFrame.upVector * -5)
		local hit,pos = workspace:FindPartOnRayWithIgnoreList(ray, ignore)

		if hit then
			local Scroll = game.ReplicatedStorage.FabRep.ToReplicate.Scroll:Clone()
			Scroll.Parent = workspace.Scrolls
			Scroll.Name = LocalPlayer.Name.."'s Reverse Summoning Scroll"
			Scroll:PivotTo(CFrame.new(pos) * CFrame.new(0,0.6,0))
			local ProximityPrompt = Instance.new("ProximityPrompt", Scroll.Scroll1)
			ProximityPrompt.MaxActivationDistance = 10
			ProximityPrompt.HoldDuration = 10
			ProximityPrompt.KeyboardKeyCode = Enum.KeyCode.E
			ProximityPrompt.Name = "Destroy"
			ProximityPrompt.Exclusivity = "OnePerButton"
			ProximityPrompt.RequiresLineOfSight = false
			ProximityPrompt.ObjectText = "Reverse Summoning Scroll"
			ProximityPrompt.ActionText = "Destroy"
			
			local ScreenGui = script.CodeUI2:Clone()
			local Frame = ScreenGui.Frame
			ScreenGui.Parent = PlayerGui

			local numbersOfUI = {"1", "2", "3", "4", "5", "6"}
			local codeEntered = {}

			local function codeClicked(codeTextButton)
				codeTextButton.TextColor3 = Color3.fromRGB(85, 255, 127)
			end

			for i,v in pairs(Frame:GetChildren()) do
				if v:IsA("TextButton") and table.find(numbersOfUI, v.Name) then
					v.MouseButton1Down:Connect(function()
						codeClicked(v)
						table.insert(codeEntered,v.Name)
					end)
				end
			end
			
			ProximityPrompt.Triggered:Connect(function()
				Scroll:Destroy()
				table.remove(workingCodes, table.find(codeEntered))
			end)

			Frame.CreateButton.MouseButton1Down:Connect(function()
				if string.len(table.concat(codeEntered)) == 6 then
					local codeEnteredValue = Instance.new("StringValue", Scroll)
					codeEnteredValue.Name = "CodeEntered"
					codeEnteredValue.Value = table.concat(codeEntered)
					local ScrollUses = Instance.new("IntValue",Scroll)
					ScrollUses.Name = "ScrollUses"
					ScrollUses.Value = 8
					table.insert(workingCodes, table.concat(codeEntered))
					ScreenGui:Destroy()
				else
					print("codeisntlongenough!")
				end
			end)

			Frame.CloseButton.MouseButton1Down:Connect(function()
				ScreenGui:Destroy()
			end)
		else
			print("wasnothittinganything")
			return
		end
	end
end)