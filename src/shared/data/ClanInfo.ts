// Auto-converted from Luau ClanInfo modules.
// Color3.fromRGB values are stored as [r, g, b] tuples.

export type RGB = [number, number, number];

export interface ColorRange {
	Type: "ColorRange";
	Range: [number, number];
	Values: RGB[];
}

export interface RaritySetEntry {
	[weight: number]: string | RGB | ColorRange;
}

export interface RaritySet {
	Type: "RaritySet";
	Values: RaritySetEntry;
}

export type ColorValue = RGB | ColorRange | RaritySet;
export type ElementValue = string | RaritySet;

export interface ClanData {
	/** Village this clan belongs to (injected at runtime in Luau) */
	Village?: string;
	/** Clan name (injected at runtime in Luau) */
	ClanName?: string;

	Element?: ElementValue;
	Element2?: ElementValue;

	EyeColor?: ColorValue;
	EyeType?: string;
	HairColor?: ColorValue;
	SkinColor?: ColorValue;
}

// ---------------------------------------------------------------------------
// Cloud village
// ---------------------------------------------------------------------------

const Chinoike: ClanData = {
	Village: "Cloud",
	ClanName: "Chinoike",
	EyeColor: [127, 121, 157],
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[206, 210, 178],
			[132, 114, 103],
		],
	},
	EyeType: "UnawakenedKetsuryugan",
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[209, 169, 135], // White skin
			[231, 199, 161],
		],
	},
};

const Hagane: ClanData = {
	Village: "Cloud",
	ClanName: "Hagane",
	Element: {
		Type: "RaritySet",
		Values: {
			1: "Fire",
			2: "Water",
			3: "Earth",
		},
	},
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Fire",
			2: "Water",
			3: "Earth",
		},
	},
	EyeColor: {
		Type: "RaritySet",
		Values: {
			85: [0, 0, 0],   // Black
			15: [6, 142, 119], // Blue-Greenish
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[160, 117, 100], // Brown skin
			[91, 66, 56],
		],
	},
	HairColor: {
		Type: "RaritySet",
		Values: {
			75: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[223, 205, 177], // Blonde
					[189, 170, 147],
				],
			},
			25: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[40, 43, 49], // Black
					[10, 10, 11],
				],
			},
		},
	},
};

const Rai: ClanData = {
	Village: "Cloud",
	ClanName: "Rai",
	Element: "Lightning",
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Fire",
			2: "Earth",
		},
	},
	EyeColor: {
		Type: "RaritySet",
		Values: {
			85: [0, 0, 0],     // Black
			15: [0, 97, 0],    // Dark Green
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[160, 117, 100], // Brown skin
			[91, 66, 56],
		],
	},
	HairColor: {
		Type: "RaritySet",
		Values: {
			75: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[223, 205, 177], // Blonde
					[189, 170, 147],
				],
			},
			25: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[40, 43, 49], // Black
					[10, 10, 11],
				],
			},
		},
	},
};

const Tenro: ClanData = {
	Village: "Cloud",
	ClanName: "Tenro",
	EyeColor: [127, 121, 157],
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[206, 210, 178],
			[132, 114, 103],
		],
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[209, 169, 135], // White skin
			[231, 199, 161],
		],
	},
};

const Yotsuki: ClanData = {
	Village: "Cloud",
	ClanName: "Yotsuki",
	Element: {
		Type: "RaritySet",
		Values: {
			1: "Lightning",
			2: "Water",
		},
	},
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Lightning",
			3: "Water",
		},
	},
	EyeColor: {
		Type: "RaritySet",
		Values: {
			85: [0, 0, 0],      // Black
			15: [6, 142, 119],  // Blue-Greenish
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[160, 117, 100], // Brown skin
			[91, 66, 56],
		],
	},
	HairColor: {
		Type: "RaritySet",
		Values: {
			75: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[223, 205, 177], // Blonde
					[189, 170, 147],
				],
			},
			25: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[40, 43, 49], // Black
					[10, 10, 11],
				],
			},
		},
	},
};

// ---------------------------------------------------------------------------
// Leaf village
// ---------------------------------------------------------------------------

