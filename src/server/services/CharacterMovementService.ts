import { Service, OnStart } from "@flamework/core";
import {
	Players,
	ReplicatedStorage,
	ServerStorage,
	TweenService,
	Debris,
	Workspace,
} from "@rbxts/services";

// ---------------------------------------------------------------------------
// Lazy reference to DamageService (not yet converted — keep old require path)
// ---------------------------------------------------------------------------
const DamageService = require(
	game.GetService("ServerScriptService").FindFirstChild("Services")
		?.FindFirstChild("DamageService") as ModuleScript,
) as { damage: (character: Model | Player, hitchar: Model, packet: object) => void };

// ---------------------------------------------------------------------------
// Asset helpers
// ---------------------------------------------------------------------------

function assets(): Folder {
	return ServerStorage.WaitForChild("Assets") as Folder;
}

function repAssets(): Folder {
	return ReplicatedStorage as unknown as Folder;
}

function cloneAsset(name: string): Instance {
	return (assets().FindFirstChild(name) as Instance).Clone();
}

function screenShake(player: Player, a: number, b: number) {
	(ReplicatedStorage.WaitForChild("screenShake") as RemoteEvent).FireClient(player, a, b);
}

function clientTween(instance: Instance, tweenArgs: unknown[], props: object) {
	(
		(ReplicatedStorage.WaitForChild("Remotes") as Folder).FindFirstChild(
			"ClientTween",
		) as RemoteEvent
	).FireAllClients(instance, tweenArgs, props);
}

// ---------------------------------------------------------------------------
// REMOTE SETUP
// ---------------------------------------------------------------------------

/**
 * CharacterMovementService
 *
 * Handles all server-side character movement remote events that were previously
 * handled by Script children inside StarterCharacterScripts LocalScripts:
 *   - Crouch.Remote
 *   - Dash.Remote  (referred to as Dash.Script in old tree)
 *   - Fall.Remote  (referred to as Fall.Script)
 *   - Sprint.Remote
 *   - Toggle.Remote (Toggle.Script)
 *   - ToggleHandsignTraining.Remote
 *   - TreeJump.Remote (TreeJump.Script)
 *
 * Remotes are created in ReplicatedStorage.CharacterRemotes on startup
 * so client controllers can reference them.
 */
@Service()
export class CharacterMovementService implements OnStart {
	private remotesFolder!: Folder;

	onStart(): void {
		// Create (or reuse) a CharacterRemotes folder in ReplicatedStorage
		let folder = ReplicatedStorage.FindFirstChild("CharacterRemotes") as Folder | undefined;
		if (!folder) {
			folder = new Instance("Folder");
			folder.Name = "CharacterRemotes";
			folder.Parent = ReplicatedStorage;
		}
		this.remotesFolder = folder;

		this.bindCrouch();
		this.bindDash();
		this.bindFall();
		this.bindSprint();
		this.bindToggle();
		this.bindHandsignTraining();
		this.bindTreeJump();
	}

	// -------------------------------------------------------------------------
	// Helpers
	// -------------------------------------------------------------------------

	private getOrCreateRemote(name: string): RemoteEvent {
		let remote = this.remotesFolder.FindFirstChild(name) as RemoteEvent | undefined;
		if (!remote) {
			remote = new Instance("RemoteEvent");
			remote.Name = name;
			remote.Parent = this.remotesFolder;
		}
		return remote;
	}

	// -------------------------------------------------------------------------
	// CROUCH
	// Original: Crouch/Remote (Script child of Remote)
	// Client fires: Remote:FireServer(state: boolean)
	// -------------------------------------------------------------------------
	private bindCrouch(): void {
		const remote = this.getOrCreateRemote("Crouch");

		remote.OnServerEvent.Connect((player, state) => {
			const char = player.Character;
			if (!char) return;

			// Original: when state == false, remove Stunned (the stun was commented out)
			// Kept here for parity — Stunned was never applied so remove is a no-op
			if (state === false) {
				char.FindFirstChild("Effects")?.FindFirstChild("Stunned")?.Destroy();
			}
			// TODO: when state == true, apply any additional crouch server logic
		});
	}

