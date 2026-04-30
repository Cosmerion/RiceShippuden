import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// Place IDs
const LOBBY_PLACE_ID = 96873682022320;

// Flag-capture win threshold
const FLAG_WIN_THRESHOLD = 10;

// Loot chances (1-in-N)
const ARTIFACT_CHANCE = 20000;
const RARE_CHANCE = 1000;

@Service()
export class CTPExpiService implements OnStart {
	private artifactLootPool: Instance[] = [];
	private rareLootPool: Instance[] = [];

	/** Set to true once a winner has been declared so rewards fire only once. */
	private won = false;

	constructor(private dataService: DataService) {}

	onStart() {
		const models = ServerStorage.WaitForChild("Models") as Folder;
		this.artifactLootPool = (models.WaitForChild("Artifact") as Folder).GetChildren();
		this.rareLootPool = (models.WaitForChild("RareTrinket") as Folder).GetChildren();
	}

	// ─── Public entry-point called by ExpeditionHandlerService ───────────────

	/**
	 * Run a Capture-The-Point expedition match.
	 * Clones the Flag_Thing model into the Expodition workspace folder, then
	 * runs a continuous win-check loop until a team wins.
	 */
	runCTPExpi(t1: Folder, t2: Folder): void {
		// Reset the won-guard for this new match.
		this.won = false;

		// Signal to clients that an expedition is active.
		(Workspace.WaitForChild("Expo") as BoolValue).Value = true;

		// Track which players have been eliminated (needed for CheckForWin parity
		// with the FFA variant; CTP checks flag scores instead of deaths, but we
		// keep the arrays here so the shared logic stays consistent).
		const t1Died: string[] = [];
		const t2Died: string[] = [];

		// The Flag_Thing model is a child of this service's corresponding script
		// in the original Luau; here we clone it from ServerStorage or ReplicatedStorage.
		// The original: `script.Flag_Thing.Parent = workspace.Expodition`
		// We treat Flag_Thing as already present in workspace.Expodition (placed by
		// the level designer), matching the CTP_Expi/Flag_Thing.rbxm asset.
		const expodition = Workspace.WaitForChild("Expodition") as Folder;

		// After a 10-second grace period, mark the flag as a target for all players.
		task.delay(10, () => {
			const flagThing = expodition.WaitForChild("Flag_Thing", 15) as Model | undefined;
			const flagMain = flagThing?.FindFirstChild("Main") as BasePart | undefined;

			task.spawn(() => {
				for (const p of t1.GetChildren()) {
					const player = Players.FindFirstChild(p.Name) as Player | undefined;
					if (!player || !flagMain) continue;
					print("Team1: " + p.Name);
					player.RequestStreamAroundAsync(flagMain.Position);
					print("MARKED HIM!");
					task.wait(2);
					(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent | undefined)?.FireClient(
						player,
						flagMain,
						true,
					);
				}
			});

			task.spawn(() => {
				for (const p of t2.GetChildren()) {
					const player = Players.FindFirstChild(p.Name) as Player | undefined;
					if (!player || !flagMain) continue;
					print("Team2: " + p.Name);
					player.RequestStreamAroundAsync(flagMain.Position);
					print("MARKED HIM!");
					task.wait(2);
					(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent | undefined)?.FireClient(
						player,
						flagMain,
						true,
					);
				}
			});
		});

		// ── Continuous win-check loop ─────────────────────────────────────────
		// Runs until one team reaches FLAG_WIN_THRESHOLD captures.
		task.spawn(() => {
			while (true) {
				task.wait(1);
				task.spawn(() => this.checkForWin(t1, "T1", t1Died, t2Died, expodition));
				this.checkForWin(t2, "T2", t1Died, t2Died, expodition);
			}
		});
	}

	// ─── Private helpers ─────────────────────────────────────────────────────

	/**
	 * CTP win condition: a team wins when they reach FLAG_WIN_THRESHOLD flag captures.
	 * Also mirrors the original "all opponents offline" check preserved from the Luau.
	 */
	private checkForWin(
		team: Folder,
		typ: "T1" | "T2",
		t1Died: string[],
		t2Died: string[],
		expodition: Folder,
	): void {
		const flagThing = expodition.FindFirstChild("Flag_Thing") as Model | undefined;
		const team1Score = (flagThing?.FindFirstChild("Team1") as IntValue | undefined)?.Value ?? 0;
		const team2Score = (flagThing?.FindFirstChild("Team2") as IntValue | undefined)?.Value ?? 0;

		if (typ === "T1") {
			for (const t of team.GetChildren()) {
				const player = Players.FindFirstChild(t.Name) as Player | undefined;
				if (!player) return;

				let won = true;
				for (const b of team.GetChildren()) {
					print(b.Name);
					if (Players.FindFirstChild(b.Name) && !t1Died.includes(b.Name)) {
						won = false;
					}
				}
				// Flag-score override.
				if (team1Score >= FLAG_WIN_THRESHOLD) {
					won = true;
				}
				if (won) {
					this.winExpo(team);
				}
			}
		} else {
			for (const t of team.GetChildren()) {
				const player = Players.FindFirstChild(t.Name) as Player | undefined;
				if (!player) return;

				let won = false;

				for (const b of team.GetChildren()) {
					print(b.Name);
					if (Players.FindFirstChild(b.Name) && !t2Died.includes(b.Name)) {
						won = false;
					}
				}

				// Flag-score overrides based on team name.
				if (team2Score >= FLAG_WIN_THRESHOLD && team.Name === "Team2") {
					won = true;
				}
				if (team1Score >= FLAG_WIN_THRESHOLD && team.Name === "Team1") {
					won = true;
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
	 * Fires only once per match (guarded by `this.won`).
	 */
	private giveRewards(winningTeam: Folder): void {
		if (this.won) return;
		this.won = true;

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
					print("CTPExpiService: no profile found for " + playerEntry.Name);
					return;
				}

				print("found their data");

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
