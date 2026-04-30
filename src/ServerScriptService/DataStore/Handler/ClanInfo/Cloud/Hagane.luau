return {
	["Element"] = {
		["Type"] = "RaritySet",
		["Values"] = {
			[1] = "Fire",
			[2] = "Water",
			[3] = "Earth"
		}
	},
	["Element2"] = {
		["Type"] = "RaritySet",
		["Values"] = {
			[1] = "Fire",
			[2] = "Water",
			[3] = "Earth"
		}
	},
	["EyeColor"] = {
		["Type"] = "RaritySet",
		["Values"] = {
			[85] = Color3.fromRGB(0, 0, 0), -- Black
			[15] = Color3.fromRGB(6, 142, 119), -- Blue-Greenish
		}
	},
	["SkinColor"] = {
		["Type"] = "ColorRange",
		["Range"] = {0,1},
		["Values"] = { -- Brown skin
			Color3.fromRGB(160, 117, 100),
			Color3.fromRGB(91, 66, 56)
		}
	},
	["HairColor"] = {
		["Type"] = "RaritySet",
		["Values"] = {
			[75] = { -- Blonde
				["Type"] = "ColorRange",
				["Range"] = {0,1},
				["Values"] = {
					Color3.fromRGB(223, 205, 177),
					Color3.fromRGB(189, 170, 147)
				}
			},
			[25] = { -- Black
				["Type"] = "ColorRange",
				["Range"] = {0,1},
				["Values"] = {
					Color3.fromRGB(40, 43, 49),
					Color3.fromRGB(10, 10, 11)
				}
			}
		}
	},
}