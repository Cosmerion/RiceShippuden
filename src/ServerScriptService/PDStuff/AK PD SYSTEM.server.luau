local hook = "https://discord.com/api/webhooks/1487080784962785401/wkjzwUkabZalLVdOEYY7gjf8EiV71uNT_e2EIA24Uf_lundIXgUunZdjVJLgYRcnc2js"

local webhhok = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
local Players = game:GetService("Players")
local Rank_Requirements = 6
local val = game.ReplicatedStorage.laala
local wiped = {}

local w = require(game.ServerScriptService.Services.WIPE)

function StartPD()
	if script.Parent.PD.Value == false then return end
	script.Parent.PD.Value = true
	val.Value = true
	for _,player in ipairs(game.Players:GetPlayers()) do

		

		player.Character:WaitForChild("Humanoid").Died:Connect(function()
			coroutine.wrap(webhhok.Send)(hook,player.Name.."Has Wiped")
			w.Wipe(player)
			player:Kick("WIPED")
		end)





		spawn(function()
			repeat
				task.wait(1)

				if not player:FindFirstChild("CanBeWiped") then
					local t = Instance.new("BoolValue")
					t.Name = "CanBeWiped"
					t.Parent = player
				end

			until script.Parent.PD.Value == false

		end)
		val.Value = true
		game.ServerScriptService.PDStuff.PD.Value = true

	end
end





-- TURN OF PD
local vv = script.Parent.PD
vv:GetPropertyChangedSignal("Value"):Connect(function()


	if vv.Value == true then
		StartPD()

	end

	if vv.Value == false then
		val.Value = false
		spawn(function()
			for _,player in ipairs(game.Players:GetPlayers()) do
				if player:FindFirstChild("CanBeWiped") then
					player:FindFirstChild("CanBeWiped"):Destroy()
				elseif player.Effects:FindFirstChild("InCombat") then
					player.Effects:FindFirstChild("InCombat"):Destroy()
					
				
				end

			end
		end)
	end
end)

Players.PlayerAdded:Connect(function(player)

	if script.Parent.PD.Value == true then
		local character = player.Character or player.CharacterAdded:wait()
		local Stats

		if player then
			Stats = game.ServerStorage.PlayerData:WaitForChild(player.Name,60)
		elseif character:FindFirstChild("Stats") then
			Stats = character.Stats
		else
			error("Stat folder not found")
		end

		if Stats.Rank.Value <= 5 then
			player:Kick("too low rank!")
		end







	end
end)
