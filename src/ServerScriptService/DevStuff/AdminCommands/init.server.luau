local AdminCommands = {}

local Players = game:GetService("Players")
local Teams = game:GetService("Teams")
local webHookModule = require(game.ServerScriptService.WebHookModule)

local Commands = require(script.Commands)

local VillageTable = {
	"Leaf",
	"Mist",
}

function firstToUpper(str)
	return (str:gsub("^%l", string.upper))
end

local function checkTableForMessage(message, tablee)
	for i = 1, #tablee do
		if string.match(message, "^" ..tablee[i]) then
			return true
		end
	end
	return false
end

local function getPlayerFromString(inputString)
	for _,v in pairs(Players:GetPlayers()) do
		if inputString:lower() == string.sub(v.Name:lower(),1,string.len(inputString)) then
			return v
		end
	end
end

local function getTeamFromString(inputString)
	for _,v in pairs(Teams:GetTeams()) do
		if inputString:lower() == string.sub(v.Name:lower(),1,string.len(inputString)) then
			return v
		end
	end
end

--[[Commands.play = function(plr, soundId, loop)
	if plr:GetRankInGroup(32748868) < 245 then return end
	if soundId == nil then return end
	if SoundService:FindFirstChild("AdminSound") then
		SoundService:FindFirstChild("AdminSound"):Destroy()
	end

	local adminSound = Instance.new("Sound")
	adminSound.Name = "AdminSound"
	adminSound.SoundId = "rbxassetid://" .. soundId
	if loop then
		adminSound.Looped = true
	else
		adminSound.Looped = false
	end
	adminSound.Parent = SoundService
	adminSound:Play()

end}]]

game.Players.PlayerAdded:Connect(function(player)
	game.ReplicatedStorage.AdminRemotes.AdminChatted.OnServerEvent:Connect(function(plr, msg)
	
		if plr ~= player then return end
		if string.sub(msg,1,2) == "/e" then
			msg = string.sub(msg,4)
			local args = {}
			args[2] = ""
			local splitString = msg:split(" ")
			for i = 1, #splitString do
				args[i] = splitString[i]
			end

			args[1] = string.lower(args[1])

			local tempTable = {}
			if args[2] == "me" then
				table.insert(tempTable,player)
			elseif args[2] == "all" then
				tempTable = Players:GetPlayers()
			elseif string.sub(args[2],1,1) == "%" then
				local splitter = args[2]:split(",")
				for i,v in pairs(splitter) do
					v = string.sub(v,2)
					if getTeamFromString(v) ~= nil then
						v = getTeamFromString(v)
						for _,p in pairs(v:GetPlayers()) do
							table.insert(tempTable, p)
						end
					end
				end
			elseif string.len(args[2]) > 0 and checkTableForMessage(args[2], VillageTable) then
				local splitter = args[2]:split(",")
				for i,v in pairs(splitter) do
					if table.find(VillageTable,v) then
						table.insert(tempTable,v)
					end
				end
			elseif string.len(args[2]) > 0 then
				local splitter = args[2]:split(",")
				for i,v in pairs(splitter) do
					print(getPlayerFromString(v))
					if getPlayerFromString(v) ~= nil then
						table.insert(tempTable,getPlayerFromString(v))
					end
				end
			end

			args[2] = nil --avoids any type of errors?
			args[2] = tempTable



			--Communication commands handling
			if args[1] == "sm" or args[1] == "m" or args[1] == "shutdown" or args[1] == "joinserver" then
				msg = string.sub(msg,string.len(args[1])+2)
				args[2] = msg
			elseif args[1] == "pm" then
				msg = string.sub(msg,4)
				local name = msg:split(" ")
				msg = string.sub(msg, string.len(name[1])+2)
				args[3] = msg
			elseif args[1] == "mm" then
				msg = string.sub(msg,4)
				local name = msg:split(" ")
				args[2] = name[1]
				msg = string.sub(msg, string.len(name[1])+2)
				args[3] = msg
			elseif args[1] == "csm" then
				msg = string.sub(msg,5)
				local name = msg:split(" ")
				args[2] = name[1]
				msg = string.sub(msg, string.len(name[1])+2)
				args[3] = msg
			elseif args[1] == "play" then
				msg = string.sub(msg,string.len(args[1])+2)
				local idLoop = msg:split(" ")
				args[2] = idLoop[1]
				if idLoop[2] == "loop" then
					args[3] = true
				else
					args[3] = false
				end
			elseif args[1] == "volume" or args[1] == "serverlock" or args[1] == "unserverlock" then
				msg = string.sub(msg,string.len(args[1])+2)
				args[2] = msg
			elseif args[1] == "tp" then
				args[3] = getPlayerFromString(args[3])
			elseif args[1] == "dropmoney" or args[1] == "rain" then
				msg = string.sub(msg,string.len(args[1])+2)
				args[2] = msg
			elseif args[1] == "ban" or args[1] == "unban" then
				msg = string.sub(msg,string.len(args[1])+2)
				args[2] = msg
			elseif args[1] == "time" or args[1] == "pitch" then
				msg = string.sub(msg,string.len(args[1])+2)
				args[2] = msg
			elseif args[1] == "screenshake" then
				msg = string.sub(msg,string.len(args[1])+2)
				local timme = msg:split(" ")
				args[2] = timme[1]
			elseif args[1] == "give"  then
				if args[4] then
					args[3] = args[3].. " " ..args[4]
				end

			end


			args[1] = firstToUpper(args[1])
			--print(args[1],args[2],args[3])

			if Commands[args[1]] then
				local result = Commands[args[1]](player,args[2],args[3])
				if result == true then
					webHookModule.fireWebhook(player,"command", args[1], args[2], args[3])
				end

			end
		end
	end)
end)

