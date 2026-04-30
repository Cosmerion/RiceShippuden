import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "../services/DamageService";
import { AttackService } from "../services/AttackService";

// ---------------------------------------------------------------------------
// block
// ---------------------------------------------------------------------------
export function block(
	playerOrCharacter: Player | Model,
	state: boolean,
): void {
	const character = (playerOrCharacter as Player).IsA("Player")
		? (playerOrCharacter as Player).Character!
		: (playerOrCharacter as unknown as Model);

	const humanoid = character.FindFirstChildOfClass("Humanoid")!;
	const effects = character.FindFirstChild("Effects") as Folder;
	const blocking = effects.FindFirstChild("Block");

	if (state === true && !blocking) {
		// TODO: shared.CanAttack
		if (
			!true &&
			!effects.FindFirstChild("TrueBlock") &&
			!effects.FindFirstChild("CanBlock")
		)
			return;
		if (effects.FindFirstChild("KnockedUp")) return;

		const anim = humanoid.LoadAnimation(
			(character.FindFirstChild("Anims") as Folder).FindFirstChild(
				"KatanaBlock",
			) as Animation,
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
			if (v.Name === "Block") v.Stop();
		}

		for (const v of effects.GetChildren()) {
			if (v.FindFirstChild("Block")) v.Destroy();
		}
	}
}

