local player = game.Players.LocalPlayer
local camera = workspace.CurrentCamera
local runService = game:GetService("RunService")
local soundService = game:GetService("SoundService")
local replicatedStorage = game:GetService("ReplicatedStorage")

print("ChuninCutsceneClient is running.")

local remote = replicatedStorage:WaitForChild("PlayChuninCutscene1")
local gui = player:WaitForChild("PlayerGui"):WaitForChild("ChuninCutsceneGui")
local textLabel = gui:WaitForChild("TextLabel")
local centerPart = workspace:WaitForChild("Chunin exam place lol")

remote.OnClientEvent:Connect(function()
	print("Chunin Cutscene triggered.")

	-- Reset UI
	gui.Enabled = true
	textLabel.Visible = false
	textLabel.Text = ""
	print("UI enabled.")

	-- Play cheering sound if it exists
	local cheer = replicatedStorage:FindFirstChild("ChuninCheer")
	if cheer then
		print("[?? CLIENT] Playing cheer sound.")
		local sfx = cheer:Clone()
		sfx.Parent = soundService
		sfx:Play()
		game:GetService("Debris"):AddItem(sfx, 10)
	else
		warn("[CLIENT] ChuninCheer sound not found.")
	end

	-- Lock camera
	camera.CameraType = Enum.CameraType.Scriptable
	player.CameraMode = Enum.CameraMode.LockFirstPerson
	print("Camera locked and scriptable.")

	local duration = 10
	local radius = 60
	local height = 30
	local startTime = tick()

	runService:BindToRenderStep("ChuninOrbit", Enum.RenderPriority.Camera.Value, function()
		local t = tick() - startTime
		if t > duration then return end

		local angle = math.rad((t / duration) * 360)
		local x = centerPart.Position.X + radius * math.cos(angle)
		local z = centerPart.Position.Z + radius * math.sin(angle)
		local y = centerPart.Position.Y + height

		camera.CFrame = CFrame.new(Vector3.new(x, y, z), centerPart.Position + Vector3.new(0, 10, 0))
	end)

	textLabel.Visible = true
	textLabel.Text = "Welcome to the chunin exams! Today, you will fight to the death, or you may choose to spare your opponent, winners will become a Chunin."
	print("Displaying intro text.")
	wait(6)

	textLabel.Text = "Participants, head to the stands whilst you wait for your names to be called."
	print("Showing 'BEGIN!'")
	wait(2)

	textLabel.Visible = false
	gui.Enabled = false
	runService:UnbindFromRenderStep("ChuninOrbit")
	camera.CameraType = Enum.CameraType.Custom
	player.CameraMode = Enum.CameraMode.Classic
	print("Cutscene finished and cleaned up.")
end)