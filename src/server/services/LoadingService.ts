import { Service, OnStart } from "@flamework/core";
import { Players, Workspace, ReplicatedStorage } from "@rbxts/services";

@Service()
export class LoadingService implements OnStart {
	onStart() {
		Players.PlayerAdded.Connect((player) => {
			const loadGui = ReplicatedStorage.FindFirstChild("Load") as ScreenGui | undefined;
			if (loadGui) {
				const clone = loadGui.Clone();
				clone.Parent = player.WaitForChild("PlayerGui") as PlayerGui;
			}

			// Kick players who stay in server menu for 3 minutes without spawning
			task.delay(180, () => {
				const alive = Workspace.FindFirstChild("Alive") as Folder | undefined;
				if (!alive?.FindFirstChild(player.Name)) {
					player.Kick("No camping server menu");
				}
			});
		});
	}
}
