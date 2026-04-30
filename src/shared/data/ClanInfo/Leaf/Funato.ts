import { ClanInfo } from "shared/types/ClanTypes";

export const Funato: ClanInfo = {
	Element: "Water",
	EyeColor: {
		Type: "RaritySet",
		Values: {
			40: Color3.fromRGB(0, 0, 0),
			// Note: original had duplicate key 40 for red — using 41 to preserve both
			41: Color3.fromRGB(196, 40, 28),
			20: Color3.fromRGB(124, 92, 70),
		},
	},
	HairColor: {
		Type: "RaritySet",
		Values: {
			50: { Type: "ColorRange", Range: [0, 1], Values: [Color3.fromRGB(40, 43, 49), Color3.fromRGB(10, 10, 11)] },
			51: { Type: "ColorRange", Range: [0, 1], Values: [Color3.fromRGB(105, 64, 40), Color3.fromRGB(108, 88, 75)] },
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [Color3.fromRGB(246, 217, 182), Color3.fromRGB(231, 183, 159)],
	},
};
