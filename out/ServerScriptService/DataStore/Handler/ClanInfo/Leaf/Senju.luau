return {
	["EyeColor"] = Color3.fromRGB(0, 0, 0),
	["HairColor"] = {
		["Type"] = "RaritySet",
		["Values"] = {
			[15] = { -- Dark Blue
				["Type"] = "ColorRange",
				["Range"] = {0,1},
				["Values"] = {
					Color3.fromRGB(0, 0, 0),
					Color3.fromRGB(0, 0, 0)
				}
			},
			[33] = { -- Black
				["Type"] = "ColorRange",
				["Range"] = {0,1},
				["Values"] = {
					Color3.fromRGB(0, 0, 0),
					Color3.fromRGB(10, 10, 11)
				}
			}
		}
	},
	["SkinColor"] = {
		["Type"] = "ColorRange",
		["Range"] = {0,1},
		["Values"] = { -- Pale White/Orange-ish White
			Color3.fromRGB(246, 220, 211),
			Color3.fromRGB(238, 189, 167)
		}
	},
}