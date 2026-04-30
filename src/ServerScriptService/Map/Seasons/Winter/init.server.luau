local mapModel = workspace.Map
local hslConvert = require(script.HSLConvert)
local rgbToHSL,hslToRGB = hslConvert.rgbToHSL,hslConvert.hslToRGB
-- green .22 -> .38
local function determineColor(r,g,b) -- Determine color of RGB (in human words, ex. "Green", "Blue", "Red")
	local h,s,l = rgbToHSL(r,g,b)
	h,s = Color3.toHSV(Color3.fromRGB(r,g,b))
	
	if s <= 0.1 and (l >= 0.09 and l <= 0.9) then
		return "Gray"
	end
	
	if math.clamp(l,0.93,1) == l then
		return "White"
	elseif math.clamp(l,0,0.09) == l then
		return "Black"
	end
	
	if math.clamp(h,0.21,0.4) == h then 
		return "Green"
	end
	
end

if script.Parent.Parent.AddMap.Disabled == false then
	game.Lighting:WaitForChild("MAP_LOAD_DONE",30)
end

for i,part in pairs(mapModel:GetDescendants()) do
	if part:IsA("BasePart") then
		local mat,col = part.Material,part.Color
		if mat == Enum.Material.Grass then
			if determineColor(col.r,col.g,col.b) == "Green" then
				if part.CanCollide == false then
					part:Destroy()
				else
					part.Material = Enum.Material.Sand
					part.Color = Color3.fromRGB(255,255,255)
					part.Name = "Snow"
				end
			end
		end
	elseif part:IsA("Beam") then
		if part.Texture == "rbxassetid://1190623231" then
			part.Enabled = false
		end
	elseif part:IsA("ParticleEmitter") then
		if part.Texture == "rbxassetid://534953301" then
			part.Enabled = false
		end
	end
end

for i,part in pairs(workspace.Water:GetChildren()) do
	if not part:FindFirstChild("DontChange") then
		for i,v in pairs(part:GetChildren()) do
			if v:IsA("Texture") then
				v:Destroy()
			end
		end
		part.Color = Color3.fromRGB(175, 221, 255)
		part.Material = Enum.Material.Ice
		part.Name = "Ice"
	end
end

game.Lighting.Season.Value = "Winter"