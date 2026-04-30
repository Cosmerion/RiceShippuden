local module = {}
-- ok just gonna do this :3

local serverFunctions = require(game.ServerScriptService.Functions)
local webHook = require(game.ServerScriptService.Services.WebhookService)
local wipeUrl = "https://discord.com/api/webhooks/1486355189358399701/k_qae_k_gNB_jS0S6AkkJrLKsbrcBUIgBIQxEj1VQoA3ks4HKzq4dfDTMjK3s0Lq60M9"
local dojutsuUrl = "https://discord.com/api/webhooks/1486355189358399701/k_qae_k_gNB_jS0S6AkkJrLKsbrcBUIgBIQxEj1VQoA3ks4HKzq4dfDTMjK3s0Lq60M9"

function resetTable(decoded, key)
	decoded["ID1" .. key] = nil
	decoded["ID2" .. key] = nil
	decoded["ID3" .. key] = nil
end

local quarterHalfADay = game.PlaceId == 12426780027 and 30 or 43200
module.Wipe = function(player, giveEyes)
	if giveEyes then
		local success, msg = pcall(function()
			for i, v in pairs(game.Players:GetPlayers()) do
				local playera = v
				if playera ~= player then 
					local character = playera.Character
					if character and character:FindFirstChild("HumanoidRootPart") then 
						if player.Character and player.Character:FindFirstChild("HumanoidRootPart") and (player.Character.HumanoidRootPart.Position-character.HumanoidRootPart.Position).Magnitude < 125 then
							local effects = character:FindFirstChild("Effects")
							if effects then
								local mangekyo, sharingan, ketsuryugan, isCloseFriend = nil
								local toChange = {}

								local asStat = serverFunctions.GetStat(playera,"Associates")
								if asStat then
									local userId = player.UserId
									asStat = game.HttpService:JSONDecode(asStat.Value) or {}
									local timeTog = asStat["ID1" .. player.UserId]

									if timeTog and timeTog >= quarterHalfADay and player.UserId ~= playera.UserId then -- 6 hours!
										print("close friend")
										isCloseFriend =true
									end
								end
								
								local clan = serverFunctions.GetStat(playera, "Clan")
						--		local rank = serverFunctions.GetStat(playera, "Rank")
								local function processEye(side)
									local eyeType = serverFunctions.GetStat(playera,side.."EyeType")
									local eyeOwner = serverFunctions.GetStat(playera,side.. "EyeOwner")
									local stolen = eyeOwner.Value ~= playera.UserId
									if (eyeType) and (eyeOwner) and (not stolen) then
										if eyeType.Value == "UnawakenedSharingan" and clan.Value == "Uchiha" then
											sharingan = true
											table.insert(toChange,{ToChange = eyeType, ChangeTo = "1TomoeSharingan"})

											local message = playera.Name.." awakened their "..side.." Sharingan as a result of witnessing the wipe of "..player.Name.."."
											webHook:Send(dojutsuUrl, message, "Dojutsu Webhook")
										elseif eyeType.Value == "UnawakenedKetsuryugan" and clan.Value == "Chinoike" then
											ketsuryugan = true
											table.insert(toChange,{ToChange = eyeType, ChangeTo = "Ketsuryugan"})

											local message = playera.Name.." awakened their "..side.." Ketsuryugan as a result of witnessing the wipe of "..player.Name.."."
											webHook:Send(dojutsuUrl, message, "Dojutsu Webhook")
										elseif eyeType.Value == "3TomoeSharingan" and isCloseFriend and clan.Value == "Uchiha" then -- Mind Loss
											mangekyo = true;
											table.insert(toChange, {ToChange = eyeType, ChangeTo = "NormalMS"})

											local beginning = playera.Name.." awakened their " .. side
											local message = beginning .. " Mangekyo Sharingan as a result of witnessing the wipe of "..player.Name.."."
											webHook:Send(dojutsuUrl, message, "Dojutsu Webhook")
										end
									end
								end

								processEye("Left")
								processEye("Right")

								if sharingan then
									spawn(function()
										local sharinganTool = playera.Backpack:WaitForChild("Sharingan",3)
										if sharinganTool then
											local forcedVal = Instance.new("Folder")
											forcedVal.Name = "ForcedSharingan"
											forcedVal.Parent = effects
											game:GetService("Debris"):AddItem(forcedVal,60)
											wait(.1)
											sharinganTool.State.Value = true
											require(game.ServerStorage.Jutsus.Sharingan).Jutsu(playera,true)
										end
									end)
								end
								if mangekyo then
									spawn(function()
										local msTool = playera.Backpack:WaitForChild("Mangekyo Sharingan",3)
										if msTool then
											local forcedVal = Instance.new("Folder")
											forcedVal.Name = "ForcedSharingan"
											forcedVal.Parent = effects
											game:GetService("Debris"):AddItem(forcedVal,60)
											wait(0.1)
											msTool.State.Value = true
											require(game.ServerStorage.Jutsus["Mangekyo Sharingan"]).Jutsu(playera,true)
										end
									end)
								end
								if ketsuryugan then
									spawn(function()
										local ketsuryuganTool = playera.Backpack:WaitForChild("Ketsuryugan",3)
										if ketsuryuganTool then
											local forcedVal = Instance.new("Folder")
											forcedVal.Name = "ForcedKetsuryugan"
											forcedVal.Parent = effects
											game:GetService("Debris"):AddItem(forcedVal,60)
											wait(.1)
											ketsuryuganTool.State.Value = true
											require(game.ServerStorage.Jutsus.Ketsuryugan).Jutsu(playera,true)
										end
									end)
								end
								for i,v in pairs(toChange) do
									v.ToChange.Value = v.ChangeTo
								end
							end
						end
					end
				end
			end
		end)
		if not success then
			print("Error with wiping: " .. msg)
		end
	end
	webHook:Send(wipeUrl, player.Name.." has been wiped.", "Wipe Webhook")

