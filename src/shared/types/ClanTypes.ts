export type ElementType = string; // "Fire" | "Water" | "Earth" | "Wind" | "Lightning"

export interface ColorRange {
	Type: "ColorRange";
	Range: [number, number];
	Values: Color3[];
}

export interface RaritySet<T> {
	Type: "RaritySet";
	Values: Record<number, T>;
}

export type ClanColor = Color3 | ColorRange | RaritySet<Color3 | ColorRange>;
export type ClanElement = ElementType | RaritySet<ElementType>;

export interface ClanInfo {
	Element?: ClanElement;
	Element2?: ClanElement;
	EyeColor: ClanColor;
	EyeType?: string;
	HairColor: ClanColor;
	SkinColor: ClanColor;
	// populated at runtime
	ClanName?: string;
	Village?: string;
}

export type VillageClans = Record<string, ClanInfo>;
