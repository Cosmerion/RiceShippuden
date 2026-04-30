local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")

local EmoteStuff = ReplicatedStorage:WaitForChild("emotestuff")
local RemoteEvent = EmoteStuff:FindFirstChild("emoteEvent")
local EmoteSong = EmoteStuff:FindFirstChild("emotesong")

local debounce = {}

RemoteEvent.OnServerEvent:Connect(function(plr, command, song)
	local character = plr.Character
	if not character then return end

	local hrp = character:FindFirstChild("HumanoidRootPart")
	if not hrp then return end

	if command == "start" then
		if debounce[plr] then return end
		debounce[plr] = true

		local existing = hrp:FindFirstChild("emotesong")
		if existing then
			existing:Destroy()
		end

		local emoteClone = EmoteSong:Clone()
		emoteClone.Name = "emotesong"
		emoteClone.SoundId = song.SoundId
		emoteClone.Volume = song.Volume
		emoteClone.PlaybackSpeed = song.PlaybackSpeed
		emoteClone.Looped = song.Looped
		emoteClone.Parent = hrp
		emoteClone:Play()

		task.delay(1, function()
			debounce[plr] = false
		end)

	elseif command == "stop" then
		local existing = hrp:FindFirstChild("emotesong")
		if existing and existing:IsA("Sound") then
			local tween = TweenService:Create(existing, TweenInfo.new(0.5), { Volume = 0 })
			tween:Play()
			Debris:AddItem(existing, 0.5)
		end
	end
end)