--[[spawn(function()
		if player.Character then
			local p = Instance.new("Part",workspace.Projectiles)
			p.CanCollide = false
			p.Anchored = true
			p.Transparency = 1
			p.CFrame = player.Character.Head.CFrame
			--local s = game.ServerStorage.Assets.Wiped:Clone()
			--s.Parent = p
			--s:Play()
			game.Debris:AddItem(p,35)
		end
	end)]]

	local dataFolder = game.ServerStorage.PlayerData:FindFirstChild(player.Name)
	if dataFolder:FindFirstChild("Currency") then
		dataFolder.Currency.Value = 0
	end
	local newDataGen = game.ServerScriptService.DataStore.Handler.GetNewData:Invoke(player)
	newDataGen:WaitForChild("Name",5)
	if newDataGen:FindFirstChild("Name") then
		newDataGen:FindFirstChild("Name").Value = "Not Chosen"
	end
	newDataGen.Gender.Value = "Not Chosen"
	for i,v in pairs(dataFolder:GetChildren()) do
		if v:IsA("Folder") and v.Name ~= "Hotbar" then
			for i,v in pairs(v:GetChildren()) do
				v:Destroy()
			end
		end
	end
	for i,v in pairs(newDataGen:GetChildren()) do
		pcall(function()
			local equivalentVal = dataFolder:FindFirstChild(v.Name)
			if equivalentVal then
				if v:IsA("Folder") then
					if v.Name == "Hotbar" then
						for i,v in pairs(v:GetChildren()) do
							local nEquivalentVal = equivalentVal:FindFirstChild(v.Name)
							if nEquivalentVal then
								nEquivalentVal.Value = v.Value
							end
						end
					else
						for i,v in pairs(v:GetChildren()) do
							v.Parent = equivalentVal
						end
					end

				else
					equivalentVal.Value = v.Value
				end
			end
		end)
	end

	_G.UpdateFamily(player)
end

return module

