import { Controller, OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";

/**
 * DeathUIClient — was a LocalScript in StarterPlayerScripts.rbxm.
 * Shows the death/respawn screen UI when the local player's humanoid dies.
 *
 * TODO: full implementation requires source from StarterPlayerScripts.rbxm.
 *       The death GUI frame structure is unknown until extracted.
 */
@Controller()
export class DeathUIController implements OnStart {
	private localPlayer = Players.LocalPlayer;

	onStart() {
		this.localPlayer.CharacterAdded.Connect((character) => {
			this.onCharacterAdded(character);
		});

		// Handle current character if already spawned
		if (this.localPlayer.Character) {
			this.onCharacterAdded(this.localPlayer.Character);
		}
	}

	private onCharacterAdded(character: Model) {
		const humanoid = character.WaitForChild("Humanoid") as Humanoid;

		humanoid.Died.Connect(() => {
			this.showDeathUI();
		});
	}

	private showDeathUI() {
		// TODO: show the death screen GUI (respawn countdown, kill info, etc.)
		// Requires DeathUIClient source from StarterPlayerScripts.rbxm
		print("[DeathUIController] Player died — TODO: show death UI");
	}

	private hideDeathUI() {
		// TODO: hide the death screen on respawn
	}
}