const Funato: ClanData = {
	Village: "Leaf",
	ClanName: "Funato",
	Element: "Water",
	EyeColor: {
		Type: "RaritySet",
		Values: {
			// Note: Luau source has two [40] keys; the second overwrites the first at runtime.
			// Preserved here as-is: the effective rarity split is [40] Red, [20] Brown.
			40: [196, 40, 28],  // Red (second [40] key — overwrites Black at runtime)
			20: [124, 92, 70],  // Brown
		},
	},
	HairColor: {
		Type: "RaritySet",
		Values: {
			// Note: Luau source has two [50] keys; second overwrites first at runtime.
			// Effective result: [50] Brown/Dark Brown only.
			50: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[105, 64, 40],   // Brown/Dark Brown
					[108, 88, 75],
				],
			},
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 217, 182], // Pale White/Orange-ish White
			[231, 183, 159],
		],
	},
};

const Hyuga: ClanData = {
	Village: "Leaf",
	ClanName: "Hyuga",
	EyeColor: [236, 226, 231],
	EyeType: "Byakugan",
	HairColor: {
		Type: "RaritySet",
		Values: {
			15: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[50, 54, 82],  // Dark Blue
					[60, 65, 99],
				],
			},
			33: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[40, 43, 49], // Black
					[10, 10, 11],
				],
			},
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 220, 211], // Pale White/Orange-ish White
			[238, 189, 167],
		],
	},
};

const Lee: ClanData = {
	Village: "Leaf",
	ClanName: "Lee",
	Element: "Fire",
	EyeColor: {
		Type: "RaritySet",
		Values: {
			// Note: Luau source has two [40] keys; second overwrites first at runtime.
			// Effective result: [40] Green, [20] Brown.
			40: [0, 85, 0],     // Green (second [40] key)
			20: [124, 92, 70],  // Brown
		},
	},
	HairColor: {
		Type: "RaritySet",
		Values: {
			// Note: Luau source has two [50] keys (second uses computed key syntax);
			// second overwrites first at runtime. Effective: [50] Brown/Dark Brown.
			50: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[105, 64, 40],   // Brown/Dark Brown
					[108, 88, 75],
				],
			},
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 217, 182], // Pale White/Orange-ish White
			[231, 183, 159],
		],
	},
};

const Sarutobi: ClanData = {
	Village: "Leaf",
	ClanName: "Sarutobi",
	Element: "Fire",
	EyeColor: {
		Type: "RaritySet",
		Values: {
			// Note: Luau source has two [40] keys; second overwrites first at runtime.
			// Effective result: [40] Red, [20] Brown.
			40: [196, 40, 28],  // Red (second [40] key)
			20: [124, 92, 70],  // Brown
		},
	},
	HairColor: {
		Type: "RaritySet",
		Values: {
			// Note: Luau source has two [50] keys; second overwrites first at runtime.
			// Effective: [50] Brown/Dark Brown.
			50: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[105, 64, 40],  // Brown/Dark Brown
					[108, 88, 75],
				],
			},
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 217, 182], // Pale White/Orange-ish White
			[231, 183, 159],
		],
	},
};

const Senju: ClanData = {
	Village: "Leaf",
	ClanName: "Senju",
	EyeColor: [0, 0, 0],
	HairColor: {
		Type: "RaritySet",
		Values: {
			15: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[0, 0, 0], // Dark Blue (Luau source uses pure black here)
					[0, 0, 0],
				],
			},
			33: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[0, 0, 0],   // Black
					[10, 10, 11],
				],
			},
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 220, 211], // Pale White/Orange-ish White
			[238, 189, 167],
		],
	},
};

const Uchiha: ClanData = {
	Village: "Leaf",
	ClanName: "Uchiha",
	Element: "Fire",
	EyeColor: [0, 0, 0],
	HairColor: [0, 0, 0],
	EyeType: "UnawakenedSharingan",
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 220, 211], // Pale White/Orange-ish White
			[230, 188, 164],
		],
	},
};

// ---------------------------------------------------------------------------
// Mist village
// ---------------------------------------------------------------------------

const Hoshigaki: ClanData = {
	Village: "Mist",
	ClanName: "Hoshigaki",
	Element: "Water",
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Wind",
			2: "Earth",
		},
	},
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[138, 90, 165],
			[168, 136, 191],
		],
	},
	HairColor: [116, 134, 157],
	SkinColor: [159, 161, 172],
};

const Hozuki: ClanData = {
	Village: "Mist",
	ClanName: "Hozuki",
	Element: "Water",
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Wind",
			2: "Lightning",
		},
	},
	EyeColor: [138, 89, 167],
	HairColor: {
		Type: "RaritySet",
		Values: {
			15: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[255, 255, 155], // Platinum blonde
					[255, 255, 127],
				],
			},
			85: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[245, 245, 245], // Pale Blue/White
					[212, 241, 245],
				],
			},
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[245, 227, 212],
			[242, 218, 194],
		],
	},
};