	// -------------------------------------------------------------------------
	// DASH
	// Original: Dash/Script (server Script, script.Parent = RemoteEvent)
	// Client fires: Remote:FireServer(airfix, tp, newpos)
	//   airfix: boolean — whether in air (AirCombo)
	//   tp:     CFrame  — origin/teleport CFrame
	//   newpos: CFrame  — destination CFrame (for visual beam endpoints)
	// -------------------------------------------------------------------------
	private bindDash(): void {
		const remote = this.getOrCreateRemote("Dash");

		remote.OnServerEvent.Connect((player, airfix, tp, newpos) => {
			const char = player.Character;
			if (!char) return;

			const effects = char.FindFirstChild("Effects") as Folder;
			const humanoidRootPart = char.FindFirstChild("HumanoidRootPart") as BasePart;

			// ── Teleport (special dash effects) ─────────────────────────────
			if (tp) {
				const tpCFrame = tp as CFrame;
				const newPosCFrame = newpos as CFrame;

				if (effects.FindFirstChild("CurseMark2")) {
					// Screen shake nearby players
					for (const v of Players.GetPlayers()) {
						if (v.Character?.FindFirstChild("HumanoidRootPart")) {
							const mag = humanoidRootPart.Position.sub(
								(v.Character.FindFirstChild("HumanoidRootPart") as BasePart).Position,
							).Magnitude;
							if (mag < 10) screenShake(v, 5, 15);
						}
					}

					const ring = cloneAsset("CMDash") as BasePart;
					ring.Parent = Workspace.FindFirstChild("Projectiles") as Folder;
					ring.CFrame = new CFrame(tpCFrame.Position, newPosCFrame.Position);

					const rootAttach = new Instance("Attachment");
					rootAttach.WorldPosition = newPosCFrame.Position;
					rootAttach.Parent = Workspace.Terrain;

					(ring.FindFirstChild("Beam") as Beam).Attachment1 = rootAttach;
					(ring.FindFirstChild("RingAttachment")?.FindFirstChild("Rings") as ParticleEmitter).Emit(6);
					(ring.FindFirstChild("Sound") as Sound).Play();

					task.delay(0.2, () => {
						const beam = ring.FindFirstChild("Beam") as Beam | undefined;
						if (beam) beam.Enabled = false;
					});
					Debris.AddItem(rootAttach, 0.2);
					Debris.AddItem(ring, 3.5);

				} else if (effects.FindFirstChild("Tailwind")) {
					for (const v of Players.GetPlayers()) {
						if (v.Character?.FindFirstChild("HumanoidRootPart")) {
							const mag = humanoidRootPart.Position.sub(
								(v.Character.FindFirstChild("HumanoidRootPart") as BasePart).Position,
							).Magnitude;
							if (mag < 20) screenShake(v, 5, 30);
						}
					}

					const p = cloneAsset("Tailwind") as BasePart;
					p.Parent = Workspace;
					p.CFrame = tpCFrame;

					const rand = math.random(47, 53) / 10;
					const wind = p.FindFirstChild("Sound") as Sound;
					wind.Pitch = rand;
					wind.Playing = true;
					task.delay(wind.TimeLength, () => p.IsDescendantOf(game) && p.Destroy());

					for (let i = 0; i < math.random(4, 5); i++) {
						const random = new CFrame(
							math.random(-20, 20) / 10,
							math.random(-20, 20) / 10,
							math.random(-20, 20) / 10,
						);
						const newcf = tpCFrame.mul(random);
						const newestcf = newPosCFrame.mul(random);

						const sTP = cloneAsset("SphereTP") as BasePart;
						sTP.CFrame = new CFrame(newcf.Position, newestcf.Position);
						sTP.Parent = Workspace;
						Debris.AddItem(sTP, 0.3);

						const cf = sTP.CFrame;
						const dist =
							cf.Position.sub(newestcf.Position).Magnitude * (math.random(80, 100) / 100);
						TweenService.Create(sTP, new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out), {
							CFrame: cf.mul(new CFrame(0, 0, -dist / 2)),
							Size: new Vector3(0.3, 0.3, dist),
						}).Play();

						task.delay(0.1, () => {
							TweenService.Create(sTP, new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out), {
								CFrame: cf.mul(new CFrame(0, 0, -dist)),
								Size: new Vector3(0.3, 0.3, 0.3),
								Transparency: 1,
							}).Play();
						});
					}

				} else if (effects.FindFirstChild("Flicker")) {
					(effects.FindFirstChild("Chakra") as NumberValue).Value -= 4;
					const p = cloneAsset("Tele") as BasePart;
					p.Parent = Workspace;
					p.CFrame = tpCFrame;
					const flickerSound = p.FindFirstChild("Sound") as Sound;
					flickerSound.Pitch = math.random(47, 53) / 10;
					flickerSound.Playing = true;
					task.delay(0.1, () => {
						const shunpo = p.FindFirstChild("Shunpo") as ParticleEmitter | undefined;
						if (shunpo) shunpo.Enabled = false;
					});
					task.delay(1, () => p.IsDescendantOf(game) && p.Destroy());

				} else if (effects.FindFirstChild("Afterimage")) {
					const afterimage = () => {
						const m = new Instance("Model");
						m.Name = "AfterImage";
						m.Parent = Workspace;

						for (const part of char.GetChildren()) {
							if (
								part.IsA("BasePart") &&
								!(part as BasePart).IsA("MeshPart" as never) &&
								(part as BasePart).Transparency < 1
							) {
								const p = new Instance("Part") as Part;
								if (part.Name === "Head") {
									const sm = new Instance("SpecialMesh");
									sm.MeshType = Enum.MeshType.Head;
									sm.Scale = new Vector3(1.25, 1.25, 1.25);
									sm.Parent = p;
								}
								p.Color = new Color3(0, 0, 0);
								p.Size = (part as BasePart).Size;
								p.CanCollide = false;
								p.CFrame = (part as BasePart).CFrame;
								p.Transparency = 0.2;
								p.Anchored = true;
								p.TopSurface = Enum.SurfaceType.Smooth;
								p.BottomSurface = Enum.SurfaceType.Smooth;
								p.Parent = m;
								TweenService.Create(p, new TweenInfo(2), { Transparency: 1 }).Play();
							}
						}
						Debris.AddItem(m, 2);
					};

					(effects.FindFirstChild("Chakra") as NumberValue).Value -= 7;
					afterimage();

					const p = cloneAsset("Tele") as BasePart;
					p.Parent = Workspace;
					p.CFrame = tpCFrame;
					const afterSound = p.FindFirstChild("Sound") as Sound;
					afterSound.Pitch = math.random(47, 53) / 10;
					afterSound.Playing = true;
					task.delay(0.1, () => {
						const shunpo = p.FindFirstChild("Shunpo") as ParticleEmitter | undefined;
						if (shunpo) shunpo.Enabled = false;
					});
					task.delay(1, () => p.IsDescendantOf(game) && p.Destroy());

				} else if (effects.FindFirstChild("LC")) {
					for (const v of Players.GetPlayers()) {
						if (v.Character?.FindFirstChild("HumanoidRootPart")) {
							const mag = humanoidRootPart.Position.sub(
								(v.Character.FindFirstChild("HumanoidRootPart") as BasePart).Position,
							).Magnitude;
							if (mag < 10) screenShake(v, 5, 15);
						}
					}

					const lc = effects.FindFirstChild("LC") as Folder & { Color1: Color3Value };
					const lcColor = lc.FindFirstChild("Color1") as Color3Value;
					const colorsq = new ColorSequence(lcColor.Value);

					const ring = cloneAsset("RingNew") as Part;
					ring.Parent = Workspace;
					ring.CFrame = new CFrame(tpCFrame.Position, newPosCFrame.Position).mul(
						CFrame.Angles(math.rad(90), 0, 0),
					);
					(ring as Part).Color = lcColor.Value;
					const lcLight = ring.FindFirstChild("LCLight") as PointLight;
					if (lcLight) lcLight.Color = lcColor.Value;

					const elec1 = ring.FindFirstChild("Elec1") as ParticleEmitter;
					const elec2 = ring.FindFirstChild("Elec2") as ParticleEmitter;
					if (elec1) elec1.Color = colorsq;
					if (elec2) elec2.Color = colorsq;

					clientTween(ring, [0.3], {
						Size: new Vector3(9, 0.2, 9),
						Transparency: 0.7,
					});

					task.delay(0.3, () => {
						if (elec1) elec1.Enabled = false;
						if (elec2) elec2.Enabled = false;
						clientTween(ring, [0.4], { Size: new Vector3(10, 0.25, 10), Transparency: 1 });
						if (lcLight) clientTween(lcLight, [0.4], { Brightness: 0 });
					});
					Debris.AddItem(ring, 1);

					// Lightning sound (TODO: store in ServerStorage.Assets.CharacterMovement)
					// const s = ... clone lightning sound
					// Beam between tp and newpos
					const p1 = new Instance("Part");
					p1.CanCollide = false; p1.Anchored = true; p1.Transparency = 1;
					p1.Size = new Vector3(1, 1, 1); p1.CFrame = tpCFrame;
					p1.Parent = Workspace;
					const a1 = new Instance("Attachment");
					a1.Parent = p1;

					const p2 = new Instance("Part");
					p2.CanCollide = false; p2.Anchored = true; p2.Transparency = 1;
					p2.Size = new Vector3(1, 1, 1); p2.CFrame = newPosCFrame;
					p2.Parent = Workspace;
					const a2 = new Instance("Attachment");
					a2.Parent = p2;

					// TODO: clone Beam from ServerStorage.Assets and set color
					// const beam = cloneAsset("LCDashBeam") as Beam;
					// beam.Attachment0 = a1; beam.Attachment1 = a2;
					// beam.Color = colorsq; beam.Parent = p1;
					task.delay(0.15, () => {
						if (elec1) elec1.Enabled = false;
						if (elec2) elec2.Enabled = false;
					});
					Debris.AddItem(p1, 0.3);
					Debris.AddItem(p2, 0.3);

				} else if (effects.FindFirstChild("Gates")) {
					const p = cloneAsset("Tele") as BasePart;
					p.Parent = Workspace;
					p.CFrame = tpCFrame;
					const gateSound = p.FindFirstChild("Gate") as Sound | undefined;
					if (gateSound) gateSound.Playing = true;
					task.delay(0.1, () => {
						const shunpo = p.FindFirstChild("Shunpo") as ParticleEmitter | undefined;
						if (shunpo) shunpo.Enabled = false;
					});
					task.delay(1, () => p.IsDescendantOf(game) && p.Destroy());
				}

				return;
			}

			// ── Standard dash effects ────────────────────────────────────────
			let boost = false;
			const chakra = effects.FindFirstChild("Chakra") as NumberValue;

			if (effects.FindFirstChild("Sub") && chakra.Value > 8) {
				chakra.Value -= 8;
				// TODO: clone Chakra sound from ServerStorage.Assets
				boost = true;
			}

			// Limb trails
			task.spawn(() => {
				for (const v of char.GetChildren()) {
					if (
						v.IsA("BasePart") &&
						(v.Name === "Left Arm" || v.Name === "Left Leg" ||
							v.Name === "Right Arm" || v.Name === "Right Leg")
					) {
						const trailPart = (
							ReplicatedStorage.WaitForChild("TrailPart") as BasePart
						).Clone() as BasePart;
						trailPart.Parent = v;

						if (boost && effects.FindFirstChild("Sub")) {
							const trail = trailPart.FindFirstChild("Trail") as Trail | undefined;
							if (trail) {
								trail.Color = new ColorSequence(new Color3(0.254902, 0.415686, 1));
								trail.Transparency = new NumberSequence([
									new NumberSequenceKeypoint(0, 0),
									new NumberSequenceKeypoint(1, 1),
								]);
							}
						}

						const weld = new Instance("Weld");
						weld.Part0 = trailPart;
						weld.Part1 = v as BasePart;
						weld.C0 = new CFrame(0, 1, 0);
						weld.Parent = trailPart;

						task.delay(0.5, () => {
							const trail = trailPart.FindFirstChild("Trail") as Trail | undefined;
							if (trail) trail.Enabled = false;
						});
						task.delay(1.5, () => trailPart.IsDescendantOf(game) && trailPart.Destroy());
					}
				}

				// Floor dust effect
				const ignore = ([Workspace.FindFirstChild("Alive") as Instance, Workspace.FindFirstChild("Projectiles") as Instance]).filter(
					(v): v is Instance => v !== undefined
				);
				const ray = new Ray(humanoidRootPart.Position, humanoidRootPart.CFrame.UpVector.mul(-3));
				const [hit] = Workspace.FindPartOnRayWithIgnoreList(ray, ignore);
				if (!hit || hit.Name === "Water") return;

				const dashFx = (ReplicatedStorage.FindFirstChild("Dash") as Model | undefined)?.Clone();
				if (dashFx) {
					const misc = Workspace.FindFirstChild("Misc") as Folder | undefined;
					dashFx.Parent = misc ?? Workspace;
					(dashFx as Model).PivotTo(
						humanoidRootPart.CFrame.mul(new CFrame(0, -2, 0)),
					);
					// ManualWeld
					const mw = dashFx.FindFirstChild("ManualWeld") as Weld | undefined;
					if (mw) mw.Part1 = humanoidRootPart;

					const colorsq = new ColorSequence(hit.Color);
					const floorDust = dashFx.FindFirstChild("FloorDust") as ParticleEmitter | undefined;
					const darkerSmoke = floorDust?.FindFirstChild("DarkerSmoke") as ParticleEmitter | undefined;
					if (darkerSmoke) darkerSmoke.Color = colorsq;

					for (const desc of dashFx.GetDescendants()) {
						if (desc.IsA("ParticleEmitter")) {
							desc.Enabled = true;
							task.delay(0.5, () => { if (desc.Parent) desc.Enabled = false; });
						}
					}
					Debris.AddItem(dashFx, 2);
				}
			});

			// Dash sound
			const humanoid = char.FindFirstChildOfClass("Humanoid") as Humanoid;
			const isInAir = humanoid.FloorMaterial === Enum.Material.Air;
			const soundName = isInAir ? "AirDash" : `Dash${math.random(1, 3)}`;

			// TODO: store dash sounds in ServerStorage.Assets.CharacterMovement
			// For now: attempt to find sound in a known location
			const head = char.FindFirstChild("Head") as BasePart | undefined;
			const soundTemplate = assets().FindFirstChild("CharacterSounds")
				?.FindFirstChild(soundName) as Sound | undefined;
			if (soundTemplate && head) {
				const s = soundTemplate.Clone() as Sound;
				s.Parent = head;
				s.Playing = true;
				Debris.AddItem(s, 1);
			}

			// Air combo effect
			if (isInAir) {
				const dashed = new Instance("BoolValue");
				dashed.Name = "AirCombo";
				dashed.Parent = effects;
				Debris.AddItem(dashed, 1);
			}

			// Airfix stun/ForceAir
			if (airfix === true) {
				const stun = new Instance("BoolValue");
				stun.Name = "Stunnedd";
				stun.Parent = effects;
				Debris.AddItem(stun, 0.15);

				const force = new Instance("BoolValue");
				force.Name = "ForceAir";
				force.Parent = effects;
				Debris.AddItem(force, 0.75);
			} else {
				task.wait(0.1);
			}
		});
	}

	// -------------------------------------------------------------------------
	// FALL
	// Original: Fall/Script (server Script)
	// Client fires: Remote:FireServer(amount: number)
	// -------------------------------------------------------------------------
	private bindFall(): void {
		const remote = this.getOrCreateRemote("Fall");

		remote.OnServerEvent.Connect((player, amt) => {
			const char = player.Character;
			if (!char) return;
			const effects = char.FindFirstChild("Effects") as Folder;

			const amount = amt as number;
			if (amount < 0) return;
			if (effects.FindFirstChild("NoFall")) return;
			if (effects.FindFirstChild("Invis")) return;
			if ((char.FindFirstChildOfClass("Humanoid") as Humanoid).Sit) return;

			const ogamt = amount;
			let finalAmt = amount / 1.2;

			const fres = effects.FindFirstChild("FallResist") as NumberValue | undefined;
			if (fres) finalAmt *= fres.Value;

			// Substitution: burn chakra instead
			const chakra = effects.FindFirstChild("Chakra") as NumberValue;
			if (effects.FindFirstChild("Sub") && chakra.Value >= ogamt) {
				chakra.Value -= ogamt;
				return;
			}

			// NoRegen for 10 seconds
			const noRegen = new Instance("BoolValue");
			noRegen.Name = "NoRegen";
			noRegen.Parent = effects;
			Debris.AddItem(noRegen, 10);

			// Apply fall damage via DamageService
			const packet = {
				element: "World",
				typee: "World",
				damage: finalAmt,
				stun: 0,
				speed: undefined,
				knockback: undefined,
				knockbackduration: 0,
				blockable: false,
				blockbreak: false,
				ragdoll: false,
				behind: false,
				customanim: undefined,
			};

			DamageService.damage(char, char, packet);
		});
	}

	// -------------------------------------------------------------------------
	// SPRINT
	// Original: Sprint/Remote (Script child)
	// Client fires: Remote:FireServer(state: boolean)
	// Server: tweens camera FOV — 90 while sprinting, 70 when stopped
	// -------------------------------------------------------------------------
	private bindSprint(): void {
		const remote = this.getOrCreateRemote("Sprint");

		remote.OnServerEvent.Connect((player, state) => {
			// FOV tween is client-side only (workspace.Camera is local)
			// Nothing server-side needed for basic sprint.
			// This remote is kept as the official sprint state signal.
			// TODO: if server needs to track sprint state (e.g. for stamina), do it here.
			void player; void state;
		});
	}

	// -------------------------------------------------------------------------
	// TOGGLE (Zetsu senses toggle)
	// Original: Toggle/Script
	// Client fires: Remote:FireServer()
	// Server: moves Zetsu sense LocalScripts from MiscHandler to Backpack
	// -------------------------------------------------------------------------
	private bindToggle(): void {
		const remote = this.getOrCreateRemote("Toggle");

		const senses = new Set(["LocalSense", "LocalSensedd", "LocalSharingandd", "LocalSharingan"]);

		remote.OnServerEvent.Connect((player) => {
			const backpack = player.FindFirstChild("Backpack") as Backpack | undefined;
			const character = player.Character;
			if (!backpack || !character) return;

			const zetsu = character.FindFirstChild("MiscHandler")
				?.FindFirstChild("Zetsu") as Folder | undefined;
			if (!zetsu) return;

			for (const v of zetsu.GetChildren()) {
				if (senses.has(v.Name) && v.IsA("LocalScript")) {
					const clone = v.Clone() as LocalScript;
					clone.Disabled = false;
					clone.Parent = backpack;
				}
			}
		});
	}

	// -------------------------------------------------------------------------
	// TOGGLE HANDSIGN TRAINING
	// Original: ToggleHandsignTraining/Remote (Script child)
	// Client fires: Remote:FireServer()  (server manages the state toggle)
	// -------------------------------------------------------------------------

	// Per-player training state
	private trainingStates = new Map<number, boolean>();

	private bindHandsignTraining(): void {
		const remote = this.getOrCreateRemote("ToggleHandsignTraining");

		// TODO: import/require TrainingModule once converted
		// const TrainingModule = require(...) as { Begin: (p: Player) => void; End: (p: Player) => void };
		const shared = require(
			(ReplicatedStorage.WaitForChild("Shared") as ModuleScript),
		) as { CanAttack: (char: Model) => boolean };

		remote.OnServerEvent.Connect((player) => {
			const char = player.Character;
			if (!char) return;
			if (!shared.CanAttack(char)) return;

			const stats = ServerStorage.FindFirstChild("PlayerData")
				?.FindFirstChild(player.Name) as Folder | undefined;
			if (!stats) return;

			const uid = player.UserId;
			const currentState = this.trainingStates.get(uid) ?? false;

			if (!currentState) {
				// Trying to BEGIN training
				const hsExp = stats.FindFirstChild("HandsignExperience") as IntValue | undefined;
				const missionExp = stats.FindFirstChild("MissionExperience") as IntValue | undefined;

				if (hsExp && hsExp.Value >= 4000) {
					// Already maxed
					// TODO: play ShockS sound (sound asset from script children)
					return;
				}
				if (!missionExp || missionExp.Value < 25) return;

				missionExp.Value -= 25;
				// TODO: TrainingModule.Begin(player);
				print(`[ToggleHandsignTraining] Begin for ${player.Name}`);
			} else {
				// Trying to END training
				// TODO: TrainingModule.End(player);
				print(`[ToggleHandsignTraining] End for ${player.Name}`);
			}

			this.trainingStates.set(uid, !currentState);
		});

		Players.PlayerRemoving.Connect((player) => {
			this.trainingStates.delete(player.UserId);
		});
	}

	// -------------------------------------------------------------------------
	// TREEJUMP
	// Original: TreeJump/Script
	// Client fires: Remote:FireServer(recent: boolean)
	//   recent: true = shorter trail delay (0.4s), false = longer (0.6s)
	// -------------------------------------------------------------------------
	private bindTreeJump(): void {
		const remote = this.getOrCreateRemote("TreeJump");

		remote.OnServerEvent.Connect((player, recent) => {
			const char = player.Character;
			if (!char) return;
			const effects = char.FindFirstChild("Effects") as Folder;
			const head = char.FindFirstChild("Head") as BasePart | undefined;

			const trailDelay = recent === true ? 0.4 : 0.6;

			// Stun during jump
			const stun = new Instance("BoolValue");
			stun.Name = "Stunnedd";
			stun.Parent = effects;
			Debris.AddItem(stun, trailDelay + 0.4);

			// TreeLand sound (TODO: move to ServerStorage.Assets.CharacterSounds)
			const treeLandTemplate = assets().FindFirstChild("CharacterSounds")
				?.FindFirstChild("TreeLand") as Sound | undefined;
			if (treeLandTemplate && head) {
				const s = treeLandTemplate.Clone() as Sound;
				s.Parent = head;
				s.Playing = true;
				Debris.AddItem(s, 1);
			}

			task.wait(trailDelay);

			// Limb trails
			for (const v of char.GetChildren()) {
				if (
					v.IsA("BasePart") &&
					(v.Name === "Left Arm" || v.Name === "Left Leg" ||
						v.Name === "Right Arm" || v.Name === "Right Leg")
				) {
					const trailPart = (
						assets().FindFirstChild("TrailPart") as BasePart | undefined
					)?.Clone() as BasePart | undefined;
					if (!trailPart) continue;

					trailPart.Parent = v;
					Debris.AddItem(trailPart, 1.1);

					const weld = new Instance("Weld");
					weld.Part0 = trailPart;
					weld.Part1 = v as BasePart;
					weld.C0 = new CFrame(0, 1, 0);
					weld.Parent = trailPart;

					task.delay(0.3, () => {
						const trail = trailPart.FindFirstChild("Trail") as Trail | undefined;
						if (trail) trail.Enabled = false;
					});
				}
			}

			// Jump sound
			const jumpTemplate = assets().FindFirstChild("CharacterSounds")
				?.FindFirstChild("Jump") as Sound | undefined;
			if (jumpTemplate && head) {
				const s = jumpTemplate.Clone() as Sound;
				s.Parent = head;
				s.Playing = true;
				Debris.AddItem(s, 1);
			}
		});
	}
}
