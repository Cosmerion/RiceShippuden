import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage } from "@rbxts/services";
import { DataService } from "./DataService";

@Service()
export class FightingStanceService implements OnStart {
	constructor(private dataService: DataService) {}

	private sync = ReplicatedStorage.WaitForChild("FightingStyleSync") as RemoteEvent;

	private sendStyle(player: Player) {
		const profile = this.dataService.getProfile(player);
		if (!profile) return;
		this.sync.FireClient(player, profile.Data.FightingStyle ?? "");
	}

	onStart() {
		this.sync.OnServerEvent.Connect((player) => {
			this.sendStyle(player);
		});

		Players.PlayerAdded.Connect((player) => {
			player.CharacterAdded.Connect(() => {
				task.delay(0.25, () => this.sendStyle(player));
			});
		});
	}
}
