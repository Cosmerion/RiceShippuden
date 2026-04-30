import { Service } from "@flamework/core";

@Service()
export class DebrisService {
	/** Destroy an instance after a delay. */
	addItem(item: Instance, lifetime: number): void {
		if (!item || !item.IsDescendantOf(game)) return;
		task.delay(lifetime, () => {
			if (item && item.IsDescendantOf(game)) {
				item.Destroy();
			}
		});
	}

	/** Destroy an instance when a player leaves. */
	bindToPlayer(item: Instance, player: Player): void {
		let conn: RBXScriptConnection;
		conn = game.GetService("Players").PlayerRemoving.Connect((plr) => {
			if (plr === player) {
				if (item && item.Parent) item.Destroy();
			}
		});
		item.GetPropertyChangedSignal("Parent").Connect(() => {
			if (!item.Parent) conn.Disconnect();
		});
	}
}
