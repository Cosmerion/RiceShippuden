import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage } from "@rbxts/services";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// TalentData module (lives in ReplicatedStorage.Modules.TalentData)
// ---------------------------------------------------------------------------

interface TalentEntry {
	Rarity: string;
	onlyonce?: boolean;
	[key: string]: unknown;
}

interface TalentDataModule {
	Talents: Record<string, TalentEntry>;
}

const TalentData = require(
	(ReplicatedStorage.WaitForChild("Modules") as Folder).WaitForChild(
		"TalentData",
	) as ModuleScript,
) as TalentDataModule;

// ---------------------------------------------------------------------------
// Remotes
// ---------------------------------------------------------------------------

const Remotes = ReplicatedStorage.WaitForChild("Remotes") as Folder;

function getRemoteEvent(name: string): RemoteEvent {
	return Remotes.WaitForChild(name) as RemoteEvent;
}

function getRemoteFunction(name: string): RemoteFunction {
	return Remotes.WaitForChild(name) as RemoteFunction;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TalentChoice {
	Selection: string[];
	Type: string;
}

type PlayerChoices = TalentChoice[];

// ---------------------------------------------------------------------------
// Rarity / card helpers
// ---------------------------------------------------------------------------

interface RarityEntry {
	name: string;
	weight: number;
}

function buildRarityTable(multiplier: number): RarityEntry[] {
	const luck = 1 + multiplier / 2;
	return [
		{ name: "Legendary", weight: 2 },
		{ name: "Rare", weight: 14 },
		{ name: "Common", weight: 88 / luck },
	];
}

function chooseRarity(multiplier: number): string {
	const rarities = buildRarityTable(multiplier);
	let totalWeight = 0;
	for (const r of rarities) totalWeight += r.weight;

	const chance = math.random(1, totalWeight);
	let counter = 0;
	for (const r of rarities) {
		counter += r.weight;
		if (chance <= counter) return r.name;
	}
	return "Common";
}

function getAvailableCards(
	rarity: string,
	ownedTalents: ReadonlyArray<string>,
): string[] {
	const cards: string[] = [];
	for (const [talentName, entry] of pairs(TalentData.Talents)) {
		const alreadyOwned = entry.onlyonce === true && ownedTalents.includes(talentName as string);
		if (entry.Rarity === rarity && !alreadyOwned) {
			cards.push(talentName as string);
		}
	}
	return cards;
}

function pickCard(cards: string[]): string | undefined {
	if (cards.size() === 0) return undefined;
	if (cards.size() === 1) return cards[0];
	return cards[math.random(0, cards.size() - 1)];
}

function removeAlreadyPicked(available: string[], picked: string[]): string[] {
	return available.filter((c) => !picked.includes(c));
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class TalentsService implements OnStart {
	/** In-memory pending card choices per player (keyed by UserId for safety) */
	private choices = new Map<number, PlayerChoices>();

	constructor(private readonly dataService: DataService) {}

	// -------------------------------------------------------------------------
	// Lifecycle
	// -------------------------------------------------------------------------

	onStart(): void {
		const talentChoiceRemote = getRemoteFunction("TalentChoice");
		const getTalentsRemote = getRemoteFunction("GetTalents");
		const talentChoiceChanged = getRemoteEvent("TalentChoiceChanged");

		// GetTalents – return an empty table (stub matching original behaviour)
		getTalentsRemote.OnServerInvoke = (_player: Player) => {
			return [];
		};

		// TalentChoice – player picks a card from their pending queue
		talentChoiceChanged; // referenced below inside the invoke handler
		talentChoiceRemote.OnServerInvoke = (player: Player, ...args: unknown[]) => {
			const talent = args[0] as string;
			return this.handleTalentChoice(player, talent, talentChoiceChanged);
		};

		Players.PlayerAdded.Connect((player) =>
			this.onPlayerAdded(player, talentChoiceChanged),
		);

		// Handle players already in the server
		for (const player of Players.GetPlayers()) {
			task.spawn(() => this.onPlayerAdded(player, talentChoiceChanged));
		}
	}

	// -------------------------------------------------------------------------
	// Player join
	// -------------------------------------------------------------------------

	private onPlayerAdded(player: Player, talentChoiceChanged: RemoteEvent): void {
		const uid = player.UserId;

		// Initialise or restore the pending choices queue
		if (!this.choices.has(uid)) {
			this.choices.set(uid, []);
		}

		player.CharacterAdded.Connect((character) => {
			this.onCharacterAdded(player, character, talentChoiceChanged);
		});
	}

	private onCharacterAdded(
		player: Player,
		_character: Model,
		talentChoiceChanged: RemoteEvent,
	): void {
		const uid = player.UserId;

		if (!this.choices.has(uid)) {
			this.choices.set(uid, []);
		}

		// Re-broadcast any pending choice
		const pending = this.choices.get(uid)!;
		if (pending.size() > 0) {
			talentChoiceChanged.FireClient(player, pending[0]);
		}

		task.spawn(() => {
			const profile = this.dataService.waitForProfile(player);

			// Restore talents from PlayerTalents string array into the in-memory
			// profile (reconcile any that were saved but not yet reflected)
			for (const talentName of profile.Data.PlayerTalents) {
				if (talentName !== "") {
					// PlayerTalents already is the source of truth; nothing extra to do.
				}
			}

			// Award cards if the player has no remaining TalentPoints
			if (profile.Data.TalentPoints <= 0) {
				profile.Data.TalentPoints = 5;
				this.giveCards(player, talentChoiceChanged);

				if (profile.Data.ResetTalents) {
					profile.Data.ResetTalents = false;
					this.giveCards(player, talentChoiceChanged);
				}
			}

			// Sync village attribute to character
			const character = player.Character;
			if (character) {
				character.SetAttribute("Village", profile.Data.Village);
			}

			// Watch for TalentPoints hitting 0 again (level-up trigger)
			profile.Data; // profile is live; listen via a polling approach or
			// hook into DataService update. We replicate the Changed listener
			// pattern using a simple spawn loop matching the original intent.
			task.spawn(() => {
				while (player.IsDescendantOf(Players)) {
					task.wait(1);
					if (!this.dataService.isLoaded(player)) continue;
					const p = this.dataService.getProfile(player);
					if (!p) continue;
					if (p.Data.TalentPoints <= 0) {
						p.Data.TalentPoints = 5;
						this.giveCards(player, talentChoiceChanged);

						if (p.Data.ResetTalents) {
							p.Data.ResetTalents = false;
							this.giveCards(player, talentChoiceChanged);
						}
					}
				}
			});
		});
	}

	// -------------------------------------------------------------------------
	// Card generation
	// -------------------------------------------------------------------------

	private giveCards(player: Player, talentChoiceChanged: RemoteEvent): void {
		const uid = player.UserId;
		const profile = this.dataService.getProfile(player);
	if (!profile) return;
		if (!profile) return;

		const plrChoices = this.choices.get(uid)!;

		// Wait until no other choice is pending (matches original busy-wait)
		while (plrChoices.size() > 0) {
			task.wait(0.1);
		}

		const ownedTalents = profile.Data.PlayerTalents;
		const luck = profile.Data.Luck;

		const cardDraws = 4;
		const drawnCards: string[] = [];

		for (let i = 0; i < cardDraws; i++) {
			const rarity = chooseRarity(luck);
			let available = removeAlreadyPicked(
				getAvailableCards(rarity, ownedTalents),
				drawnCards,
			);

			let card = pickCard(available);

			// Fallback: retry with a fresh rarity roll until we find something
			if (card === undefined && drawnCards.size() === 0) {
				let retryCard: string | undefined;
				while (retryCard === undefined) {
					const retryRarity = chooseRarity(luck);
					const retryAvailable = removeAlreadyPicked(
						getAvailableCards(retryRarity, ownedTalents),
						drawnCards,
					);
					retryCard = pickCard(retryAvailable);
				}
				card = retryCard;
			}

			if (card !== undefined) {
				drawnCards.push(card);
			}
		}

		// 1-in-3 chance to append a Fold option
		if (math.random(1, 3) === 1) {
			drawnCards.push("Fold");
		}

		// Enqueue as the next pending choice
		const newChoice: TalentChoice = {
			Selection: drawnCards,
			Type: "Talents",
		};
		plrChoices.push(newChoice);

		talentChoiceChanged.FireClient(player, plrChoices[0]);
	}

	// -------------------------------------------------------------------------
	// TalentChoice remote handler
	// -------------------------------------------------------------------------

	private handleTalentChoice(
		player: Player,
		talent: string,
		talentChoiceChanged: RemoteEvent,
	): undefined {
		const uid = player.UserId;
		const plrChoices = this.choices.get(uid);
		if (!plrChoices || plrChoices.size() === 0) return undefined;

		const currentChoice = plrChoices[0];

		// Validate talent is in the current selection
		let valid = currentChoice.Selection.includes(talent);

		// Also validate against TalentData (unless it's "Fold")
		if (talent !== "Fold" && !TalentData.Talents[talent]) {
			valid = false;
		}

		if (!valid) {
			talentChoiceChanged.FireClient(player, plrChoices[0]);
			return undefined;
		}

		// Remove the current choice from the queue
		plrChoices.remove(0);

		const profile = this.dataService.getProfile(player);
	if (!profile) return;
		if (!profile) return undefined;

		if (talent === "Fold") {
			profile.Data.ResetTalents = true;
		} else {
			// Add the talent if not already owned
			if (!profile.Data.PlayerTalents.includes(talent)) {
				profile.Data.PlayerTalents.push(talent);
			}
		}

		talentChoiceChanged.FireClient(player, plrChoices[0] as TalentChoice | undefined);
		return undefined;
	}
}
