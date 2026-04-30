import { Controller, OnStart } from "@flamework/core";
import { Players, UserInputService, RunService } from "@rbxts/services";

/**
 * WallClimbController — was WallClimb LocalScript in StarterCharacterScripts.rbxm.
 * (Partially visible — cut off in screenshot)
 *
 * Allows the player to climb vertical surfaces by holding Space near a wall.
 * Common pattern: disable gravity, apply upward body velocity while Space is held
 * and a wall is detected.
 *
 * TODO: exact climb speed, surface detection distance, keybind, cooldown,
 *       animation, and any chakra cost need the WallClimb source from rbxm.
 */
@Controller()
export class WallClimbController implements OnStart {
	private localPlayer = Players.LocalPlayer;
	private isClimbing = false;
	private climbConnection: RBXScriptConnection | undefined;
	private readonly CLIMB_SPEED = 18; // studs/s upward — TODO: verify

	onStart() {
		this.localPlayer.CharacterAdded.Connect((char) => this.setup(char));
		if (this.localPlayer.Character) this.setup(this.localPlayer.Character);
	}

	private setup(character: Model) {
		const humanoid = character.WaitForChild("Humanoid") as Humanoid;
		const hrp = character.WaitForChild("HumanoidRootPart") as BasePart;

		UserInputService.InputBegan.Connect((input, processed) => {
			if (processed) return;
			if (input.KeyCode === Enum.KeyCode.Space) {
				this.tryStartClimb(character, humanoid, hrp);
			}
		});

		UserInputService.InputEnded.Connect((input) => {
			if (input.KeyCode === Enum.KeyCode.Space) {
				this.stopClimb(humanoid);
			}
		});

		humanoid.Died.Connect(() => this.stopClimb(humanoid));
	}

	private detectWall(hrp: BasePart, character: Model): boolean {
		const params = new RaycastParams();
		params.FilterDescendantsInstances = [character];
		params.FilterType = Enum.RaycastFilterType.Exclude;
		const result = game.Workspace.Raycast(hrp.Position, hrp.CFrame.LookVector.mul(3), params);
		return result !== undefined;
	}

	private tryStartClimb(character: Model, humanoid: Humanoid, hrp: BasePart) {
		if (this.isClimbing) return;
		if (humanoid.FloorMaterial !== Enum.Material.Air) return; // must be in air
		if (!this.detectWall(hrp, character)) return;

		// Check chakra cost if needed — TODO: verify against source
		const effects = character.FindFirstChild("Effects") as Folder | undefined;
		const chakra = effects?.FindFirstChild("Chakra") as NumberValue | undefined;
		if (chakra && chakra.Value < 1) return;

		this.isClimbing = true;
		humanoid.PlatformStand = true; // disable default movement

		const bv = new Instance("BodyVelocity");
		bv.Name = "WallClimbVel";
		bv.MaxForce = new Vector3(0, math.huge, 0);
		bv.Velocity = new Vector3(0, this.CLIMB_SPEED, 0);
		bv.Parent = hrp;

		// TODO: play wall-climb animation

		this.climbConnection = RunService.Heartbeat.Connect(() => {
			if (!this.detectWall(hrp, character)) {
				this.stopClimb(humanoid);
				return;
			}
			// Optionally drain chakra per tick
			if (chakra) chakra.Value = math.max(chakra.Value - 0.05, 0);
		});
	}

	private stopClimb(humanoid: Humanoid) {
		if (!this.isClimbing) return;
		this.isClimbing = false;
		humanoid.PlatformStand = false;
		this.climbConnection?.Disconnect();
		this.climbConnection = undefined;

		const hrp = humanoid.Parent?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
		hrp?.FindFirstChild("WallClimbVel")?.Destroy();
		// TODO: stop wall-climb animation
	}
}
