interface ProgressionSkill {
	SkillName: string;
	Description: string;
	EXPToUnlock: number;
}

interface ProgressionTier {
	Name: string;
	Hint: string;
	Skills: ProgressionSkill[];
}

type ClanProgressionTable = Record<string, ProgressionTier[]>;

/** Clans that have a progression path */
export const CLANS_WITH_PROGRESSION = new Set(["Miyajima", "Hoshigaki", "Kamizuru"]);

export const ClanProgressionData: ClanProgressionTable = {
	Kamizuru: [
		{
			Name: "Honey",
			Hint: "Your bees have become increasingly immersive and aggressive in safeguarding their hives.",
			Skills: [
				{
					SkillName: "Honey Leaks",
					Description:
						"Your beehive releases honey, enticing and affecting foes with its honeyed allure, stirring the bees within to become increasingly aggressive.",
					EXPToUnlock: 250,
				},
			],
		},
		{
			Name: "Poison",
			Hint: "You've mastered the art of imbuing your bees with toxic potency.",
			Skills: [
				{
					SkillName: "Poisonous Stinger",
					Description:
						"A poisonous bee's stinger injects venom into its victim when it stings, causing varying reactions from mild pain to severe allergic reactions.",
					EXPToUnlock: 250,
				},
			],
		},
		{
			Name: "Servants",
			Hint: "The focus of your bees is on satisfying and defending their summoner.",
			Skills: [
				{
					SkillName: "Deathswarm",
					Description:
						"Bees protect their exhibit with strong instinctual behavior, forming a defensive barrier around you to shield you from potential threats.",
					EXPToUnlock: 250,
				},
			],
		},
	],

	Miyajima: [
		{
			Name: "Green",
			Hint: "The Crystal Release kekkei genkai has transformed into green-colored crystals, symbolizing significantly enhanced endurance.",
			Skills: [
				{
					SkillName: "Crystal Hardening",
					Description: "Your crystals trap enemies for a longer duration.",
					EXPToUnlock: 250,
				},
			],
		},
		{
			Name: "Blue",
			Hint: "The Crystal Release kekkei genkai has evolved into blue-colored crystals, indicating their ability to drain chakra.",
			Skills: [
				{
					SkillName: "Crystal Leech",
					Description: "Your crystals learn to absorb enemies chakra.",
					EXPToUnlock: 250,
				},
				{
					SkillName: "Crystal Attacks",
					Description: "Your crystals allow you to m1 enemies.",
					EXPToUnlock: 500,
				},
			],
		},
		{
			Name: "Red",
			Hint: "The Crystal Release kekkei genkai has shifted to red-colored crystals, embodying its newfound aggression.",
			Skills: [
				{
					SkillName: "Crystal Healing",
					Description: "Your crystals learn to absorb enemies health.",
					EXPToUnlock: 250,
				},
			],
		},
	],

	Hoshigaki: [
		{
			Name: "Whale",
			Hint: "The whale shark prowls the depths with a mysterious, immense power that echoes through the oceans' secrets.",
			Skills: [
				{
					SkillName: "Whale Bullet",
					Description: "Summon a Whale that fires a Water Bullet.",
					EXPToUnlock: 250,
				},
			],
		},
		{
			Name: "Mako",
			Hint: "The mako shark slices through the water like a phantom, its speed cloaked in mystery and awe.",
			Skills: [
				{
					SkillName: "Mako Dive",
					Description:
						"You learn the ability to Travel on water a lot faster than normal sharks and convert your speed into an Attack.",
					EXPToUnlock: 250,
				},
			],
		},
	],
};

export function getClanProgression(clan: string): ProgressionTier[] | undefined {
	return ClanProgressionData[clan];
}

export function hasClanProgression(clan: string): boolean {
	return CLANS_WITH_PROGRESSION.has(clan);
}
