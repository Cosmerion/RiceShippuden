import { Controller, OnStart } from "@flamework/core";
import { ReplicatedStorage } from "@rbxts/services";

/**
 * Handles the LocalCooldown remote fired from CastingService.
 * Server fires: LocalCooldown.FireClient(player, tool, cooldown, ism2)
 *
 * TODO: hook into the actual hotbar/cooldown UI once the GUI scripts are extracted.
 * The UI portions live inside StarterPlayerScripts.rbxm (unreadable).
 */
@Controller()
export class CooldownController implements OnStart {
	private localCooldownRemote = (
		ReplicatedStorage.WaitForChild("Remotes") as Folder
	).WaitForChild("LocalCooldown") as RemoteEvent;

	onStart() {
		this.localCooldownRemote.OnClientEvent.Connect((tool, cooldown, ism2) => {
			this.applyLocalCooldown(tool as Tool, cooldown as number, ism2 as boolean);
		});
	}

	private applyLocalCooldown(tool: Tool, cooldown: number, ism2: boolean) {
		// TODO: update hotbar slot UI with cooldown timer
		// The CD / CD2 BoolValues on the tool drive the server side;
		// the client just needs to display the timer.
		const cdVal = (ism2
			? tool.FindFirstChild("CD2") ?? tool.FindFirstChild("CD")
			: tool.FindFirstChild("CD")) as BoolValue | undefined;

		if (cdVal) {
			cdVal.Value = true;
			task.delay(cooldown, () => {
				if (cdVal.Parent) cdVal.Value = false;
			});
		}
	}
}
