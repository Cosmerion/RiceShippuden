local Rain = require(script.Rain)
local wait = task.wait
local WindLines = require(script.WindLines)
local Zone = require(script.Zone)
local WindShake = require(script.WindShake)
local LightningBolt = require(script.LightningBolt)
local Lighting = game.Lighting
local TS = game:GetService("TweenService")
local Attributes = Lighting:GetAttributes()

local WIND_DIRECTION = Attributes.WindDirection
local WIND_SPEED = Attributes.WindSpeed
local WIND_POWER = WIND_SPEED * 0.1

-- Initialize

local rainTween = TweenInfo.new(6, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
local cloudTween = TweenInfo.new(15, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
local lightningTween = TweenInfo.new(0.05, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)

local WindShakeSettings = {
	WindSpeed = WIND_SPEED;
	WindDirection = WIND_DIRECTION;
	WindPower = WIND_POWER;
}

WindLines:Init({
	Direction = WindShakeSettings.WindDirection;
	Speed = WindShakeSettings.WindSpeed;
	Lifetime = 1.5;
	SpawnRate = 3;
})


WindShake:SetDefaultSettings(WindShakeSettings)
WindShake:Init() -- Anything with the WindShake tag will now shake

-- Set and update
WindShakeSettings.WindDirection = Attributes.WindDirection
WindShakeSettings.WindSpeed = Attributes.WindSpeed
-- Wind Direction
Rain:SetDirection(Vector3.new(Attributes.WindDirection.X, -1, Attributes.WindDirection.Z))
Lighting:GetAttributeChangedSignal("WindDirection"):Connect(function()
	Attributes = Lighting:GetAttributes()
	Rain:SetDirection(Vector3.new(Attributes.WindDirection.X, -1, Attributes.WindDirection.Z))
	
	
	-- Update wind
	WindShakeSettings.WindDirection = Attributes.WindDirection
	WindShake:UpdateAllObjectSettings(WindShakeSettings)
	WindLines:Init({
		Direction = WindShakeSettings.WindDirection;
		Speed = WindShakeSettings.WindSpeed;
		Lifetime = 1.5;
		SpawnRate = 3;
	})
end)

-- Wind Speed
Lighting:GetAttributeChangedSignal("WindSpeed"):Connect(function()
	
	Attributes = Lighting:GetAttributes()
	WindShakeSettings.WindSpeed = Attributes.WindSpeed
	WindShake:UpdateAllObjectSettings(WindShakeSettings)
	WindLines:Init({
		Direction = WindShakeSettings.WindDirection;
		Speed = WindShakeSettings.WindSpeed;
		Lifetime = 2.5;
		SpawnRate = 5;
	})
end)

Rain:SetIntensityRatio(Attributes.IntensityRatio, rainTween)
Rain:SetVolume(0.2 * Attributes.IntensityRatio, rainTween)
Lighting:GetAttributeChangedSignal("IntensityRatio"):Connect(function()
	Attributes = Lighting:GetAttributes()
	Rain:SetVolume(0.2 * Attributes.IntensityRatio, rainTween)
	Rain:SetIntensityRatio(Attributes.IntensityRatio, rainTween)
end)

if Attributes.Rain or Attributes.Snow then
	Rain:Enable(rainTween)
	Rain:SetIntensityRatio(0)
	Rain:SetIntensityRatio(Attributes.IntensityRatio, rainTween)
end

Lighting:GetAttributeChangedSignal("Rain"):Connect(function(val)
	if Lighting:GetAttribute("Rain") then
		Rain:SetColor(Color3.fromRGB(147, 199, 255))
		if Lighting:GetAttribute("IntensityRatio") > 0.75 then
			Rain:SetSoundId("rbxassetid://7768706125")
		else
			Rain:SetSoundId("rbxassetid://1516791621")
		end
		
		Rain:Enable(rainTween)
		Rain:SetIntensityRatio(0)
		Rain:SetIntensityRatio(Attributes.IntensityRatio, rainTween)
	else
		Rain:Disable(rainTween)
		Rain:SetIntensityRatio(0, rainTween)
		wait(10)
		Rain:SetIntensityRatio(Attributes.IntensityRatio, rainTween)
	end
end)

Lighting:GetAttributeChangedSignal("Snow"):Connect(function(val)
	if Lighting:GetAttribute("Snow") then
		Rain:SetColor(Color3.fromRGB(255,255,255))
		if Lighting:GetAttribute("IntensityRatio") > 0.75 then
			Rain:SetSoundId("rbxassetid://6670282148")
			else
			Rain:SetSoundId("rbxassetid://551546110")
		end
		Rain:Enable(rainTween)
		Rain:SetIntensityRatio(0)
		Rain:SetIntensityRatio(Attributes.IntensityRatio, rainTween)
	else
		Rain:Disable(rainTween)
		Rain:SetIntensityRatio(0, rainTween)
		wait(10)
		Rain:SetIntensityRatio(Attributes.IntensityRatio, rainTween)
	end
end)

-- Weather changes

local WeatherTypes = {"Clear", "Cloudy", "Light Rain", "Rain", "Thunderstorm", "Light Snow", "Snow", "Snowstorm"}
local Clouds = workspace.Terrain.Clouds

local function lightningStrike()
	local pos = workspace.Camera.CFrame
	local part = Instance.new("Part")
	part.Parent = workspace
	part.Anchored = true
	part.CanCollide = false
	part.Transparency = 1
	part.Size = Vector3.new(25,25,25)
	part.CFrame = pos * CFrame.new((math.random(0,1)*2-1)* math.random(100,150),math.random(150,250),(math.random(0,1)*2-1)* math.random(100,150))

	local att1 = Instance.new("Attachment")
	att1.Position = Vector3.new(0,75,0)
	att1.Parent = part

	for i=1,math.random(5,15) do
		local att2 = Instance.new("Attachment")
		att2.Position = Vector3.new(math.random(-75,75),-math.random(15,150),math.random(-75,75))
		att2.Parent = part
		game.Debris:AddItem(att2, 5)
		local bolt = LightningBolt.new(att1, att2, 25)
		bolt.CurveSize0 = (math.random(0,1)*2-1)*math.random(5,15)
		bolt.CurveSize1 = (math.random(0,1)*2-1)*math.random(5,15)
		bolt.PulseSpeed = math.random(8,12)
		bolt.PulseLength = math.random(2,4)
		bolt.FadeLength = 0.275
		bolt.AnimationSpeed = 7
		bolt.Frequency = 0.75
		bolt.Thickness = 3.6
	end

	local soundIds = {"rbxassetid://5246103002", "rbxassetid://6767192500"}

	local sound = Instance.new("Sound")
	sound.SoundId = soundIds[math.random(1,#soundIds)]
	sound.Parent = part
	sound.Volume = 25
	sound.PlaybackSpeed = math.random(90,110)/100
	sound:Play()

	for i=1,4 do
		TS:Create(Lighting.Bloom, lightningTween, {Threshold = 0.45}):Play()
		wait(0.05)
		TS:Create(Lighting.Bloom, lightningTween, {Threshold = 5}):Play()
		wait(0.05)
	end

	wait(5)
	part:Destroy()
end

local currentArea
local currentWeather
local touchedAreas = {}
local function setWeather(weatherType)
	currentWeather = weatherType
	task.spawn(function()
		wait(5)
		if currentArea == nil then
			while Lighting:GetAttribute("Weather") == "Thunderstorm" or Lighting:GetAttribute("Weather") == "Snowstorm" do
				lightningStrike()
				wait(math.random(20,40)/10)
			end
		elseif currentArea then
			while workspace.Areas[currentArea]:GetAttribute("Weather") == "Thunderstorm" or workspace.Areas[currentArea]:GetAttribute("Weather") == "Snowstorm" do
				lightningStrike()
				wait(math.random(20,40)/10)
			end
		end
	end)
	if weatherType == "Clear" then
		TS:Create(Clouds, cloudTween, {Cover = 0.2, Density = 0.3, Color = Color3.fromRGB(255, 255, 255)}):Play()
		wait(10)
		Lighting:SetAttribute("WindDirection", Vector3.new(0, 0, 0))
		Lighting:SetAttribute("WindSpeed", 0)
		Lighting:SetAttribute("IntensityRatio", 0)
		
		Lighting:SetAttribute("Rain", false)
		Lighting:SetAttribute("Snow", false)
	elseif weatherType == "Cloudy" then
		TS:Create(Clouds, cloudTween, {Cover = math.random(55,75)/100, Density = math.random(60,75)/100, Color = Color3.fromRGB(255, 255, 255)}):Play()
		wait(10)
		Lighting:SetAttribute("WindDirection", Vector3.new(0, 0, 0))
		Lighting:SetAttribute("WindSpeed", 0)
		Lighting:SetAttribute("IntensityRatio", 0)
		
		Lighting:SetAttribute("Rain", false)
		Lighting:SetAttribute("Snow", false)
		
	elseif weatherType == "Light Rain" then
		TS:Create(Clouds, cloudTween, {Cover = math.random(65,80)/100, Density = math.random(75,90)/100, Color = Color3.fromRGB(255, 255, 255)}):Play()
		wait(10)
		Lighting:SetAttribute("WindDirection", Vector3.new(math.random(-5,5)/100, 0, math.random(-5,5)/100))
		Lighting:SetAttribute("WindSpeed", math.random(10,20))
		Lighting:SetAttribute("IntensityRatio", 0.35)
		
		Lighting:SetAttribute("Rain", true)
		Lighting:SetAttribute("Snow", false)
		
	elseif weatherType == "Rain" then
		TS:Create(Clouds, cloudTween, {Cover = math.random(85,95)/100, Density = math.random(80,95)/100, Color = Color3.fromRGB(255, 255, 255)}):Play()
		wait(10) 
		Lighting:SetAttribute("IntensityRatio", 0.75)
		Lighting:SetAttribute("WindDirection", Vector3.new((math.random(0,1)*2-1)*math.random(5,30)/100, 0, (math.random(0,1)*2-1)*math.random(5,30)/100))
		Lighting:SetAttribute("WindSpeed", math.random(15,25))
		
		Lighting:SetAttribute("Rain", true)
		Lighting:SetAttribute("Snow", false)
	elseif weatherType == "Thunderstorm" then
		TS:Create(Clouds, cloudTween, {Cover = math.random(95,100)/100, Density = 1, Color = Color3.fromRGB(129, 129, 129)}):Play()
		wait(10)
		Lighting:SetAttribute("IntensityRatio", 1)
		Lighting:SetAttribute("WindDirection", Vector3.new((math.random(0,1)*2-1)* math.random(40,75)/100, 0, (math.random(0,1)*2-1)*math.random(40,75)/100))
		Lighting:SetAttribute("WindSpeed", math.random(30,50))
		
		Lighting:SetAttribute("Rain", true)
		Lighting:SetAttribute("Snow", false)
	elseif weatherType == "Light Snow" then
		TS:Create(Clouds, cloudTween, {Cover = math.random(65,80)/100, Density = math.random(75,90)/100, Color = Color3.fromRGB(255, 255, 255)}):Play()
		wait(10)
		Lighting:SetAttribute("WindDirection", Vector3.new(math.random(-5,5)/100, 0, math.random(-5,5)/100))
		Lighting:SetAttribute("WindSpeed", math.random(10,20))
		Lighting:SetAttribute("IntensityRatio", 0.35)
		
		Lighting:SetAttribute("Rain", false)
		Lighting:SetAttribute("Snow", true)
	elseif weatherType == "Snow" then
		TS:Create(Clouds, cloudTween, {Cover = math.random(85,95)/100, Density = math.random(80,95)/100, Color = Color3.fromRGB(255, 255, 255)}):Play()
		wait(10)
		Lighting:SetAttribute("IntensityRatio", 0.75)
		Lighting:SetAttribute("WindDirection", Vector3.new((math.random(0,1)*2-1)*math.random(5,30)/100, 0, (math.random(0,1)*2-1)*math.random(5,30)/100))
		Lighting:SetAttribute("WindSpeed", math.random(15,25))
		
		Lighting:SetAttribute("Rain", false)
		Lighting:SetAttribute("Snow", true)
	elseif weatherType == "Snowstorm" then
		TS:Create(Clouds, cloudTween, {Cover = math.random(95,100)/100, Density = 1, Color = Color3.fromRGB(129, 129, 129)}):Play()
		wait(10)
		Lighting:SetAttribute("IntensityRatio", 1)
		Lighting:SetAttribute("WindDirection", Vector3.new((math.random(0,1)*2-1)* math.random(40,75)/100, 0, (math.random(0,1)*2-1)*math.random(40,75)/100))
		Lighting:SetAttribute("WindSpeed", math.random(30,50))
		
		Lighting:SetAttribute("Rain", false)
		Lighting:SetAttribute("Snow", true)
	end
end

task.spawn(function()
	setWeather(Attributes.Weather)
end)


local areas = workspace.Areas:GetChildren()
local areaTypes = {"Cloud, Snow, Mist, Sand"}
Rain:SetCollisionMode(Rain.CollisionMode.Blacklist, areas)
for _, group in pairs(areas) do
	local zone = Zone.new(group)
	local connection1 = zone.localPlayerEntered:Connect(function()
		if not touchedAreas[group.Name] then
			touchedAreas[group.Name] = 1
		else
			touchedAreas[group.Name] += touchedAreas[group.Name]
		end
		if currentArea == group.Name then return end
		print("Entered ",group.Name)
		currentArea = group.Name
		if ((currentWeather == "Light Rain" or currentWeather == "Rain" or currentWeather == "Thunderstorm") and 
			(group:GetAttribute("Weather") == "Light Snow" or group:GetAttribute("Weather") == "Snow" or group:GetAttribute("Weather") == "Snowstorm")) or 
			((currentWeather == "Light Snow" or currentWeather == "Snow" or currentWeather == "Snowstorm") and 
				(group:GetAttribute("Weather") == "Light Rain" or group:GetAttribute("Weather") == "Rain" or group:GetAttribute("Weather") == "Thunderstorm")) then
			setWeather("Cloudy")
		end
		setWeather(group:GetAttribute("Weather"))
	end)
	local connection2 = zone.localPlayerExited:Connect(function()
		if touchedAreas[group.Name] > 1 then
			touchedAreas[group.Name] -= touchedAreas[group.Name]
		else
			touchedAreas[group.Name] = nil
		end
		if touchedAreas[group.Name] then return end
		print("Left ",group.Name)
		currentArea = nil
		if ((currentWeather == "Light Rain" or currentWeather == "Rain" or currentWeather == "Thunderstorm") and 
			(Lighting:GetAttribute("Weather") == "Light Snow" or Lighting:GetAttribute("Weather") == "Snow" or Lighting:GetAttribute("Weather") == "Snowstorm")) or 
			((currentWeather == "Light Snow" or currentWeather == "Snow" or currentWeather == "Snowstorm") and 
				(Lighting:GetAttribute("Weather") == "Light Rain" or Lighting:GetAttribute("Weather") == "Rain" or Lighting:GetAttribute("Weather") == "Thunderstorm")) then
			setWeather("Cloudy")
		end
		setWeather(Lighting:GetAttribute("Weather"))
	end)
end

Lighting:GetAttributeChangedSignal("Weather"):Connect(function(val)
	print("Change weather.")
	if currentArea == nil then
		setWeather(Lighting:GetAttribute("Weather"))
	end
end)

for i,v in pairs(areas) do
	v:GetAttributeChangedSignal("Weather"):Connect(function(val)
		if currentArea ~= nil then
			setWeather(workspace.Areas[currentArea]:GetAttribute("Weather"))
		end
	end)
end
