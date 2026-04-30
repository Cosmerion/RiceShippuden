import { Service, OnStart } from "@flamework/core";
import { Workspace } from "@rbxts/services";

const EFFECTS_TTL = 250;
const PROJECTILES_TTL = 100;

@Service()
export class PerformanceService implements OnStart {
	onStart() {
		const effects = Workspace.WaitForChild("Effects") as Folder;
		const projectiles = Workspace.WaitForChild("Projectiles") as Folder;

		effects.ChildAdded.Connect((obj) => {
			task.spawn(() => {
				task.wait(EFFECTS_TTL);
				if (obj?.IsDescendantOf(game)) obj.Destroy();
			});
		});

		effects.DescendantAdded.Connect((obj) => {
			task.spawn(() => {
				task.wait(EFFECTS_TTL);
				if (obj?.IsDescendantOf(game)) obj.Destroy();
			});
		});

		projectiles.ChildAdded.Connect((obj) => {
			task.spawn(() => {
				task.wait(PROJECTILES_TTL);
				if (obj?.IsDescendantOf(game)) obj.Destroy();
			});
		});

		projectiles.DescendantAdded.Connect((obj) => {
			task.spawn(() => {
				task.wait(PROJECTILES_TTL);
				if (obj?.IsDescendantOf(game)) obj.Destroy();
			});
		});
	}
}
