_G.byakurange = 0
_G.pulserange = 0
_G.ketsurange = 0
_G.sharange = 0
_G.shatomoe = 1

function _G.CheckVil(p1Village, p2, p2Village)
	if p1Village == "Akatsuki" or p1Village == "Sound" or p1Village == "Rogue" then
		return
	end
	return game:GetService("HttpService"):JSONDecode(game.ReplicatedStorage.EconomyInfo.Villages[p1Village]:WaitForChild(p2).Value)[p2Village]
end

local shared = require(game.ReplicatedStorage.Shared)
local player = game.Players.LocalPlayer

local u1 = 0
game:GetService("RunService").RenderStepped:connect(function()
	local Character = game.Players.LocalPlayer.Character
	if tick() - u1 >= 0.1 then
		u1 = tick()
		if Character and Character:FindFirstChild("Humanoid") then
			if _G.byakurange > 0 or _G.pulserange > 0 then
				Character.Humanoid.NameOcclusion = Enum.NameOcclusion.NoOcclusion
			else
				Character.Humanoid.NameOcclusion = Enum.NameOcclusion.OccludeAll
			end
		end
		for i, v in pairs(workspace.Alive:GetChildren()) do
			if Character and v ~= Character and v:FindFirstChild("HumanoidRootPart") and v:FindFirstChild("Head") and v:FindFirstChild("Humanoid") and v:FindFirstChild("Effects") and v:FindFirstChild("Effects"):FindFirstChild("Chakra") and not v:FindFirstChild("Effects"):FindFirstChild("ShadowClone") then
				if _G.showoutlines and (workspace.CurrentCamera.CFrame.Position - v.HumanoidRootPart.Position).magnitude <= 100 and game.Players:GetPlayerFromCharacter(v) then
					local eVillage = v:GetAttribute("Village")
					if v.Effects:FindFirstChild("Transformed") and typeof(v.Effects:FindFirstChild("Transformed").Value) == "string" then
						eVillage = v.Effects:FindFirstChild("Transformed").Value
					end
					local myVillage = Character:GetAttribute("Village")
					local allies = false
					if myVillage == eVillage or _G.CheckVil(myVillage, "Allies", eVillage) then
						allies = true
					end
					local v7 
					if v:FindFirstChild("outlinehighlight") then
						v7 = v:FindFirstChild("outlinehighlight")
					else
						v7 = Instance.new("Highlight")
						v7.Name = "outlinehighlight"
						v7.Adornee = v
						v7.Parent = v
					end
					if allies then
						v7.OutlineColor = Color3.fromRGB(0, 170, 255)
					else
						v7.OutlineColor = Color3.new(1, 0, 0)
					end
					v7.OutlineTransparency = 0.5
					v7.FillTransparency = 1
					v7.DepthMode = Enum.HighlightDepthMode.Occluded
				elseif v:FindFirstChild("outlinehighlight") then
					v:FindFirstChild("outlinehighlight"):Destroy()
				end
				local Invisible = false
				local RaycastingParams = RaycastParams.new()
				RaycastingParams.FilterType = Enum.RaycastFilterType.Exclude
				local AliveFolder = workspace.Alive:GetChildren()
				table.remove(AliveFolder, table.find(AliveFolder, v))
				RaycastingParams.FilterDescendantsInstances = { Character, workspace:FindFirstChild("Projectiles"), workspace:FindFirstChild("Missions"), table.unpack(AliveFolder) }
				RaycastingParams.IgnoreWater = true
				local v11 = workspace:Raycast(workspace.CurrentCamera.CFrame.Position, CFrame.new(workspace.CurrentCamera.CFrame.Position, v.HumanoidRootPart.Position).lookVector * 5000, RaycastingParams)
				local v12 = false
				if v11 and v11.Instance and v11.Instance:IsDescendantOf(v) then
					v12 = true
				end
				local InvisException = v.Effects:FindFirstChild("InvisException")
				local InvisException2 = v.Effects:FindFirstChild("InvisException2")
				if v.Effects:FindFirstChild("Invis") then
					Invisible = true
				elseif InvisException and InvisException.Value ~= Character and (not Character:FindFirstChild("Effects") or Character:FindFirstChild("Effects") and InvisException.Parent ~= Character:FindFirstChild("Effects")) then
					Invisible = true
				elseif InvisException2 and InvisException2.Value == Character then
					Invisible = true
				end
				local ChakraSealed = false
				if v.Effects:FindFirstChild("ChakraSealed") then
					ChakraSealed = true
				end
				local HideName = v.Effects:FindFirstChild("HideName") or v.Effects:FindFirstChild("Hidden")
				local MaxValue = v.Effects:FindFirstChild("Chakra").MaxValue
				local Value = v.Effects:FindFirstChild("Chakra").Value
				if _G.pulserange > 0 and not Invisible and Character:FindFirstChild("HumanoidRootPart") and (v.HumanoidRootPart.Position - Character.HumanoidRootPart.Position).magnitude <= _G.pulserange and not v.Effects:FindFirstChild("SensoryJammed") then
					v.Humanoid.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.Subject
					v.Humanoid.HealthDisplayDistance = 0
					if not HideName then
						v.Humanoid.NameDisplayDistance = _G.pulserange
					end
					v.Humanoid.NameOcclusion = Enum.NameOcclusion.NoOcclusion
					v.Humanoid.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOff
					if not v:FindFirstChild("sensehighlight") then
						script.sensehighlight:Clone().Parent = v
					end
				elseif _G.sharange > 0 and not Invisible and Character:FindFirstChild("HumanoidRootPart") and (v.HumanoidRootPart.Position - Character.HumanoidRootPart.Position).magnitude <= _G.sharange and not v.Effects:FindFirstChild("SensoryJammed") then
					v.Humanoid.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.Subject
					v.Humanoid.HealthDisplayDistance = _G.sharange
					v.Humanoid.NameDisplayDistance = _G.sharange
					v.Humanoid.NameOcclusion = Enum.NameOcclusion.OccludeAll
					if _G.shatomoe > 1 then
						v.Humanoid.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOn
					else
						v.Humanoid.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOff
					end
					if v12 and _G.shatomoe > 1 then
						if not v.Head:FindFirstChild("Copy") then
							local Copy = script.Copy:Clone()
							if v:FindFirstChildOfClass("Tool") then
								local Tool = v:FindFirstChildOfClass("Tool")
								if Tool:FindFirstChild("Stats") and not Tool:FindFirstChild("Wep") then
									if not Tool.Stats:FindFirstChild("NoCopy") then
										Copy.Enabled = true
										Copy.JutsuName.Text = Tool.Name
									else
										Copy.Enabled = false
										Copy.JutsuName.Text = ""
									end
								else
									Copy.Enabled = false
								end
							else
								Copy.Enabled = false
							end
							Copy.Parent = v.Head
						else
							local Copy = v.Head:FindFirstChild("Copy")
							if v:FindFirstChildOfClass("Tool") then
								local Tool = v:FindFirstChildOfClass("Tool")
								if Tool:FindFirstChild("Stats") and not Tool:FindFirstChild("Wep") then
									if not Tool.Stats:FindFirstChild("NoCopy") then
										Copy.Enabled = true
										Copy.JutsuName.Text = Tool.Name
									else
										Copy.Enabled = false
										Copy.JutsuName.Text = ""
									end
								else
									Copy.Enabled = false
								end
							else
								Copy.Enabled = false
							end
						end
					elseif v.Head:FindFirstChild("Copy") then
						v.Head:FindFirstChild("Copy"):Destroy()
					end
					if v12 and _G.shatomoe > 2 then
						if not v.HumanoidRootPart:FindFirstChild("SenseChakra") then
							local SenseChakra = script.SenseChakra:Clone()
							if ChakraSealed then
								SenseChakra.Back.Front.BackgroundColor3 = Color3.fromRGB(255, 255, 255)
							else
								SenseChakra.Back.Front.BackgroundColor3 = Color3.fromRGB(85, 255, 255)
							end
							SenseChakra.Back.Front.Size = UDim2.new(Value / MaxValue, 0, 1, 0)
							SenseChakra.Parent = v.HumanoidRootPart
						else
							local SenseChakra = v.HumanoidRootPart:FindFirstChild("SenseChakra")
							if ChakraSealed then
								SenseChakra.Back.Front.BackgroundColor3 = Color3.fromRGB(255, 255, 255)
							else
								SenseChakra.Back.Front.BackgroundColor3 = Color3.fromRGB(85, 255, 255)
							end
							SenseChakra.Back.Front.Size = UDim2.new(Value / MaxValue, 0, 1, 0)
						end
					elseif v.HumanoidRootPart:FindFirstChild("SenseChakra") then
						v.HumanoidRootPart:FindFirstChild("SenseChakra"):Destroy()
					end
				elseif _G.ketsurange > 0 and not Invisible and Character:FindFirstChild("HumanoidRootPart") and (v.HumanoidRootPart.Position - Character.HumanoidRootPart.Position).magnitude <= _G.ketsurange and not v.Effects:FindFirstChild("SensoryJammed") then
					v.Humanoid.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.Subject
					v.Humanoid.HealthDisplayDistance = _G.ketsurange
					v.Humanoid.NameDisplayDistance = _G.ketsurange
					v.Humanoid.NameOcclusion = Enum.NameOcclusion.OccludeAll
					v.Humanoid.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOn
				elseif _G.byakurange > 0 and not Invisible and Character:FindFirstChild("HumanoidRootPart") and (v.HumanoidRootPart.Position - Character.HumanoidRootPart.Position).magnitude <= _G.byakurange and not v.Effects:FindFirstChild("SensoryJammed") then
					v.Humanoid.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.Subject
					v.Humanoid.HealthDisplayDistance = _G.byakurange
					if not HideName then
						v.Humanoid.NameDisplayDistance = _G.byakurange
					end
					v.Humanoid.NameOcclusion = Enum.NameOcclusion.NoOcclusion
					v.Humanoid.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOn
					if v12 then
						if v:FindFirstChild("sensehighlight") then
							v:FindFirstChild("sensehighlight"):Destroy()
						end
					elseif not v:FindFirstChild("sensehighlight") then
						script.sensehighlight:Clone().Parent = v
					end
					if not v.HumanoidRootPart:FindFirstChild("SenseChakra") then
						local SenseChakra = script.SenseChakra:Clone()
						if ChakraSealed then
							SenseChakra.Back.Front.BackgroundColor3 = Color3.fromRGB(255, 255, 255)
						else
							SenseChakra.Back.Front.BackgroundColor3 = Color3.fromRGB(85, 255, 255)
						end
						SenseChakra.Back.Front.Size = UDim2.new(Value / MaxValue, 0, 1, 0)
						SenseChakra.Parent = v.HumanoidRootPart
					else
						local SenseChakra = v.HumanoidRootPart:FindFirstChild("SenseChakra")
						if ChakraSealed then
							SenseChakra.Back.Front.BackgroundColor3 = Color3.fromRGB(255, 255, 255)
						else
							SenseChakra.Back.Front.BackgroundColor3 = Color3.fromRGB(85, 255, 255)
						end
						SenseChakra.Back.Front.Size = UDim2.new(Value / MaxValue, 0, 1, 0)
					end
				else
					v.Humanoid.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.Subject
					v.Humanoid.HealthDisplayDistance = 35
					if v.Effects:FindFirstChild("SensoryJammed") then
						v.Humanoid.NameDisplayDistance = 0
					elseif not HideName then
						v.Humanoid.NameDisplayDistance = 35
					end
					v.Humanoid.NameOcclusion = Enum.NameOcclusion.OccludeAll
					v.Humanoid.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOff
					if v.HumanoidRootPart:FindFirstChild("SenseChakra") then
						v.HumanoidRootPart:FindFirstChild("SenseChakra"):Destroy()
					end
					if v:FindFirstChild("sensehighlight") then
						v:FindFirstChild("sensehighlight"):Destroy()
					end
					if v:FindFirstChild("Head") and v.Head:FindFirstChild("Copy") then
						v.Head:FindFirstChild("Copy"):Destroy()
					end
				end
			end
		end
	end
end)