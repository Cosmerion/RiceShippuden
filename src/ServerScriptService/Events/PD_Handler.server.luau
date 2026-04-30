local Players = game:GetService('Players')
local RS = game:GetService('ReplicatedStorage')
local TeleportService = game:GetService("TeleportService")

local Players_Ingame = 0
local Default_Length = 600 -- 1030

local Defult_WaitTime = 3000 --5000 -- 10000
local WaitTime = Defult_WaitTime
local ISPDSERVER = false

local Participants = {}

local function pdRetry(placeID, TeleportCodeTings, ParticipantsTings, eh, TeleportDataTings, retryTime)
	local initFailed
	initFailed = TeleportService.TeleportInitFailed:Connect(function(teleportResult, errorMessage)
		print("Teleport Failed: "..teleportResult.Name)
		if Enum.TeleportResult.Failure or Enum.TeleportResult.Flooded then
			initFailed:Disconnect()

			delay(retryTime, function()
				print("Retry")
				TeleportService:TeleportToPrivateServer(game.PlaceId, TeleportCodeTings, Participants, nil, TeleportDataTings)
			end)
		end
	end)
	TeleportService:TeleportToPrivateServer(game.PlaceId, TeleportCodeTings, Participants, nil, TeleportDataTings)
end

local TogglePD = function(Val)

	if Val == true then
		warn('PD ON')

		if ISPDSERVER then
			WaitTime = Default_Length
		end

		if not ISPDSERVER then
			WaitTime = 2400
			for i, v in Players:GetPlayers() do
				task.spawn(function()
					if v then
						local Data = game:GetService('ServerStorage'):FindFirstChild('PlayerData'):FindFirstChild(v.Name)
						if Data then
							local Rank = Data.SkillPoints.Value + Data.SpentSkillPoints.Value
							if Rank >= 10 then
								local returned = game:GetService('ReplicatedStorage').Remotes.AutomatedPD:InvokeClient(v)
								if not returned then return end
								v:LoadCharacter()
								task.wait(.1)
								v:LoadCharacter()
								task.wait(5)
								v:WaitForChild('InCombat').Value = false
								Instance.new('ForceField',workspace.Alive:WaitForChild(v.Name,10))
								table.insert(Participants, v)
							end
						end
					end
				end)
			end
			WaitTime = 2400
			task.wait(25)
			WaitTime = 2400
			local TeleportCode = TeleportService:ReserveServer(game.PlaceId)
			print(TeleportCode)

			local TeleportData = {
				ReservedCode = TeleportCode,
				TeleportInfo = {
					Type = "PD"
				},
				FromMainMenu = true
			}
			print("Pre teleportservice")
			WaitTime = 2400
			pdRetry(game.PlaceId, TeleportCode, Participants, nil, TeleportData, 5)
			return
		end
	else
		task.spawn(function()
			for i, v in Players:GetPlayers() do
				task.spawn(function()
					if v then
						local Data = game:GetService('ServerStorage'):FindFirstChild('PlayerData'):FindFirstChild(v.Name)
						if Data then
							Data.Tokens.Value += 10
							Data.Wipes.Value += 4
						end
					end
				end)
			end
		end)
		task.wait(20)



		for i, v in Players:GetPlayers() do
			game:GetService('ServerScriptService').PDStuff.PD.Value = false
			task.spawn(function()
				v:LoadCharacter()
				task.wait(.1)
				v:LoadCharacter()
				task.wait(5)
				v:WaitForChild('InCombat').Value = false
				Instance.new('ForceField',workspace.Alive:WaitForChild(v.Name,10))
				TeleportService:Teleport(139659725668044, v)
			end)
		end

	end
	if ISPDSERVER then
		WaitTime = Default_Length
		game:GetService('ServerScriptService').PDStuff.PD.Value = Val
		task.delay(1,function()
			RS.Events.Notify:FireAllClients('PERMANENT DEATH EVENT',"Title")
			RS.Events.Notify:FireAllClients('A PERMANENT DEATH EVENT WILL BEGIN (DYING DURING THIS EVENT WILL RESULT IN ALL OF YOUR DATA BEING DELETED)',"Description")
		end)
	end
end

local UpdatePD = function()
	if game:GetService('ServerScriptService').PDStuff.PD.Value == true then
		game:GetService('ServerScriptService').PDStuff.PD.Value = false
		WaitTime = Defult_WaitTime
		return
	end
	if Players_Ingame >= 1 then
		if game:GetService('ServerScriptService').PDStuff.PD.Value == false then
			WaitTime = Default_Length
			RS.Events.Notify:FireAllClients('PERMANENT DEATH EVENT',"Title")
			RS.Events.Notify:FireAllClients('A PERMANENT DEATH EVENT WILL BEGIN IN 30 SECONDS (DYING DURING THIS EVENT WILL RESULT IN ALL OF YOUR DATA BEING DELETED)',"Description")
			task.wait(20)
			RS.Events.Notify:FireAllClients('PERMANENT DEATH EVENT',"Title")
			RS.Events.Notify:FireAllClients('A PERMANENT DEATH EVENT WILL BEGIN IN 10 SECONDS (DYING DURING THIS EVENT WILL RESULT IN ALL OF YOUR DATA BEING DELETED)',"Description")
			task.wait(10)
			TogglePD(true)
		end
	end
end

game.Players.PlayerAdded:connect(function(plr)

	local TeleportData = plr:GetJoinData().TeleportData

	if TeleportData and TeleportData.TeleportInfo.Type == "PD" then

		ISPDSERVER = true
		if game:GetService('ServerScriptService').PDStuff.PD.Value == false then
			TogglePD(true)
			task.delay(Default_Length,function()
				TogglePD(false)
			end)
		end
	end

end) 

local UpdatePlayerCount = function()
	Players_Ingame = 0
	for i,player in Players:GetPlayers() do
		Players_Ingame += 1
	end
end

Players.PlayerAdded:Connect(function(Plr)
	local Data = game:GetService('ServerStorage')["PlayerData"]:WaitForChild(Plr.Name,30)
	if not Data then UpdatePlayerCount() Plr:Kick("Your data had an issue loading please rejoin") return end
	--if game:GetService('ServerScriptService').PDStuff.PD.Value == true and Data.Rank.Value < 8 then Plr:Kick("A PD is active in this server and you're too low rank to join") end
	UpdatePlayerCount()
end)

Players.PlayerRemoving:Connect(UpdatePlayerCount)

local WL = {
	"divineglorybound",
	"Wetroxx2002",
	"akjfgha", --Bet Alt
	"louispoo", -- my main
	"adam10825f", -- my main
	"joketry3" -- Prez
}

RS:WaitForChild('PDHANDLEREMOTE').OnServerEvent:Connect(function(plr,val)
	if table.find(WL,plr.Name) then
		game:GetService('ServerScriptService').PDStuff.PD.Value = val
	end
end)


repeat 
	if not ISPDSERVER then
		UpdatePD()

		task.wait(15)

		task.wait(WaitTime)
	end
	task.wait(3)
until nil