import { Controller, OnStart } from "@flamework/core";
import { Players, UserInputService } from "@rbxts/services";

/**
 * DashController — was Dash LocalScript in StarterCharacterScripts.rbxm.
 * Children visible: Script (a regular Script sibling — likely server-side hitbox/velocity)
 *
 * TODO: dash direction logic, velocity values, animation IDs, cooldown timing,
 *       and whether it fires a remote all need the Dash source from StarterCharacterScripts.rbxm.
 *
 * Known from server side: AttackService.hitBox is commonly used after a dash attack.
 */
@Controller()
export class DashController implements OnStart {
	private localPlayer = Players.LocalPlayer;
	private canDash = true;
	private readonly DASH_COOLDOWN = 0.8; // TODO: verify from source
	private readonly DASH_FORCE = 80;     // TODO: verify from source

	onStart() {
		this.localPlayer.CharacterAdded.Connect((char) => this.setup(char));
		if (this.localPlayer.Character) this.setup(this.localPlayer.Character);
	}

	private setup(character: Model) {
		UserInputService.InputBegan.Connect((input, processed) => {
			if (processed) return;
			// TODO: verify dash keybind — commonly Q or double-tap direction
			if (input.KeyCode === Enum.KeyCode.Q) {
				this.dash(character);
			}
		});
	}

	private dash(character: Model) {
		if (!this.canDash) return;
		const humanoid = character.FindFirstChildOfClass("Humanoid");
		if (!humanoid || humanoid.Health <= 0) return;

		// Check if Effects allows dashing
		const effects = character.FindFirstChild("Effects") as Folder | undefined;
		if (effects?.FindFirstChild("Stunned") || effects?.FindFirstChild("Stunnedd")) return;

		this.canDash = false;

		const hrp = character.FindFirstChild("HumanoidRootPart") as BasePart;
		const direction = hrp.CFrame.LookVector;

		// Apply velocity
		const bv = new Instance("BodyVelocity");
		bv.MaxForce = new Vector3(math.huge, 0, math.huge);
		bv.Velocity = direction.mul(this.DASH_FORCE);
		bv.Parent = hrp;

		// TODO: play dash animation (ID unknown until rbxm extracted)

		task.delay(0.15, () => {
			if (bv.Parent) bv.Destroy();
		});

		task.delay(this.DASH_COOLDOWN, () => {
			this.canDash = true;
		});
	}
}
