import { ClanInfo } from "shared/types/ClanTypes";

export const Hyuga: ClanInfo = {
	EyeColor: Color3.fromRGB(236, 226, 231),
	EyeType: "Byakugan",
	HairColor: {
		Type: "RaritySet",
		Values: {
			15: { Type: "ColorRange", Range: [0, 1], Values: [Color3.fromRGB(50, 54, 82), Color3.fromRGB(60, 65, 99)] },
			33: { Type: "ColorRange", Range: [0, 1], Values: [Color3.fromRGB(40, 43, 49), Color3.fromRGB(10, 10, 11)] },
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [Color3.fromRGB(246, 220, 211), Color3.fromRGB(238, 189, 167)],
	},
};
