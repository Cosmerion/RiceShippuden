import { Controller, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage } from "@rbxts/services";

/**
 * FallController — was Fall LocalScript in StarterCharacterScripts.
 * Children: Script (server Script → CharacterMovementService.Fall)
 *
 * Client detects how far the player fell and fires CharacterRemotes.Fall(amount).
 * Server handles:
 *   - FallResist multiplier
 *   - Substitution (Sub) chakra drain instead of health damage
 *   - NoRegen debuff
 *   - DamageService.damage() with World packet
 */
@Controller()
export class FallController implements OnStart {
	private localPlayer = Players.LocalPlayer;
	private fallStartY: number | undefined;
	private fallRemote!: RemoteEvent;

	onStart() {
		const charRemotes = ReplicatedStorage.WaitForChild("CharacterRemotes") as Folder;
		this.fallRemote = charRemotes.WaitForChild("Fall") as RemoteEvent;

		this.localPlayer.CharacterAdded.Connect((char) => this.setup(char));
		if (this.localPlayer.Character) this.setup(this.localPlayer.Character);
	}

	private setup(character: Model) {
		const humanoid = character.WaitForChild("Humanoid") as Humanoid;
		const hrp = character.WaitForChild("HumanoidRootPart") as BasePart;

		humanoid.StateChanged.Connect((_, newState) => {
			if (
				newState === Enum.HumanoidStateType.Freefall ||
				newState === Enum.HumanoidStateType.Jumping
			) {
				// Record the highest Y during freefall start
				if (this.fallStartY === undefined) {
					this.fallStartY = hrp.Position.Y;
				}
			} else if (
				newState === Enum.HumanoidStateType.Landed ||
				newState === Enum.HumanoidStateType.Running ||
				newState === Enum.HumanoidStateType.RunningNoPhysics
			) {
				if (this.fallStartY !== undefined) {
					const fallDist = this.fallStartY - hrp.Position.Y;
					this.fallStartY = undefined;
					if (fallDist > 0) {
						// Fire to server — server does the actual damage/resist logic
						this.fallRemote.FireServer(fallDist);
					}
				}
			} else {
				// Reset on any other state (swimming, seated, etc.)
				this.fallStartY = undefined;
			}
		});
		// Reset on death
		humanoid.Died.Connect(() => { this.fallStartY = undefined; });
	}
}
