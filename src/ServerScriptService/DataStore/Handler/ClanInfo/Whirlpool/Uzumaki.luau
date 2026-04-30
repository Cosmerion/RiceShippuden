return {
	["EyeColor"] = {
		["Type"] = "RaritySet",
		["Values"] = {
			[5] = Color3.fromRGB(144, 198, 230),
			[95] = Color3.fromRGB(166, 42, 77)
		}
	},
	["HairColor"] = {
		["Type"] = "RaritySet",
		["Values"] = {
			[5] = Color3.fromRGB(219, 200, 81),
			[95] = {
				["Type"] = "ColorRange",
				["Range"] = {0,1},
				["Values"] = {
					Color3.fromRGB(222, 105, 126),
					Color3.fromRGB(190, 51, 71)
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