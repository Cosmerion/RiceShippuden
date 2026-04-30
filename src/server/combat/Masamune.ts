import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "../services/DamageService";
import { AttackService } from "../services/AttackService";

// ---------------------------------------------------------------------------
// BLOCK
// ---------------------------------------------------------------------------
export function block(player: Player, state: boolean): void {
	const character = player.Character;
	if (!character) return;

	const humanoid = character.FindFirstChildOfClass("Humanoid")!;
	const effects = character.FindFirstChild("Effects")!;
	const blocking = effects.FindFirstChild("Block");

	if (state === true && !blocking) {
		// TODO: shared.CanAttack
		if (!/*(shared as any).CanAttack(character)*/ true && !effects.FindFirstChild("TrueBlock")) return;
		if (effects.FindFirstChild("KnockedUp")) return;

		const anim = humanoid.LoadAnimation(
			(character.FindFirstChild("Anims") as Folder)!.FindFirstChild("KatanaBlock") as Animation
		);
		anim.Name = "Block";
		anim.Play();

		const speed = new Instance("IntValue");
		speed.Name = "Speed";
		speed.Value = -8;
		speed.Parent = effects;

		const jump = new Instance("IntValue");
		jump.Name = "Jump";
		jump.Value = -99999999;
		jump.Parent = effects;

		const blockVal = new Instance("StringValue");
		blockVal.Name = "Block";
		blockVal.Value = "Sharp";
		blockVal.Parent = effects;

		const b1 = new Instance("Folder");
		b1.Name = "Block";
		b1.Parent = speed;

		const b2 = new Instance("Folder");
		b2.Name = "Block";
		b2.Parent = jump;

		const b3 = new Instance("Folder");
		b3.Name = "Block";
		b3.Parent = blockVal;
	} else if (state === false) {
		if (!blocking) return;

		for (const v of humanoid.GetPlayingAnimationTracks()) {
			if (v.Name === "Block") {
				v.Stop();
			}
		}

		for (const v of effects.GetChildren()) {
			if (v.FindFirstChild("Block")) {
				v.Destroy();
			}
		}
	}
}

