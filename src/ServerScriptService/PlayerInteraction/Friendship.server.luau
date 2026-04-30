local webHook = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
local webhookUrl= ""
function createTable(decoded, key)
	local str1 = "ID1".. key
	local str2 = "ID2" .. key
	local str3 = "ID3" .. key

	decoded[str1] = decoded[str1] and decoded[str1] + 1 or 1
	decoded[str2] = tick()
	--print("A:", decoded[str1], "B:", decoded[str2])
end

function resetTable(decoded, key)
	decoded["ID1" .. key] = nil
	decoded["ID2" .. key] = nil
	decoded["ID3" .. key] = nil
end

local weekTime = game.PlaceId == 12426780027 and 60 or 604800
local quarterHalfADay = game.PlaceId == 12426780027 and 30 or 43200

local prints = {}
local maxRange = 50

local person


while wait(1) do

	coroutine.wrap(function()
		for _, single in next, workspace.Alive:GetChildren() do

			local datafolder = game.ServerStorage.PlayerData:FindFirstChild(single.Name)
			local root = not single:FindFirstChildOfClass("ForceField") and single:FindFirstChild("HumanoidRootPart")
			if single and datafolder and datafolder:FindFirstChild("Associates") and root and not game.CollectionService:HasTag(datafolder, "NPC") then

				local association = game.HttpService:JSONDecode(datafolder.Associates.Value) or {}

				for key, stored in next, association do
					local id = tonumber(string.sub(key, 4, #key))

					local friendName = id
					pcall(function()
						local a = type(id) == "number" and game.Players:GetNameFromUserIdAsync(id)
						if a then
							friendName = a
						else
							friendName = id
						end
					end)

					local plr = game.Players:FindFirstChild(single.Name)
					if plr and plr.UserId == id then
						print('Own player?')
						association[key] = nil
					end
					if not plr.Character.Effects:FindFirstChild("InMission")  then return end
					if not plr.Character.Effects:FindFirstChild("Combat") then return end

					if association[key] then
						if string.sub(key, 1, 3) == "ID2" then
							local lastMeeting = tick() - stored
							if lastMeeting >= weekTime then
								local msg = friendName .. " hasn't met " .. single.Name .. " for a week or more and have broken up!"
								coroutine.wrap(webHook:Send(webhookUrl, msg, "Breakup Webhook"))
								print("RESET!")
								resetTable(association, id)
							end
						elseif string.sub(key, 1, 3) == "ID1" then
							local isInMission = false			
							--while not isInMission do 
							--	wait(1)
							--	if plr.Character.Effects:FindFirstChild("InMission") then						
							--		isInMission = true			
							--end		

							--if isInMission then
							--print(isInMission)
							if stored + 1 >= quarterHalfADay and not association["ID3" .. id] then
								association["ID3" .. id] = true
								local msg = friendName .. " has become best friends with " .. single.Name.."."
								coroutine.wrap(webHook:Send(webhookUrl, msg, "Best Friends Webhook"))
								print('friends')
							end	
							--	end
							--end
						end
					end
				end

				for _,other in next,workspace.Alive:GetChildren() do
					if other.Name ~= single.Name then
						local datafolder2 = game.ServerStorage.PlayerData:FindFirstChild(other.Name)
						local eRoot = other:FindFirstChildOfClass("ForceField") and other:FindFirstChild("HumanoidRootPart") or nil
						local inRange = eRoot and (eRoot.Position - root.Position).magnitude < maxRange
						local userId = game.Players:FindFirstChild(other.Name) and game.Players[other.Name].UserId
						local vil2 = datafolder2 and datafolder2:FindFirstChild("Village")
						local vil = datafolder:FindFirstChild("Village")
						if vil and vil2 then
							local inVillage = datafolder2 and datafolder2.Village.Value == datafolder.Village.Value

							if inVillage and datafolder2:FindFirstChild("Associates") and inRange and userId ~= nil then
								local friendName = type(userId) == "number" and game.Players:GetNameFromUserIdAsync(userId) or userId
								createTable(association, userId)
							end
						end
					end
				end
				if datafolder:FindFirstChild("Associates") then
					datafolder.Associates.Value = game.HttpService:JSONEncode(association)
				end
			end
		end
	end)()
end