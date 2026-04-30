import { Service, OnStart } from "@flamework/core";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// Clan progression data types
// ---------------------------------------------------------------------------

export interface ClanSkill {
	/** Display name of the skill. */
	SkillName: string;
	/** Flavour-text description shown in the UI. */
	Description: string;
	/** Amount of ClanEXP required to unlock this skill. */
	EXPToUnlock: number;
}

export interface ClanTier {
	/** Name of this progression tier (e.g. "Honey", "Green", "Whale"). */
	Name: string;
	/** Short hint shown when the tier is reached. */
	Hint: string;
	/** Ordered list of skills unlocked within this tier. */
	Skills: ClanSkill[];
}

/** Clans that have a defined progression path. */
export type ProgressionClan = "Miyajima" | "Hoshigaki" | "Kamizuru";

// ---------------------------------------------------------------------------
// Static progression table  (mirrors ClanProgression.luau exactly)
// ---------------------------------------------------------------------------

const PROGRESSION_TABLE: Record<ProgressionClan, ClanTier[]> = {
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
			Hint: "You've mastered the art of imbuing your bees with toxic potency, reportedly causing adversaries to succumb, sometimes even to the point of collapse.",
			Skills: [
				{
					SkillName: "Poisonous Stinger",
					Description:
						"A poisonous bee's stinger injects venom into its victim when it stings. This venom can cause varying reactions depending on the species and the individual's sensitivity, ranging from mild pain, swelling, and itching to more severe allergic reactions or even systemic effects in extreme cases. The potency and effects of the venom can differ between bee species, making some stings more dangerous than others.",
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
						"Bees that protect their exhibit a strong instinctual behavior known as queen guarding. They form a defensive barrier around you to shield you from potential threats such as predators or intruding bees from other colonies.",
					EXPToUnlock: 250,
				},
			],
		},
	],

	Miyajima: [
		{
			Name: "Green",
			Hint: "The Crystal Release kekkei genkai has transformed into green-colored crystals, symbolizing its significantly enhanced endurance.",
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
		// Great White tier is intentionally commented out in the source — preserved here as a note.
		// {
		//   Name: "Great White",
		//   Hint: "You learn the ways of the Great White Shark.",
		//   Skills: [
		//     { SkillName: "Crystal Healing", Description: "Your crystals learn to absorb enemies health.", EXPToUnlock: 250 }
		//   ]
		// }
	],
};

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class ClanProgressionService implements OnStart {
	constructor(private readonly dataService: DataService) {}

	onStart() {
		// No recurring startup logic needed — methods are called on demand.
	}

	/**
	 * Returns true when the given clan name has a defined progression path.
	 * Mirrors `module.CheckClanPath` from ClanProgression.luau.
	 */
	checkClanPath(clan: string): clan is ProgressionClan {
		const hasProgression = clan === "Miyajima" || clan === "Hoshigaki" || clan === "Kamizuru";
		if (hasProgression) {
			print("[ClanProgressionService] hasprogression");
		}
		return hasProgression;
	}

	/**
	 * Returns the full ordered tier array for a clan that has progression, or
	 * `undefined` if the clan has no progression path.
	 * Mirrors `module.GetProg` from ClanProgression.luau.
	 */
	getProg(clan: string): ClanTier[] | undefined {
		if (!this.checkClanPath(clan)) return undefined;
		return PROGRESSION_TABLE[clan];
	}

	/**
	 * Returns the tier data for the player's current ClanPath index, or
	 * `undefined` if the player's clan has no progression or the index is
	 * out of range.
	 */
	getCurrentTier(player: Player): ClanTier | undefined {
		const clan = this.dataService.getStat(player, "Clan") ?? "";
		const clanPath = this.dataService.getStat(player, "ClanPath") ?? "";
		const tiers = this.getProg(clan);
		if (!tiers) return undefined;

		const tierIndex = tiers.findIndex((t) => t.Name === clanPath);
		if (tierIndex === -1) return undefined;
		return tiers[tierIndex];
	}

	/**
	 * Checks whether the player has accumulated enough ClanEXP to advance to
	 * the next tier and, if so, updates their ClanPath in DataService.
	 *
	 * Returns the newly entered tier, or `undefined` if no advance occurred.
	 */
	tryAdvanceTier(player: Player): ClanTier | undefined {
		const clan = this.dataService.getStat(player, "Clan") ?? "";
		const tiers = this.getProg(clan);
		if (!tiers) return undefined;

		const clanPath = this.dataService.getStat(player, "ClanPath") ?? "";
		const clanEXP = this.dataService.getStat(player, "ClanEXP") ?? 0;

		// Find the next tier after the current one
		const currentIndex = tiers.findIndex((t) => t.Name === clanPath);
		const nextIndex = currentIndex + 1;
		if (nextIndex >= tiers.size()) return undefined;

		const nextTier = tiers[nextIndex];

		// Sum up the EXP cost of all skills in the next tier
		const expRequired = nextTier.Skills.reduce((acc, skill) => acc + skill.EXPToUnlock, 0);
		if (clanEXP < expRequired) return undefined;

		this.dataService.setStat(player, "ClanPath", nextTier.Name);
		this.dataService.setStat(player, "ClanEXP", clanEXP - expRequired);
		print(
			`[ClanProgressionService] ${player.Name} advanced to ${clan} tier: ${nextTier.Name}`,
		);
		return nextTier;
	}
}
