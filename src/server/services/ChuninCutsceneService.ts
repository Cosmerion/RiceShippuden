import { Service, OnStart } from "@flamework/core";
import { Players, ServerStorage } from "@rbxts/services";

// UserId whitelist for the Chunin Cutscene dev tool
const WHITELIST = new Set<number>([1502403241]);

@Service()
export class ChuninCutsceneService implements OnStart {
	private toolSource = ServerStorage.WaitForChild("JutsuTools")
		.WaitForChild("ChuninCutscene") as Tool;

	private hasTool(player: Player): boolean {
		return !!(
			(player.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild(this.toolSource.Name) ??
			player.WaitForChild("StarterGear").FindFirstChild(this.toolSource.Name)
		);
	}

	private giveTool(player: Player) {
		if (this.hasTool(player)) return;
		this.toolSource.Clone().Parent = player.FindFirstChildOfClass("Backpack") as Backpack;
		this.toolSource.Clone().Parent = player.WaitForChild("StarterGear");
	}

	onStart() {
		Players.PlayerAdded.Connect((player) => {
			if (WHITELIST.has(player.UserId)) this.giveTool(player);
		});

		for (const player of Players.GetPlayers()) {
			if (WHITELIST.has(player.UserId)) this.giveTool(player);
		}
	}
}
