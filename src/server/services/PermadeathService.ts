import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerScriptService } from "@rbxts/services";
import { DataService } from "./DataService";

// TODO: inject WebhookService when converted
const WEBHOOK_PD = "";
const WEBHOOK_PD2 = "";

const RANK_MIN = 6; // minimum rank to participate in PD

// Whitelist for PD command UI
const PD_WHITELIST = new Set(["xshadowmarkerx", "s", "f", "g"]);

/**
 * Permadeath (PD) system.
 * When active, player death triggers a Wipe and kick.
 * Admin UI actions control start/stop/announcements.
 */
@Service()
export class PermadeathService implements OnStart {
	constructor(private dataService: DataService) {}

	// TODO: wire up WIPE module when converted
	private wipe(_player: Player) {
		// TODO: require WIPE module and call Wipe(player)
	}

	private setupPDForPlayer(player: Player) {
		const character = player.Character;
		if (!character) return;

		const humanoid = character.FindFirstChildOfClass("Humanoid");
		if (!humanoid) return;

		humanoid.Died.Connect(() => {
			// TODO: webHook.Send(WEBHOOK_PD, `${player.Name} Has Wiped`)
			this.wipe(player);
			player.Kick("WIPED");
		});

		const profile = this.dataService.getProfile(player);
		if (profile && profile.Data.Rank <= 5) {
			player.Kick("too low rank!");
			return;
		}
	}

	onStart() {
		const pdStuff = ServerScriptService.WaitForChild("PDStuff") as Folder;
		const pdValue = pdStuff.WaitForChild("PD") as BoolValue;
		const laala = ReplicatedStorage.WaitForChild("laala") as BoolValue;
		const personalAlert = (ReplicatedStorage.WaitForChild("Remotes") as Folder)
			.WaitForChild("PersonalAlert") as RemoteEvent;

		// Ensure PD_UIAction remote exists
		const remotes = ReplicatedStorage.WaitForChild("Remotes") as Folder;
		let uiActionRemote = remotes.FindFirstChild("PD_UIAction") as RemoteEvent | undefined;
		if (!uiActionRemote) {
			uiActionRemote = new Instance("RemoteEvent");
			uiActionRemote.Name = "PD_UIAction";
			uiActionRemote.Parent = remotes;
		}

		const startPD = () => {
			if (!pdValue.Value) return;
			laala.Value = true;

			for (const player of Players.GetPlayers()) {
				this.setupPDForPlayer(player);
				// Track can-be-wiped state
				task.spawn(() => {
					while (pdValue.Value) {
						task.wait(1);
						if (!player.FindFirstChild("CanBeWiped")) {
							const t = new Instance("BoolValue");
							t.Name = "CanBeWiped";
							t.Parent = player;
						}
					}
				});
			}
		};

		pdValue.Changed.Connect(() => {
			if (pdValue.Value) {
				startPD();
			} else {
				laala.Value = false;
				task.spawn(() => {
					for (const player of Players.GetPlayers()) {
						player.FindFirstChild("CanBeWiped")?.Destroy();
						const effects = player.Character?.FindFirstChild("Effects") as Folder | undefined;
						effects?.FindFirstChild("InCombat")?.Destroy();
					}
				});
			}
		});

		// Handle players joining mid-PD
		Players.PlayerAdded.Connect((player) => {
			if (!pdValue.Value) return;
			this.setupPDForPlayer(player);
		});

		// PD UIAction remote (admin control)
		uiActionRemote.OnServerEvent.Connect((player, action, data) => {
			if (!PD_WHITELIST.has(player.Name)) return;

			if (action === "announce") {
				personalAlert.FireAllClients(data, 10);
				// TODO: webHook.Send(WEBHOOK_PD2, `${player.Name} made an announcement: ${data}`)
			} else if (action === "startPD") {
				if (pdValue.Value) return;
				personalAlert.FireAllClients(
					"A PD will start in 10 seconds, leave if you do not want to participate",
					10,
				);
				// TODO: webHook.Send(WEBHOOK_PD, "A Permadeath event has started...")
				task.wait(10);
				pdValue.Value = true;
			} else if (action === "stopPD") {
				if (!pdValue.Value) return;
				// TODO: webHook.Send(WEBHOOK_PD, "A Permadeath event has ended")
				pdValue.Value = false;
			}
		});
	}
}
