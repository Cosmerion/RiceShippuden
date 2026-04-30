import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import { debrisAddItem, getCharacter } from "server/combat/CombatUtil";




export function light(playerOrCharacter: Player | Model, damageService: any, attackService: any) {
	let character: any;
	let inAir = false;

	if (playerOrCharacter.IsA("Player")) {
		character = playerOrCharacter.Character;
	}

	const humanoid = character.Humanoid;
	const effects = (character.FindFirstChild("Effects") as Folder);

	if (!(shared as any).CanAttack(character)) { return; }
	if ((humanoid.GetState() == Enum.HumanoidStateType.Freefall || humanoid.GetState() == Enum.HumanoidStateType.Jumping) || effects.FindFirstChild("ForceAir")) {
		inAir = true;
	}

	// counter dat bithc
	// ------------------------
	if ((inAir || effects.FindFirstChild("ForceAir")) && !effects.FindFirstChild("AirCDL") && !effects.FindFirstChild("AirCombo") && !effects.FindFirstChild("NoAir")) {
		const airCDVal = new Instance("Folder");
		airCDVal.Name = "AirCDL";
		airCDVal.Parent = effects;
		debrisAddItem(airCDVal, 2);

		const anim = humanoid.LoadAnimation((character.FindFirstChild("Anims") as Folder).FindFirstChild("Aircounter") as Animation);
		anim.Play();
		const bvel = new Instance("BodyVelocity", (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart));
		bvel.MaxForce = new Vector3(10000, 10000, 10000);
		bvel.Velocity = new Vector3(0, 0, 0);

		debrisAddItem(bvel, 0.3);

		const attackingVal = new Instance("BoolValue", effects);
		attackingVal.Name = "Attacking";
		debrisAddItem(attackingVal, 0.8);

		task.wait(0.1);

		const s = (script as any).Swing.Clone() as Sound;
		s.Parent = character.Torso;
		task.delay(5, () => s.Destroy());
		const rand = math.random(10, 12) / 10;
		s.Pitch = rand;
		s.Playing = true;

		const speed = new Instance("IntValue", effects);
		speed.Name = "Speed";
		speed.Value = -99999;
		debrisAddItem(speed, 0.2);

		const jump = new Instance("IntValue", effects);
		jump.Name = "Jump";
		jump.Value = -9999999;
		debrisAddItem(jump, 0.2);

		let hitted = false;
		let attackingConn: RBXScriptConnection | undefined;
		task.spawn(() => {
			task.wait(0.2);
			if (attackingConn) { attackingConn.Disconnect(); }
		});

		attackingConn = RunService.Heartbeat.Connect(() => {

			if (effects.FindFirstChild("Stunned")) { return; }

			for (const v of ((Workspace.FindFirstChild("Alive") as Folder).GetChildren()) as any[]) {
				if (v.FindFirstChild("Humanoid") && v !== character && v.FindFirstChild("HumanoidRootPart")) {

					const mag = ((v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position.sub((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position)).Magnitude;

					if (mag < 18 && !hitted && ((v.FindFirstChild("Humanoid") as Humanoid).GetState() == Enum.HumanoidStateType.Freefall || (v.FindFirstChild("Humanoid") as Humanoid).GetState() == Enum.HumanoidStateType.Jumping)) {
						if ((v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) { /* print("retardesd") */ return; }
						if ((v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position.Y < (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position.Y) { return; }

						hitted = true;

						const ray = new Ray((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position, new CFrame((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position, (v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position).LookVector.mul(25));
						const [hit, position] = (Workspace as unknown as { FindPartOnRay(r: Ray, i: Instance): LuaTuple<[BasePart, Vector3]> }).FindPartOnRay(ray, character);

						if (!hit) { return; }

						const ifram = new Instance("BoolValue", (character.FindFirstChild("Effects") as Folder));
						ifram.Name = "SuperArmor";
						debrisAddItem(ifram, 0.1);

						const tweenInfo = new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);

						(character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Anchored = true;
						// character.Humanoid.AutoRotate = false

						const tweenPart = (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart);
						// local x,y,z = new CFrame(hrp.Position, enemy.HumanoidRootPart.Position):ToEulerAnglesXYZ()
						const tween = TweenService.Create(tweenPart, tweenInfo, { CFrame: new CFrame(position) /* .mul(CFrame.Angles(x,y,z)) */ });
						tween.Play();

						tween.Completed.Connect(() => {
							(character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Anchored = false;
							// character.Humanoid.AutoRotate = true
						});

						let doBleed = false;
						if (effects.FindFirstChild("UpgradedBoneGuard")) {
							doBleed = true;
						}
						// (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame = new CFrame(position)

						const bvel = new Instance("BodyVelocity");
						bvel.MaxForce = new Vector3(100000, 100000, 100000);
						bvel.Velocity = new CFrame((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position, (v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position).LookVector.mul(50);

						let stunn = 1;
						if ((v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) {
							// print("nice try")
							stunn = 0;
						}

						const packet = {
							element: "Tai",
							typee: "Blunt",
							damage: 5,
							stun: stunn,
							speed: -9999,
							knockback: bvel,
							knockbackduration: 0.1,
							blockable: false,
							blockbreak: false,
							ragdoll: false,
							behind: false,
							customanim: "Fling",
							boosttai: true,
							speedset: 0,
							bleed: doBleed,
						};

						damageService.damage(character, v as Model, packet as unknown as DamagePacket);

					}

				}
			}

		});

		return;
	}

	const hit = (effects.FindFirstChild("Hit") as IntValue);

	// in the airr yeah
	// -------------------------------------------------------
	if (inAir && effects.FindFirstChild("AirCombo")) {

		const NODASH = new Instance("BoolValue", effects);
		NODASH.Name = "NoDash";
		debrisAddItem(NODASH, 0.2);

		const val = new Instance("BoolValue", effects);
		val.Name = "AirCombo";
		debrisAddItem(val, 1.5);

		const NO = new Instance("BoolValue", (character.FindFirstChild("Effects") as Folder));
		NO.Name = "NoAir";
		debrisAddItem(NO, 1.5);

		const anim = humanoid.LoadAnimation((character.FindFirstChild("Anims") as Folder).FindFirstChild("Air" + (effects.FindFirstChild("Hit") as IntValue).Value) as Animation);
		anim.Play();

		let last = false;
		let first = false;

		if ((effects.FindFirstChild("Hit") as IntValue).Value === 0) {
			first = true;
		}

		if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
			(effects.FindFirstChild("Hit") as IntValue).Value = (effects.FindFirstChild("Hit") as IntValue).Value + 1;
		} else {
			(effects.FindFirstChild("Hit") as IntValue).Value = 0;
			last = true;
			// print("last")
		}

		const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value;

		task.spawn(() => {
			task.wait(1.5);
			if (effects.FindFirstChild("RisingWind")) {
				while (effects.FindFirstChild("RisingWind")) { effects.ChildRemoved.Wait(); }
			}
			if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit) {
				(effects.FindFirstChild("Hit") as IntValue).Value = 0;
			}
		});

		const attackingVal2 = new Instance("BoolValue", effects);
		attackingVal2.Name = "Attacking";

		const speed = new Instance("IntValue", effects);
		speed.Name = "Speed";
		speed.Value = -6;

		const jump = new Instance("IntValue", effects);
		jump.Name = "Jump";
		jump.Value = -9999999;

		if (!last) {
			let defaultDur = 0.4;
			for (const v of (effects.GetChildren()) as any[]) {
				if (v.Name === "ComboBoost") {
					defaultDur = defaultDur - v.Value;
				}
			}
			debrisAddItem(attackingVal2, defaultDur);
			debrisAddItem(speed, defaultDur + 0.15);
			debrisAddItem(jump, defaultDur + 0.15);
		} else {
			const normalduration = 1;

			speed.Value = -600000;
			debrisAddItem(attackingVal2, normalduration);
			debrisAddItem(speed, normalduration);
			debrisAddItem(jump, normalduration);
		}

		let enemy: any;
		let enemyroot: any;
		let attackingConn2: RBXScriptConnection | undefined;
		const range = 5.5;
		let locked = false;

		task.wait(0.15);

		const s = (script as any).Swing.Clone() as Sound;
		s.Parent = character.Torso;
		task.delay(5, () => s.Destroy());
		const rand = math.random(10, 12) / 10;
		s.Pitch = rand;
		s.Playing = true;

		let hitsomeone = false;
		task.spawn(() => {
			task.wait(0.1);
			if (attackingConn2) { attackingConn2.Disconnect(); }
			// idiot missed put this here so nikka cänt späm it
			if (!hitsomeone) {
				const s = new Instance("BoolValue", effects);
				s.Name = "Stunned";
				debrisAddItem(s, 0.65);
			}
		});

		attackingConn2 = RunService.Heartbeat.Connect(() => {
			for (const v of ((Workspace.FindFirstChild("Alive") as Folder).GetChildren()) as any[]) {
				if (v.FindFirstChild("Humanoid") && v !== character && v.FindFirstChild("HumanoidRootPart")) {
					const mag = (((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position.add((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame.LookVector.mul(range).div(2))).sub((v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position)).Magnitude;
					if (mag <= range) {
						if (!locked) {
							if (!(v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) { return; }
							locked = true;
							enemy = v;
							enemyroot = (v.FindFirstChild("HumanoidRootPart") as unknown as BasePart);

							hitsomeone = true;

							const bug = new Instance("BoolValue", (character.FindFirstChild("Effects") as Folder));
							bug.Name = "ForceAir";
							debrisAddItem(bug, 0.75);

							const ku = new Instance("BoolValue", enemy?.FindFirstChild("Effects" as any));
							ku.Name = "KnockedUp";
							debrisAddItem(ku, 1.5);

							const NO = new Instance("BoolValue", enemy?.FindFirstChild("Effects"));
							NO.Name = "NoAir";
							debrisAddItem(NO, 1.5);

							const behindd = false;

							let cust: string | undefined = undefined;
							if (last) {
								cust = "Fling";
							}

							task.spawn(() => {
								if (!first) { return; }
								enemy.HumanoidRootPart.CFrame = (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
								task.wait(0.1);
								if (!last) {
									enemy.HumanoidRootPart.CFrame = (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
								}
							});

							for (const v of ((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).GetChildren()) as any[]) {
								if (v.IsA("BodyVelocity") && v.Name !== "AirComboVel") {
									// print(v.Name)
									v.Destroy();
								}
							}
							for (const v of (enemyroot.GetChildren()) as any[]) {
								if (v.IsA("BodyVelocity") && v.Name !== "AirComboVel") {
									v.Destroy();
								}
							}

							let bv1: BodyVelocity | undefined;
							if (!(character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).FindFirstChild("AirComboVel")) {
								const newBv1 = (script as any).AirComboVel.Clone() as BodyVelocity;
								(newBv1.FindFirstChild("Time") as NumberValue).Value = 0.8;
								(newBv1 as any).Script.Disabled = false;
								newBv1.Parent = (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart);
								bv1 = newBv1;
							} else {
								bv1 = (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).FindFirstChild("AirComboVel") as unknown as BodyVelocity;
								(bv1.FindFirstChild("Time") as NumberValue).Value = 0.8;
							}

							let bv2: BodyVelocity | undefined;
							if (!enemyroot.FindFirstChild("AirComboVel")) {
								const newBv2 = (script as any).AirComboVel.Clone() as BodyVelocity;
								(newBv2.FindFirstChild("Time") as NumberValue).Value = 0.8;
								(newBv2 as any).Script.Disabled = false;
								newBv2.Parent = enemyroot;
								bv2 = newBv2;

								if (last) {
									const check = new CFrame((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position, enemyroot.Position).LookVector.mul(15);
									task.delay(0.1, () => bv2!.Destroy());
									bv2.Velocity = check.mul(5);
								}
							} else {
								bv2 = enemyroot.FindFirstChild("AirComboVel") as unknown as BodyVelocity;
								(bv2.FindFirstChild("Time") as NumberValue).Value = 0.8;
							}

							const check = new CFrame((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position, enemyroot.Position).LookVector.mul(15);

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
										bv2!.Destroy();
									}
								});
							}

							if (effects.FindFirstChild("Stunned")) {
								return;
							}

							let doBleed = false;
							if (effects.FindFirstChild("UpgradedBoneGuard")) {
								doBleed = true;
							}
							const packet = {
								element: "Tai",
								typee: "Blunt",
								damage: 4,
								stun: 0.8,
								speed: -7,
								knockback: undefined as unknown as BodyVelocity,
								knockbackduration: 0,
								blockable: true,
								blockbreak: false,
								ragdoll: false,
								behind: behindd,
								customanim: cust,
								boosttai: true,
								speedset: 6,
								bleed: doBleed,
							};

							damageService.damage(character, v as Model, packet as unknown as DamagePacket);

						}
					}
				}
			}
		});
		return;
	}

	// normal combo
	// ----------------------------------------------------------------------

	// OOOOOOOOOH AAAH I SUCK AT THE GAME
	function FindNearest(position: Vector3): LuaTuple<[unknown, boolean]> {
		let noTP = false;
		let lowest = math.huge; // infinity
		let NearestPlayer: unknown = undefined;
		for (const v of ((Workspace.FindFirstChild("Alive") as Folder).GetChildren()) as any[]) {
			if (v && v !== character && v.FindFirstChild("HumanoidRootPart")) {
				const distance = ((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position.sub((v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position)).Magnitude;
				if (distance < lowest && distance < 15) {
					lowest = distance;
					NearestPlayer = v;
					if (distance < 4) {
						noTP = true;
					}
				}
			}
		}
		return $tuple(NearestPlayer, noTP);
	}

	if (effects.FindFirstChild("LOCK")) {
		const [nearest, noTP] = FindNearest((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position);
		if (nearest && !noTP) {
			const nearestAny = nearest as any;
			const ray = new Ray((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position, new CFrame((character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position, nearestAny.HumanoidRootPart.Position).LookVector.mul(35));
			const [hitPart, position] = (Workspace as unknown as { FindPartOnRay(r: Ray, i: Instance): LuaTuple<[BasePart, Vector3]> }).FindPartOnRay(ray, character);
			if (hitPart) {
				const assetsFolder = ServerStorage.FindFirstChild("Assets") as Folder;
				const p = (assetsFolder.FindFirstChild("Tele") as Instance | undefined)?.Clone() as any;
				p.Parent = Workspace;
				p.CFrame = (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame;
				p.Gate.Playing = true;
				task.spawn(() => {
					task.wait(0.1);
					p.Shunpo.Enabled = false;
					task.wait(1);
					p.Destroy();
				});
				(character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame = new CFrame(position);
			}
		}
	}

	const noair = new Instance("BoolValue", effects);
	noair.Name = "NoAir";
	debrisAddItem(noair, 0.55);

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
		if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit) {
			(effects.FindFirstChild("Hit") as IntValue).Value = 0;
		}
	});

	const attacking = new Instance("BoolValue", effects);
	attacking.Name = "Attacking";

	const speed = new Instance("IntValue", effects);
	speed.Name = "Speed";
	speed.Value = -6;

	const jump = new Instance("IntValue", effects);
	jump.Name = "Jump";
	jump.Value = -9999999;

	if (!last) {
		let defaultDur = 0.4;
		for (const v of (effects.GetChildren()) as any[]) {
			if (v.Name === "ComboBoost") {
				defaultDur = defaultDur - v.Value;
			}
		}
		debrisAddItem(attacking, defaultDur);
		debrisAddItem(speed, defaultDur + 0.15);
		debrisAddItem(jump, defaultDur + 0.15);
	} else {
		const normalduration = 1;

		speed.Value = -600000;
		debrisAddItem(attacking, normalduration);
		debrisAddItem(speed, normalduration);
		debrisAddItem(jump, normalduration);
	}

	task.wait(0.2);

	if (effects.FindFirstChild("Stunned")) { return; }

	const s = (script as any).Swing.Clone() as Sound;
	s.Parent = character.Torso;
	task.delay(5, () => s.Destroy());
	const rand = math.random(10, 12) / 10;
	s.Pitch = rand;
	s.Playing = true;

	let attackingConn3: RBXScriptConnection | undefined;
	const TaggedChars: Map<unknown, boolean> = new Map();

	task.spawn(() => {
		task.wait(0.2);
		if (attackingConn3) { attackingConn3.Disconnect(); }
	});

	attackingConn3 = RunService.Heartbeat.Connect(() => {

		const range = 3.25;

		if (effects.FindFirstChild("Stunned")) { return; }

		const HitChars = attackService.hitBox(character, (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame.mul(new CFrame(0, 0, -3)), range);

		if (HitChars.size() <= 0) { return; }

		for (const v of (HitChars) as any[]) {

			if (!TaggedChars.get(v)) {

				TaggedChars.set(v, true);

				const bvel = new Instance("BodyVelocity");
				bvel.MaxForce = new Vector3(100000, 0, 100000);

				let cust: string | undefined = undefined;
				let knockOffBack: boolean | undefined = undefined;

				if (last) {
					bvel.Velocity = (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame.LookVector.mul(85);
					cust = "Fling";
					knockOffBack = true;
				} else {
					bvel.Velocity = (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame.LookVector.mul(15);
				}

				if (!last) {
					const c = bvel.Clone();
					c.Parent = (character.FindFirstChild("HumanoidRootPart") as unknown as BasePart);
					task.delay(0.1, () => c.Destroy());
				}

				let bb = false;
				const gatesVal = effects.FindFirstChild("Gates") as BoolValue | undefined;
				if (gatesVal !== undefined) {
					const gate = (gatesVal as any).Value;
					if (gate === 7 && last) {
						bb = true;
					}
					if (gate === 8) {
						bb = true;
					}
				}

				const packet = {
					element: "Tai",
					typee: "Blunt",
					damage: 4,
					stun: 0.6,
					speed: -7,
					knockback: bvel,
					knockbackduration: 0.1,
					blockable: true,
					blockbreak: bb,
					ragdoll: false,
					behind: false,
					customanim: cust,
					boosttai: true,
					speedset: 6,
					stopcarry: knockOffBack,
				};

				damageService.damage(character, v as Model, packet as unknown as DamagePacket);

				const blocktime = 0.2;
				if (!last) {
					task.spawn(() => {
						task.wait(0.2);
						if (!v.FindFirstChild("Effects")) { return; }
						const trueblock = new Instance("BoolValue", (v.FindFirstChild("Effects") as Folder));
						trueblock.Name = "TrueBlock";
						debrisAddItem(trueblock, blocktime);
						let e: RBXScriptConnection;
						e = (v.FindFirstChild("Effects") as Folder).ChildAdded.Connect((c) => {
							if (c.Name === "Stunned") {
								// print("Removed trueblock cause new stun :D")
								trueblock.Destroy();
								e.Disconnect();
							}
						});
						task.wait(.2);
						e.Disconnect();
					});
				}
			}
		}
	});
}
