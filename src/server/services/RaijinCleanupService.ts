import { Service, OnStart } from "@flamework/core";
import { Players, Workspace } from "@rbxts/services";

@Service()
export class RaijinCleanupService implements OnStart {
	onStart() {
		// Clean up Raijin projectiles when their owner leaves
		Players.PlayerRemoving.Connect((player) => {
			const projectiles = Workspace.FindFirstChild("Projectiles") as Folder | undefined;
			if (!projectiles) return;
			for (const v of projectiles.GetChildren()) {
				if (v.Name === `${player.Name}s Rajin`) {
					v.Destroy();
				}
			}
		});
	}
}
