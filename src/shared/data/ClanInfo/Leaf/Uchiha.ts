import { ClanInfo } from "shared/types/ClanTypes";

export const Uchiha: ClanInfo = {
	Element: "Fire",
	EyeColor: new Color3(0, 0, 0),
	EyeType: "UnawakenedSharingan",
	HairColor: new Color3(0, 0, 0),
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [Color3.fromRGB(246, 220, 211), Color3.fromRGB(230, 188, 164)],
	},
};
