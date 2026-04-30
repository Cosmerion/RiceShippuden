import { ClanInfo } from "shared/types/ClanTypes";

export const Senju: ClanInfo = {
	EyeColor: new Color3(0, 0, 0),
	HairColor: {
		Type: "RaritySet",
		Values: {
			15: { Type: "ColorRange", Range: [0, 1], Values: [Color3.fromRGB(0, 0, 0), Color3.fromRGB(0, 0, 0)] },
			33: { Type: "ColorRange", Range: [0, 1], Values: [Color3.fromRGB(0, 0, 0), Color3.fromRGB(10, 10, 11)] },
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [Color3.fromRGB(246, 220, 211), Color3.fromRGB(238, 189, 167)],
	},
};
