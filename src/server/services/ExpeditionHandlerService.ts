import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, RunService, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";
import { FFAExpiService } from "./FFAExpiService";
import { CTPExpiService } from "./CTPExpiService";

// The Roblox place ID for the main lobby that players are sent to when the
// expedition cannot start (insufficient players) or ends abnormally.
const LOBBY_PLACE_ID = 16533416855;

// Seconds to wait after the first PlayerAdded event before calling SetupExpi,
// giving all participants time to fully load in.
const PRE_SETUP_WAIT = 5;

// Seconds spent pinning characters to their team spawn pads before releasing them.
const SPAWN_PIN_DURATION = 4.5;

// Seconds to wait after LoadCharacter calls before checking team population.
const CHARACTER_LOAD_SETTLE = 8;

@Service()
export class ExpeditionHandlerService implements OnStart {
	/** Whether SetupExpi has been called for this server instance. */
	private setup = false;

	/** Whether SetupExpi has fully completed and the match is live. */
	private started = false;

	/** Whether both teams were found to have at least one player after loading. */
	private canStart = true;

	// Team membership folders — children are named after participants.
	private team1Folder!: Folder;
	private team2Folder!: Folder;

	constructor(
		private dataService: DataService,
		private ffaExpiService: FFAExpiService,
		private ctpExpiService: CTPExpiService,
	) {}

	onStart() {
		// Create the two team-tracking folders (mirrors Team1/ and Team2/ under
		// the original script instance).
		this.team1Folder = new Instance("Folder");
		this.team1Folder.Name = "Team1";

		this.team2Folder = new Instance("Folder");
		this.team2Folder.Name = "Team2";

		// Handle every player that joins this server.
		Players.PlayerAdded.Connect((plr) => this.onPlayerAdded(plr));
	}

	// ─── Private ─────────────────────────────────────────────────────────────

	private onPlayerAdded(plr: Player): void {
		// Kick latecomers once the match has started.
		if (this.started) {
			plr.Kick("Late...");
			return;
		}

		// Wait for the player's data to be available (mirrors the original
		// `ServerStorage.PlayerData:WaitForChild(Plr.Name, 30)` call).
		task.spawn(() => {
			let elapsed = 0;
			while (!this.dataService.isLoaded(plr) && elapsed < 30) {
				task.wait(0.5);
				elapsed += 0.5;
			}
		});

		// Only the very first qualifying player triggers SetupExpi.
		const joinData = plr.GetJoinData();
		const teleportData = joinData.TeleportData as
			| { TeleportInfo: { Type: string; Participants1: string[]; Participants2: string[] } }
			| undefined;

		if (
			teleportData &&
			teleportData.TeleportInfo.Type === "Expedition" &&
			!this.setup
		) {
			this.setup = true;
			warn("EXPIDITION");
			task.wait(PRE_SETUP_WAIT);
			this.setupExpi(
				teleportData.TeleportInfo.Participants1,
				teleportData.TeleportInfo.Participants2,
			);
		}
	}

	/**
	 * Full expedition setup: load characters, pin them to spawn pads, then
	 * hand off to either FFAExpiService or CTPExpiService.
	 */
	private setupExpi(p1: string[], p2: string[]): void {
		this.setup = true;

		const teleportService = game.GetService("TeleportService");
		const expoSpawns = Workspace.WaitForChild("Expodition") as Folder;

		// ── Load characters ────────────────────────────────────────────────────
		// Each participant is LoadCharacter'd up to 3 times, half a second apart,
		// to ensure the character is fully present.
		for (const name of p1) {
			const check = Players.WaitForChild(name, 30) as Player | undefined;
			if (check) {
				task.spawn(() => {
					for (let i = 0; i < 3; i++) {
						check.LoadCharacter();
						task.wait(0.5);
					}
				});
				// Register in team folder.
				const entry = new Instance("Folder", this.team1Folder);
				entry.Name = name;
			}
		}

		for (const name of p2) {
			const check = Players.WaitForChild(name, 30) as Player | undefined;
			if (check) {
				task.spawn(() => {
					for (let i = 0; i < 3; i++) {
						check.LoadCharacter();
						task.wait(0.5);
					}
				});
				const entry = new Instance("Folder", this.team2Folder);
				entry.Name = name;
			}
		}

		// Give characters time to load before checking team sizes.
		task.wait(CHARACTER_LOAD_SETTLE);

		// ── Validate team sizes ────────────────────────────────────────────────
		if (this.team1Folder.GetChildren().size() < 1) this.canStart = false;
		if (this.team2Folder.GetDescendants().size() < 1) this.canStart = false;

		if (!this.canStart) {
			// Not enough players — send everyone home.
			for (const plr of Players.GetPlayers()) {
				teleportService.Teleport(LOBBY_PLACE_ID, plr);
			}
			(Players as unknown as { MaxPlayers: number }).MaxPlayers = 0;
			return;
		}

		// ── Pin characters to their spawn pads ────────────────────────────────
		// For SPAWN_PIN_DURATION seconds each player's HRP is locked to their
		// team's spawn CFrame every Heartbeat so they cannot move during the
		// countdown.
		const team1SpawnCFrame = (expoSpawns.FindFirstChild("Team1") as BasePart | undefined)?.CFrame;
		const team2SpawnCFrame = (expoSpawns.FindFirstChild("Team2") as BasePart | undefined)?.CFrame;

		for (const name of p1) {
			const charFolder = Workspace.FindFirstChild("Alive") as Folder | undefined;
			const c = charFolder?.WaitForChild(name, 15) as Model | undefined;
			task.spawn(() => {
				if (!c || !team1SpawnCFrame) return;
				const hrp = c.WaitForChild("HumanoidRootPart", 15) as BasePart | undefined;
				if (!hrp) return;

				let doneLoop = false;
				task.delay(SPAWN_PIN_DURATION, () => {
					doneLoop = true;
				});
				while (!doneLoop) {
					RunService.Heartbeat.Wait();
					task.spawn(() => {
						hrp.CFrame = team1SpawnCFrame;
					});
				}
			});
		}

		for (const name of p2) {
			const charFolder = Workspace.FindFirstChild("Alive") as Folder | undefined;
			const c = charFolder?.WaitForChild(name, 15) as Model | undefined;
			task.spawn(() => {
				if (!c || !team2SpawnCFrame) return;
				const hrp = c.WaitForChild("HumanoidRootPart", 15) as BasePart | undefined;
				if (!hrp) return;

				let doneLoop = false;
				task.delay(SPAWN_PIN_DURATION, () => {
					doneLoop = true;
				});
				while (!doneLoop) {
					RunService.Heartbeat.Wait();
					task.spawn(() => {
						hrp.CFrame = team2SpawnCFrame;
					});
				}
			});
		}

		// ── Launch the match ───────────────────────────────────────────────────
		// 50/50 coin-flip between FFA and CTP, exactly as in the original.
		if (math.random(1, 2) === 1) {
			this.ffaExpiService.runFFAExpi(this.team1Folder, this.team2Folder);
		} else {
			this.ctpExpiService.runCTPExpi(this.team1Folder, this.team2Folder);
		}

		this.started = true;
	}
}
