import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface FamilyMember {
	Gender: string;
	Clan: string;
	UserId: number;
	FamilyID: string;
	MadeAt: number;
	Title: string;
}

interface FamilyVisualEntry {
	Player: Player;
	Title: string;
}

// ---------------------------------------------------------------------------
// Family module (inlined from Family.luau)
// ---------------------------------------------------------------------------

type TitleKey = string;

const titleConvertTable: Record<string, Record<string, string>> = {
	Parental: {
		Parental: "Grandparent",
		Sibling: "UncleAunt",
		Grandparent: "Ancestor",
		Child: "Sibling",
		Partner: "Parental",
	},
	Grandparent: {
		Parental: "Ancestor",
		Sibling: "GrandUncleAunt",
		Grandparent: "Ancestor",
		Child: "Parent",
		Partner: "Grandparent",
	},
	Child: {
		Parental: "Child",
		Sibling: "Sibling",
		UncleAunt: "NephewNiece",
		Grandparent: "Grandchild",
	},
};

const genderedPronouns: Record<string, Record<string, string>> = {
	Parental: { Male: "Father", Female: "Mother" },
	Child: { Male: "Son", Female: "Daughter" },
	UncleAunt: { Male: "Uncle", Female: "Aunt" },
	NephewNiece: { Male: "Nephew", Female: "Niece" },
	GrandUncleAunt: { Male: "Granduncle", Female: "Grandaunt" },
	Grandparent: { Male: "Grandfather", Female: "Grandmother" },
	Partner: { Male: "Husband", Female: "Wife" },
	Sibling: { Male: "Brother", Female: "Sister" },
};

function convertTitle(title: TitleKey, fromTitle: TitleKey): string {
	const row = titleConvertTable[fromTitle];
	if (row) {
		return row[title] ?? title;
	}
	return title;
}

