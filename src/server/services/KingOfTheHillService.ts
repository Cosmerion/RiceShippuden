import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// TODO: inject WebhookService when converted
const WEBHOOK_URL = ""; // redacted — set via environment or WebhookService

const KOTH_DURATION = 900; // seconds

@Service()
export class KingOfTheHillService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		const kothActive = ReplicatedStorage.WaitForChild("KOTHActive") as BoolValue;
		const kothFolder = (Workspace.WaitForChild("Missions") as Folder)
			.WaitForChild("KOTH") as Folder;

		kothActive.Changed.Connect(() => {
			if (!kothActive.Value) return;
			this.runEvent(kothFolder, kothActive);
		});
	}

	private runEvent(kothFolder: Folder, kothActive: BoolValue) {
		let eventFinished = false;
		let countdown = KOTH_DURATION;
		const plrsOnHill: Player[] = [];

		// Countdown
		task.spawn(() => {
			while (countdown > 0 && !eventFinished) {
				task.wait(1);
				countdown -= 1;
			}
			eventFinished = true;
		});

		// TODO: webHook:Send — "A King Of The Hill Event has begun!"

		const marker = kothFolder.FindFirstChild("Marker") as BasePart;

		// Notify all current players
		const notifyAll = (started: boolean) => {
			for (const player of Players.GetPlayers()) {
				player.RequestStreamAroundAsync(marker.Position);
				if (started) {
					(ReplicatedStorage.FindFirstChild("MissionText") as RemoteEvent | undefined)?.FireClient(
						player, false, "Stand your ground and stay as KOTH for various rewards!", false, undefined, false, false,
					);
					(ReplicatedStorage.FindFirstChild("MessageText") as RemoteEvent | undefined)?.FireClient(
						player, "A King Of The Hill Event has begun!", 2, true,
					);
					(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent | undefined)?.FireClient(
						player, marker, true, true,
					);
				} else {
					(ReplicatedStorage.FindFirstChild("MissionText") as RemoteEvent | undefined)?.FireClient(
						player, true, "King Of The Hill Event has ended!", true, 2,
					);
					(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent | undefined)?.FireClient(
						player, marker, false,
					);
				}
			}
		};

		notifyAll(true);

		// Notify players who join mid-event
		const playerAddedConn = Players.PlayerAdded.Connect((player) => {
			if (!kothActive.Value) return;
			player.RequestStreamAroundAsync(marker.Position);
			(ReplicatedStorage.FindFirstChild("MissionText") as RemoteEvent | undefined)?.FireClient(
				player, false, "Stand your ground and stay as KOTH for various rewards!", false, undefined, false, false,
			);
			(ReplicatedStorage.FindFirstChild("MessageText") as RemoteEvent | undefined)?.FireClient(
				player, "A King Of The Hill Event has begun!", 2, true,
			);
			(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent | undefined)?.FireClient(
				player, marker, true, true,
			);
		});

		const standPart = kothFolder.WaitForChild("StandPart") as BasePart;

		const touchConn = standPart.Touched.Connect((touch) => {
			const plr = Players.GetPlayerFromCharacter(touch.Parent as Model);
			if (plr && !plrsOnHill.includes(plr) && kothActive.Value) {
				plrsOnHill.push(plr);
			}
		});

		const touchEndConn = standPart.TouchEnded.Connect((touch) => {
			const plr = Players.GetPlayerFromCharacter(touch.Parent as Model);
			if (plr && kothActive.Value) {
				const idx = plrsOnHill.indexOf(plr);
				if (idx !== -1) plrsOnHill.remove(idx);
			}
		});

		// Points tick
		task.spawn(() => {
			while (!eventFinished) {
				task.wait(1);
				for (const plr of plrsOnHill) {
					const effects = plr.Character?.FindFirstChild("Effects") as Folder | undefined;
					if (effects?.FindFirstChild("Ragdolled") || effects?.FindFirstChild("Executable")) continue;

					if (!plr.FindFirstChild("HillPoints")) {
						const hp = new Instance("IntValue");
						hp.Name = "HillPoints";
						hp.Parent = plr;
					}
					(plr.FindFirstChild("HillPoints") as IntValue).Value += 1;
				}
			}
		});

		// Wait for event end
		while (!eventFinished && kothActive.Value) {
			task.wait();
		}
		eventFinished = true;

		notifyAll(false);
		playerAddedConn.Disconnect();
		touchConn.Disconnect();
		touchEndConn.Disconnect();

		// Determine winner
		let winner: Player | undefined;
		for (const plr of Players.GetPlayers()) {
			const hp = plr.FindFirstChild("HillPoints") as IntValue | undefined;
			if (!hp) continue;
			if (!winner || hp.Value > (winner.FindFirstChild("HillPoints") as IntValue).Value) {
				winner = plr;
			}
		}

		// Clean up HillPoints
		for (const plr of Players.GetPlayers()) {
			plr.FindFirstChild("HillPoints")?.Destroy();
		}

		// Award winner
		if (winner) {
			const profile = this.dataService.getProfile(winner);
			if (profile) {
				profile.Data.Experience = math.clamp(profile.Data.Experience + 1500, 0, 2000);
				profile.Data.Currency += 2500;
				if (profile.Data.LastRankUpValue !== undefined && profile.Data.LastRankUpValue > 0) {
					profile.Data.LastRankUpValue = math.max(profile.Data.LastRankUpValue - 1200, 0);
				}
			}
			if (winner.Character) {
				const humanoid = winner.Character.FindFirstChildOfClass("Humanoid");
				if (humanoid) humanoid.Health = humanoid.MaxHealth;
				const chakra = winner.Character.FindFirstChild("Effects")
					?.FindFirstChild("Chakra") as (NumberValue & { MaxValue: number }) | undefined;
				if (chakra) chakra.Value = chakra.MaxValue;
			}
		}

		// TODO: webHook:Send — "A King Of The Hill Event has ended."
	}
}
