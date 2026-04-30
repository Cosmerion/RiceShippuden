import { Service, OnStart } from "@flamework/core";
import { ReplicatedStorage } from "@rbxts/services";
import { DataService } from "./DataService";

const VALID_SLOTS = new Set(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);

@Service()
export class HotbarService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		const remote = ReplicatedStorage.WaitForChild("Remotes")
			.WaitForChild("UpdateHotbar") as RemoteEvent;

		remote.OnServerEvent.Connect((player, position, toolName) => {
			if (!VALID_SLOTS.has(tostring(position))) {
				player.Kick("no exploits");
				return;
			}

			const profile = this.dataService.getProfile(player);
			if (!profile) return;

			const slot = profile.Data.Hotbar.find((s) => s.HotbarNumber === tostring(position));
			if (slot) {
				slot.ToolName = tostring(toolName);
			} else {
				profile.Data.Hotbar.push({
					HotbarNumber: tostring(position),
					ToolName: tostring(toolName),
				});
			}
		});
	}
}
