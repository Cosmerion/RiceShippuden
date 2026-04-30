import { Service, OnStart } from "@flamework/core";
import { Workspace, CollectionService, Lighting, Players, ReplicatedStorage, ServerStorage, TweenService } from "@rbxts/services";
import { DataService } from "./DataService";

// ── Settings (mirrors Setting.luau) ─────────────────────────────────────────
const SETTING = {
	Cooldown: 1,
	Duration: 60,
	HitboxRange: new Vector3(400, 200, 400),
	VisualRange: 400,
	Damage: 20, // 0.05 second per hit
	Moveable: true,
	SlashPerRound: 10, // slashes fired per 0.05-second tick
	Rock: 2 as 0 | 1 | 2, // 2 = normal, 1 = less rock, 0 = no rock
	StunTime: 0.2,
} as const;

@Service()
export class MalevolentShrineService implements OnStart {
	constructor(private readonly dataService: DataService) {}

	onStart() {
		const remote = ReplicatedStorage.WaitForChild("MalevolentShrine") as RemoteEvent;
		const Assets = ServerStorage.WaitForChild("MalevolentShrineAssets") as Folder;

		remote.OnServerEvent.Connect((player: Player, event: unknown, key: unknown) => {
			const character = player.Character;
			if (!character) return;

			const humanoid = character.WaitForChild("Humanoid") as Humanoid;
			const root = character.WaitForChild("HumanoidRootPart") as BasePart;

			if (
				CollectionService.HasTag(character, "Attacking") ||
				CollectionService.HasTag(character, "MalevolentShrineCD")
			) {
				return;
			}

			CollectionService.AddTag(character, "Attacking");
			CollectionService.AddTag(character, "MalevolentShrineCD");

			// Run the full ritual in a separate thread so the remote handler returns immediately
			task.spawn(() =>
				this.runRitual(player, character, humanoid, root, remote, Assets),
			);
		});
	}