function genderize(title: TitleKey, gender: string, ageDiff: number): string {
	const pronounRow = genderedPronouns[title];
	if (pronounRow) {
		let pronoun = pronounRow[gender] ?? title;
		if (title === "Sibling") {
			if (ageDiff === 0) {
				pronoun = `Twin ${pronoun}`;
			} else if (ageDiff > 0) {
				pronoun = `Younger ${pronoun}`;
			} else {
				pronoun = `Older ${pronoun}`;
			}
		}
		return pronoun;
	}
	return title;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function swap<T>(array: T[], i: number, j: number): void {
	const tmp = array[i];
	array[i] = array[j];
	array[j] = tmp;
}

function shuffle<T>(array: T[]): void {
	let counter = array.size();
	while (counter > 1) {
		const index = math.random(counter) - 1; // math.random is 1-based; TS arrays are 0-based
		swap(array, index, counter - 1);
		counter--;
	}
}

// ---------------------------------------------------------------------------
// FamilyData serialisation helpers
//
// PlayerData.FamilyData is stored as a JSON string representing FamilyMember[].
// PlayerData.FamilyID is stored as a string (numeric id).
// ---------------------------------------------------------------------------

function decodeFamilyData(raw: string): FamilyMember[] {
	if (raw === "" || raw === "Not Chosen") return [];
	const [ok, result] = pcall(() => game.GetService("HttpService").JSONDecode(raw) as FamilyMember[]);
	if (ok && result) return result as FamilyMember[];
	return [];
}

function encodeFamilyData(members: FamilyMember[]): string {
	return game.GetService("HttpService").JSONEncode(members);
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

const FAMILY_CAP = 12;

// Remote references
const Remotes = ReplicatedStorage.WaitForChild("Remotes") as Folder;
const UpdateFamilyRemote = Remotes.WaitForChild("UpdateFamily") as RemoteEvent;

@Service()
export class FamilyService implements OnStart {
	constructor(private readonly dataService: DataService) {}

	onStart() {
		// Handle already-connected players then subscribe
		for (const player of Players.GetPlayers()) {
			task.spawn(() => this.playerAdded(player));
		}
		Players.PlayerAdded.Connect((player) => this.playerAdded(player));

		// Re-broadcast family visuals whenever a new character enters Alive
		const alive = Workspace.WaitForChild("Alive") as Folder;
		alive.ChildAdded.Connect(() => {
			for (const p of Players.GetPlayers()) {
				this.updateFamilyVisual(p, false);
			}
		});

		// Initial visual push
		for (const p of Players.GetPlayers()) {
			this.updateFamilyVisual(p, false);
		}
	}

	// -------------------------------------------------------------------------
	// Public API
	// -------------------------------------------------------------------------

	/** Re-run family matching for a player and fire their UI. Exposed as the
	 *  equivalent of `_G.UpdateFamily`. */
	updateFamily(player: Player): void {
		this.playerAdded(player);
	}

	// -------------------------------------------------------------------------
	// Private: visual update
	// -------------------------------------------------------------------------

	private updateFamilyVisual(p: Player, _propagate: boolean): void {
		const profile = this.dataService.getProfile(p);
		if (!profile) return;

		const myData = profile.Data;
		const myFamilyMembers = decodeFamilyData(myData.FamilyData);
		if (myFamilyMembers.size() === 0) return;

		const familyArray: FamilyVisualEntry[] = [];

		for (const member of myFamilyMembers) {
			const p2 = Players.GetPlayerByUserId(member.UserId);
			if (!p2) continue;

			const profile2 = this.dataService.getProfile(p2);
			if (!profile2) continue;

			const data2 = profile2.Data;
			if (tostring(data2.MadeAt) === tostring(member.MadeAt)) {
				familyArray.push({
					Player: p2,
					Title: genderize(
						member.Title,
						data2.Gender,
						(myData.Age as number) - (data2.Age as number),
					),
				});
			}
		}

		UpdateFamilyRemote.FireClient(p, familyArray);
	}

	// -------------------------------------------------------------------------
	// Private: family matching on join
	// -------------------------------------------------------------------------

	private playerAdded(player: Player): void {
		// Wait for the profile to be loaded
		const profile = this.dataService.waitForProfile(player);
		if (!profile) return;
		const myData = profile.Data;

		const existingFamily = decodeFamilyData(myData.FamilyData);
		if (existingFamily.size() >= FAMILY_CAP) {
			// Already at cap — just push visuals
			task.wait(3);
			this.updateFamilyVisual(player, true);
			return;
		}

		const playersInGame = Players.GetPlayers();
		shuffle(playersInGame);

		// Accumulated new members for THIS player
		const familyArray: FamilyMember[] = [];

		const hasFamilyMember = (title: string, gender: string): boolean => {
			for (const m of familyArray) {
				if (m.Title === title && m.Gender === gender) return true;
			}
			return false;
		};

		const getFamilyMembers = (p: Player, filterTitle?: string): FamilyMember[] => {
			const p2Profile = this.dataService.getProfile(p);
			if (!p2Profile) return [];

			const members = decodeFamilyData(p2Profile.Data.FamilyData);
			const result: FamilyMember[] = [];
			for (const m of members) {
				if (
					m.UserId !== player.UserId &&
					!(filterTitle !== undefined && m.Title !== filterTitle)
				) {
					result.push({
						Gender: m.Gender,
						Clan: m.Clan,
						UserId: p.UserId,
						FamilyID: m.FamilyID,
						MadeAt: m.MadeAt,
						Title: m.Title,
					});
				}
			}
			return result;
		};

		const isAlreadyFamily = (p: Player): boolean => {
			const p2Profile = this.dataService.getProfile(p);
			if (!p2Profile) return false;

			const members = decodeFamilyData(p2Profile.Data.FamilyData);
			for (const m of members) {
				if (
					m.UserId === player.UserId &&
					tostring(m.MadeAt) === tostring(myData.MadeAt)
				) {
					return true;
				}
			}
			return false;
		};

		for (const p of playersInGame) {
			if (p === player) continue;

			const p2Profile = this.dataService.getProfile(p);
			if (!p2Profile) continue;

			const data2 = p2Profile.Data;

			if (
				data2.Gender !== "Not Chosen" &&
				data2.Clan === myData.Clan &&
				data2.FamilyID === myData.FamilyID
			) {
				const ageDifference = math.abs((data2.Age as number) - (myData.Age as number));
				let title: string | undefined;

				if (
					(data2.Age as number) >= (myData.Age as number) + 17 &&
					!hasFamilyMember("Parental", data2.Gender)
				) {
					title = "Parental";
				} else if (
					(data2.Age as number) >= (myData.Age as number) + 34 &&
					!hasFamilyMember("Grandparent", data2.Gender)
				) {
					title = "Grandparent";
				} else if (ageDifference < 9) {
					if (getFamilyMembers(p, "Sibling").size() < 3) {
						title = "Sibling";
					}
				} else if (getFamilyMembers(p, "Cousin").size() < 5) {
					title = "Cousin";
				}

				if (title !== undefined && !isAlreadyFamily(p)) {
					// Add p to this player's family list
					const memberEntry: FamilyMember = {
						Gender: data2.Gender,
						Clan: data2.Clan,
						UserId: p.UserId,
						FamilyID: data2.FamilyID,
						MadeAt: data2.MadeAt as number,
						Title: title,
					};
					familyArray.push(memberEntry);

					// Add this player to p's family list
					const playerMemberEntry: FamilyMember = {
						Gender: myData.Gender,
						Clan: myData.Clan,
						UserId: player.UserId,
						FamilyID: myData.FamilyID,
						MadeAt: myData.MadeAt as number,
						Title: convertTitle(title, "Child"),
					};
					const p2Family = decodeFamilyData(data2.FamilyData);
					p2Family.push(playerMemberEntry);
					p2Profile.Data.FamilyData = encodeFamilyData(p2Family);

					// Propagate extended family relations (non-Cousin titles)
					if (title !== "Cousin") {
						const extendedFamily = getFamilyMembers(p);
						for (const extMember of extendedFamily) {
							const converted: FamilyMember = {
								...extMember,
								Title: convertTitle(extMember.Title, title),
							};
							familyArray.push(converted);
						}
					}
				}
			}
		}

		// Commit all new family members into this player's data
		if (familyArray.size() > 0) {
			const currentFamily = decodeFamilyData(myData.FamilyData);
			for (const m of familyArray) {
				currentFamily.push(m);
			}
			profile.Data.FamilyData = encodeFamilyData(currentFamily);
		}

		task.wait(3);
		this.updateFamilyVisual(player, true);
	}
}
