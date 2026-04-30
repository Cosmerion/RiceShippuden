import { Controller, OnStart } from "@flamework/core";
import { Players, UserInputService, ReplicatedStorage, TweenService, Workspace } from "@rbxts/services";

/**
 * SprintController — was Sprint LocalScript in StarterCharacterScripts.
 * Children: Remote (RemoteEvent → CharacterRemotes.Sprint)
 *
 * Client: sets walk speed, fires Remote(state) to server.
 * Server (CharacterMovementService): tweens camera FOV 90 (sprinting) / 70 (not).
 *
 * TODO: sprint animation ID needed from StarterCharacterScripts.rbxm (local script source).
 */
@Controller()
export class SprintController implements OnStart {
	private localPlayer = Players.LocalPlayer;
	private isSprinting = false;
	private sprintRemote!: RemoteEvent;

	onStart() {
		const charRemotes = ReplicatedStorage.WaitForChild("CharacterRemotes") as Folder;
		this.sprintRemote = charRemotes.WaitForChild("Sprint") as RemoteEvent;

		this.localPlayer.CharacterAdded.Connect((char) => this.setup(char));
		if (this.localPlayer.Character) this.setup(this.localPlayer.Character);
	}

	private setup(character: Model) {
		const humanoid = character.WaitForChild("Humanoid") as Humanoid;

		UserInputService.InputBegan.Connect((input, processed) => {
			if (processed) return;
			if (input.KeyCode === Enum.KeyCode.LeftShift) {
				this.startSprint(humanoid);
			}
		});

		UserInputService.InputEnded.Connect((input) => {
			if (input.KeyCode === Enum.KeyCode.LeftShift) {
				this.stopSprint(humanoid);
			}
		});

		humanoid.Died.Connect(() => this.stopSprint(humanoid));
	}

	private startSprint(humanoid: Humanoid) {
		if (this.isSprinting) return;
		this.isSprinting = true;

		humanoid.WalkSpeed = 28; // TODO: verify from LocalScript source

		// Client-side FOV tween (mirrors what server does for replicated camera)
		const camera = Workspace.CurrentCamera;
		if (camera) {
			TweenService.Create(
				camera,
				new TweenInfo(0.5, Enum.EasingStyle.Linear, Enum.EasingDirection.Out),
				{ FieldOfView: 90 },
			).Play();
		}

		// TODO: play sprint animation
		this.sprintRemote.FireServer(true);
	}

	private stopSprint(humanoid: Humanoid) {
		if (!this.isSprinting) return;
		this.isSprinting = false;

		// Restore speed — respect any Effects.Speed modifiers
		const effects = this.localPlayer.Character?.FindFirstChild("Effects") as Folder | undefined;
		const speedVal = effects?.FindFirstChild("Speed") as NumberValue | undefined;
		humanoid.WalkSpeed = speedVal ? math.max(16 + speedVal.Value, 0) : 16;

		const camera = Workspace.CurrentCamera;
		if (camera) {
			TweenService.Create(
				camera,
				new TweenInfo(0.5, Enum.EasingStyle.Linear, Enum.EasingDirection.Out),
				{ FieldOfView: 70 },
			).Play();
		}

		// TODO: stop sprint animation
		this.sprintRemote.FireServer(false);
	}
}