// ---------------------------------------------------------------------------
// light
// ---------------------------------------------------------------------------
export function light(
	player: Player,
	damageService: DamageService,
	attackService: AttackService,
): void {
	const character = player.Character!;
	const humanoid = character.FindFirstChildOfClass("Humanoid")!;
	const effects = character.FindFirstChild("Effects") as Folder;

	// TODO: shared.CanAttack
	if (!true) return;

	for (const v of character.GetChildren()) {
		if (v.Name === "Katana" && v.FindFirstChild("Trail")) {
			(v.FindFirstChild("Trail") as Trail).Enabled = true;
			task.spawn(() => {
				task.wait(0.3);
				if (v.FindFirstChild("Trail"))
					(v.FindFirstChild("Trail") as Trail).Enabled = false;
			});
		}
	}

	let inAir = false;
	if (
		humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
		humanoid.GetState() === Enum.HumanoidStateType.Jumping ||
		effects.FindFirstChild("ForceAir")
	) {
		inAir = true;
	}

	// ---------------------------------------------------------------------------
	// Air counter
	// ---------------------------------------------------------------------------
	if (
		inAir &&
		!effects.FindFirstChild("AirCDL") &&
		!effects.FindFirstChild("AirCombo") &&
		!effects.FindFirstChild("NoAir")
	) {
		const airCDVal = new Instance("Folder");
		airCDVal.Name = "AirCDL";
		airCDVal.Parent = effects;
		task.delay(2, () => {
			if (airCDVal?.IsDescendantOf(game as any)) airCDVal.Destroy();
		});

		humanoid.LoadAnimation(
			(character.FindFirstChild("Anims") as Folder).FindFirstChild(
				"KatanaCounter",
			) as Animation,
		).Play();

		const bvel = new Instance("BodyVelocity");
		bvel.MaxForce = new Vector3(10000, 10000, 10000);
		bvel.Velocity = new Vector3(0, 0, 0);
		bvel.Parent = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
		task.delay(0.3, () => {
			if (bvel?.IsDescendantOf(game as any)) bvel.Destroy();
		});

		const attackingVal = new Instance("BoolValue");
		attackingVal.Name = "Attacking";
		attackingVal.Parent = effects;
		task.delay(0.8, () => {
			if (attackingVal?.IsDescendantOf(game)) attackingVal.Destroy();
		});

		task.wait(0.1);

		// Swing sound
		const swingTemplate = (
			character.FindFirstChild("Torso") as unknown as BasePart
		)?.FindFirstChild("Swing");
		if (swingTemplate) {
			const s = (swingTemplate as Sound).Clone();
			s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
			task.delay(5, () => {
				if (s?.IsDescendantOf(game)) s.Destroy();
			});
			(s as Sound).Pitch = math.random(10, 12) / 10;
			(s as Sound).Playing = true;
		}

		const speed = new Instance("IntValue");
		speed.Name = "Speed";
		speed.Value = -99999;
		speed.Parent = effects;
		task.delay(0.2, () => {
			if (speed?.IsDescendantOf(game)) speed.Destroy();
		});

		const jump = new Instance("IntValue");
		jump.Name = "Jump";
		jump.Value = -9999999;
		jump.Parent = effects;
		task.delay(0.2, () => {
			if (jump?.IsDescendantOf(game)) jump.Destroy();
		});

		let hitted = false;
		var attackingConn: RBXScriptConnection | undefined;

		task.spawn(() => {
			task.wait(0.2);
			attackingConn?.Disconnect();
		});

		attackingConn = RunService.Heartbeat.Connect(() => {
			if (effects.FindFirstChild("Stunned")) return;

			for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
				if (v.FindFirstChild("Humanoid") && v !== character) {
					const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const mag = vRoot.Position.sub(charRoot.Position).Magnitude;
					const vHumanoid = v.FindFirstChildOfClass("Humanoid")!;

					if (
						mag < 12.5 &&
						!hitted &&
						(vHumanoid.GetState() === Enum.HumanoidStateType.Freefall ||
							vHumanoid.GetState() === Enum.HumanoidStateType.Jumping)
					) {
						if ((v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) return;
						if (vRoot.Position.Y < charRoot.Position.Y) return;

						hitted = true;

						const ray = new Ray(
							charRoot.Position,
							new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(25),
						);
						const [hit, position] = Workspace.FindPartOnRay(ray, character);
						if (!hit) return;

						const ifram = new Instance("BoolValue");
						ifram.Name = "SuperArmor";
						ifram.Parent = character.FindFirstChild("Effects") as Folder;
						task.delay(0.1, () => {
							if (ifram?.IsDescendantOf(game)) ifram.Destroy();
						});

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
						if ((v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) {
							stunn = 0;
						}

						const packet = {
							element: "Tai",
							typee: "Sharp",
							damage: 9,
							stun: stunn,
							speed: -9999,
							knockback: knockBvel,
							knockbackduration: 0.1,
							blockable: false,
							blockbreak: false,
							ragdoll: false,
							behind: false,
							customanim: "Fling",
							distort: true,
						};

						damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
					}
				}
			}
		});

		return;
	}

	let hit = effects.FindFirstChild("Hit") as IntValue;

	// ---------------------------------------------------------------------------
	// Air combo
	// ---------------------------------------------------------------------------
	if (inAir && effects.FindFirstChild("AirCombo")) {
		const NODASH = new Instance("BoolValue");
		NODASH.Name = "NoDash";
		NODASH.Parent = effects;
		task.delay(0.2, () => {
			if (NODASH?.IsDescendantOf(game)) NODASH.Destroy();
		});

		const airComboVal = new Instance("BoolValue");
		airComboVal.Name = "AirCombo";
		airComboVal.Parent = effects;
		task.delay(1.5, () => {
			if (airComboVal?.IsDescendantOf(game)) airComboVal.Destroy();
		});

		const NO = new Instance("BoolValue");
		NO.Name = "NoAir";
		NO.Parent = character.FindFirstChild("Effects") as Folder;
		task.delay(1.5, () => {
			if (NO?.IsDescendantOf(game)) NO.Destroy();
		});

		const anim = humanoid.LoadAnimation(
			(character.FindFirstChild("Anims") as Folder).FindFirstChild(
				"KatanaAir" + (effects.FindFirstChild("Hit") as IntValue).Value,
			) as Animation,
		);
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

		const attackingVal = new Instance("BoolValue");
		attackingVal.Name = "Attacking";
		attackingVal.Parent = effects;

		const speedVal = new Instance("IntValue");
		speedVal.Name = "Speed";
		speedVal.Value = -6;
		speedVal.Parent = effects;

		const jumpVal = new Instance("IntValue");
		jumpVal.Name = "Jump";
		jumpVal.Value = -9999999;
		jumpVal.Parent = effects;

		if (!last) {
			let defaultDur = 0.45;
			for (const v of effects.GetChildren()) {
				if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
			}
			task.delay(defaultDur, () => {
				if (attackingVal?.IsDescendantOf(game as any)) attackingVal.Destroy();
			});
			task.delay(defaultDur + 0.15, () => {
				if (speedVal?.IsDescendantOf(game)) speedVal.Destroy();
			});
			task.delay(defaultDur + 0.15, () => {
				if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy();
			});
		} else {
			speedVal.Value = -600000;
			task.delay(1, () => {
				if (attackingVal?.IsDescendantOf(game)) attackingVal.Destroy();
			});
			task.delay(1, () => {
				if (speedVal?.IsDescendantOf(game)) speedVal.Destroy();
			});
			task.delay(1, () => {
				if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy();
			});
		}

		let enemy: Model | undefined;
		let enemyroot: BasePart | undefined;
		var airAttackingConn: RBXScriptConnection | undefined;
		let range = 5.5;
		let locked = false;

		task.wait(0.15);

		// Swing sound
		const swingTemplate2 = (
			character.FindFirstChild("Torso") as unknown as BasePart
		)?.FindFirstChild("Swing");
		if (swingTemplate2) {
			const s = (swingTemplate2 as Sound).Clone();
			s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
			task.delay(5, () => {
				if (s?.IsDescendantOf(game)) s.Destroy();
			});
			(s as Sound).Pitch = math.random(10, 12) / 10;
			(s as Sound).Playing = true;
		}

		let hitsomeone = false;
		task.spawn(() => {
			task.wait(0.1);
			airAttackingConn?.Disconnect();
			if (!hitsomeone) {
				const stun = new Instance("BoolValue");
				stun.Name = "Stunned";
				stun.Parent = effects;
				task.delay(0.65, () => {
					if (stun?.IsDescendantOf(game)) stun.Destroy();
				});
			}
		});

		airAttackingConn = RunService.Heartbeat.Connect(() => {
			for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
				if (v.FindFirstChild("Humanoid") && v !== character && v.FindFirstChild("HumanoidRootPart")) {
					const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const mag = charRoot.Position
						.add(charRoot.CFrame.LookVector.mul(range / 2))
						.sub(vRoot.Position).Magnitude;
					if (mag <= range) {
						if (!locked) {
							if (!(v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) return;
							locked = true;
							enemy = v as unknown as Model;
							enemyroot = vRoot;
							hitsomeone = true;

							const bug = new Instance("BoolValue");
							bug.Name = "ForceAir";
							bug.Parent = character.FindFirstChild("Effects") as Folder;
							task.delay(0.75, () => {
								if (bug?.IsDescendantOf(game)) bug.Destroy();
							});

							const ku = new Instance("BoolValue");
							ku.Name = "KnockedUp";
							ku.Parent = (v.FindFirstChild("Effects") as Folder);
							task.delay(1.5, () => {
								if (ku?.IsDescendantOf(game)) ku.Destroy();
							});

							const noAirE = new Instance("BoolValue");
							noAirE.Name = "NoAir";
							noAirE.Parent = (v.FindFirstChild("Effects") as Folder);
							task.delay(1.5, () => {
								if (noAirE?.IsDescendantOf(game)) noAirE.Destroy();
							});

							const behindd = attackService.getBehind(character, v as unknown as Model);
							const cust = last ? "Fling" : undefined;

							task.spawn(() => {
								if (!first) return;
								const charRoot2 = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
								enemyroot!.CFrame = charRoot2.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
								task.wait(0.1);
								if (!last) {
									enemyroot!.CFrame = charRoot2.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
								}
							});

							const charRoot3 = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
							for (const bv of charRoot3.GetChildren()) {
								if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
							}
							for (const bv of enemyroot.GetChildren()) {
								if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
							}

							// bv1
							let bv1: any = charRoot3.FindFirstChild("AirComboVel") as (BodyVelocity & { Time: IntValue }) | undefined;
							if (!bv1) {
								const cloned = (
									(character as unknown as { AirComboVel: Instance }).AirComboVel as Instance
								).Clone() as BodyVelocity & { Time: IntValue };
								cloned.FindFirstChild("Time")!.Value = 0.8;
								(cloned.FindFirstChild("Script") as Script).Disabled = false;
								cloned.Parent = charRoot3;
								bv1 = cloned;
							} else {
								bv1.FindFirstChild("Time")!.Value = 0.8;
							}

							// bv2
							let bv2: any = enemyroot.FindFirstChild("AirComboVel") as (BodyVelocity & { Time: IntValue }) | undefined;
							if (!bv2) {
								const cloned2 = (
									(character as unknown as { AirComboVel: Instance }).AirComboVel as Instance
								).Clone() as BodyVelocity & { Time: IntValue };
								cloned2.FindFirstChild("Time")!.Value = 0.8;
								(cloned2.FindFirstChild("Script") as Script).Disabled = false;
								cloned2.Parent = enemyroot;
								if (last) {
									const check = new CFrame(charRoot3.Position, enemyroot.Position).LookVector.mul(15);
									task.delay(0.1, () => {
										if (cloned2?.IsDescendantOf(game)) cloned2.Destroy();
									});
									cloned2.Velocity = check.mul(5);
								}
								bv2 = cloned2;
							} else {
								bv2.FindFirstChild("Time")!.Value = 0.8;
							}

							const check = new CFrame(charRoot3.Position, enemyroot.Position).LookVector.mul(15);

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
								damage: 8,
								stun: 0.8,
								speed: -7,
								knockback: undefined as unknown as BodyVelocity,
								knockbackduration: 0,
								blockable: true,
								blockbreak: false,
								ragdoll: false,
								behind: behindd,
								customanim: cust,
								distort: true,
							};

							damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
						}
					}
				}
			}
		});

		return;
	}

	// ---------------------------------------------------------------------------
	// Normal ground combo
	// ---------------------------------------------------------------------------
	const noair = new Instance("BoolValue");
	noair.Name = "NoAir";
	noair.Parent = effects;
	task.delay(0.55, () => {
		if (noair?.IsDescendantOf(game)) noair.Destroy();
	});

	const anim = humanoid.LoadAnimation(
		(character.FindFirstChild("Anims") as Folder).FindFirstChild(
			"Katana" + (effects.FindFirstChild("Hit") as IntValue).Value,
		) as Animation,
	);
	anim.Play();

	let last = false;

	if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
		(effects.FindFirstChild("Hit") as IntValue).Value = (effects.FindFirstChild("Hit") as IntValue).Value + 1;
	} else {
		(effects.FindFirstChild("Hit") as IntValue).Value = 0;
		last = true;
	}

	const lastHitGround = (effects.FindFirstChild("Hit") as IntValue).Value;

	task.spawn(() => {
		task.wait(1);
		if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHitGround) (effects.FindFirstChild("Hit") as IntValue).Value = 0;
	});

	const attackingVal = new Instance("BoolValue");
	attackingVal.Name = "Attacking";
	attackingVal.Parent = effects;

	const speedVal = new Instance("IntValue");
	speedVal.Name = "Speed";
	speedVal.Value = -6;
	speedVal.Parent = effects;

	const jumpVal = new Instance("IntValue");
	jumpVal.Name = "Jump";
	jumpVal.Value = -9999999;
	jumpVal.Parent = effects;

	if (!last) {
		let defaultDur = 0.45;
		for (const v of effects.GetChildren()) {
			if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
		}
		task.delay(defaultDur, () => {
			if (attackingVal?.IsDescendantOf(game as any)) attackingVal.Destroy();
		});
		task.delay(defaultDur + 0.15, () => {
			if (speedVal?.IsDescendantOf(game)) speedVal.Destroy();
		});
		task.delay(defaultDur + 0.15, () => {
			if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy();
		});
	} else {
		speedVal.Value = -600000;
		task.delay(1, () => {
			if (attackingVal?.IsDescendantOf(game)) attackingVal.Destroy();
		});
		task.delay(1, () => {
			if (speedVal?.IsDescendantOf(game)) speedVal.Destroy();
		});
		task.delay(1, () => {
			if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy();
		});
	}

	task.wait(0.2);

	if (effects.FindFirstChild("Stunned")) return;

	// Swing sound
	const swingTemplate3 = (character.FindFirstChild("Torso") as unknown as BasePart)?.FindFirstChild("Swing");
	if (swingTemplate3) {
		const s = (swingTemplate3 as Sound).Clone();
		s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
		task.delay(5, () => {
			if (s?.IsDescendantOf(game)) s.Destroy();
		});
		(s as Sound).Pitch = math.random(10, 12) / 10;
		(s as Sound).Playing = true;
	}

	let groundAttackingConn: RBXScriptConnection | undefined;
	const TaggedChars = new Map<Model, boolean>();

	task.spawn(() => {
		task.wait(0.2);
		groundAttackingConn?.Disconnect();
	});

	groundAttackingConn = RunService.Heartbeat.Connect(() => {
		if (effects.FindFirstChild("Stunned")) return;

		const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
		const HitChars = attackService.hitBox(character, charRoot.CFrame.mul(new CFrame(0, 0, -4)), 3.5);

		if (HitChars.size() <= 0) return;

		for (const v of HitChars) {
			if (!TaggedChars.get(v)) {
				TaggedChars.set(v, true);

				const behindd = attackService.getBehind(character, v);

				const bvel = new Instance("BodyVelocity");
				bvel.MaxForce = new Vector3(100000, 0, 100000);

				let cust: string | undefined;

				if (last) {
					bvel.Velocity = charRoot.CFrame.LookVector.mul(85);
					cust = "Fling";
				} else {
					bvel.Velocity = charRoot.CFrame.LookVector.mul(15);
				}

				if (!last) {
					const c = bvel.Clone();
					c.Parent = charRoot;
					task.delay(0.1, () => {
						if (c?.IsDescendantOf(game)) c.Destroy();
					});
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
					distort: true,
				};

				damageService.damage(character, v as Model, packet as unknown as DamagePacket);

				if (!last) {
					task.spawn(() => {
						task.wait(0.2);
						if (!v.FindFirstChild("Effects")) return;
						const vEffects = v.FindFirstChild("Effects") as Folder;
						const trueblock = new Instance("BoolValue");
						trueblock.Name = "TrueBlock";
						trueblock.Parent = vEffects;
						task.delay(0.2, () => {
							if (trueblock?.IsDescendantOf(game)) trueblock.Destroy();
						});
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
