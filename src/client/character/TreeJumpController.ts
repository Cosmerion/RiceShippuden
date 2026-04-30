import { Controller, OnStart } from "@flamework/core";
import { Players, UserInputService, ReplicatedStorage } from "@rbxts/services";

/**
 * TreeJumpController — was TreeJump LocalScript in StarterCharacterScripts.
 * Detects Space while near a wall/tree, applies jump velocity client-side,
 * then fires CharacterRemotes.TreeJump(recent) for server-side effects.
 */
@Controller()
export class TreeJumpController implements OnStart {
	private localPlayer = Players.LocalPlayer;
	private canTreeJump = true;
	private lastJumpTime = 0;
	private treeJumpRemote!: RemoteEvent;

	onStart() {
		const charRemotes = ReplicatedStorage.WaitForChild("CharacterRemotes") as Folder;
		this.treeJumpRemote = charRemotes.WaitForChild("TreeJump") as RemoteEvent;

		this.localPlayer.CharacterAdded.Connect((char) => this.setup(char));
		if (this.localPlayer.Character) this.setup(this.localPlayer.Character);
	}

	private setup(character: Model) {
		const humanoid = character.WaitForChild("Humanoid") as Humanoid;

		UserInputService.InputBegan.Connect((input, processed) => {
			if (processed) return;
			if (input.KeyCode === Enum.KeyCode.Space) {
				this.tryTreeJump(character, humanoid);
			}
		});
	}

	private detectWall(hrp: BasePart, character: Model): boolean {
		const params = new RaycastParams();
		params.FilterDescendantsInstances = [character];
		params.FilterType = Enum.RaycastFilterType.Exclude;
		const result = game.Workspace.Raycast(hrp.Position, hrp.CFrame.LookVector.mul(3), params);
		return result !== undefined;
	}

	private tryTreeJump(character: Model, humanoid: Humanoid) {
		if (!this.canTreeJump) return;
		if (humanoid.FloorMaterial !== Enum.Material.Air) return;

		const hrp = character.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
		if (!hrp || !this.detectWall(hrp, character)) return;

		this.canTreeJump = false;

		const now = tick();
		const recent = (now - this.lastJumpTime) < 1.5;
		this.lastJumpTime = now;

		const bv = new Instance("BodyVelocity");
		bv.MaxForce = new Vector3(math.huge, math.huge, math.huge);
		bv.Velocity = new Vector3(0, 60, 0).add(hrp.CFrame.LookVector.mul(20)); // TODO: verify values
		bv.Parent = hrp;
		task.delay(0.15, () => bv.Parent && bv.Destroy());

		this.treeJumpRemote.FireServer(recent);

		task.delay(0.8, () => { this.canTreeJump = true; });
	}
}
