import { Controller, OnStart } from "@flamework/core";
import { Players, UserInputService, RunService } from "@rbxts/services";

/**
 * CustomShiftLock — was CustomShiftLock LocalScript in StarterPlayerScripts.rbxm.
 * Replaces Roblox's built-in shift-lock with a custom implementation that:
 *   - Locks mouse on Shift press while character is alive
 *   - Rotates character to face camera direction
 *
 * TODO: full implementation requires CustomShiftLock source from StarterPlayerScripts.rbxm.
 *       The exact rotation/camera logic and any extra features are unknown.
 */
@Controller()
export class CustomShiftLockController implements OnStart {
	private localPlayer = Players.LocalPlayer;
	private shiftLocked = false;
	private runConnection: RBXScriptConnection | undefined;

	onStart() {
		// Disable Roblox's built-in shift-lock
		this.localPlayer.DevEnableMouseLock = false;

		UserInputService.InputBegan.Connect((input, processed) => {
			if (processed) return;
			if (input.KeyCode === Enum.KeyCode.LeftShift) {
				this.toggleShiftLock();
			}
		});
	}

	private toggleShiftLock() {
		this.shiftLocked = !this.shiftLocked;

		if (this.shiftLocked) {
			UserInputService.MouseBehavior = Enum.MouseBehavior.LockCenter;
			this.startRotation();
		} else {
			UserInputService.MouseBehavior = Enum.MouseBehavior.Default;
			this.stopRotation();
		}
	}

	private startRotation() {
		this.runConnection?.Disconnect();
		this.runConnection = RunService.RenderStepped.Connect(() => {
			const character = this.localPlayer.Character;
			if (!character) return;
			const hrp = character.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
			if (!hrp) return;
			const camera = game.Workspace.CurrentCamera;
			if (!camera) return;

			// Rotate HRP to match camera facing direction on Y axis
			const cameraCFrame = camera.CFrame;
			const [, cy] = cameraCFrame.ToEulerAnglesYXZ();
			hrp.CFrame = new CFrame(hrp.Position).mul(CFrame.fromEulerAnglesYXZ(0, cy, 0));
		});
	}

	private stopRotation() {
		this.runConnection?.Disconnect();
		this.runConnection = undefined;
	}
}
