export const SCROLL_COMMON: string[] = [
	"Respec Scroll",
	"Wipe Scroll",
	"Scroll of Knowledge",
	// "Forbidden Ressurrection Technique"
];

export const SCROLL_UNCOMMON: string[] = [
	// "Rasengan",
	"Body Flicker",
	"Headhunter",
	"Fuma Shuriken",
	// "Curse of the Hokage",
	// "Lightning Fast Summoning",
];

export const SCROLL_RARE: string[] = [
	// "Summoning: Giant Slug",
	"Demon Flip",
	"Multiple Shadow Clones",
	"Gates Scroll",
	// "Seven Heavens Breathing"
];

export type ScrollRarity = "Common" | "Uncommon" | "Rare";

const SCROLL_TABLES: Record<ScrollRarity, string[]> = {
	Common: SCROLL_COMMON,
	Uncommon: SCROLL_UNCOMMON,
	Rare: SCROLL_RARE,
};

const SCROLL_WEBHOOK_URL = "https://discord.com/api/webhooks/1486355189358399701/k_qae_k_gNB_jS0S6AkkJrLKsbrcBUIgBIQxEj1VQoA3ks4HKzq4dfDTMjK3s0Lq60M9";

/**
 * Picks a random skill from the rarity pool, avoiding duplicates the player already has.
 * Writes directly to the player's profile data via DataService.
 */
export function giveScrollSkill(
	player: Player,
	rarity: ScrollRarity,
	getSkills: () => string[],
	addSkill: (skill: string) => void,
): void {
	const rarityTable = SCROLL_TABLES[rarity];
	let skill = rarityTable[math.random(0, rarityTable.size() - 1)];
	const existingSkills = getSkills();

	if (existingSkills.includes(skill)) {
		let tries = 0;
		while (existingSkills.includes(skill) && tries < 20) {
			skill = rarityTable[math.random(0, rarityTable.size() - 1)];
			tries++;
		}
	}

	addSkill(skill);

	// TODO: WebhookService.send(SCROLL_WEBHOOK_URL, `${player.Name} has used a ${rarity} skill scroll and learned the ${skill} technique.`)
}
