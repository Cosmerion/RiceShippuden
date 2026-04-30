// ─── Elements ─────────────────────────────────────────────────────────────────
// The five basic chakra natures available to players.
export const ELEMENTS: string[] = ["Fire", "Water", "Wind", "Lightning", "Earth"];

// ─── Villages ─────────────────────────────────────────────────────────────────
// All recognised village affiliations (fallback list when a clan has no village).
export const VILLAGES: string[] = [
	"Leaf",
	"Sand",
	"Cloud",
	"Mist",
	"Stone",
	"Whirlpool",
	"Waterfall",
	"Snow",
];

// ─── EyeColors ────────────────────────────────────────────────────────────────
// Natural eye-color palette used during character creation / randomisation.
export const EYE_COLORS: Color3[] = [
	Color3.fromRGB(139, 181, 219), // Light Blue
	Color3.fromRGB(64, 121, 192), // Blue
	Color3.fromRGB(116, 139, 157), // Blue-gray
	Color3.fromRGB(110, 157, 76), // Green
	Color3.fromRGB(134, 129, 56), // Hazel
	Color3.fromRGB(170, 105, 37), // Amber
	Color3.fromRGB(133, 54, 3), // Light Brown
	Color3.fromRGB(40, 0, 0), // Dark Brown
];

// ─── HairColors ───────────────────────────────────────────────────────────────
// Natural hair-color palette used during character creation / randomisation.
export const HAIR_COLORS: Color3[] = [
	Color3.fromRGB(9, 8, 6), // Black
	Color3.fromRGB(44, 34, 43), // Off Black
	Color3.fromRGB(113, 99, 90), // Dark Gray
	Color3.fromRGB(183, 166, 158), // Medium Gray
	Color3.fromRGB(202, 191, 177), // Platinum Blonde
	Color3.fromRGB(220, 208, 186), // Bleached Blonde
	Color3.fromRGB(255, 245, 225), // White Blonde
	Color3.fromRGB(230, 206, 168), // Light Blonde
	Color3.fromRGB(229, 200, 168), // Golden Blonde
	Color3.fromRGB(222, 188, 153), // Ash Blonde
	Color3.fromRGB(184, 151, 120), // Honey Blonde
	Color3.fromRGB(165, 107, 70), // Strawberry Blonde
	Color3.fromRGB(181, 82, 57), // Light Red
	Color3.fromRGB(141, 74, 67), // Dark Red
	Color3.fromRGB(145, 85, 61), // Light Auburn
	Color3.fromRGB(83, 61, 50), // Dark Auburn
	Color3.fromRGB(59, 48, 36), // Dark Brown
	Color3.fromRGB(85, 72, 56), // Golden Brown
	Color3.fromRGB(78, 67, 63), // Medium Brown
	Color3.fromRGB(80, 68, 68), // Chestnut Brown
	Color3.fromRGB(106, 78, 66), // Brown
	Color3.fromRGB(167, 133, 106), // Light Brown
	Color3.fromRGB(151, 121, 97), // Ash Brown
];

// ─── DomainData ───────────────────────────────────────────────────────────────
// Server-wide configuration: privileged accounts and global limits.
export interface DomainDataType {
	/** Players whose username appears here receive top-tier privileges. */
	The_Strongest: string[];
	/** Hard cap on some domain-expansion-style mechanic. */
	Limiter: number;
}

export const DOMAIN_DATA: DomainDataType = {
	The_Strongest: ["NxtLvnar"],
	Limiter: 45,
};
