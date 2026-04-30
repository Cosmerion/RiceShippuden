import { Service, OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";
import { DataService } from "./DataService";

const DECAY_INTERVAL = 1500; // seconds between each decay tick
const DECAY_AMOUNT = 30 * 30; // amount to subtract each tick

/**
 * Decays LastRankUpValue over time so rank cooldowns expire naturally.
 */
@Service()
export class RankCooldownService implements OnStart {
	constructor(private dataService: DataService) {}

	private startDecay(player: Player) {
		task.spawn(() => {
			while (player.IsDescendantOf(game)) {
				const profile = this.dataService.getProfile(player);
				if (!profile) {
					task.wait(5);
					continue;
				}

				if (profile.Data.LastRankUpValue <= 0) {
					task.wait(5);
					continue;
				}

				// Wait and then decay
				task.wait(DECAY_INTERVAL);

				const updated = this.dataService.getProfile(player);
				if (!updated) break;

				updated.Data.LastRankUpValue = math.max(
					updated.Data.LastRankUpValue - DECAY_AMOUNT,
					0,
				);
			}
		});
	}

	onStart() {
		Players.PlayerAdded.Connect((player) => this.startDecay(player));
		for (const player of Players.GetPlayers()) {
			this.startDecay(player);
		}
	}
}
