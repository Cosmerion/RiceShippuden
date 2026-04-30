import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// Place IDs
const LOBBY_PLACE_ID = 96873682022320;

// Loot chances (1-in-N)
const ARTIFACT_CHANCE = 20000;
const RARE_CHANCE = 1000;

@Service()
export class FFAExpiService implements OnStart {
	/** Populated at startup from ServerStorage model pools. */
	private artifactLootPool: Instance[] = [];
	private rareLootPool: Instance[] = [];

	constructor(private dataService: DataService) {}

	onStart() {
		// Pre-fetch loot pools once at service start so they are ready when
		// an expedition begins.
		const models = ServerStorage.WaitForChild("Models") as Folder;
		this.artifactLootPool = (models.WaitForChild("Artifact") as Folder).GetChildren();
		this.rareLootPool = (models.WaitForChild("RareTrinket") as Folder).GetChildren();
	}

	// ─── Public entry-point called by ExpeditionHandlerService ───────────────

	/**
	 * Run a Free-For-All expedition match between two team folders.
	 * Each folder's children are named after the players on that team.
	 */
	runFFAExpi(t1: Folder, t2: Folder): void {
		// Signal to clients that an expedition is active.
		(Workspace.WaitForChild("Expo") as BoolValue).Value = true;

		// After a 10-second grace period, mark every enemy as a target for each
		// player using the placeTarget RemoteEvent.
		task.delay(10, () => {
			task.spawn(() => {
				for (const p of t1.GetChildren()) {
					const player = Players.FindFirstChild(p.Name) as Player | undefined;
					if (!player) continue;
					print("Team1: " + p.Name);
					for (const b of t2.GetChildren()) {
						if (!player || b.Name === player.Name) continue;
						const aliveFolder = Workspace.FindFirstChild("Alive") as Folder | undefined;
						const enemyChar = aliveFolder?.WaitForChild(b.Name, 15) as Model | undefined;
						const tomark = enemyChar?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
						if (!tomark) continue;
						player.RequestStreamAroundAsync(tomark.Position);
						task.wait(2);
						player.RequestStreamAroundAsync(tomark.Position);
						print("MARKED HIM!");
						(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent | undefined)?.FireClient(
							player,
							tomark,
							true,
						);
					}
				}
			});

			task.spawn(() => {
				for (const p of t2.GetChildren()) {
					const player = Players.FindFirstChild(p.Name) as Player | undefined;
					if (!player) continue;
					print("Team2: " + p.Name);
					for (const b of t1.GetChildren()) {
						if (!player || b.Name === player.Name) continue;
						const aliveFolder = Workspace.FindFirstChild("Alive") as Folder | undefined;
						const enemyChar = aliveFolder?.WaitForChild(b.Name, 15) as Model | undefined;
						const tomark = enemyChar?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
						if (!tomark) continue;
						player.RequestStreamAroundAsync(tomark.Position);
						task.wait(2);
						player.RequestStreamAroundAsync(tomark.Position);
						print("MARKED HIM!2");
						(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent | undefined)?.FireClient(
							player,
							tomark,
							true,
						);
					}
				}
			});
		});

		// ── Death / disconnect listeners ──────────────────────────────────────

		// Track which players have been eliminated.
		const t1Died: string[] = [];
		const t2Died: string[] = [];

		// Wire up Humanoid.Died for every Team1 player.
		for (const t of t1.GetChildren()) {
			const player = Players.FindFirstChild(t.Name) as Player | undefined;
			if (!player) continue;
			const character = player.Character;
			if (!character) continue;
			const humanoid = character.FindFirstChildOfClass("Humanoid");
			if (!humanoid) continue;
			humanoid.Died.Connect(() => {
				t1Died.push(player.Name);
				this.checkForWin(t2, "T2", t1, t2, t1Died, t2Died);
				player.Kick("Pathetic...");
			});
		}

		// Wire up Humanoid.Died for every Team2 player.
		for (const t of t2.GetChildren()) {
			const player = Players.FindFirstChild(t.Name) as Player | undefined;
			if (!player) continue;
			const character = player.Character;
			if (!character) continue;
			const humanoid = character.FindFirstChildOfClass("Humanoid");
			if (!humanoid) continue;
			humanoid.Died.Connect(() => {
				t2Died.push(player.Name);
				player.Kick("Pathetic...");
				this.checkForWin(t1, "T1", t1, t2, t1Died, t2Died);
			});
		}

		// Handle players who disconnect instead of dying.
		Players.PlayerRemoving.Connect((plr) => {
			if (t1.FindFirstChild(plr.Name)) {
				t1Died.push(plr.Name);
				this.checkForWin(t2, "T2", t1, t2, t1Died, t2Died);
			}

			if (t2.FindFirstChild(plr.Name)) {
				t2Died.push(plr.Name);
				this.checkForWin(t1, "T1", t1, t2, t1Died, t2Died);
			}
		});
	}

