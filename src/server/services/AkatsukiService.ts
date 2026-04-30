import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage } from "@rbxts/services";
import { DataService } from "./DataService";

// Players allowed to access the Akatsuki Hunt GUI
const HUNT_WHITELIST = new Set<number>([
	115587414, // elek
]);

@Service()
export class AkatsukiService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		Players.PlayerAdded.Connect((player) => {
			const profile = this.dataService.getProfile(player);
			if (!profile) return;

			if (profile.Data.Title === "Akatsuki") {
				const akatTarget = ReplicatedStorage.FindFirstChild("AkatTarget") as ScreenGui | undefined;
				if (akatTarget) {
					akatTarget.Clone().Parent = player.WaitForChild("PlayerGui") as PlayerGui;
				}
			}

			if (profile.Data.Title === "Akatsuki" && HUNT_WHITELIST.has(player.UserId)) {
				const hunt = ReplicatedStorage.FindFirstChild("AkatHunt") as ScreenGui | undefined;
				if (hunt) {
					hunt.Clone().Parent = player.WaitForChild("PlayerGui") as PlayerGui;
				}
			}
		});
	}
}