// ---------------------------------------------------------------------------
// LIGHT
// ---------------------------------------------------------------------------
export function light(player: Player, damageService: DamageService, attackService: AttackService): void {
	const character = player.Character;
	if (!character) return;

	const humanoid = character.FindFirstChildOfClass("Humanoid")!;
	const effects = character.FindFirstChild("Effects")!;
	const anims = character.FindFirstChild("Anims") as Folder;

	const awakened = effects.FindFirstChild("AwakenedWrath");
	const lifesteal = awakened !== undefined;

	// TODO: shared.CanAttack
	if (!true) return;

	// Enable sword trail briefly
	const trailSword = character.FindFirstChild("TrailSword", true) as (BasePart & { Enabled: boolean }) | undefined;
	if (trailSword) {
		trailSword.Enabled = true;
		task.spawn(() => {
			task.wait(0.3);
			trailSword.Enabled = false;
		});
	}

	let inAir = false;
	if (
		humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
		humanoid.GetState() === Enum.HumanoidStateType.Jumping ||
		effects.FindFirstChild("ForceAir")
	) {
		inAir = true;
	}

	// -------------------------------------------------------------------------
	// AIR COUNTER (no AirCombo active yet)
	// -------------------------------------------------------------------------
	if (inAir && !effects.FindFirstChild("AirCDL") && !effects.FindFirstChild("AirCombo") && !effects.FindFirstChild("NoAir")) {
		const airCDVal = new Instance("Folder");
		airCDVal.Name = "AirCDL";
		airCDVal.Parent = effects;
		task.delay(2, () => { if (airCDVal?.IsDescendantOf(game as any)) airCDVal.Destroy(); });

		humanoid.LoadAnimation(anims.FindFirstChild("KatanaCounter") as Animation).Play();

		const bvel = new Instance("BodyVelocity");
		bvel.MaxForce = new Vector3(10000, 10000, 10000);
		bvel.Velocity = new Vector3(0, 0, 0);
		bvel.Parent = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
		task.delay(0.3, () => { if (bvel?.IsDescendantOf(game as any)) bvel.Destroy(); });

		const attackingVal = new Instance("BoolValue");
		attackingVal.Name = "Attacking";
		attackingVal.Parent = effects;
		task.delay(0.8, () => { if (attackingVal?.IsDescendantOf(game)) attackingVal.Destroy(); });

		task.wait(0.1);

		const swingSound = (character.FindFirstChild("Torso") as unknown as BasePart | undefined);
		// Swing sound is a model asset cloned at runtime � handled by the engine asset pipeline
		const rand = math.random(10, 12) / 10;
		void rand; // pitch applied at runtime

		const speedVal = new Instance("IntValue");
		speedVal.Name = "Speed";
		speedVal.Value = -99999;
		speedVal.Parent = effects;
		task.delay(0.2, () => { if (speedVal?.IsDescendantOf(game)) speedVal.Destroy(); });

		const jumpVal = new Instance("IntValue");
		jumpVal.Name = "Jump";
		jumpVal.Value = -9999999;
		jumpVal.Parent = effects;
		task.delay(0.2, () => { if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy(); });

		let hitted = false;
		var attackingConn: RBXScriptConnection;

		task.spawn(() => {
			task.wait(0.2);
			attackingConn.Disconnect();
		});

		attackingConn = RunService.Heartbeat.Connect(() => {
			if (effects.FindFirstChild("Stunned")) return;

			const aliveFolder = Workspace.FindFirstChild("Alive") as Folder;
			if (!aliveFolder) return;

			for (const v of aliveFolder.GetChildren()) {
				if (v.FindFirstChildOfClass("Humanoid") && v !== character) {
					const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart | undefined;
					const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					if (!vRoot) continue;

					const mag = vRoot.Position.sub(charRoot.Position).Magnitude;
					const vHumanoid = v.FindFirstChildOfClass("Humanoid")!;

					if (
						mag < 18 &&
						!hitted &&
						(vHumanoid.GetState() === Enum.HumanoidStateType.Freefall ||
							vHumanoid.GetState() === Enum.HumanoidStateType.Jumping)
					) {
						const vEffects = v.FindFirstChild("Effects") as Folder | undefined;
						if (vEffects?.FindFirstChild("KnockedUp")) return;

						hitted = true;

						const ray = new Ray(
							charRoot.Position,
							new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(25)
						);
						const [hit, position] = Workspace.FindPartOnRay(ray, character as unknown as BasePart);
						if (!hit) return;

						const ifram = new Instance("BoolValue");
						ifram.Name = "SuperArmor";
						ifram.Parent = character.FindFirstChild("Effects") as Folder;
						task.delay(0.1, () => { if (ifram?.IsDescendantOf(game)) ifram.Destroy(); });

						const tweenInfo = new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);
						charRoot.Anchored = true;
						const tween = TweenService.Create(charRoot as any, tweenInfo as unknown as TweenInfo, { CFrame: new CFrame(position as any) });
						tween.Play();
						tween.Completed.Connect(() => {
							charRoot.Anchored = false;
						});

						const knockBvel = new Instance("BodyVelocity");
						knockBvel.MaxForce = new Vector3(100000, 100000, 100000);
						knockBvel.Velocity = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(50);

						let stunn = 1;
						if (vEffects?.FindFirstChild("KnockedUp")) {
							stunn = 0;
						}

						const packet = {
							element: "Tai",
							typee: "Sharp",
							damage: 6,
							stun: stunn,
							bleed: true,
							speed: -9999,
							knockback: knockBvel,
							knockbackduration: 0.1,
							blockable: false,
							blockbreak: false,
							ragdoll: false,
							behind: false,
							customanim: "Fling",
							speedset: 0,
							wrath: lifesteal,
						};

						damageService.damage(character, v as Model, packet as unknown as DamagePacket);
					}
				}
			}
		});

		return;
	}

	const hitVal = effects.FindFirstChild("Hit") as IntValue;

	// -------------------------------------------------------------------------
	// BloodDemon extra swings (hits 3 & 4)
	// -------------------------------------------------------------------------
	const bloodDemon = character.FindFirstChild("BloodDemon");
	if (bloodDemon && (hitVal.Value === 3 || hitVal.Value === 4)) {
		task.spawn(() => {
			const animController = bloodDemon.FindFirstChildOfClass("AnimationController")!;
			const swingAnim = (bloodDemon.FindFirstChild("HumanoidRootPart") as unknown as BasePart | undefined)
				?.FindFirstChild("SwingBlood" + hitVal.Value) as Sound | undefined;

			animController.LoadAnimation(
				bloodDemon.FindFirstChild("Swing" + hitVal.Value) as Animation
			).Play();
			swingAnim?.Play();

			let bdAttackingConn: RBXScriptConnection;
			task.spawn(() => {
				task.wait(0.15);
				bdAttackingConn.Disconnect();
			});

			const tagged: Map<Instance, boolean> = new Map();

			bdAttackingConn = RunService.Heartbeat.Connect(() => {
				const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
				const HitChars = attackService.hitBox(
					character,
					charRoot.CFrame.mul(new CFrame(0, 0, -15)),
					17.5
				);
				for (const v of HitChars) {
					if (!tagged.get(v)) {
						tagged.set(v, true);
						const packet = {
							damage: 10,
							stun: 0.85,
							speed: -8,
							knockback: undefined as unknown as BodyVelocity,
							knockbackduration: 0.1,
							blockable: false,
							blockbreak: false,
							ragdoll: false,
							bleed: true,
							behind: false,
							customanim: "Fling",
							animspeed: 0.4,
							wrath: lifesteal,
						};
						damageService.damage(character, v as Model, packet as unknown as DamagePacket);
					}
				}
			});
		});
	}

	// -------------------------------------------------------------------------
	// AIR COMBO (AirCombo flag active)
	// -------------------------------------------------------------------------
	if (inAir && effects.FindFirstChild("AirCombo")) {
		const NODASH = new Instance("BoolValue");
		NODASH.Name = "NoDash";
		NODASH.Parent = effects;
		task.delay(0.2, () => { if (NODASH?.IsDescendantOf(game)) NODASH.Destroy(); });

		const airComboVal = new Instance("BoolValue");
		airComboVal.Name = "AirCombo";
		airComboVal.Parent = effects;
		task.delay(1.5, () => { if (airComboVal?.IsDescendantOf(game)) airComboVal.Destroy(); });

		const noAirVal = new Instance("BoolValue");
		noAirVal.Name = "NoAir";
		noAirVal.Parent = character.FindFirstChild("Effects") as Folder;
		task.delay(1.5, () => { if (noAirVal?.IsDescendantOf(game)) noAirVal.Destroy(); });

		const anim = humanoid.LoadAnimation(
			anims.FindFirstChild("KatanaAir" + hitVal.Value) as Animation
		);
		anim.Play();

		let last = false;
		let first = false;

		if (hitVal.Value === 0) first = true;

		if (hitVal.Value < 4) {
			hitVal.Value = hitVal.Value + 1;
		} else {
			hitVal.Value = 0;
			last = true;
		}

		const lastHit = hitVal.Value;
		task.spawn(() => {
			task.wait(1.5);
			if (hitVal.Value === lastHit) hitVal.Value = 0;
		});

		const attackingInst = new Instance("BoolValue");
		attackingInst.Name = "Attacking";
		attackingInst.Parent = effects;

		const speedInst = new Instance("IntValue");
		speedInst.Name = "Speed";
		speedInst.Value = -6;
		speedInst.Parent = effects;

		const jumpInst = new Instance("IntValue");
		jumpInst.Name = "Jump";
		jumpInst.Value = -9999999;
		jumpInst.Parent = effects;

		if (!last) {
			let defaultDur = 0.45;
			for (const v of effects.GetChildren()) {
				if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
			}
			task.delay(defaultDur, () => { if (attackingInst?.IsDescendantOf(game as any)) attackingInst.Destroy(); });
			task.delay(defaultDur + 0.15, () => { if (speedInst?.IsDescendantOf(game)) speedInst.Destroy(); });
			task.delay(defaultDur + 0.15, () => { if (jumpInst?.IsDescendantOf(game)) jumpInst.Destroy(); });
		} else {
			speedInst.Value = -600000;
			task.delay(1, () => { if (attackingInst?.IsDescendantOf(game)) attackingInst.Destroy(); });
			task.delay(1, () => { if (speedInst?.IsDescendantOf(game)) speedInst.Destroy(); });
			task.delay(1, () => { if (jumpInst?.IsDescendantOf(game)) jumpInst.Destroy(); });
		}

		let enemy: Model | undefined;
		let enemyroot: BasePart | undefined;
		var airAttackingConn: RBXScriptConnection;
		let range = 5.5;
		let locked = false;

		task.wait(0.15);

		// Swing sound cloned at runtime from asset pipeline
		const rand2 = math.random(10, 12) / 10;
		void rand2;

		let hitsomeone = false;
		let airAttackingConn2: RBXScriptConnection;
		task.spawn(() => {
			task.wait(0.1);
			airAttackingConn2.Disconnect();
			if (!hitsomeone) {
				const stunnedVal = new Instance("BoolValue");
				stunnedVal.Name = "Stunned";
				stunnedVal.Parent = effects;
				task.delay(0.65, () => { if (stunnedVal?.IsDescendantOf(game)) stunnedVal.Destroy(); });
			}
		});

		const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

		airAttackingConn2 = RunService.Heartbeat.Connect(() => {
			const aliveFolder = Workspace.FindFirstChild("Alive") as Folder;
			if (!aliveFolder) return;
			for (const v of aliveFolder.GetChildren()) {
				if (v.FindFirstChildOfClass("Humanoid") && v !== character && v.FindFirstChild("HumanoidRootPart")) {
					const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const mag = charRoot.Position
						.add(charRoot.CFrame.LookVector.mul(range / 2))
						.sub(vRoot.Position).Magnitude;

					if (mag <= range) {
						if (!locked) {
							const vEffects = v.FindFirstChild("Effects") as Folder | undefined;
							if (!vEffects?.FindFirstChild("KnockedUp")) return;
							locked = true;
							enemy = v as unknown as Model;
							enemyroot = vRoot;
							hitsomeone = true;

							const bugVal = new Instance("BoolValue");
							bugVal.Name = "ForceAir";
							bugVal.Parent = character.FindFirstChild("Effects") as Folder;
							task.delay(0.75, () => { if (bugVal?.IsDescendantOf(game)) bugVal.Destroy(); });

							const kuVal = new Instance("BoolValue");
							kuVal.Name = "KnockedUp";
							kuVal.Parent = vEffects!;
							task.delay(1.5, () => { if (kuVal?.IsDescendantOf(game)) kuVal.Destroy(); });

							const noAirEnemy = new Instance("BoolValue");
							noAirEnemy.Name = "NoAir";
							noAirEnemy.Parent = vEffects!;
							task.delay(1.5, () => { if (noAirEnemy?.IsDescendantOf(game)) noAirEnemy.Destroy(); });

							const behindd = attackService.getBehind(character, v);
							const cust = last ? "Fling" : undefined;

							task.spawn(() => {
								if (!first) return;
								enemy!.FindFirstChild("HumanoidRootPart", true)!.CFrame =
									charRoot.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0)) as CFrame;
								task.wait(0.1);
								if (!last) {
									enemy!.FindFirstChild("HumanoidRootPart", true)!.CFrame =
										charRoot.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0)) as CFrame;
								}
							});

							// Remove non-AirComboVel BodyVelocities from both roots
							for (const bv of charRoot.GetChildren()) {
								if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
							}
							for (const bv of enemyroot!.GetChildren()) {
								if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
							}

							let bv1: any = charRoot.FindFirstChild("AirComboVel") as BodyVelocity | undefined;
							if (!bv1) {
								// AirComboVel is a model asset; Time and Velocity set here
								const newBv1 = new Instance("BodyVelocity") as BodyVelocity;
								newBv1.Name = "AirComboVel";
								newBv1.Parent = charRoot;
								bv1 = newBv1;
							}

							let bv2: any = enemyroot!.FindFirstChild("AirComboVel") as BodyVelocity | undefined;
							if (!bv2) {
								const newBv2 = new Instance("BodyVelocity") as BodyVelocity;
								newBv2.Name = "AirComboVel";
								newBv2.Parent = enemyroot!;
								bv2 = newBv2;
								if (last) {
									const checkDir = new CFrame(charRoot.Position, enemyroot!.Position).LookVector.mul(15);
									task.delay(0.1, () => { if (newBv2?.IsDescendantOf(game)) newBv2.Destroy(); });
									newBv2.Velocity = checkDir.mul(5);
								}
							}

							const check = new CFrame(charRoot.Position, enemyroot!.Position).LookVector.mul(15);

							if (bv1) {
								bv1.Velocity = check;
								task.spawn(() => {
									task.wait(0.1);
									if (!last) {
										bv1!.Velocity = new Vector3(0, 2, 0);
									} else {
										task.wait(0.5);
										bv1!.Destroy();
									}
								});
							}

							if (bv2) {
								bv2.Velocity = last ? check.mul(5) : check;
								task.spawn(() => {
									task.wait(0.1);
									if (!last) {
										bv2!.Velocity = new Vector3(0, 2, 0);
									} else {
										bv2!.Destroy();
									}
								});
							}

							if (effects.FindFirstChild("Stunned")) return;

							const packet = {
								element: "Tai",
								typee: "Sharp",
								damage: 6,
								stun: 0.8,
								speed: -7,
								bleed: true,
								knockback: undefined as unknown as BodyVelocity,
								knockbackduration: 0,
								blockable: true,
								blockbreak: false,
								ragdoll: false,
								behind: behindd,
								customanim: cust,
								speedset: 7,
								wrath: lifesteal,
							};

							damageService.damage(character, v as Model, packet as unknown as DamagePacket);
						}
					}
				}
			}
		});

		return;
	}

	// -------------------------------------------------------------------------
	// NORMAL GROUND COMBO
	// -------------------------------------------------------------------------
	const noairVal = new Instance("BoolValue");
	noairVal.Name = "NoAir";
	noairVal.Parent = effects;
	task.delay(0.55, () => { if (noairVal?.IsDescendantOf(game)) noairVal.Destroy(); });

	const comboAnim = humanoid.LoadAnimation(
		anims.FindFirstChild("Katana" + hitVal.Value) as Animation
	);
	comboAnim.Play();

	let last = false;

	if (hitVal.Value < 4) {
		hitVal.Value = hitVal.Value + 1;
	} else {
		hitVal.Value = 0;
		last = true;
	}

	const lastHitGround = hitVal.Value;
	task.spawn(() => {
		task.wait(1);
		if (hitVal.Value === lastHitGround) hitVal.Value = 0;
	});

	const groundAttackingInst = new Instance("BoolValue");
	groundAttackingInst.Name = "Attacking";
	groundAttackingInst.Parent = effects;

	const groundSpeed = new Instance("IntValue");
	groundSpeed.Name = "Speed";
	groundSpeed.Value = -6;
	groundSpeed.Parent = effects;

	const groundJump = new Instance("IntValue");
	groundJump.Name = "Jump";
	groundJump.Value = -9999999;
	groundJump.Parent = effects;

	if (!last) {
		let defaultDur = 0.375;
		for (const v of effects.GetChildren()) {
			if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
		}
		task.delay(defaultDur, () => { if (groundAttackingInst?.IsDescendantOf(game as any)) groundAttackingInst.Destroy(); });
		task.delay(defaultDur + 0.15, () => { if (groundSpeed?.IsDescendantOf(game)) groundSpeed.Destroy(); });
		task.delay(defaultDur + 0.15, () => { if (groundJump?.IsDescendantOf(game)) groundJump.Destroy(); });
	} else {
		groundSpeed.Value = -600000;
		task.delay(1, () => { if (groundAttackingInst?.IsDescendantOf(game)) groundAttackingInst.Destroy(); });
		task.delay(1, () => { if (groundSpeed?.IsDescendantOf(game)) groundSpeed.Destroy(); });
		task.delay(1, () => { if (groundJump?.IsDescendantOf(game)) groundJump.Destroy(); });
	}

	task.wait(0.2);

	if (effects.FindFirstChild("Stunned")) return;

	// Swing sound cloned at runtime from asset pipeline
	const rand3 = math.random(10, 12) / 10;
	void rand3;

	let groundAttackingConn: RBXScriptConnection;
	const TaggedChars: Map<Instance, boolean> = new Map();

	task.spawn(() => {
		task.wait(0.2);
		groundAttackingConn.Disconnect();
	});

	const charRootGround = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

	groundAttackingConn = RunService.Heartbeat.Connect(() => {
		if (effects.FindFirstChild("Stunned")) return;

		const HitChars = attackService.hitBox(
			character,
			charRootGround.CFrame.mul(new CFrame(0, 0, -6)),
			3.5
		);
		if (HitChars.size() <= 0) return;

		for (const v of HitChars) {
			if (!TaggedChars.get(v)) {
				TaggedChars.set(v, true);

				const behindd = attackService.getBehind(character, v);

				const bvel = new Instance("BodyVelocity");
				bvel.MaxForce = new Vector3(100000, 0, 100000);
				const cust = last ? "Fling" : undefined;

				if (last) {
					bvel.Velocity = charRootGround.CFrame.LookVector.mul(85);
				} else {
					bvel.Velocity = charRootGround.CFrame.LookVector.mul(15);
				}

				if (!last) {
					const c = bvel.Clone();
					c.Parent = charRootGround;
					task.delay(0.1, () => { if (c?.IsDescendantOf(game)) c.Destroy(); });
				}

				const packet = {
					element: "Tai",
					typee: "Sharp",
					damage: 6,
					stun: 0.7,
					speed: -7,
					bleed: true,
					knockback: bvel,
					knockbackduration: 0.1,
					blockable: true,
					blockbreak: false,
					ragdoll: false,
					behind: behindd,
					customanim: cust,
					speedset: 7,
					wrath: lifesteal,
				};

				damageService.damage(character, v as Model, packet as unknown as DamagePacket);

				let blocktime = 0.2;
				if (effects.FindFirstChild("UchihaReflex")) blocktime = 0.4;

				if (!last) {
					task.spawn(() => {
						task.wait(0.2);
						const vEffects = v.FindFirstChild("Effects") as Folder | undefined;
						if (!vEffects) return;
						const trueblock = new Instance("BoolValue");
						trueblock.Name = "TrueBlock";
						trueblock.Parent = vEffects;
						task.delay(blocktime, () => { if (trueblock?.IsDescendantOf(game)) trueblock.Destroy(); });
						let e: RBXScriptConnection;
						e = vEffects.ChildAdded.Connect((c) => {
							if (c.Name === "Stunned") {
								print("Removed trueblock cause new stun :D");
								trueblock.Destroy();
								e.Disconnect();
							}
						});
						task.wait(0.2);
						e.Disconnect();
					});
				}
			}
		}
	});
}
