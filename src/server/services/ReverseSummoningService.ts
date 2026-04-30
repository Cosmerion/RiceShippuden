import { Service, OnStart } from "@flamework/core";
import { ReplicatedStorage, Workspace } from "@rbxts/services";

/**
 * Reverse Summoning Scroll system.
 * Players place scrolls with a 6-digit code; others can teleport to that location by entering the code.
 */
@Service()
export class ReverseSummoningService implements OnStart {
	private workingCodes: string[] = [];

	onStart() {
		const reverseSummoners = Workspace.WaitForChild("Reverse Summoners") as Folder;
		const scrollsFolder = Workspace.WaitForChild("Scrolls") as Folder;
		const fabRep = ReplicatedStorage.WaitForChild("FabRep") as Folder;
		const scrollTemplate = fabRep
			.WaitForChild("ToReplicate")
			.WaitForChild("Scroll") as Model;

		// CodeUI templates — stored in ReplicatedStorage since we can't use script children in a Service
		// TODO: move CodeUI and CodeUI2 to ReplicatedStorage.FabRep.ToReplicate or similar
		const codeUI = fabRep.FindFirstChild("CodeUI") as ScreenGui | undefined;
		const codeUI2 = fabRep.FindFirstChild("CodeUI2") as ScreenGui | undefined;

		const numbersOfUI = new Set(["1", "2", "3", "4", "5", "6"]);

		// Scan Reverse Summoners for proximity prompts on Teleporter HRPs
		for (const b of reverseSummoners.GetChildren()) {
			if (!b.Name.match("Teleporter")) continue;

			const hrp = b.FindFirstChild("HumanoidRootPart");
			if (!hrp) continue;

			for (const v of hrp.GetChildren()) {
				if (!v.IsA("ProximityPrompt")) continue;

				v.Triggered.Connect((player) => {
					const character = player.Character;
					const playerGui = player.FindFirstChildOfClass("PlayerGui");
					if (!character || !playerGui) return;
					if (playerGui.FindFirstChild("CodeUI") || playerGui.FindFirstChild("CodeUI2")) return;

					if (!codeUI) return;
					const screenGui = codeUI.Clone();
					screenGui.Parent = playerGui;

					const frame = screenGui.FindFirstChild("Frame") as Frame;
					const codeEntered: string[] = [];

					for (const btn of frame.GetChildren()) {
						if (!btn.IsA("TextButton") || !numbersOfUI.has(btn.Name)) continue;
						btn.MouseButton1Down.Connect(() => {
							btn.TextColor3 = Color3.fromRGB(85, 255, 127);
							codeEntered.push(btn.Name);
						});
					}

					(frame.FindFirstChild("TelportButton") as TextButton).MouseButton1Down.Connect(() => {
						const code = codeEntered.join("");
						if (!this.workingCodes.includes(code)) return;

						for (const sv of scrollsFolder.GetDescendants()) {
							if (!sv.IsA("StringValue") || sv.Name !== "CodeEntered" || sv.Value !== code) continue;
							const scroll = sv.Parent as Model;
							const usesVal = scroll.FindFirstChild("ScrollUses") as IntValue | undefined;
							const part = scroll.FindFirstChild("Part") as BasePart | undefined;
							if (!usesVal || !part) continue;

							usesVal.Value -= 1;
							character.PivotTo(part.CFrame);

							// Poof VFX
							const poof = scroll.FindFirstChild("Poof")?.Clone() as ParticleEmitter | undefined;
							if (poof && character.FindFirstChild("HumanoidRootPart")) {
								poof.Parent = character.FindFirstChild("HumanoidRootPart");
								task.delay(3, () => { if (poof.IsDescendantOf(game)) poof.Destroy(); });
							}

							if (usesVal.Value <= 0) {
								scroll.Destroy();
								const idx = this.workingCodes.indexOf(code);
								if (idx !== -1) this.workingCodes.remove(idx);
							}
							break;
						}
						screenGui.Destroy();
					});

					(frame.FindFirstChild("CloseButton") as TextButton).MouseButton1Down.Connect(() => {
						screenGui.Destroy();
					});
				});
			}
		}

		// Action remote — player places a scroll in the world
		const actionRemote = fabRep
			.WaitForChild("Remotes")
			.WaitForChild("action") as RemoteEvent;

		actionRemote.OnServerEvent.Connect((localPlayer, event) => {
			if (event !== true) return;

			const character = localPlayer.Character;
			const playerGui = localPlayer.FindFirstChildOfClass("PlayerGui");
			const hrp = character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
			if (!hrp || !playerGui) return;

			// Raycast downward from HRP
			const params = new RaycastParams();
			params.FilterDescendantsInstances = [
				Workspace.WaitForChild("Alive") as Folder,
				Workspace.WaitForChild("Projectiles") as Folder,
			];
			params.FilterType = Enum.RaycastFilterType.Exclude;

			const result = Workspace.Raycast(
				hrp.CFrame.Position,
				hrp.CFrame.UpVector.mul(-5),
				params,
			);

			if (!result) return;

			const scroll = scrollTemplate.Clone();
			scroll.Parent = scrollsFolder;
			scroll.Name = `${localPlayer.Name}'s Reverse Summoning Scroll`;
			scroll.PivotTo(new CFrame(result.Position).mul(new CFrame(0, 0.6, 0)));

			const scroll1 = scroll.FindFirstChild("Scroll1") as BasePart | undefined;
			if (scroll1) {
				const pp = new Instance("ProximityPrompt");
				pp.MaxActivationDistance = 10;
				pp.HoldDuration = 10;
				pp.KeyboardKeyCode = Enum.KeyCode.E;
				pp.Name = "Destroy";
				pp.Exclusivity = Enum.ProximityPromptExclusivity.OnePerButton;
				pp.RequiresLineOfSight = false;
				pp.ObjectText = "Reverse Summoning Scroll";
				pp.ActionText = "Destroy";
				pp.Parent = scroll1;

				pp.Triggered.Connect(() => {
					scroll.Destroy();
				});
			}

			if (!codeUI2) return;
			const screenGui2 = codeUI2.Clone();
			screenGui2.Parent = playerGui;

			const frame2 = screenGui2.FindFirstChild("Frame") as Frame;
			const codeEntered2: string[] = [];

			for (const btn of frame2.GetChildren()) {
				if (!btn.IsA("TextButton") || !numbersOfUI.has(btn.Name)) continue;
				btn.MouseButton1Down.Connect(() => {
					btn.TextColor3 = Color3.fromRGB(85, 255, 127);
					codeEntered2.push(btn.Name);
				});
			}

			(frame2.FindFirstChild("CreateButton") as TextButton).MouseButton1Down.Connect(() => {
				const code = codeEntered2.join("");
				if (code.size() !== 6) return;

				const codeVal = new Instance("StringValue");
				codeVal.Name = "CodeEntered";
				codeVal.Value = code;
				codeVal.Parent = scroll;

				const usesVal = new Instance("IntValue");
				usesVal.Name = "ScrollUses";
				usesVal.Value = 8;
				usesVal.Parent = scroll;

				this.workingCodes.push(code);
				screenGui2.Destroy();
			});

			(frame2.FindFirstChild("CloseButton") as TextButton).MouseButton1Down.Connect(() => {
				screenGui2.Destroy();
			});
		});
	}
}
