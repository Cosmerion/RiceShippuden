return {
	["Element"] = "Water",
	["Element2"] = {
		["Type"] = "RaritySet",
		["Values"] = {
			[1] = "Wind",
			[2] = "Lightning"
		}
	},
	["EyeColor"] = Color3.fromRGB(138, 89, 167),
	["HairColor"] = {
		["Type"] = "RaritySet",
		["Values"] = {
			[15] = { -- Platinum blonde
				["Type"] = "ColorRange",
				["Range"] = {0,1},
				["Values"] = {
					Color3.fromRGB(255, 255, 155),
					Color3.fromRGB(255, 255, 127)
				}
			},
			[85] = { -- Pale Blue/White
				["Type"] = "ColorRange",
				["Range"] = {0,1},
				["Values"] = {
					Color3.fromRGB(245, 245, 245),
					Color3.fromRGB(212, 241, 245)
				}
			}
		}
	},
	["SkinColor"] = {
		["Type"] = "ColorRange",
		["Range"] = {0,1},
		["Values"] = {
			Color3.fromRGB(245, 227, 212),
			Color3.fromRGB(242, 218, 194)
		}
	},
}