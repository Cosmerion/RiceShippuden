export interface HotbarSlot {
	HotbarNumber: string;
	ToolName: string;
}

export interface EyeSkills {
	[skillName: string]: boolean;
}

export interface PlayerData {
	// Identity
	Name: string;
	Gender: string;
	Age: number;
	MadeAt: number;
	Lifespan: number;
	Playtime: number;

	// Village & Clan
	Village: string;
	Clan: string;
	ClanType: string;
	ClanPath: string;
	ClanEXP: number;
	ClanPathPicked: boolean;

	// Rank & Progression
	Rank: number;
	Title: string;
	LastRankUp: number;
	Experience: number;
	MissionExperience: number;
	HandsignExperience: number;

	// Elements
	Element1: string;
	Element2: string;
	Element1Known: boolean;
	Element2Known: boolean;

	// Stats
	Health: number;
	Chakra: number;
	Hunger: number;
	Currency: number;
	Notoriety: number;
	Luck: number;
	Posture: number;

	// Stat Points
	SkillPoints: number;
	SpentSkillPoints: number;
	AttributePoints: number;
	MiscPoints: number;
	TalentPoints: number;
	HealthStat: number;
	ChakraStat: number;
	SensoryStat: number;
	UtilityStat: number;

	// Appearance
	SkinColor: string;
	HairColor: string;
	Hair: string;
	EyeColor: string;
	Brows: number;
	Mouth: number;
	Height: number;
	FacialMarking: number;
	FacialMarkingColor: string;
	Morph: string;
	MorphEnabled: boolean;

	// Eyes
	LeftEyeColor: string;
	RightEyeColor: string;
	LeftEyeType: string;
	RightEyeType: string;
	LeftEyeBlindness: boolean;
	RightEyeBlindness: boolean;
	LeftEyeOwner: string;
	RightEyeOwner: string;
	LeftEyeSkills: EyeSkills;
	RightEyeSkills: EyeSkills;
	MangekyoEXP: number;

	// Outfit
	Shirt: string;
	Pants: string;
	Headband: string;
	HeadbandVillage: string;
	HeadbandColor: string;
	Anbu: string;
	Accessories: string[];
	AccessoryColors: string[];
	EquippedBody: string;
	SquadMarkerColor: string;
	VillageOutfit: string;

	// Combat State
	InCombat: boolean;
	Hunted: boolean;
	InBerserk: boolean;
	InStage2: boolean;
	FightingStyle: string;
	TrainingThing: string;

	// Clan-Specific Chakra
	SenjutsuChakra: number;
	SoHChakra: number;
	GourdChakra: number;
	CM2Chakra: number;
	GatesEXP: number;
	EXPRestore1: number;

	// Jinchuriki
	Jin: string;
	JinEXP: number;
	JinSealType: string;
	LastBerserk: number;
	LastJinComplement: number;
	LastJinInsult: number;

	// Exam / Events
	InChuninExams: boolean;
	ParticipatedInPrelims: boolean;
	InJouninExams: boolean;
	ParticipatedInJouninExams: boolean;
	Era: number;

	// Economy
	PaidToEco: boolean;
	Inventory: string[];
	DateRecord: number;

	// Social
	FamilyData: string;
	FamilyID: string;
	Associates: string[];
	WasInSound: boolean;

	// Migration flags
	HasSetExpThingy: boolean;
	LastRankUpValue: number;

	// Misc
	LastDay: number;
	FTGTags: string[];
	CopiedJutsu: string[];
	OptionalWipe: boolean;
	HasHadHardcodeSet: boolean;
	Prestiged: boolean;
	ResetTalents: boolean;
	TalentChoice: string;
	PlayerTalents: string[];
	PathsData: Record<string, unknown>;

	// Keybinds / Phrases
	PhraseBind: string;
	Phrase1: string;
	Phrase2: string;
	Phrase3: string;

