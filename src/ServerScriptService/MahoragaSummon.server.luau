_G.Megumi = "z"
_G.Megumi = "xshadowmarkerx"
_G.Mahoraga = "c"

local IsPossessed = false

local SelectedSpawn = workspace["ShikigamiSpawn"].Spawns:GetChildren()[math.random(1, #workspace["ShikigamiSpawn"].Spawns:GetChildren())]

game.Players.PlayerAdded:Connect(function(Player)
	Player.CharacterAdded:Connect(function(Character)
		if _G.Mahoraga == Player.Name then
			local HumanoidRootPart = Character:WaitForChild("HumanoidRootPart")

			SelectedSpawn = workspace["ShikigamiSpawn"].Spawns:GetChildren()[math.random(1, #workspace["ShikigamiSpawn"].Spawns:GetChildren())]

			if not IsPossessed then
				Character:PivotTo(SelectedSpawn.CFrame)
			end
		end
	end)
end)

local RemoteEvent = game.ReplicatedStorage.MahoragaSummon

local Connections = {}

local LastKnownSukunaPositionAfterPossess = nil

RemoteEvent.OnServerEvent:Connect(function(Player)
	if game.Players:FindFirstChild(_G.Megumi) == nil then return end

	if _G.Megumi == Player.Name then
		local VesselPlayer = game.Players:FindFirstChild(_G.Mahoraga)
		local SukunaPlayer = Player

		local VesselCharacter = VesselPlayer.Character or VesselPlayer.CharacterAdded:Wait()
		local SukunaCharacter = SukunaPlayer.Character or SukunaPlayer.CharacterAdded:Wait()

		if IsPossessed then	
			


			for _, Connection in pairs(Connections) do
				Connection:Disconnect()
			end

			Connections = {}

			IsPossessed = false

		else
			SukunaCharacter:PivotTo(VesselCharacter.PrimaryPart.CFrame)


			Connections["VesselReloaded"] = VesselPlayer.CharacterAdded:Connect(function()
				VesselCharacter = VesselPlayer.Character or VesselPlayer.CharacterAdded:Wait()



				RemoteEvent:FireClient(VesselPlayer, SukunaPlayer)
			end)

			Connections["SukunaDied"] = SukunaPlayer.CharacterRemoving:Connect(function(Character)
				LastKnownSukunaPositionAfterPossess = Character.HumanoidRootPart.Position
			end)

			Connections["SukunaReloaded"] = SukunaPlayer.CharacterAdded:Connect(function()
				SukunaCharacter = SukunaPlayer.Character or SukunaPlayer.CharacterAdded:Wait()



				RemoteEvent:FireClient(VesselPlayer, SukunaPlayer)	
			end)

			RemoteEvent:FireClient(VesselPlayer, SukunaPlayer)	
			IsPossessed = true
		end	
	end
end)