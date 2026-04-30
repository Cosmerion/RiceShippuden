import { ClanInfo } from "shared/types/ClanTypes";

export const Suzumura: ClanInfo = {
	EyeColor: { Type: "ColorRange", Range: [0, 1], Values: [Color3.fromRGB(70, 50, 32), Color3.fromRGB(0, 0, 0)] },
	HairColor: { Type: "ColorRange", Range: [0, 1], Values: [Color3.fromRGB(117, 211, 255), Color3.fromRGB(66, 49, 36)] },
	SkinColor: { Type: "ColorRange", Range: [0, 1], Values: [Color3.fromRGB(246, 220, 211), Color3.fromRGB(238, 189, 167)] },
};
