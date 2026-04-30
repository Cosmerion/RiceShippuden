wait(0.5) -- collision group not loaded ?? :(
if game.PlaceId ~= 82832585844838 then return end
local startPos = workspace.StartPos.HumanoidRootPart.CFrame
local shared = require(game.ReplicatedStorage.Shared)
workspace.StartPos:Destroy()
local clothing = {
	["1"] = {
		["Shirt"] = "http://www.roblox.com/asset/?id=838756074",
		["Pants"] = "http://www.roblox.com/asset/?id=838754837",
		["Hair"] = "4997322761",
		["HairColor"] = Color3.fromRGB(15, 15, 15),
	},
	["4"] = {
		["Shirt"] = "http://www.roblox.com/asset/?id=249260880",
		["Pants"] = "http://www.roblox.com/asset/?id=344020777",
		["Hair"] = "4995915554",
		["HairColor"] = Color3.fromRGB(15, 15, 15),
	},
	["7"] = {
		["Shirt"] = "http://www.roblox.com/asset/?id=1944247808",
		["Pants"] = "http://www.roblox.com/asset/?id=1944247031",
		["Hair"] = "4585193630",
		["HairColor"] = Color3.fromRGB(255, 150, 171),
	},
	["10"] = {
		["Shirt"] = "http://www.roblox.com/asset/?id=4964799218",
		["Pants"] = "http://www.roblox.com/asset/?id=4964801059",
		["Hair"] = "4625390951",
		["HairColor"] = Color3.fromRGB(129, 145, 235),
	},
	["13"] = {
		["Shirt"] = "http://www.roblox.com/asset/?id=4952895465",
		["Pants"] = "http://www.roblox.com/asset/?id=4952896269",
		["Hair"] = "4685015239",
		["HairColor"] = Color3.fromRGB(177, 197, 158),
	},
	["16"] = {
		["Shirt"] = "http://www.roblox.com/asset/?id=4891530706",
		["Pants"] = "http://www.roblox.com/asset/?id=4914206952",
		["Hair"] = "4708398781",
		["HairColor"] = Color3.fromRGB(178, 203, 255),
	},
	["19"] = {
		["Shirt"] = "http://www.roblox.com/asset/?id=4758625872",
		["Pants"] = "http://www.roblox.com/asset/?id=4758626530",
		["Hair"] = "4685015239",
		["HairColor"] = Color3.fromRGB(15, 15, 15),
	},
	["22"] = {
		["Shirt"] = "http://www.roblox.com/asset/?id=4756827660", 
		["Pants"] = "http://www.roblox.com/asset/?id=4756828325",
		["Hair"] = "4997322761",
		["HairColor"] = Color3.fromRGB(255, 255, 255),
	},
}

for i=1,24,3 do
	local function spawnDummy()
		local newDummy = game.StarterPlayer.StarterCharacter:Clone()
		for i,v in pairs(script:GetChildren()) do
			local sClone = v:Clone()
			if sClone:IsA("Script") then
				sClone.Disabled = false
			end
			sClone.Parent = newDummy
		end
		if clothing[tostring(i)] then
			newDummy.Stats.Shirt.Value = clothing[tostring(i)]["Shirt"]
			newDummy.Stats.Pants.Value = clothing[tostring(i)]["Pants"]
			if clothing[tostring(i)]["Hair"] then
				newDummy.Stats.Hair.Value = clothing[tostring(i)]["Hair"]
			end
			if clothing[tostring(i)]["HairColor"] then
				newDummy.Stats.HairColor.Value = clothing[tostring(i)]["HairColor"]
			end
		end
		newDummy.Stats.Rank.Value = i
		newDummy.Parent = workspace
		newDummy.HumanoidRootPart.CFrame = startPos * CFrame.new(4 * i,0,0)
		return newDummy
	end
	local function hookRespawn(hookDummy)
		local humanoid = hookDummy:FindFirstChildOfClass("Humanoid")
		humanoid.Died:Connect(function()
			wait(2)
			hookDummy:Destroy()
			hookRespawn(spawnDummy())
		end)
	end
	hookRespawn(spawnDummy())
end