const Karatachi: ClanData = {
	Village: "Mist",
	ClanName: "Karatachi",
	Element: {
		Type: "RaritySet",
		Values: {
			1: "Fire",
			2: "Earth",
		},
	},
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Fire",
			2: "Earth",
		},
	},
	EyeColor: [202, 110, 171],
	HairColor: {
		Type: "RaritySet",
		Values: {
			15: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[214, 54, 54],  // Auburn
					[165, 42, 42],
				],
			},
			85: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[209, 194, 160], // Blonde/Brown
					[160, 154, 134],
				],
			},
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[251, 222, 202],
			[255, 234, 213],
		],
	},
};

const Suzumura: ClanData = {
	Village: "Mist",
	ClanName: "Suzumura",
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[70, 50, 32],
			[0, 0, 0],
		],
	},
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[117, 211, 255],
			[66, 49, 36],
		],
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 220, 211], // Pale White/Orange-ish White
			[238, 189, 167],
		],
	},
};

const Terumi: ClanData = {
	Village: "Mist",
	ClanName: "Terumi",
	Element: "Wind",
	Element2: "Water",
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[103, 79, 69],
			[0, 85, 0],
		],
	},
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[170, 85, 0],
			[44, 42, 43],
		],
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[253, 224, 204],
			[253, 226, 211],
		],
	},
};

const Yuki: ClanData = {
	Village: "Mist",
	ClanName: "Yuki",
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[140, 195, 168],
			[150, 231, 162],
		],
	},
	HairColor: [239, 239, 239],
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 220, 211], // Pale White/Orange-ish White
			[238, 189, 167],
		],
	},
};

// ---------------------------------------------------------------------------
// Sand village
// ---------------------------------------------------------------------------

const Houki: ClanData = {
	Village: "Sand",
	ClanName: "Houki",
	Element: "Wind",
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Earth",
			2: "Fire",
			3: "Lightning",
		},
	},
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[22, 81, 95],
			[18, 58, 95],
		],
	},
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[226, 201, 118],
			[156, 135, 112],
		],
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[253, 218, 184],
			[255, 222, 201],
		],
	},
};

const Jinton: ClanData = {
	Village: "Sand",
	ClanName: "Jinton",
	EyeColor: [192, 192, 192],
	HairColor: [0, 0, 0],
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[251, 234, 212],
			[199, 178, 165],
		],
	},
};

const Kazesuna: ClanData = {
	Village: "Sand",
	ClanName: "Kazesuna",
	Element: {
		Type: "RaritySet",
		Values: {
			1: "Wind",
			2: "Earth",
		},
	},
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Wind",
			2: "Earth",
		},
	},
	EyeColor: [0, 0, 0],
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[132, 89, 102],
			[182, 45, 59],
			[0, 0, 0],
		],
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[253, 218, 184],
			[255, 222, 201],
		],
	},
};

const Kori: ClanData = {
	Village: "Sand",
	ClanName: "Kori",
	Element: {
		Type: "RaritySet",
		Values: {
			1: "Water",
			2: "Wind",
		},
	},
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Water",
			2: "Wind",
		},
	},
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[0, 170, 255],
			[157, 109, 72],
		],
	},
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[255, 255, 0],
			[222, 131, 85],
		],
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[253, 190, 146],
			[245, 223, 216],
		],
	},
};

const Namikaze: ClanData = {
	Village: "Sand",
	ClanName: "Namikaze",
	Element: {
		Type: "RaritySet",
		Values: {
			1: "Fire",
			2: "Wind",
		},
	},
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Fire",
			2: "Wind",
		},
	},
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[207, 144, 95],
			[157, 109, 72],
		],
	},
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[222, 155, 98],
			[222, 131, 85],
		],
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[253, 218, 184],
			[245, 223, 216],
		],
	},
};

const Oribe: ClanData = {
	Village: "Sand",
	ClanName: "Oribe",
	Element: {
		Type: "RaritySet",
		Values: {
			1: "Fire",
			2: "Wind",
		},
	},
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Fire",
			2: "Wind",
		},
	},
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[0, 170, 255],
			[157, 109, 72],
		],
	},
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[255, 255, 0],
			[222, 131, 85],
		],
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[253, 190, 146],
			[245, 223, 216],
		],
	},
};

const Shirogane: ClanData = {
	Village: "Sand",
	ClanName: "Shirogane",
	EyeColor: [192, 192, 192],
	HairColor: [0, 0, 0],
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[251, 234, 212],
			[199, 178, 165],
		],
	},
};

