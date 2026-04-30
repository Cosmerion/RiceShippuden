import { Controller, OnStart } from "@flamework/core";
import { Players, UserInputService, ReplicatedStorage } from "@rbxts/services";

/**
 * CrouchController — was Crouch LocalScript in StarterCharacterScripts.
 * Children: Remote (RemoteEvent → CharacterRemotes.Crouch)
 *
 * Server side (CharacterMovementService.Crouch): the stun was commented out in original,
 * so server currently only handles state==false (removes Stunned). The crop of the
 * actual walk speed/animation is client-side.
 *
 * TODO: crouch animation ID and speed delta from LocalScript source (rbxm).
 */
@Controller()
export class CrouchController implements OnStart {
	private localPlayer = Players.LocalPlayer;
	private isCrouching = false;
	private crouchRemote!: RemoteEvent;

	onStart() {
		const charRemotes = ReplicatedStorage.WaitForChild("CharacterRemotes") as Folder;
		this.crouchRemote = charRemotes.WaitForChild("Crouch") as RemoteEvent;
		this.localPlayer.CharacterAdded.Connect((char) => this.setup(char));
		if (this.localPlayer.Character) this.setup(this.localPlayer.Character);
	}

	private setup(character: Model) {
		const humanoid = character.WaitForChild("Humanoid") as Humanoid;

		UserInputService.InputBegan.Connect((input, processed) => {
			if (processed) return;
			if (input.KeyCode === Enum.KeyCode.C) {
				this.toggleCrouch(humanoid, character);
			}
		});

		humanoid.Died.Connect(() => {
			if (this.isCrouching) this.uncrouch(humanoid, character);
		});
	}

	private toggleCrouch(humanoid: Humanoid, character: Model) {
		if (this.isCrouching) {
			this.uncrouch(humanoid, character);
		} else {
			this.crouch(humanoid, character);
		}
	}

	private crouch(humanoid: Humanoid, _character: Model) {
		this.isCrouching = true;
		humanoid.WalkSpeed = math.max(humanoid.WalkSpeed - 8, 0); // TODO: verify from LocalScript source
		// TODO: play crouch animation, resize HRP hitbox
		this.crouchRemote.FireServer(true);
	}

	private uncrouch(humanoid: Humanoid, _character: Model) {
		this.isCrouching = false;
		// TODO: restore walk speed, stop crouch animation
		this.crouchRemote.FireServer(false);
	}
}
