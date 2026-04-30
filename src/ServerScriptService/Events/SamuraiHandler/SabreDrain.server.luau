wait()
local Char = script.Parent
local Player = game.Players:GetPlayerFromCharacter(Char)
local MainModule = require(game.ServerScriptService.MainModule)
local Chakra = Player:WaitForChild("Chakra")
function OFF()
if Player.Character:FindFirstChild("SamuraiSabre") then
			spawn(function()
			wait(.25)
		Player.Character:FindFirstChild("SamuraiSabre"):Destroy()
		local x = Player.Character:FindFirstChild("Katana")
		x.Union.TurnOff:Play()
		if x.Union.Hum.IsPlaying then
			x.Union.Hum:Stop()
		end
		if x then
			x.Union.Sabre.Chakra.Enabled = false
			x.Union.Trail.Color = ColorSequence.new(Color3.fromRGB(255, 255, 255))
		end
		local x = Player.Backpack:FindFirstChild("Katana")
		if x then
			x.Union.Sabre.Chakra.Enabled = false
			x.Union.Trail.Color = ColorSequence.new(Color3.fromRGB(255, 255, 255))
		end
	wait(1)
	script:Destroy()
		end)
		end
end
while true do wait(1)
	if Player.Character:FindFirstChild("SamuraiSabre") then
		Chakra.Value = Chakra.Value - 1
	end
	if Chakra.Value <= 0 then
		OFF()
	break end
end
