import { Service, OnStart } from "@flamework/core";
import { CollectionService, InsertService, Players, RunService, ServerStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface NPCSpawnData {
	CFrame: CFrame;
	MaxHealth: number;
	/** Optional fit index (1 = default NPC, 2 = curse NPC). Defaults to 1. */
	Fit?: number;
	/** Optional callback fired when the NPC dies. */
	DeathFuncton?: () => void;
}

interface FitEntry {
	Shirt: number;
	Pants: number;
	Hats: number[];
}

// ---------------------------------------------------------------------------
// Module-level helpers (translated from free functions at top of init.luau)
// ---------------------------------------------------------------------------

/** Returns true when the character is in an un-interruptible state. */
function executeCheck(char: Model): boolean {
	return (
		char.FindFirstChild("Action") !== undefined ||
		char.FindFirstChild("Slow") !== undefined ||
		char.FindFirstChild("LightAttack") !== undefined ||
		char.FindFirstChild("Casting") !== undefined ||
		char.FindFirstChild("LastExecute") !== undefined
	);
}

/** Ray-casts downward from the part to find the ground beneath it. */
function isCharacterOnPart(
	checkedRoot: BasePart,
	bol: true,
): LuaTuple<[BasePart | undefined, Vector3, Vector3]>;
function isCharacterOnPart(checkedRoot: BasePart, bol?: false): BasePart | undefined;
function isCharacterOnPart(
	checkedRoot: BasePart,
	bol?: boolean,
): LuaTuple<[BasePart | undefined, Vector3, Vector3]> | BasePart | undefined {
	const ray = new Ray(
		checkedRoot.Position,
		new CFrame(checkedRoot.Position, checkedRoot.Position.sub(new Vector3(0, 5, 0))).LookVector.mul(8),
	);
	const [hit, position, normal] = Workspace.FindPartOnRayWithIgnoreList(
		ray,
		(Workspace.FindFirstChild("Live") as Folder).GetChildren() as BasePart[],
	);
	if (bol) {
		return $tuple(hit as BasePart | undefined, position, normal);
	}
	return hit as BasePart | undefined;
}

/** Creates a named Folder, optionally auto-destroying it after `t` seconds. */
function createFolder(name: string, lifetime: number | undefined, parent: Instance): Folder {
	const f = new Instance("Folder");
	f.Name = name;
	f.Parent = parent;
	if (lifetime !== undefined) {
		task.delay(lifetime, () => {
			if (f?.IsDescendantOf(game)) f.Destroy();
		});
	}
	return f;
}

// ---------------------------------------------------------------------------
// Execution logic (translated from execute() in init.luau)
// ---------------------------------------------------------------------------

function executeNPC(char: Model): void {
	if (executeCheck(char)) return;

	const root = char.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
	if (!root) return;

	const live = Workspace.FindFirstChild("Live") as Folder | undefined;
	if (!live) return;

	let distance = 7;
	let target: Model | undefined;

	for (const b of live.GetChildren()) {
		const bModel = b as Model;
		if (
			bModel !== char &&
			bModel.FindFirstChild("HumanoidRootPart") &&
			CollectionService.HasTag(bModel, "Knocked")
		) {
			const bRoot = bModel.FindFirstChild("HumanoidRootPart") as BasePart;
			const dist = bRoot.Position.sub(root.Position).Magnitude;
			if (dist <= distance) {
				distance = dist;
				target = bModel;
			}
		}
	}

	const humanoid = char.FindFirstChildWhichIsA("Humanoid");
	if (!target || !humanoid) return;

	const targetHumanoid = target.FindFirstChildWhichIsA("Humanoid");
	if (!targetHumanoid || targetHumanoid.Health <= 0) return;
	if (char.FindFirstChild("Executing")) return;

	const state = humanoid.GetState();
	if (
		state === Enum.HumanoidStateType.PlatformStanding ||
		state === Enum.HumanoidStateType.Freefall ||
		state === Enum.HumanoidStateType.Jumping
	)
		return;

	if (executeCheck(char)) return;
	if (target.FindFirstChild("BeingExecuted")) return;

	const [hit, p] = isCharacterOnPart(
		target.FindFirstChild("HumanoidRootPart") as BasePart,
		true,
	);
	if (!hit) return;

	if (target.FindFirstChild("IsHidan") || target.FindFirstChild("EdoTensei")) {
		targetHumanoid.Health = targetHumanoid.MaxHealth;
		const awa = new Instance("Folder");
		awa.Name = "Awakening";
		awa.Parent = target;
		task.delay(0.05, () => {
			if (awa?.IsDescendantOf(game)) awa.Destroy();
		});
		return;
	}

	createFolder("LastExecute", 0.75, char);

	const targetRoot = target.FindFirstChild("HumanoidRootPart") as BasePart;
	targetRoot.Anchored = true;

	const executionAction = createFolder("Action", undefined, char);

	const executing = new Instance("ObjectValue");
	executing.Name = "Executing";
	executing.Value = target;
	executing.Parent = char;

	const execution = createFolder("BeingExecuted", undefined, target);

	task.wait(0.01);

	const changeCollGroup = ServerStorage
		.FindFirstChild("Bindables")
		?.FindFirstChild("ChangeCollisionGroup") as BindableEvent | undefined;
	changeCollGroup?.Fire(target, true);

	targetRoot.CFrame = new CFrame(p).mul(new CFrame(0, 3, 0));
	root.CFrame = targetRoot.CFrame.mul(new CFrame(0, 0, -2.7)).mul(CFrame.Angles(0, math.rad(180), 0));
	targetHumanoid.PlatformStand = true;
	targetHumanoid.AutoRotate = false;

	const bodyMovers: Instance[] = [];

	const parts: BasePart[] = [root, targetRoot];
	for (const rootPart of parts) {
		const bodyGyro = new Instance("BodyGyro");
		bodyGyro.Name = "ExecutionGyro";
		bodyGyro.MaxTorque = new Vector3(400000, 400000, 400000);
		bodyGyro.D = 500;
		bodyGyro.P = 3000;
		bodyGyro.CFrame = rootPart.CFrame;
		bodyGyro.Parent = rootPart;

		const bodyPos = new Instance("BodyPosition");
		bodyPos.Name = "ExecutionPos";
		bodyPos.MaxForce = new Vector3(400000, 400000, 400000);
		bodyPos.P = 10000;
		bodyPos.D = 1250;
		bodyPos.Position = rootPart.Position;
		bodyPos.Parent = rootPart;

		bodyMovers.push(bodyGyro);
		bodyMovers.push(bodyPos);
	}

	const animations = ServerStorage.FindFirstChild("Animations") as Folder | undefined;
	const executedAnim = animations?.FindFirstChild("Executed") as Animation | undefined;
	const executerAnim = animations?.FindFirstChild("Executer") as Animation | undefined;

	const stunAnimation = executedAnim ? targetHumanoid.LoadAnimation(executedAnim) : undefined;
	stunAnimation?.Play();

	task.spawn(() => {
		const exeTest = executerAnim ? humanoid.LoadAnimation(executerAnim) : undefined;
		exeTest?.Play();

		task.spawn(() => {
			task.wait(0.45);
			(targetRoot.FindFirstChild("Choke") as Sound | undefined)?.Play();
		});

		const timer = tick();

		while (task.wait()) {
			if (!target) break;
			if (tick() - timer > 3.5) break;
			if (char.FindFirstChild("Stunned")) break;
			if (executing.Parent !== char) break;
			if (execution.Parent !== target) break;
			if (CollectionService.HasTag(char, "Ragdoll")) break;
			if (CollectionService.HasTag(char, "Knocked")) break;
			if (targetHumanoid.Health === 0) break;
			if (humanoid.Health === 0) break;

			task.wait();
			targetRoot.Anchored = true;
			humanoid.AutoRotate = false;
			targetHumanoid.AutoRotate = false;
			targetHumanoid.PlatformStand = true;
		}

		stunAnimation?.Stop();
		exeTest?.Stop();

		for (const v of bodyMovers) {
			if (v) v.Destroy();
		}

		executionAction?.Destroy();
		executing?.Destroy();
		execution?.Destroy();

		if (target) {
			(targetRoot.FindFirstChild("Choke") as Sound | undefined)?.Stop();
			targetHumanoid.AutoRotate = true;
			targetRoot.Anchored = false;
			changeCollGroup?.Fire(target, false);
			if (tick() - timer > 3.5) {
				if (!target.FindFirstChild("IsHidan") && !target.FindFirstChild("EdoTensei")) {
					target.BreakJoints();
				} else {
					targetHumanoid.Health = targetHumanoid.MaxHealth;
					const f = new Instance("Folder");
					f.Name = "Awakening";
					f.Parent = target;
					task.delay(1, () => {
						if (f?.IsDescendantOf(game)) f.Destroy();
					});
				}
			}
		}

		humanoid.AutoRotate = true;
	});
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class NPCHandlerService implements OnStart {
	// Registry of all spawned NPCs
	public NPCS: Model[] = [];

	// Costume definitions (fit index → clothing asset IDs)
	public Fits: Record<number, FitEntry> = {
		[1]: {
			Shirt: 7429055240,
			Pants: 7429061758,
			Hats: [13172068583],
		},
		[2]: {
			Shirt: 7429055240,
			Pants: 7429061758,
			Hats: [11206050734],
		},
	};

	// Asset cache shared across all spawns (equivalent to `local Storage = {}`)
	private storage = new Map<number, Instance>();

	constructor(private dataService: DataService) {}

	onStart() {
		// Service is ready; NPCs are spawned on demand via spawnNPC / curseSpawnNPC.
	}

	// -------------------------------------------------------------------------
	// Clothing / accessory loader
	// -------------------------------------------------------------------------

	private loadFit(npc: Model, fitIndex: number, defaultIndex: number): void {
		pcall(() => {
			const fitTable = this.Fits[fitIndex] ?? this.Fits[defaultIndex];
			const script = game.GetService("ServerScriptService");
			const stored = script.FindFirstChild("Stored") as Folder | undefined;

			// Shirt
			if (!this.storage.has(fitTable.Shirt)) {
				const asset = InsertService.LoadAsset(fitTable.Shirt);
				const shirt = asset.FindFirstChildWhichIsA("Shirt");
				if (shirt) {
					if (stored) shirt.Parent = stored;
					this.storage.set(fitTable.Shirt, shirt);
					shirt.Clone().Parent = npc;
				}
			} else {
				(this.storage.get(fitTable.Shirt) as Shirt).Clone().Parent = npc;
			}

			// Pants
			if (!this.storage.has(fitTable.Pants)) {
				const asset = InsertService.LoadAsset(fitTable.Pants);
				const pants = asset.FindFirstChildWhichIsA("Pants");
				if (pants) {
					if (stored) pants.Parent = stored;
					this.storage.set(fitTable.Pants, pants);
					pants.Clone().Parent = npc;
				}
			} else {
				(this.storage.get(fitTable.Pants) as Pants).Clone().Parent = npc;
			}

			// Hats / Accessories
			for (const hatId of fitTable.Hats) {
				if (!this.storage.has(hatId)) {
					const asset = InsertService.LoadAsset(hatId);
					const acc =
						asset.FindFirstChildWhichIsA("Accessory") ??
						asset.FindFirstChildWhichIsA("Hat");
					if (acc) {
						if (stored) acc.Parent = stored;
						this.storage.set(hatId, acc);
						acc.Clone().Parent = npc;
					}
				} else {
					(this.storage.get(hatId) as Accessory).Clone().Parent = npc;
				}
			}
		});
	}

	// -------------------------------------------------------------------------
	// GetNearest helper (shared between both spawn functions)
	// -------------------------------------------------------------------------

	private getNearest(npc: Model, maxRange: number): Model | undefined {
		const npcRoot = npc.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
		if (!npcRoot) return undefined;

		const checkedCharacters = new Map<Model, boolean>();
		const charDistances: { Distance: number; Character: Model }[] = [];

		// RotatedRegion3 is a Lua module — we use a simple magnitude check as equivalent
		const live = Workspace.FindFirstChild("Live") as Folder | undefined;
		if (!live) return undefined;

		for (const part of live.GetDescendants()) {
			const basePart = part as BasePart;
			if (!basePart.IsA("BasePart")) continue;

			const enemyHumanoid =
				(basePart.Parent as Model | undefined)?.FindFirstChildWhichIsA("Humanoid") ??
				(basePart.Parent?.Parent as Model | undefined)?.FindFirstChildWhichIsA("Humanoid");

			if (!enemyHumanoid) continue;
			const enemyChar = enemyHumanoid.Parent as Model;
			if (checkedCharacters.has(enemyChar)) continue;
			if (enemyChar === npc) continue;
			if (enemyHumanoid.Health <= 0) continue;
			if (enemyChar.FindFirstChild("AI")) continue;

			const enemyRoot = enemyChar.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
			if (!enemyRoot) continue;

			const dist = npcRoot.Position.sub(enemyRoot.Position).Magnitude;
			if (dist > maxRange) continue;

			checkedCharacters.set(enemyChar, true);

			const rayDir = enemyRoot.Position.sub(npcRoot.Position).Unit.mul(1000000000);
			const [hit] = Workspace.FindPartOnRayWithIgnoreList(
				new Ray(npcRoot.Position, rayDir),
				[npc],
			);
			if (hit && hit.IsDescendantOf(enemyChar)) {
				charDistances.push({ Distance: dist, Character: enemyChar });
			}
		}

		if (charDistances.size() === 0) return undefined;
		charDistances.sort((a, b) => a.Distance < b.Distance);
		return charDistances[0].Character;
	}

	// -------------------------------------------------------------------------
	// Shared movement/combat heartbeat builder
	// -------------------------------------------------------------------------

	/**
	 * Builds and returns a HeartBeat callback for an NPC.
	 * `useCombat` – when true, also fires `Combat.light` and `Attacks.attack1`
	 * (used by CurseSpawnNPC).
	 */
	private buildHeartBeat(
		npc: Model,
		opts: {
			maxRange: number;
			runningRange: number;
			dashRange: number;
			useCombat: boolean;
		},
		refs: {
			root: BasePart;
			humanoid: Humanoid;
			gyro: BodyGyro;
			sprintAnimation: AnimationTrack;
			doubleJumpAnim: AnimationTrack;
			animations: Folder;
			active: BoolValue;
			targetValue: ObjectValue;
		},
		state: {
			jumpCD: boolean;
			djCD: boolean;
			dashCd: boolean;
			runningCD: boolean;
			running: boolean;
			swingCD: boolean;
			moveCD: boolean;
		},
	): () => void {
		const { maxRange, runningRange, dashRange, useCombat } = opts;
		const { root, humanoid, gyro, sprintAnimation, doubleJumpAnim, animations, targetValue } = refs;

		return () => {
			if (!npc) return;

			const live = Workspace.FindFirstChild("Live") as Folder | undefined;
			if (!live) return;

			if (
				humanoid.Health > 0 &&
				!CollectionService.HasTag(npc, "BeingGripped") &&
				!CollectionService.HasTag(npc, "Knocked")
			) {
				// Find a target if we don't have one
				if (targetValue.Value === undefined || targetValue.Value === game) {
					const closest = this.getNearest(npc, maxRange);
					if (closest) targetValue.Value = closest;
				}

				if (targetValue.Value !== undefined && targetValue.Value !== (game as unknown)) {
					const enemy = targetValue.Value as Model;
					const enemyRoot = enemy.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
					if (!enemyRoot) return;

					const dist = root.Position.sub(enemyRoot.Position).Magnitude;

					if (dist < 50) {
						gyro.CFrame = new CFrame(root.Position, enemyRoot.Position);

						// Sprint logic
						if (
							dist > runningRange &&
							!state.running &&
							!state.runningCD &&
							!npc.FindFirstChild("Stunned") &&
							!npc.FindFirstChild("NoRun")
						) {
							state.running = true;
							sprintAnimation.Play();
						} else if (dist < runningRange && state.running) {
							state.running = false;
							sprintAnimation.Stop();
						}

						if (dist > 5) {
							humanoid.MoveTo(enemyRoot.Position);

							// Jump / double-jump when enemy is above
							if (
								root.Position.Y - enemyRoot.Position.Y < -3 &&
								!state.jumpCD &&
								!npc.FindFirstChild("Stunned") &&
								!npc.FindFirstChild("NoJump")
							) {
								state.jumpCD = true;
								humanoid.Jump = true;
								task.delay(1, () => {
									state.jumpCD = false;
								});

								task.spawn(() => {
									if (state.djCD) return;
									task.wait(0.1);
									if (
										root.Position.Y - enemyRoot.Position.Y < -4 &&
										!state.djCD &&
										humanoid.GetState() === Enum.HumanoidStateType.Freefall &&
										!npc.FindFirstChild("Stunned") &&
										!npc.FindFirstChild("NoJump")
									) {
										state.djCD = true;
										humanoid.Jump = true;
										humanoid.ChangeState(Enum.HumanoidStateType.Jumping);
										doubleJumpAnim.Play();
										const bv = new Instance("BodyVelocity");
										bv.MaxForce = new Vector3(0, math.huge, 0);
										bv.Velocity = root.CFrame.UpVector.mul(humanoid.JumpPower * 0.5);
										bv.Parent = root;
										task.delay(0.5, () => {
											if (bv?.IsDescendantOf(game)) bv.Destroy();
										});
										task.delay(2, () => {
											state.djCD = false;
										});
									}
								});
							}
						} else {
							// Close-range: track + melee
							if (!enemy.FindFirstChild("AITracked")) {
								const aiTracked = new Instance("ObjectValue");
								aiTracked.Name = "AITracked";
								aiTracked.Value = npc;
								aiTracked.Parent = enemy;
								task.delay(3, () => {
									if (aiTracked?.IsDescendantOf(game)) aiTracked.Destroy();
								});
							}

							const aiTracked = enemy.FindFirstChild("AITracked") as ObjectValue | undefined;
							const isTrackedByUs = aiTracked?.Value === npc;
							const enemyKnocked = CollectionService.HasTag(enemy, "Knocked");

							if (isTrackedByUs && !state.swingCD && !enemyKnocked) {
								state.swingCD = true;
								if (useCombat) {
									// Fire Combat.light(npc) — Combat is a Lua module; call via pcall
									pcall(() => {
										const combatModule = game
											.GetService("ServerScriptService")
											.FindFirstChild("NPCCombat") as ModuleScript | undefined;
										if (combatModule) {
											(require(combatModule) as { light: (npc: Model) => void }).light(npc);
										}
									});
								}
								task.delay(useCombat ? 0.53 : 0.5, () => {
									state.swingCD = false;
								});
							}

							if (useCombat && isTrackedByUs && !state.moveCD && !enemyKnocked) {
								state.moveCD = true;
								state.swingCD = true;
								task.delay(1.5, () => {
									state.swingCD = false;
								});
								pcall(() => {
									const attacksModule = game
										.GetService("ServerScriptService")
										.FindFirstChild("NPCAttacks") as ModuleScript | undefined;
									if (attacksModule) {
										(require(attacksModule) as { attack1: (npc: Model) => void }).attack1(npc);
									}
								});
								task.delay(20, () => {
									state.moveCD = false;
								});
							}
						}

						// Execute knocked enemies (CurseSpawnNPC variant)
						if (useCombat && CollectionService.HasTag(enemy, "Knocked")) {
							if (!npc.FindFirstChild("Executing")) {
								executeNPC(npc);
							}
						}

						// Dash when out of dash range
						if (dist > dashRange && !state.dashCd && !npc.FindFirstChild("NoDash")) {
							state.dashCd = true;
							pcall(() => {
								const dodgeVelocity = new Instance("BodyVelocity");
								CollectionService.AddTag(dodgeVelocity, "Safe");

								let distance = 50;
								let lookVector = root.CFrame.LookVector.mul(new Vector3(1, 0, 1));

								if (npc.FindFirstChild("Athletic")) {
									distance *= 1.5;
								}

								const forwardDashAnim = animations.FindFirstChild("ForwardDash") as Animation | undefined;
								if (forwardDashAnim) {
									humanoid.LoadAnimation(forwardDashAnim).Play();
								}
								(root.FindFirstChild("Dash") as Sound | undefined)?.Play();

								dodgeVelocity.Name = "DodgeVel";
								dodgeVelocity.MaxForce = new Vector3(80000, 0, 80000);
								dodgeVelocity.Velocity = new CFrame(root.Position, root.Position.add(lookVector))
									.mul(CFrame.Angles(0, math.rad(0), 0))
									.LookVector.mul(distance);

								if (CollectionService.HasTag(npc, "Stage1")) {
									distance *= 3;
									dodgeVelocity.MaxForce = new Vector3(math.huge, 0, math.huge);
									dodgeVelocity.Velocity = new CFrame(root.Position, root.Position.add(lookVector))
										.mul(CFrame.Angles(0, math.rad(0), 0))
										.LookVector.mul(distance);
								} else if (CollectionService.HasTag(npc, "Stage2")) {
									distance *= 5;
									dodgeVelocity.MaxForce = new Vector3(math.huge, 0, math.huge);
									dodgeVelocity.Velocity = new CFrame(root.Position, root.Position.add(lookVector))
										.mul(CFrame.Angles(0, math.rad(0), 0))
										.LookVector.mul(distance);
								}

								dodgeVelocity.Parent = root;

								const timer = tick();
								while (tick() - timer < 0.4 && dodgeVelocity.Parent === root) {
									const chakraDash = npc.FindFirstChild("ChakraDash");
									const chakra = npc.FindFirstChild("Chakra") as NumberValue | undefined;
									const maxChakra = npc.FindFirstChild("MaxChakra") as NumberValue | undefined;
									if (
										chakraDash &&
										chakra &&
										maxChakra &&
										chakra.Value >= (maxChakra.Value / 100) * 5
									) {
										distance = 90;
									}
									lookVector = root.CFrame.LookVector.mul(new Vector3(1, 0, 1));
									root.CFrame = new CFrame(root.Position, root.Position.add(lookVector));
									dodgeVelocity.Velocity = new CFrame(
										root.Position,
										root.Position.add(lookVector),
									)
										.mul(CFrame.Angles(0, math.rad(0), 0))
										.LookVector.mul(distance);
									task.wait();
								}

								if (dodgeVelocity?.IsDescendantOf(game)) {
									dodgeVelocity.Destroy();
								}

								task.delay(1.8, () => {
									state.dashCd = false;
								});
							});
						}
					} else {
						// Enemy out of 50-stud range — drop target
						targetValue.Value = undefined!;
						const aiTracked = enemy.FindFirstChild("AITracked") as ObjectValue | undefined;
						if (aiTracked?.Value === npc) aiTracked.Destroy();
					}
				} else {
					// No target — stop sprinting
					if (state.running) {
						state.running = false;
						sprintAnimation.Stop();
					}
				}

				// Stop sprinting when stunned / forced-stop
				if (npc.FindFirstChild("Stunned") || npc.FindFirstChild("NoRun") || npc.FindFirstChild("Stun")) {
					if (state.running) {
						state.running = false;
						sprintAnimation.Stop();
					}
				}

				// Compute WalkSpeed and JumpPower from stat modifier folders
				let walkSpeed = 16;
				let jumpPower = 50;

				for (const v of npc.GetChildren()) {
					if (v.Name === "SpeedBoost") walkSpeed += (v as NumberValue).Value;
					if (v.Name === "RunSpeedBoost" && state.running) walkSpeed += (v as NumberValue).Value;
					if (v.Name === "JumpBoost") jumpPower += (v as NumberValue).Value;
				}

				if (npc.FindFirstChild("NoJump")) {
					humanoid.Jump = false;
				}

				const setSpeedBoost = npc.FindFirstChild("SetSpeedBoost") as NumberValue | undefined;
				if (setSpeedBoost) {
					walkSpeed = setSpeedBoost.Value;
				}

				if (state.running) {
					walkSpeed += 12 + 5 * (humanoid.Health / humanoid.MaxHealth);
				}

				if (npc.FindFirstChild("Stunned") || npc.FindFirstChild("Stun")) {
					walkSpeed = 0;
				}

				humanoid.JumpPower = jumpPower;
				humanoid.WalkSpeed = walkSpeed;
			}
		};
	}

	// -------------------------------------------------------------------------
	// spawnNPC  (module.SpawnNPC in init.luau)
	// -------------------------------------------------------------------------

	public spawnNPC(data: NPCSpawnData): Model {
		data.Fit = data.Fit ?? 1;

		const script = game.GetService("ServerScriptService");
		const baseNPC = script.FindFirstChild("BaseNPC") as Model;
		const npc = baseNPC.Clone();

		this.NPCS.push(npc);
		npc.Name = `NPC #${this.NPCS.size()}`;
		npc.Parent = Workspace.FindFirstChild("Live") as Folder;

		const root = npc.FindFirstChild("HumanoidRootPart") as BasePart;
		root.CFrame = data.CFrame;

		const humanoid = npc.FindFirstChildWhichIsA("Humanoid")!;
		humanoid.MaxHealth = data.MaxHealth;
		humanoid.Health = humanoid.MaxHealth;

		this.loadFit(npc, data.Fit, 1);

		// ── Per-NPC state ──────────────────────────────────────────────────────
		const state = {
			jumpCD: false,
			djCD: false,
			dashCd: false,
			runningCD: false,
			running: false,
			swingCD: false,
			moveCD: false,
		};

		const maxRange = 65;
		const runningRange = 15;
		const dashRange = 25;

		// Gyro for facing
		const gyro = new Instance("BodyGyro");
		gyro.Name = "Tracking";
		gyro.Parent = root;
		gyro.MaxTorque = new Vector3(math.huge, math.huge, math.huge);

		const active = new Instance("BoolValue");
		active.Name = "Active";
		active.Value = true;
		active.Parent = npc;

		const targetValue = new Instance("ObjectValue");
		targetValue.Name = "Target";
		targetValue.Parent = npc;

		const aiFolder = new Instance("Folder");
		aiFolder.Name = "AI";
		aiFolder.Parent = npc;

		const animations = script.FindFirstChild("Animations") as Folder;

		const sprintAnimation = humanoid.LoadAnimation(animations.FindFirstChild("Sprint") as Animation);
		humanoid.LoadAnimation(animations.FindFirstChild("Crouch") as Animation);
		humanoid.LoadAnimation(animations.FindFirstChild("Landing") as Animation);
		const doubleJumpAnim = humanoid.LoadAnimation(animations.FindFirstChild("Flip") as Animation);

		// ── Heartbeat ──────────────────────────────────────────────────────────
		let heartBeatConnection: RBXScriptConnection | undefined;

		const heartBeatFn = this.buildHeartBeat(
			npc,
			{ maxRange, runningRange, dashRange, useCombat: false },
			{ root, humanoid, gyro, sprintAnimation, doubleJumpAnim, animations, active, targetValue },
			state,
		);

		// ── Death ─────────────────────────────────────────────────────────────
		humanoid.Died.Connect(() => {
			if (data.DeathFuncton) data.DeathFuncton();
			if (active.Value) heartBeatConnection?.Disconnect();
		});

		game.BindToClose(() => {
			if (active.Value) heartBeatConnection?.Disconnect();
		});

		// ── Start / stop heartbeat when Active changes ─────────────────────────
		if (active.Value) {
			heartBeatConnection = RunService.Heartbeat.Connect(heartBeatFn);
		}

		active.GetPropertyChangedSignal("Value").Connect(() => {
			if (active.Value) {
				heartBeatConnection = RunService.Heartbeat.Connect(heartBeatFn);
			} else {
				heartBeatConnection?.Disconnect();
			}
		});

		return npc;
	}

	// -------------------------------------------------------------------------
	// curseSpawnNPC  (module.CurseSpawnNPC in init.luau)
	// -------------------------------------------------------------------------

	public curseSpawnNPC(data: NPCSpawnData): Model {
		data.Fit = data.Fit ?? 2;

		const script = game.GetService("ServerScriptService");
		const baseNPC = script.FindFirstChild("BaseNPC") as Model;
		const npc = baseNPC.Clone();

		this.NPCS.push(npc);
		npc.Name = `NPC #${this.NPCS.size()}`;
		npc.Parent = Workspace.FindFirstChild("Live") as Folder;

		const root = npc.FindFirstChild("HumanoidRootPart") as BasePart;
		root.CFrame = data.CFrame;

		const humanoid = npc.FindFirstChildWhichIsA("Humanoid")!;
		humanoid.MaxHealth = data.MaxHealth;
		humanoid.Health = humanoid.MaxHealth;

		this.loadFit(npc, data.Fit, 2);

		// ── Per-NPC state ──────────────────────────────────────────────────────
		const state = {
			jumpCD: false,
			djCD: false,
			dashCd: false,
			runningCD: false,
			running: false,
			swingCD: false,
			moveCD: false,
		};

		const maxRange = 65;
		const runningRange = 15;
		const dashRange = 25;

		// Gyro for facing
		const gyro = new Instance("BodyGyro");
		gyro.Name = "Tracking";
		gyro.Parent = root;
		gyro.MaxTorque = new Vector3(math.huge, math.huge, math.huge);

		const active = new Instance("BoolValue");
		active.Name = "Active";
		active.Value = true;
		active.Parent = npc;

		const targetValue = new Instance("ObjectValue");
		targetValue.Name = "Target";
		targetValue.Parent = npc;

		const aiFolder = new Instance("Folder");
		aiFolder.Name = "AI";
		aiFolder.Parent = npc;

		const animations = script.FindFirstChild("Animations") as Folder;

		const sprintAnimation = humanoid.LoadAnimation(animations.FindFirstChild("Sprint") as Animation);
		humanoid.LoadAnimation(animations.FindFirstChild("Crouch") as Animation);
		humanoid.LoadAnimation(animations.FindFirstChild("Landing") as Animation);
		const doubleJumpAnim = humanoid.LoadAnimation(animations.FindFirstChild("Flip") as Animation);

		// ── Heartbeat ──────────────────────────────────────────────────────────
		let heartBeatConnection: RBXScriptConnection | undefined;

		const heartBeatFn = this.buildHeartBeat(
			npc,
			{ maxRange, runningRange, dashRange, useCombat: true },
			{ root, humanoid, gyro, sprintAnimation, doubleJumpAnim, animations, active, targetValue },
			state,
		);

		// ── Death (with loot + EXP, specific to CurseSpawnNPC) ────────────────
		humanoid.Died.Connect(() => {
			if (data.DeathFuncton) data.DeathFuncton();
			if (active.Value) heartBeatConnection?.Disconnect();

			// Find nearest player within 50 studs to award loot / EXP
			pcall(() => {
				const closestPlayer = this.getClosestPlayer(npc, 50);
				if (!closestPlayer) return;

				const live = Workspace.FindFirstChild("Live") as Folder | undefined;
				const charInWorld = live?.FindFirstChild(closestPlayer.Name) as Model | undefined;
				if (!charInWorld) return;

				// Random chance for CursedWomb tool drop (1/15)
				const random = math.random(1, 15);
				if (random === 1) {
					const womb = (
						ServerStorage.FindFirstChild("Tools") as Folder | undefined
					)
						?.FindFirstChild("CursedWomb")
						?.Clone() as Tool | undefined;
					if (womb) womb.Parent = closestPlayer.FindFirstChild("Backpack") as Backpack;
				}

				// Ultra-rare SG Cursed Object drop (1/1000)
				const fingerChance = math.random(1, 1000);
				if (fingerChance === 1) {
					const reward = (
						(ServerStorage.FindFirstChild("RaidRewards") as Folder | undefined)
							?.FindFirstChild("Loot") as Folder | undefined
					)
						?.FindFirstChild("SG Cursed Object")
						?.Clone() as Tool | undefined;
					if (reward) reward.Parent = closestPlayer.FindFirstChild("Backpack") as Backpack;
				}

				// Award 150 EXP via DataService
				this.dataService.updateStat(closestPlayer, "Experience", (current) => current + 150);
			});
		});

		game.BindToClose(() => {
			if (active.Value) heartBeatConnection?.Disconnect();
		});

		// ── Start / stop heartbeat when Active changes ─────────────────────────
		if (active.Value) {
			heartBeatConnection = RunService.Heartbeat.Connect(heartBeatFn);
		}

		active.GetPropertyChangedSignal("Value").Connect(() => {
			if (active.Value) {
				heartBeatConnection = RunService.Heartbeat.Connect(heartBeatFn);
			} else {
				heartBeatConnection?.Disconnect();
			}
		});

		return npc;
	}

	// -------------------------------------------------------------------------
	// GetClosestPlayer helper (used by curseSpawnNPC death handler)
	// -------------------------------------------------------------------------

	private getClosestPlayer(npc: Model, range: number): Player | undefined {
		const npcRoot = npc.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
		if (!npcRoot) return undefined;

		const list: [number, Player][] = [];

		for (const v of Players.GetPlayers()) {
			const dist = v.DistanceFromCharacter(npcRoot.Position);
			if (dist <= range) {
				list.push([dist, v]);
			}
		}

		list.sort((a, b) => a[0] < b[0]);

		let target: Player | undefined;
		pcall(() => {
			target = list[0][1];
		});
		return target;
	}
}
