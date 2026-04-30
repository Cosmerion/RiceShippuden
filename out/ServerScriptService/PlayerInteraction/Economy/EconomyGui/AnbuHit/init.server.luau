local tim = tick()
local villageInfo = script.Info
local user = script.User.Value
local subjected = script.Op.Value
local name = game.PlaceId == 16286079166 and "Test Place" or "Main Game"
local webHook = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
local anbuHitUrl = ""

local closing = false
game:BindToClose(function()
	closing = true
end)

while true do
	if tick() - tim > 600 then
        break
	end
								
	if villageInfo.AnbuHitStatus.Value == "Over" then
		break
	end
	
	if closing then
		break
	end
	
	if not game.Players:FindFirstChild(subjected) then -- not in game?
		villageInfo.AnbuHitStatus.Value = "Over"
		break
	end

    wait()
end

if closing then
	villageInfo.AnbuHitStatus.Value = ""

	local msg = "The ANBU Hunt for " .. subjected .. " started by " .. user .. " has failed due to the game being shutdown."
	webHook:Send(anbuHitUrl, msg, "Anbu Hits Webhook")	
elseif villageInfo.AnbuHitStatus.Value == "In Progress" then
	villageInfo.AnbuHitStatus.Value = ""
	-- BAD ECO

	local msg = "The ANBU Hunt for " .. subjected .. " started by " .. user .. " has failed as the victim has evaded the ANBU for over 10 minutes."
	webHook:Send(anbuHitUrl, msg, "Anbu Hits Webhook")
	
	spawn(function()
		game.CollectionService:RemoveTag(game.Players:FindFirstChild(subjected), "BeingHunted")
	end)
elseif villageInfo.AnbuHitStatus.Value == "Over" then
	villageInfo.AnbuHitStatus.Value = ""
	
	local msg = "The ANBU Hunt for " .. subjected .. " started by " .. user .. " has succeeded."
	webHook:Send(anbuHitUrl, msg, "Anbu Hits Webhook")
elseif villageInfo.AnbuHitStatus.Value == "Failed" then
	villageInfo.AnbuHitStatus.Value = ""
	
	local msg = "The ANBU Hunt for " .. subjected .. " started by " .. user .. " has failed due to luck."
    webHook:Send(anbuHitUrl, msg, "Anbu Hits Webhook")
end		

wait()
script:Destroy()