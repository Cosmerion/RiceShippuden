import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "../services/DamageService";
import { AttackService } from "../services/AttackService";

export function block(player: Player, state: boolean): void {
	const character = player.Character;
	if (!character) return;

	const humanoid = character.FindFirstChild("Humanoid") as Humanoid;
	const effects = character.FindFirstChild("Effects") as Folder;
	const blocking = effects.FindFirstChild("Block");

	if (state === true && !blocking) {
		// TODO: shared.CanAttack
		if (!true && !effects.FindFirstChild("TrueBlock") && !effects.FindFirstChild("CanBlock")) return;
		if (effects.FindFirstChild("KnockedUp")) return;

		const anims = character.FindFirstChild("Anims") as Folder;
		const anim = humanoid.LoadAnimation(anims.FindFirstChild("KatanaBlock") as Animation);
		(anim as unknown as { Name: string }).Name = "Block";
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

export function light(player: Player, damageService: DamageService, attackService: AttackService): void {
	const character = player.Character;
	if (!character) return;

	const humanoid = character.FindFirstChild("Humanoid") as Humanoid;
	const effects = character.FindFirstChild("Effects") as Folder;
	const anims = character.FindFirstChild("Anims") as Folder;
	const hrp = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

	// TODO: shared.CanAttack
	if (!true) return;

	for (const v of character.GetChildren()) {
		if (v.Name === "Katana" && v.FindFirstChild("Trail")) {
			(v.FindFirstChild("Trail") as Trail & { Enabled: boolean }).Enabled = true;
			task.spawn(() => {
				task.wait(0.3);
				if (v.FindFirstChild("Trail")) {
					(v.FindFirstChild("Trail") as Trail & { Enabled: boolean }).Enabled = false;
				}
			});
		}
	}

	const inAir =
		humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
		humanoid.GetState() === Enum.HumanoidStateType.Jumping ||
		!!effects.FindFirstChild("ForceAir");

	// --- Air counter ---
	if (inAir && !effects.FindFirstChild("AirCDL") && !effects.FindFirstChild("AirCombo") && !effects.FindFirstChild("NoAir")) {
		const airCDVal = new Instance("Folder");
		airCDVal.Name = "AirCDL";
		airCDVal.Parent = effects;
		task.delay(2, () => { if (airCDVal?.IsDescendantOf(game as any)) airCDVal.Destroy(); });

		humanoid.LoadAnimation(anims.FindFirstChild("KatanaCounter") as Animation).Play();

		const bvel = new Instance("BodyVelocity");
		bvel.MaxForce = new Vector3(10000, 10000, 10000);
		bvel.Velocity = new Vector3(0, 0, 0);
		bvel.Parent = hrp;
		task.delay(0.3, () => { if (bvel?.IsDescendantOf(game as any)) bvel.Destroy(); });

		const attackingVal = new Instance("BoolValue");
		attackingVal.Name = "Attacking";
		attackingVal.Parent = effects;
		task.delay(0.8, () => { if (attackingVal?.IsDescendantOf(game)) attackingVal.Destroy(); });

		task.wait(0.1);

		const s = (game.GetService("ServerStorage") as unknown as { Swing: Sound }).Swing as unknown as Sound;
		const swing = (s as unknown as { Clone: () => Sound }).Clone();
		(swing as unknown as { Parent: Instance }).Parent = character.FindFirstChild("Torso") as Instance;
		task.delay(5, () => { if ((swing as unknown as Instance)?.IsDescendantOf(game)) (swing as unknown as Instance).Destroy(); });
		const rand = math.random(10, 12) / 10;
		(swing as unknown as { Pitch: number }).Pitch = rand;
		(swing as unknown as { Playing: boolean }).Playing = true;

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
			attackingConn!.Disconnect();
		});

		attackingConn = RunService.Heartbeat.Connect(() => {
			if (effects.FindFirstChild("Stunned")) return;

			const alive = (Workspace.FindFirstChild("Alive") as Folder).GetChildren();
			for (const v of alive) {
				if (v.FindFirstChild("Humanoid") && v !== character) {
					const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const vHumanoid = v.FindFirstChild("Humanoid") as Humanoid;
					const vEffects = v.FindFirstChild("Effects") as Folder;
					const mag = vRoot.Position.sub(hrp.Position).Magnitude;

					if (
						mag < 18 && !hitted &&
						(vHumanoid.GetState() === Enum.HumanoidStateType.Freefall ||
							vHumanoid.GetState() === Enum.HumanoidStateType.Jumping)
					) {
						if (vEffects.FindFirstChild("KnockedUp")) return;
						if (vRoot.Position.Y < hrp.Position.Y) return;

						hitted = true;

						const ray = new Ray(hrp.Position, new CFrame(hrp.Position, vRoot.Position).LookVector.mul(25));
						const [hit, position] = Workspace.FindPartOnRay(ray, character);

						if (!hit) return;

						const ifram = new Instance("BoolValue");
						ifram.Name = "SuperArmor";
						ifram.Parent = character.FindFirstChild("Effects") as Folder;
						task.delay(0.1, () => { if (ifram?.IsDescendantOf(game)) ifram.Destroy(); });

						const tweenInfo = new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);
						hrp.Anchored = true;
						const tween = TweenService.Create(hrp as any, tweenInfo as unknown as TweenInfo, { CFrame: new CFrame(position as any) });
						tween.Play();
						tween.Completed.Connect(() => {
							hrp.Anchored = false;
						});

						const knockbvel = new Instance("BodyVelocity");
						knockbvel.MaxForce = new Vector3(100000, 100000, 100000);
						knockbvel.Velocity = new CFrame(hrp.Position, vRoot.Position).LookVector.mul(50);

						let stunn = 1;
						if (vEffects.FindFirstChild("KnockedUp")) {
							stunn = 0;
						}

						const packet = {
							element: "Tai",
							typee: "Sharp",
							damage: 7,
							stun: stunn,
							speed: -9999,
							knockback: knockbvel,
							knockbackduration: 0.1,
							blockable: false,
							blockbreak: false,
							ragdoll: false,
							behind: false,
							customanim: "Fling",
							speedset: 0,
							stabby: true,
						};

						damageService.damage(character, v as Model, packet as unknown as DamagePacket);
					}
				}
			}
		});

		return;
	}

	let hit = effects.FindFirstChild("Hit") as IntValue;

	// --- Air combo ---
	if (inAir && effects.FindFirstChild("AirCombo")) {
		const NODASH = new Instance("BoolValue");
		NODASH.Name = "NoDash";
		NODASH.Parent = effects;
		task.delay(0.2, () => { if (NODASH?.IsDescendantOf(game)) NODASH.Destroy(); });

		const val = new Instance("BoolValue");
		val.Name = "AirCombo";
		val.Parent = effects;
		task.delay(1.5, () => { if (val?.IsDescendantOf(game)) val.Destroy(); });

		const NO = new Instance("BoolValue");
		NO.Name = "NoAir";
		NO.Parent = effects;
		task.delay(1.5, () => { if (NO?.IsDescendantOf(game)) NO.Destroy(); });

		const anim = humanoid.LoadAnimation(anims.FindFirstChild("KatanaAir" + (effects.FindFirstChild("Hit") as IntValue).Value) as Animation);
		anim.Play();

		let last = false;
		let first = false;

		if ((effects.FindFirstChild("Hit") as IntValue).Value === 0) first = true;

		if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
			(effects.FindFirstChild("Hit") as IntValue).Value = (effects.FindFirstChild("Hit") as IntValue).Value + 1;
		} else {
			(effects.FindFirstChild("Hit") as IntValue).Value = 0;
			last = true;
		}

		const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value;
		task.spawn(() => {
			task.wait(1.5);
			if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit) (effects.FindFirstChild("Hit") as IntValue).Value = 0;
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
		let attackingConn2: RBXScriptConnection;
		let range = 5.5;
		let locked = false;

		task.wait(0.15);

		const s2 = (game.GetService("ServerStorage") as unknown as { Swing: Sound }).Swing as unknown as Sound;
		const swing2 = (s2 as unknown as { Clone: () => Sound }).Clone();
		(swing2 as unknown as { Parent: Instance }).Parent = character.FindFirstChild("Torso") as Instance;
		task.delay(5, () => { if ((swing2 as unknown as Instance)?.IsDescendantOf(game)) (swing2 as unknown as Instance).Destroy(); });
		const rand2 = math.random(10, 12) / 10;
		(swing2 as unknown as { Pitch: number }).Pitch = rand2;
		(swing2 as unknown as { Playing: boolean }).Playing = true;

		let hitsomeone = false;
		task.spawn(() => {
			task.wait(0.1);
			attackingConn2!.Disconnect();
			if (!hitsomeone) {
				const stun = new Instance("BoolValue");
				stun.Name = "Stunned";
				stun.Parent = effects;
				task.delay(0.65, () => { if (stun?.IsDescendantOf(game)) stun.Destroy(); });
			}
		});

		attackingConn2 = RunService.Heartbeat.Connect(() => {
			const alive = (Workspace.FindFirstChild("Alive") as Folder).GetChildren();
			for (const v of alive) {
				if (v.FindFirstChild("Humanoid") && v !== character && v.FindFirstChild("HumanoidRootPart")) {
					const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const mag = hrp.Position.add(hrp.CFrame.LookVector.mul(range / 2)).sub(vRoot.Position).Magnitude;
					if (mag <= range) {
						if (!locked) {
							const vEffects = v.FindFirstChild("Effects") as Folder;
							if (!vEffects.FindFirstChild("KnockedUp")) return;
							locked = true;
							enemy = v as unknown as Model;
							enemyroot = vRoot;
							hitsomeone = true;

							const bug = new Instance("BoolValue");
							bug.Name = "ForceAir";
							bug.Parent = effects;
							task.delay(0.75, () => { if (bug?.IsDescendantOf(game)) bug.Destroy(); });

							const ku = new Instance("BoolValue");
							ku.Name = "KnockedUp";
							ku.Parent = vEffects;
							task.delay(1.5, () => { if (ku?.IsDescendantOf(game)) ku.Destroy(); });

							const noAirEnemy = new Instance("BoolValue");
							noAirEnemy.Name = "NoAir";
							noAirEnemy.Parent = vEffects;
							task.delay(1.5, () => { if (noAirEnemy?.IsDescendantOf(game)) noAirEnemy.Destroy(); });

							const behindd = attackService.getBehind(character, v as unknown as Model);
							const cust = last ? "Fling" : undefined;

							task.spawn(() => {
								if (!first) return;
								enemy!.FindFirstChild("HumanoidRootPart", true)!;
								enemyroot!.CFrame = hrp.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
								task.wait(0.1);
								if (!last) {
									enemyroot!.CFrame = hrp.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
								}
							});

							for (const bv of hrp.GetChildren()) {
								if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
							}
							for (const bv of enemyroot!.GetChildren()) {
								if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
							}

							let bv1: BodyVelocity & { Time: { Value: number } } | undefined;
							if (!hrp.FindFirstChild("AirComboVel")) {
								const cloned = (game.GetService("ServerStorage") as unknown as { AirComboVel: Instance }).AirComboVel as unknown as BodyVelocity & { Time: { Value: number } };
								bv1 = (cloned as unknown as { Clone: () => typeof cloned }).Clone();
								(bv1 as any).Time.Value = 0.8;
								(bv1 as unknown as { Parent: Instance }).Parent = hrp;
							} else {
								bv1 = hrp.FindFirstChild("AirComboVel") as BodyVelocity & { Time: { Value: number } };
								(bv1 as any).Time.Value = 0.8;
							}

							let bv2: BodyVelocity & { Time: { Value: number } } | undefined;
							if (!enemyroot!.FindFirstChild("AirComboVel")) {
								const cloned2 = (game.GetService("ServerStorage") as unknown as { AirComboVel: Instance }).AirComboVel as unknown as BodyVelocity & { Time: { Value: number } };
								bv2 = (cloned2 as unknown as { Clone: () => typeof cloned2 }).Clone();
								(bv2 as any).Time.Value = 0.8;
								(bv2 as unknown as { Parent: Instance }).Parent = enemyroot!;
								if (last) {
									const check = new CFrame(hrp.Position, enemyroot!.Position).LookVector.mul(15);
									task.delay(0.1, () => { if ((bv2 as unknown as Instance)?.IsDescendantOf(game)) (bv2 as unknown as Instance).Destroy(); });
									bv2.Velocity = check.mul(5);
								}
							} else {
								bv2 = enemyroot!.FindFirstChild("AirComboVel") as BodyVelocity & { Time: { Value: number } };
								(bv2 as any).Time.Value = 0.8;
							}

							const check = new CFrame(hrp.Position, enemyroot!.Position).LookVector.mul(15);

							if (bv1) {
								bv1.Velocity = check;
								task.spawn(() => {
									task.wait(0.1);
									if (!last) {
										bv1!.Velocity = new Vector3(0, 2, 0);
									} else {
										task.wait(0.5);
										(bv1 as unknown as Instance).Destroy();
									}
								});
							}

							if (bv2) {
								if (last) {
									bv2.Velocity = check.mul(5);
								} else {
									bv2.Velocity = check;
								}
								task.spawn(() => {
									task.wait(0.1);
									if (!last) {
										bv2!.Velocity = new Vector3(0, 2, 0);
									} else {
										(bv2 as unknown as Instance).Destroy();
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
								knockback: undefined as BodyVelocity | undefined,
								knockbackduration: 0,
								blockable: true,
								blockbreak: false,
								ragdoll: false,
								behind: behindd,
								customanim: cust,
								speedset: 7,
								stabby: true,
							};

							damageService.damage(character, v as Model, packet as unknown as DamagePacket);
						}
					}
				}
			}
		});

		return;
	}

	// --- Normal combo ---
	const noair = new Instance("BoolValue");
	noair.Name = "NoAir";
	noair.Parent = effects;
	task.delay(0.55, () => { if (noair?.IsDescendantOf(game)) noair.Destroy(); });

	const comboAnim = humanoid.LoadAnimation(anims.FindFirstChild("Scythe" + (effects.FindFirstChild("Hit") as IntValue).Value) as Animation);
	comboAnim.Play();

	let last = false;

	if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
		(effects.FindFirstChild("Hit") as IntValue).Value = (effects.FindFirstChild("Hit") as IntValue).Value + 1;
	} else {
		(effects.FindFirstChild("Hit") as IntValue).Value = 0;
		last = true;
	}

	const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value;
	task.spawn(() => {
		task.wait(1);
		if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit) (effects.FindFirstChild("Hit") as IntValue).Value = 0;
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

	task.wait(0.2);

	if (effects.FindFirstChild("Stunned")) return;

	const s3 = (game.GetService("ServerStorage") as unknown as { Swing: Sound }).Swing as unknown as Sound;
	const swing3 = (s3 as unknown as { Clone: () => Sound }).Clone();
	(swing3 as unknown as { Parent: Instance }).Parent = character.FindFirstChild("Torso") as Instance;
	task.delay(5, () => { if ((swing3 as unknown as Instance)?.IsDescendantOf(game)) (swing3 as unknown as Instance).Destroy(); });
	const rand3 = math.random(10, 12) / 10;
	(swing3 as unknown as { Pitch: number }).Pitch = rand3;
	(swing3 as unknown as { Playing: boolean }).Playing = true;

	let attackingConn3: RBXScriptConnection;
	const TaggedChars = new Map<Instance, boolean>();

	task.spawn(() => {
		task.wait(0.2);
		attackingConn3!.Disconnect();
	});

	attackingConn3 = RunService.Heartbeat.Connect(() => {
		if (effects.FindFirstChild("Stunned")) return;

		const HitChars = attackService.hitBox(character, hrp.CFrame.mul(new CFrame(0, 0, -4)), 3.5);
		if (HitChars.size() <= 0) return;

		for (const v of HitChars) {
			if (!TaggedChars.get(v)) {
				TaggedChars.set(v, true);

				const behindd = attackService.getBehind(character, v as unknown as Model);

				const bvel = new Instance("BodyVelocity");
				bvel.MaxForce = new Vector3(100000, 0, 100000);

				let cust: string | undefined;

				if (last) {
					bvel.Velocity = hrp.CFrame.LookVector.mul(85);
					cust = "Fling";
				} else {
					bvel.Velocity = hrp.CFrame.LookVector.mul(15);
				}

				if (!last) {
					const c = bvel.Clone();
					c.Parent = hrp;
					task.delay(0.1, () => { if (c?.IsDescendantOf(game)) c.Destroy(); });
				}

				const packet = {
					element: "Tai",
					typee: "Sharp",
					damage: 6,
					stun: 0.7,
					speed: -7,
					knockback: bvel,
					knockbackduration: 0.1,
					blockable: true,
					blockbreak: false,
					ragdoll: false,
					behind: behindd,
					customanim: cust,
					speedset: 7,
					stabby: true,
				};

				damageService.damage(character, v as Model, packet as unknown as DamagePacket);

				const blocktime = effects.FindFirstChild("UchihaReflex") ? 0.4 : 0.2;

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
