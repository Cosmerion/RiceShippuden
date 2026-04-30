import { Service, OnStart } from "@flamework/core";
import { Workspace } from "@rbxts/services";

@Service()
export class CampfireService implements OnStart {
	onStart() {
		const campfires = Workspace.WaitForChild("Campfires") as Folder;

		for (const campfire of campfires.GetChildren()) {
			if (!campfire.Name.match("CAMPFIRE")) continue;

			for (const child of campfire.GetChildren()) {
				if (!child.IsA("ProximityPrompt")) continue;

				child.Triggered.Connect((player) => {
					const character = player.Character;
					if (!character) return;

					const humanoid = character.FindFirstChildOfClass("Humanoid");
					if (!humanoid) return;

					if (humanoid.MoveDirection.Magnitude > 0) return;

					const anims = character.FindFirstChild("Anims") as Folder | undefined;
					const sitAnimAsset = anims?.FindFirstChild("Sit") as Animation | undefined;
					if (!sitAnimAsset) return;

					let isOnCampFire = true;
					const sitAnim = humanoid.LoadAnimation(sitAnimAsset);
					sitAnim.Play();
					humanoid.AutoRotate = false;

					const effects = character.FindFirstChild("Effects") as Folder | undefined;
					const stun = new Instance("BoolValue");
					stun.Name = "Stunnedd";
					stun.Parent = effects ?? character;

					const playerGui = player.FindFirstChildOfClass("PlayerGui");
					const talentsGui = playerGui?.FindFirstChild("Talents") as ScreenGui | undefined;
					if (talentsGui && !talentsGui.Enabled) {
						talentsGui.Enabled = true;
					}

					// Healing loop
					task.spawn(() => {
						while (isOnCampFire) {
							task.wait(0.65);
							if (!isOnCampFire) break;
							if (humanoid.Health < humanoid.MaxHealth) {
								humanoid.Health = humanoid.Health + humanoid.MaxHealth / 75;
							}
						}
					});

					// Wait until player moves or gets stunned
					while (
						humanoid.MoveDirection.Magnitude <= 0 &&
						effects?.FindFirstChild("Stunned") === undefined
					) {
						task.wait();
					}

					if (talentsGui?.Enabled) {
						talentsGui.Enabled = false;
					}

					stun.Destroy();
					sitAnim.Stop();
					isOnCampFire = false;
					humanoid.AutoRotate = true;
				});
			}
		}
	}
}
