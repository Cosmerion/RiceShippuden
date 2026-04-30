import { Controller, OnStart } from "@flamework/core";
import { Players, UserInputService, ReplicatedStorage } from "@rbxts/services";

/**
 * ToggleHandsignTrainingController — was ToggleHandsignTraining LocalScript.
 * Fires the server remote to toggle handsign training state per player.
 * Server (CharacterMovementService) handles the actual logic.
 */
@Controller()
export class ToggleHandsignTrainingController implements OnStart {
	private localPlayer = Players.LocalPlayer;
	private isTraining = false;
	private trainingRemote!: RemoteEvent;

	onStart() {
		const charRemotes = ReplicatedStorage.WaitForChild("CharacterRemotes") as Folder;
		this.trainingRemote = charRemotes.WaitForChild("ToggleHandsignTraining") as RemoteEvent;

		UserInputService.InputBegan.Connect((input, processed) => {
			if (processed) return;
			// TODO: verify keybind from LocalScript source
			if (input.KeyCode === Enum.KeyCode.H) {
				this.toggle();
			}
		});
	}

	private toggle() {
		this.isTraining = !this.isTraining;
		this.trainingRemote.FireServer(this.isTraining);
		print(`[HandsignTraining] ${this.isTraining ? "Enabled" : "Disabled"}`);
	}
}