	// ─── Private helpers ─────────────────────────────────────────────────────

	/**
	 * Check if the given team has won by eliminating all opponents.
	 * "T1" checks whether all of T2 are dead; "T2" checks whether all of T1 are dead.
	 */
	private checkForWin(
		team: Folder,
		typ: "T1" | "T2",
		t1: Folder,
		t2: Folder,
		t1Died: string[],
		t2Died: string[],
	): void {
		if (typ === "T1") {
			// T1 wins when every T2 member has died / disconnected.
			for (const t of team.GetChildren()) {
				const player = Players.FindFirstChild(t.Name) as Player | undefined;
				if (!player) return;

				let won = true;
				for (const b of t2.GetChildren()) {
					if (Players.FindFirstChild(b.Name) && !t2Died.includes(b.Name)) {
						won = false;
					}
				}
				if (won) {
					this.winExpo(team);
				}
			}
		} else {
			// T2 wins when every T1 member has died / disconnected.
			for (const t of team.GetChildren()) {
				const player = Players.FindFirstChild(t.Name) as Player | undefined;
				if (!player) return;

				let won = true;
				for (const b of t1.GetChildren()) {
					if (Players.FindFirstChild(b.Name) && !t1Died.includes(b.Name)) {
						won = false;
					}
				}
				if (won) {
					this.winExpo(team);
				}
			}
		}
	}

	/** Hand out rewards and teleport everyone back to the lobby. */
	private winExpo(team: Folder): void {
		this.giveRewards(team);
		task.wait(15);

		const teleportService = game.GetService("TeleportService");
		for (const b of Players.GetPlayers()) {
			print("TPING THEM OUT");
			task.spawn(() => {
				b.LoadCharacter();
				task.wait(0.1);
				b.LoadCharacter();
				task.wait(5);
				// Clear in-combat flag stored on the character.
				const inCombat = b.FindFirstChild("InCombat") as BoolValue | undefined;
				if (inCombat) inCombat.Value = false;
				const aliveChar = (Workspace.FindFirstChild("Alive") as Folder | undefined)
					?.WaitForChild(b.Name, 10) as Model | undefined;
				if (aliveChar) {
					new Instance("ForceField", aliveChar);
				}
			});
			teleportService.Teleport(LOBBY_PLACE_ID, b);
		}
	}

	/**
	 * Give expedition rewards to all members of the winning team.
	 * Mirrors the original Luau reward logic, ported to the ProfileService data model.
	 */
	private giveRewards(winningTeam: Folder): void {
		// Announce the result.
		(ReplicatedStorage.FindFirstChild("Events")
			?.FindFirstChild("Notify") as RemoteEvent | undefined)?.FireAllClients("Expedition", "Title");
		(ReplicatedStorage.FindFirstChild("Events")
			?.FindFirstChild("Notify") as RemoteEvent | undefined)?.FireAllClients(
			winningTeam.Name + " HAS WON",
			"Description",
		);

		for (const playerEntry of winningTeam.GetChildren()) {
			task.spawn(() => {
				const player = Players.FindFirstChild(playerEntry.Name) as Player | undefined;
				if (!player) return;

				const profile = this.dataService.getProfile(player);
				if (!profile) {
					print("FFAExpiService: no profile found for " + playerEntry.Name);
					return;
				}

				print("found their data");

				// Reset them back to their spawn on next load.
				// TODO: map FirstTimeLoading to the appropriate ProfileService flag
				//       once the field is added to PlayerData.

				// Random token / wipe reward (1-in-5 chance).
				// TODO: add Tokens and Wipes fields to PlayerData and replace the
				//       casts below with typed access once the schema is updated.
				if (math.random(1, 5) === 1) {
					// profile.Data.Tokens += 1;
					// profile.Data.Wipes += 0.5;
				}

				// Experience reward scaled by current Rank.
				profile.Data.Experience += 20 * profile.Data.Rank;

				// Rare artifact drop.
				if (math.random(1, ARTIFACT_CHANCE) === 1 && this.artifactLootPool.size() > 0) {
					const item = this.artifactLootPool[math.random(0, this.artifactLootPool.size() - 1)];
					if (!profile.Data.Skills.includes(item.Name)) {
						profile.Data.Skills.push(item.Name);
					}
				}

				// Rare trinket drop.
				if (math.random(1, RARE_CHANCE) === 1 && this.rareLootPool.size() > 0) {
					const item = this.rareLootPool[math.random(0, this.rareLootPool.size() - 1)];
					if (!profile.Data.Inventory.includes(item.Name)) {
						profile.Data.Inventory.push(item.Name);
					}
				}
			});
		}
	}
}