// ---------------------------------------------------------------------------
// Stone village
// ---------------------------------------------------------------------------

const Akafura: ClanData = {
	Village: "Stone",
	ClanName: "Akafura",
	Element: {
		Type: "RaritySet",
		Values: {
			1: "Earth",
			2: "Lightning",
		},
	},
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Earth",
			2: "Lightning",
		},
	},
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[10, 115, 114],
			[14, 167, 165],
		],
	},
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[155, 138, 116],
			[149, 123, 87],
		],
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 220, 211], // Pale White/Orange-ish White
			[238, 189, 167],
		],
	},
};

const Kaguya: ClanData = {
	Village: "Stone",
	ClanName: "Kaguya",
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[140, 195, 168],
			[150, 231, 162],
		],
	},
	HairColor: [239, 239, 239],
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 220, 211], // Pale White/Orange-ish White
			[238, 189, 167],
		],
	},
};

const Kamizuru: ClanData = {
	Village: "Stone",
	ClanName: "Kamizuru",
	EyeColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[138, 90, 165],
			[168, 136, 191],
		],
	},
	HairColor: [255, 255, 255],
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 220, 211], // Pale White/Orange-ish White
			[238, 189, 167],
		],
	},
};

const Miyajima: ClanData = {
	Village: "Stone",
	ClanName: "Miyajima",
	Element: {
		Type: "RaritySet",
		Values: {
			1: "Earth",
			2: "Water",
		},
	},
	Element2: {
		Type: "RaritySet",
		Values: {
			1: "Earth",
			2: "Water",
		},
	},
	EyeColor: [0, 0, 0],
	HairColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[33, 84, 186],
			[13, 105, 171],
		],
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 220, 211], // Pale White/Orange-ish White
			[238, 189, 167],
		],
	},
};

// ---------------------------------------------------------------------------
// Whirlpool village
// ---------------------------------------------------------------------------

const Uzumaki: ClanData = {
	Village: "Whirlpool",
	ClanName: "Uzumaki",
	EyeColor: {
		Type: "RaritySet",
		Values: {
			5: [144, 198, 230],
			95: [166, 42, 77],
		},
	},
	HairColor: {
		Type: "RaritySet",
		Values: {
			5: [219, 200, 81],
			95: {
				Type: "ColorRange",
				Range: [0, 1],
				Values: [
					[222, 105, 126],
					[190, 51, 71],
				],
			},
		},
	},
	SkinColor: {
		Type: "ColorRange",
		Range: [0, 1],
		Values: [
			[246, 220, 211], // Pale White/Orange-ish White
			[238, 189, 167],
		],
	},
};

// ---------------------------------------------------------------------------
// Flat lookup: all clans by name
// ---------------------------------------------------------------------------

export const CLAN_INFO: Record<string, ClanData> = {
	// Cloud
	Chinoike,
	Hagane,
	Rai,
	Tenro,
	Yotsuki,
	// Leaf
	Funato,
	Hyuga,
	Lee,
	Sarutobi,
	Senju,
	Uchiha,
	// Mist
	Hoshigaki,
	Hozuki,
	Karatachi,
	Suzumura,
	Terumi,
	Yuki,
	// Sand
	Houki,
	Jinton,
	Kazesuna,
	Kori,
	Namikaze,
	Oribe,
	Shirogane,
	// Stone
	Akafura,
	Kaguya,
	Kamizuru,
	Miyajima,
	// Whirlpool
	Uzumaki,
};

// ---------------------------------------------------------------------------
// Organised by village, mirrors the Luau village folder structure
// ---------------------------------------------------------------------------

export const CLAN_INFO_BY_VILLAGE: Record<string, Record<string, ClanData>> = {
	Cloud: {
		Chinoike,
		Hagane,
		Rai,
		Tenro,
		Yotsuki,
	},
	Leaf: {
		Funato,
		Hyuga,
		Lee,
		Sarutobi,
		Senju,
		Uchiha,
	},
	Mist: {
		Hoshigaki,
		Hozuki,
		Karatachi,
		Suzumura,
		Terumi,
		Yuki,
	},
	Sand: {
		Houki,
		Jinton,
		Kazesuna,
		Kori,
		Namikaze,
		Oribe,
		Shirogane,
	},
	Stone: {
		Akafura,
		Kaguya,
		Kamizuru,
		Miyajima,
	},
	Whirlpool: {
		Uzumaki,
	},
};