	// ── Main ritual coroutine ────────────────────────────────────────────────
	private runRitual(
		player: Player,
		character: Model,
		humanoid: Humanoid,
		root: BasePart,
		remote: RemoteEvent,
		Assets: Folder,
	) {
		const Cooldown = SETTING.Cooldown;
		const Duration = SETTING.Duration;
		const HitboxRange = SETTING.HitboxRange;
		const VisualRange = SETTING.VisualRange;
		const Damage = SETTING.Damage;
		const Moveable = SETTING.Moveable;
		const SlashPerRound = SETTING.SlashPerRound;
		const Rock = SETTING.Rock;

		const savedWalkSpeed = humanoid.WalkSpeed;
		const savedJumpPower = humanoid.JumpPower;
		const savedJumpHeight = humanoid.JumpHeight;

		// ── Phase 1: Opening animation & overhead VFX ────────────────────────
		const vfxPart = Assets
			.WaitForChild("VFX")
			.WaitForChild("Part") as Folder;
		const Overhead = (vfxPart.WaitForChild("Overhead") as BasePart).Clone();
		Overhead.Parent = root;

		humanoid.AutoRotate = false;
		humanoid.WalkSpeed = 0;
		humanoid.JumpPower = 0;
		humanoid.JumpHeight = 0;

		// FX container — auto-cleaned after Duration + 10 s
		const FXFolder = new Instance("Folder");
		FXFolder.Name = "MalShrine";
		FXFolder.Parent = Workspace;
		task.delay(Duration + 10, () => {
			if (FXFolder.IsDescendantOf(game)) FXFolder.Destroy();
		});

		const RockFolder = new Instance("Folder");
		RockFolder.Name = "Rocks";
		RockFolder.Parent = FXFolder;

		const SlashesFolder = new Instance("Model");
		SlashesFolder.Name = "Slashes";
		SlashesFolder.Parent = FXFolder;

		const DestroyedFolder = new Instance("Folder");
		DestroyedFolder.Name = "DestroyedFolder";
		DestroyedFolder.Parent = FXFolder;

		const Highlight = new Instance("Highlight");
		Highlight.DepthMode = Enum.HighlightDepthMode.Occluded;
		Highlight.FillColor = new Color3(0, 0, 0);
		Highlight.OutlineTransparency = 1;
		Highlight.FillTransparency = 0;
		Highlight.Parent = SlashesFolder;

		const Voice = (Assets.WaitForChild("SFX").WaitForChild("Voice") as Sound).Clone();
		Voice.Parent = root;
		Voice.RollOffMaxDistance = VisualRange / 2;
		Voice.Play();
		task.delay(Voice.TimeLength + 0.2, () => {
			if (Voice.IsDescendantOf(game)) Voice.Destroy();
		});

		const Action = humanoid.LoadAnimation(
			Assets.WaitForChild("Animations").WaitForChild("Standing") as Animation,
		);
		Action.Play(0.1, 1, 1);

		Action.GetMarkerReachedSignal("Stop").Connect(() => {
			Action.AdjustSpeed(0);
		});

		// Initial hitbox scan — fire cutscene to any player enemies in range
		task.spawn(() => {
			const Hitted = new Map<Humanoid, true>();
			const Hitbox = Workspace.GetPartBoundsInBox(root.CFrame, HitboxRange);
			for (const part of Hitbox) {
				const enemy = part.Parent as Model | undefined;
				if (!enemy) continue;
				const enemyHumanoid = enemy.FindFirstChild("Humanoid") as Humanoid | undefined;
				const enemyRoot = enemy.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
				if (!enemyHumanoid || !enemyRoot) continue;
				if (Hitted.get(enemyHumanoid)) continue;
				Hitted.set(enemyHumanoid, true);

				const isPlayer = Players.GetPlayerFromCharacter(enemy);
				if (isPlayer) {
					task.spawn(() => {
						remote.FireAllClients(isPlayer, "Cutscene", [1, character]);
						task.wait(3.25);
						remote.FireAllClients(isPlayer, "Cutscene", [2, character]);
					});
				}
			}
		});

		task.wait(1);

		Overhead.Destroy();
		root.Anchored = true;

		// ── Phase 2: Shrine rises ────────────────────────────────────────────
		const Shrine = (
			Assets.WaitForChild("VFX").WaitForChild("Shrine") as Model
		).Clone() as Model;
		Shrine.Parent = FXFolder;

		const ShrineCore = Shrine.FindFirstChild("Shrine") as Model & {
			OST: Sound;
			Saw: Sound;
		};
		const ShrineHighlight = Shrine.FindFirstChild("Highlight") as Highlight;
		const ShrinePrimaryPart = Shrine.PrimaryPart!;

		ShrineCore.OST.RollOffMaxDistance = VisualRange / 2;
		ShrineCore.Saw.RollOffMaxDistance = VisualRange / 2;

		Shrine.SetPrimaryPartCFrame(root.CFrame.mul(new CFrame(0, -20, 12)));

		TweenService.Create(
			ShrinePrimaryPart,
			new TweenInfo(2, Enum.EasingStyle.Sine),
			{ CFrame: root.CFrame.mul(new CFrame(0, 13, 12)) },
		).Play();

		TweenService.Create(
			root,
			new TweenInfo(2, Enum.EasingStyle.Sine),
			{ CFrame: root.CFrame.mul(new CFrame(0, 6, 0)) },
		).Play();

		task.wait(2.25);

		TweenService.Create(
			ShrineHighlight,
			new TweenInfo(1, Enum.EasingStyle.Sine),
			{ FillTransparency: 1 },
		).Play();

		task.wait(0.76);

		// Colour correction for the duration of the ritual
		const Slashing = new Instance("ColorCorrectionEffect");
		Slashing.Parent = Lighting;

		TweenService.Create(
			Slashing,
			new TweenInfo(1, Enum.EasingStyle.Sine),
			{
				Brightness: -0.3,
				Contrast: 0.2,
				TintColor: Color3.fromRGB(255, 181, 181),
			},
		).Play();

		ShrineCore.OST.Play();
		ShrineCore.Saw.Play();

		const savedCF = root.CFrame;

		if (Moveable) {
			humanoid.WalkSpeed = savedWalkSpeed;
			humanoid.JumpPower = savedJumpPower;
			humanoid.JumpHeight = savedJumpHeight;
			Action.Stop();
			root.Anchored = false;
			humanoid.AutoRotate = true;
		}

		// ── Phase 3: Continuous damage loop ─────────────────────────────────
		const Start = tick();
		const DestroyedPart = new Map<
			BasePart,
			{ Part: BasePart; Parent: Instance; Transparency: number }
		>();

		do {
			const Hitted = new Map<Humanoid, true>();
			const Hitbox = Workspace.GetPartBoundsInBox(ShrinePrimaryPart.CFrame, HitboxRange);

			for (const part of Hitbox) {
				const enemy = part.Parent as Model | undefined;
				if (enemy) {
					const enemyHumanoid = enemy.FindFirstChild("Humanoid") as Humanoid | undefined;
					const enemyRoot = enemy.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
					if (enemyHumanoid && enemyRoot && !Hitted.get(enemyHumanoid)) {
						Hitted.set(enemyHumanoid, true);

						if (enemy !== character) {
							enemyHumanoid.TakeDamage(Damage);
						}

						const isPlayer = Players.GetPlayerFromCharacter(enemy);
						if (isPlayer) {
							remote.FireAllClients(isPlayer, "CameraShake", [4, 50, 0, 0.15]);
						}
					}
				}

				// Destructible environment
				if (
					part.IsA("BasePart") &&
					CollectionService.HasTag(part, "Destroyable") &&
					!CollectionService.HasTag(part, "Regen")
				) {
					if (!DestroyedPart.has(part) && !part.IsDescendantOf(DestroyedFolder)) {
						DestroyedPart.set(part, {
							Part: part,
							Parent: part.Parent!,
							Transparency: part.Transparency,
						});
					}

					if (part.Size.X >= 1 && part.Size.Y >= 1 && part.Size.Z >= 1) {
						const Cloned = part.Clone() as BasePart;
						Cloned.Parent = DestroyedFolder;
						Cloned.Size = new Vector3(
							part.Size.X / 1.1,
							part.Size.Y / 1.1,
							part.Size.Z / 1.1,
						);
						Cloned.CFrame = part.CFrame;
						Cloned.Anchored = false;
						Cloned.CanCollide = true;
					}

					part.Destroy();
				}
			}

			// Visual slashes
			for (let i = 0; i < SlashPerRound; i++) {
				remote.FireAllClients("Slashes", {
					Parent: SlashesFolder,
					CFrame: ShrinePrimaryPart.CFrame
						.mul(
							new CFrame(
								math.random(-VisualRange / 2, VisualRange / 2),
								0,
								math.random(-VisualRange / 2, VisualRange / 2),
							),
						)
						.mul(
							CFrame.fromEulerAnglesXYZ(
								math.random(-180, 180),
								0,
								math.random(-180, 180),
							),
						),
				});
			}

			// Rock VFX
			if (Rock !== 0) {
				const Divined = Rock === 2 ? 1 : 2; // Rock 2 = normal, Rock 1 = fewer rocks

				remote.FireAllClients("RayCastRock", {
					User: character,
					Type: "PebbleFly",
					Loop: math.random(10, 15) / Divined,
					Parent: RockFolder,
					DespawnTime: 1,
					DelayTime: 3,
					Part: ShrinePrimaryPart,
					Force: math.random(40, 100),
					RayCast: {
						RayRange: -20,
						RayDistanceAway: VisualRange / 2,
						RaySize: new Vector3(
							math.random(2, 5),
							math.random(2, 5),
							math.random(2, 5),
						),
					},
				});

				remote.FireAllClients("RayCastRock", {
					User: character,
					Type: "PebbleFly",
					Loop: math.random(15, 20) / Divined,
					Parent: RockFolder,
					DespawnTime: 1,
					DelayTime: 3,
					Part: ShrinePrimaryPart,
					Force: math.random(60, 120),
					RayCast: {
						RayRange: -20,
						RayDistanceAway: VisualRange / 2,
						RaySize: new Vector3(1, 1, 1),
					},
				});
			}

			// Break early if the caster dies or leaves
			if (humanoid.Health <= 0 || character.Parent === undefined) break;

			task.wait(0.05);
		} while (tick() - Start < Duration);

		// ── Phase 4: Cleanup ─────────────────────────────────────────────────
		CollectionService.RemoveTag(character, "Attacking");

		// Schedule FXFolder destruction
		task.delay(5, () => {
			if (FXFolder.IsDescendantOf(game)) FXFolder.Destroy();
		});

		// Destroy rubble immediately, restore originals after 10 s with a fade-in
		DestroyedFolder.Destroy();

		task.delay(10, () => {
			for (const [, data] of (DestroyedPart as unknown as Array<[unknown, unknown]>)) {
				const Cloned = data.Part.Clone() as BasePart;
				Cloned.Transparency = 1;
				Cloned.Parent = data.Parent;

				CollectionService.AddTag(Cloned, "Regen");

				const fadeIn = TweenService.Create(
					Cloned,
					new TweenInfo(1, Enum.EasingStyle.Sine),
					{ Transparency: data.Transparency },
				);
				fadeIn.Play();
				fadeIn.Completed.Connect(() => {
					CollectionService.RemoveTag(Cloned, "Regen");
				});
			}
		});

		// Restore movement if Moveable was false
		if (!Moveable) {
			humanoid.WalkSpeed = savedWalkSpeed;
			humanoid.JumpPower = savedJumpPower;
			humanoid.JumpHeight = savedJumpHeight;
			Action.Stop();
			root.Anchored = false;
			humanoid.AutoRotate = true;
		}

		ShrineCore.Saw.Stop();

		// Fade colour correction back to neutral then destroy it
		const fadeCorrectionOut = TweenService.Create(
			Slashing,
			new TweenInfo(1, Enum.EasingStyle.Sine),
			{
				Brightness: 0,
				Contrast: 0,
				TintColor: Color3.fromRGB(255, 255, 255),
			},
		);
		fadeCorrectionOut.Play();
		fadeCorrectionOut.Completed.Connect(() => Slashing.Destroy());

		// Shrine highlight re-appears as it sinks
		ShrineHighlight.FillColor = Color3.fromRGB(0, 0, 0);
		TweenService.Create(
			ShrineHighlight,
			new TweenInfo(2, Enum.EasingStyle.Sine),
			{ OutlineTransparency: 0, FillTransparency: 0 },
		).Play();

		// Disable collision on shrine parts before it sinks
		for (const part of Shrine.GetDescendants()) {
			if (part.IsA("BasePart")) {
				part.CanCollide = false;
			}
		}

		// Fade OST out
		TweenService.Create(
			ShrineCore.OST,
			new TweenInfo(1, Enum.EasingStyle.Sine),
			{ Volume: 0 },
		).Play();

		// Sink the shrine model back underground then destroy it
		const sinkTween = TweenService.Create(
			ShrinePrimaryPart,
			new TweenInfo(2, Enum.EasingStyle.Sine),
			{ CFrame: savedCF.mul(new CFrame(0, -30, 12)) },
		);
		sinkTween.Play();
		sinkTween.Completed.Connect(() => Shrine.Destroy());

		// Cooldown tag removal
		task.delay(Cooldown, () => {
			CollectionService.RemoveTag(character, "MalevolentShrineCD");
		});
	}
}