	// Extra Slots
	EightSlot: string;
	NineSlot: string;
	ZeroSlot: string;

	// Camera / Positions
	PlayerCF: string;
	KamuiCF: string;
	SharkCF: string;
	InSharkStomach: boolean;

	// Skills
	Skills: string[];
	Hotbar: HotbarSlot[];
	Cooldowns: Record<string, number>;
}

export const DefaultPlayerData: PlayerData = {
	Name: "",
	Gender: "Male",
	Age: 5,
	MadeAt: 0,
	Lifespan: 80,
	Playtime: 0,

	Village: "",
	Clan: "",
	ClanType: "Normal",
	ClanPath: "",
	ClanEXP: 0,
	ClanPathPicked: false,

	Rank: 1,
	Title: "",
	LastRankUp: 0,
	Experience: 0,
	MissionExperience: 0,
	HandsignExperience: 0,

	Element1: "",
	Element2: "",
	Element1Known: false,
	Element2Known: false,

	Health: 100,
	Chakra: 100,
	Hunger: 100,
	Currency: 0,
	Notoriety: 0,
	Luck: 0,
	Posture: 100,

	SkillPoints: 0,
	SpentSkillPoints: 0,
	AttributePoints: 0,
	MiscPoints: 0,
	TalentPoints: 0,
	HealthStat: 0,
	ChakraStat: 0,
	SensoryStat: 0,
	UtilityStat: 0,

	SkinColor: "",
	HairColor: "",
	Hair: "",
	EyeColor: "",
	Brows: 0,
	Mouth: 0,
	Height: 1,
	FacialMarking: 0,
	FacialMarkingColor: "",
	Morph: "",
	MorphEnabled: false,

	LeftEyeColor: "",
	RightEyeColor: "",
	LeftEyeType: "",
	RightEyeType: "",
	LeftEyeBlindness: false,
	RightEyeBlindness: false,
	LeftEyeOwner: "",
	RightEyeOwner: "",
	LeftEyeSkills: {},
	RightEyeSkills: {},
	MangekyoEXP: 0,

	Shirt: "",
	Pants: "",
	Headband: "",
	HeadbandVillage: "",
	HeadbandColor: "",
	Anbu: "",
	Accessories: [],
	AccessoryColors: [],
	EquippedBody: "",
	SquadMarkerColor: "",
	VillageOutfit: "",

	InCombat: false,
	Hunted: false,
	InBerserk: false,
	InStage2: false,
	FightingStyle: "",
	TrainingThing: "",

	SenjutsuChakra: 0,
	SoHChakra: 0,
	GourdChakra: 0,
	CM2Chakra: 0,
	GatesEXP: 0,
	EXPRestore1: 0,

	Jin: "",
	JinEXP: 0,
	JinSealType: "",
	LastBerserk: 0,
	LastJinComplement: 0,
	LastJinInsult: 0,

	InChuninExams: false,
	ParticipatedInPrelims: false,
	InJouninExams: false,
	ParticipatedInJouninExams: false,
	Era: 1,

	PaidToEco: false,
	Inventory: [],
	DateRecord: 0,

	FamilyData: "",
	FamilyID: "",
	Associates: [],
	WasInSound: false,

	LastDay: 0,
	FTGTags: [],
	CopiedJutsu: [],
	HasSetExpThingy: false,
	LastRankUpValue: 0,
	OptionalWipe: false,
	HasHadHardcodeSet: false,
	Prestiged: false,
	ResetTalents: false,
	TalentChoice: "",
	PlayerTalents: [],
	PathsData: {},

	PhraseBind: "Z",
	Phrase1: "",
	Phrase2: "",
	Phrase3: "",

	EightSlot: "",
	NineSlot: "",
	ZeroSlot: "",

	PlayerCF: "",
	KamuiCF: "",
	SharkCF: "",
	InSharkStomach: false,

	Skills: [],
	Hotbar: [],
	Cooldowns: {},
};
