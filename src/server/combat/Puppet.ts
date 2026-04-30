import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "../services/DamageService";
import { AttackService } from "../services/AttackService";
import {
    debrisAddItem,
} from "server/combat/CombatUtil";

// ─── light ──────────────────────────────────────────────────────────────────

export function light(
	player: Player,
	damageService: DamageService,
	attackService: AttackService,
): void {
	const playerOrCharacter: Player | Model = player;

	let character!: Model;
	let puppetMaster: Model | undefined;
	let inAir = false;

	if ((playerOrCharacter as Instance).IsA("Player")) {
		character = (playerOrCharacter as Player).Character!;
		if (character.FindFirstChild("Owner")) {
			const ownerVal = character.FindFirstChild("Owner") as ObjectValue;
			if (ownerVal.Value !== undefined) {
				puppetMaster = game
					.GetService("Players")
					.FindFirstChild((ownerVal.Value as Player).Name) as Player | undefined;
				if (puppetMaster !== undefined) {
					puppetMaster = (puppetMaster as unknown as Player).Character as unknown as Model;
				}
			} else {
				ownerVal.Destroy();
			}
		}
	} else {
		character = playerOrCharacter as unknown as unknown as Model;
		if (character.Name === "PuppetModel") {
			const ownerVal = character.FindFirstChild("Owner") as StringValue;
			const pm = Players.FindFirstChild(ownerVal.Value) as Player | undefined;
			if (pm) puppetMaster = pm.Character as unknown as Model;
		}
	}

	const humanoid = character.FindFirstChildOfClass("Humanoid")!;
	const effects = character.FindFirstChild("Effects") as Folder;
	const localPlayer = Players.GetPlayerFromCharacter(character);

	if (
		effects.FindFirstChild("Executable") ||
		effects.FindFirstChild("Ragdolled") ||
		effects.FindFirstChild("Carried")
	) {
		return;
	}

	if (!(true /* TODO: shared.CanAttack */)) return;

	if (
		(!puppetMaster &&
			(humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
				humanoid.GetState() === Enum.HumanoidStateType.Jumping)) ||
		effects.FindFirstChild("ForceAir")
	) {
		inAir = true;
	}

	if (puppetMaster) {
		const pmEffects = puppetMaster.FindFirstChild("Effects") as Folder;
		if (pmEffects.FindFirstChild("AirCombo")) {
			const airCDVal = new Instance("Folder");
			airCDVal.Name = "AirCombo";
			airCDVal.Parent = effects;
			debrisAddItem(airCDVal, 1.5);

			const forceAirVal = new Instance("Folder");
			forceAirVal.Name = "ForceAir";
			forceAirVal.Parent = effects;
			debrisAddItem(forceAirVal, 1.5);
		}
		const pmHumanoid = puppetMaster.FindFirstChildOfClass("Humanoid")!;
		if (
			pmHumanoid.GetState() === Enum.HumanoidStateType.Freefall ||
			pmHumanoid.GetState() === Enum.HumanoidStateType.Jumping ||
			pmEffects.FindFirstChild("ForceAir")
		) {
			inAir = true;
		}
	}

	// ── air counter ──────────────────────────────────────────────────────────
	if (
		(inAir || effects.FindFirstChild("ForceAir")) &&
		!effects.FindFirstChild("AirCDL") &&
		!effects.FindFirstChild("AirCombo") &&
		!effects.FindFirstChild("NoAir")
	) {
		const airCDVal = new Instance("Folder");
		airCDVal.Name = "AirCDL";
		airCDVal.Parent = effects;
		debrisAddItem(airCDVal, 2);

		const anims = character.FindFirstChild("Anims") as Folder;
		humanoid.LoadAnimation(anims.FindFirstChild("Aircounter") as Animation).Play();

		const bvel = new Instance("BodyVelocity");
		bvel.MaxForce = new Vector3(10000, 10000, 10000);
		bvel.Velocity = new Vector3(0, 0, 0);
		bvel.Parent = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
		debrisAddItem(bvel, 0.3);

		const attackingVal = new Instance("BoolValue");
		attackingVal.Name = "Attacking";
		attackingVal.Parent = effects;
		debrisAddItem(attackingVal, 0.8);

		task.wait(0.1);

		const torso = character.FindFirstChild("Torso") as unknown as BasePart;
		const s = (script as Script & { Swing: Sound }).Swing.Clone();
		s.Parent = torso;
		debrisAddItem(s, 5);
		s.Pitch = math.random(10, 12) / 10;
		s.Playing = true;

		const speedVal = new Instance("IntValue");
		speedVal.Name = "Speed";
		speedVal.Value = -99999;
		speedVal.Parent = effects;
		debrisAddItem(speedVal, 0.2);

		const jumpVal = new Instance("IntValue");
		jumpVal.Name = "Jump";
		jumpVal.Value = -9999999;
		jumpVal.Parent = effects;
		debrisAddItem(jumpVal, 0.2);

		let hitted = false;
		var attackingConn: RBXScriptConnection | undefined;

		task.spawn(() => {
			task.wait(0.2);
			attackingConn?.Disconnect();
		});

		attackingConn = RunService.Heartbeat.Connect(() => {
			if (effects.FindFirstChild("Stunned")) return;

			const alive = Workspace.FindFirstChild("Alive") as Folder;
			for (const v of alive.GetChildren()) {
				let puppetChar: Model | undefined;
				if (puppetMaster) puppetChar = puppetMaster;
				const vModel = v as unknown as Model;
				if (
					vModel.FindFirstChild("Humanoid") &&
					vModel !== character &&
					vModel !== puppetChar &&
					vModel.FindFirstChild("HumanoidRootPart")
				) {
					const vRoot = vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const mag = vRoot.Position.sub(charRoot.Position).Magnitude;

					if (mag < 18 && !hitted) {
						const vHumanoid = vModel.FindFirstChildOfClass("Humanoid")!;
						if (
							vHumanoid.GetState() === Enum.HumanoidStateType.Freefall ||
							vHumanoid.GetState() === Enum.HumanoidStateType.Jumping
						) {
							const vEffects = vModel.FindFirstChild("Effects") as Folder;
							if (vEffects.FindFirstChild("KnockedUp")) return;

							hitted = true;

							const ray = new Ray(
								charRoot.Position,
								new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(25),
							);
							const [hit, position] = Workspace.FindPartOnRay(ray, character);
							if (!hit) return;

							const ifram = new Instance("BoolValue");
							ifram.Name = "SuperArmor";
							ifram.Parent = effects;
							debrisAddItem(ifram, 0.1);

							const tweenInfo = new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);

							charRoot.Anchored = true;

							let tweenPart: BasePart = charRoot;
							if (puppetMaster) {
								tweenPart = puppetMaster.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
							}

							const tween = TweenService.Create(tweenPart as any, tweenInfo as unknown as TweenInfo, {
								CFrame: new CFrame(position as any),
							});
							tween.Play();
							tween.Completed.Connect(() => {
								charRoot.Anchored = false;
							});

							const kbvel = new Instance("BodyVelocity");
							kbvel.MaxForce = new Vector3(100000, 100000, 100000);
							kbvel.Velocity = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(50);

							let stunn = 1;
							if (vEffects.FindFirstChild("KnockedUp")) stunn = 0;

							const packet = {
								element: "Tai",
								typee: "Blunt",
								damage: 10,
								stun: stunn,
								speed: -9999,
								knockback: kbvel,
								knockbackduration: 0.15,
								blockable: false,
								blockbreak: false,
								ragdoll: false,
								behind: false,
								customanim: "Fling",
								boosttai: true,
								speedset: 0,
							};

							damageService.damage(character, vModel as Model, packet as unknown as DamagePacket);

							const stats3 = game
								.GetService("ServerStorage")
								.FindFirstChild("PlayerData")
								?.FindFirstChild(vModel.Name) as Folder | undefined;
							if (stats3) {
								const clan = (stats3.FindFirstChild("Clan") as StringValue).Value;
								if (clan === "Yotsuki" as string && clan === "Rai" as string) {
									(stats3.FindFirstChild("Black") as IntValue).Value += 1;
								}
							}
						}
					}
				}
			}
		});

		return;
	}

	// ── hit counter reference ────────────────────────────────────────────────
	let hit = effects.FindFirstChild("Hit") as IntValue;
	if (puppetMaster) {
		hit = (puppetMaster.FindFirstChild("Effects") as Folder).FindFirstChild("Hit") as IntValue;
	}

	// ── in-air air-combo ─────────────────────────────────────────────────────
	if (inAir && effects.FindFirstChild("AirCombo")) {
		const NODASH = new Instance("BoolValue");
		NODASH.Name = "NoDash";
		NODASH.Parent = effects;
		debrisAddItem(NODASH, 0.2);

		const airComboVal = new Instance("BoolValue");
		airComboVal.Name = "AirCombo";
		airComboVal.Parent = effects;
		debrisAddItem(airComboVal, 1.5);

		const NO = new Instance("BoolValue");
		NO.Name = "NoAir";
		NO.Parent = effects;
		debrisAddItem(NO, 1.5);

		const anims = character.FindFirstChild("Anims") as Folder;
		const anim = humanoid.LoadAnimation(
			anims.FindFirstChild(`Air${(effects.FindFirstChild("Hit") as IntValue).Value}`) as Animation,
		);
		anim.Play();

		let last = false;
		let first = false;
		if ((effects.FindFirstChild("Hit") as IntValue).Value === 0) first = true;

		if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
			(effects.FindFirstChild("Hit") as IntValue).Value += 1;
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
			let defaultDur = 0.4;
			for (const v of effects.GetChildren()) {
				if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
			}
			debrisAddItem(attackingVal, defaultDur);
			debrisAddItem(speedVal, defaultDur + 0.15);
			debrisAddItem(jumpVal, defaultDur + 0.15);
		} else {
			speedVal.Value = -600000;
			debrisAddItem(attackingVal, 1);
			debrisAddItem(speedVal, 1);
			debrisAddItem(jumpVal, 1);
		}

		let enemy: Model | undefined;
		let enemyroot: BasePart | undefined;
		let attackingConn2: RBXScriptConnection | undefined;
		let range = 7;
		let locked = false;

		task.wait(0.15);

		const torso = character.FindFirstChild("Torso") as unknown as BasePart;
		const s2 = (script as Script & { Swing: Sound }).Swing.Clone();
		s2.Parent = torso;
		debrisAddItem(s2, 5);
		s2.Pitch = math.random(10, 12) / 10;
		s2.Playing = true;

		let hitsomeone = false;
		task.spawn(() => {
			task.wait(0.1);
			attackingConn2?.Disconnect();
			if (!hitsomeone) {
				const stunVal = new Instance("BoolValue");
				stunVal.Name = "Stunned";
				stunVal.Parent = effects;
				debrisAddItem(stunVal, 0.65);
			}
		});

		const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

		attackingConn2 = RunService.Heartbeat.Connect(() => {
			const alive = Workspace.FindFirstChild("Alive") as Folder;
			for (const v of alive.GetChildren()) {
				const vModel = v as unknown as Model;
				if (
					vModel.FindFirstChild("Humanoid") &&
					vModel !== character &&
					vModel.FindFirstChild("HumanoidRootPart")
				) {
					const vRoot = vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const mag = charRoot.Position
						.add(charRoot.CFrame.LookVector.mul(range / 2))
						.sub(vRoot.Position).Magnitude;

					if (mag <= range && !locked) {
						const vEffects = vModel.FindFirstChild("Effects") as Folder;
						if (!vEffects.FindFirstChild("KnockedUp")) return;
						locked = true;
						enemy = vModel;
						enemyroot = vRoot;
						hitsomeone = true;

						const bug = new Instance("BoolValue");
						bug.Name = "ForceAir";
						bug.Parent = effects;
						debrisAddItem(bug, 0.75);

						const ku = new Instance("BoolValue");
						ku.Name = "KnockedUp";
						ku.Parent = vEffects;
						debrisAddItem(ku, 1.5);

						const noAirE = new Instance("BoolValue");
						noAirE.Name = "NoAir";
						noAirE.Parent = vEffects;
						debrisAddItem(noAirE, 1.5);

						const behindd = attackService.getBehind(character, vModel);
						const cust = last ? "Fling" : undefined;

						task.spawn(() => {
							if (!first) return;
							enemy!.FindFirstChild("HumanoidRootPart")!.CFrame =
								charRoot.CFrame.mul(new CFrame(0, 0, -4)).mul(
									CFrame.Angles(0, math.pi, 0),
								);
							task.wait(0.1);
							if (!last) {
								enemy!.FindFirstChild("HumanoidRootPart")!.CFrame =
									charRoot.CFrame.mul(new CFrame(0, 0, -4)).mul(
										CFrame.Angles(0, math.pi, 0),
									);
							}
						});

						for (const child of charRoot.GetChildren()) {
							if (child.IsA("BodyVelocity") && child.Name !== "AirComboVel")
								child.Destroy();
						}
						for (const child of enemyroot!.GetChildren()) {
							if (child.IsA("BodyVelocity") && child.Name !== "AirComboVel")
								child.Destroy();
						}

						let bv1: BodyVelocity | undefined;
						if (!charRoot.FindFirstChild("AirComboVel")) {
							const newBv1 = (
								script as Script & { AirComboVel: BodyVelocity }
							).AirComboVel.Clone();
							(newBv1.FindFirstChild("Time") as NumberValue).Value = 0.8;
							(newBv1.FindFirstChild("Script") as Script).Disabled = false;
							newBv1.Parent = charRoot;
							bv1 = newBv1;
						} else {
							bv1 = charRoot.FindFirstChild("AirComboVel") as BodyVelocity;
							(bv1.FindFirstChild("Time") as NumberValue).Value = 0.8;
						}

						let bv2: BodyVelocity | undefined;
						if (!enemyroot!.FindFirstChild("AirComboVel")) {
							const newBv2 = (
								script as Script & { AirComboVel: BodyVelocity }
							).AirComboVel.Clone();
							(newBv2.FindFirstChild("Time") as NumberValue).Value = 0.8;
							(newBv2.FindFirstChild("Script") as Script).Disabled = false;
							newBv2.Parent = enemyroot;
							if (last) {
								const check = new CFrame(charRoot.Position, enemyroot!.Position).LookVector.mul(15);
								debrisAddItem(newBv2, 0.1);
								newBv2.Velocity = check.mul(5);
							}
							bv2 = newBv2;
						} else {
							bv2 = enemyroot!.FindFirstChild("AirComboVel") as BodyVelocity;
							(bv2.FindFirstChild("Time") as NumberValue).Value = 0.8;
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
							typee: "Blunt",
							damage: 9,
							stun: 0.9,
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
						};

						damageService.damage(character, vModel as Model, packet as unknown as DamagePacket);

						const stats3 = game
							.GetService("ServerStorage")
							.FindFirstChild("PlayerData")
							?.FindFirstChild(vModel.Name) as Folder | undefined;
						if (stats3) {
							const clan = (stats3.FindFirstChild("Clan") as StringValue).Value;
							if (clan === "Yotsuki" as string && clan === "Rai" as string) {
								(stats3.FindFirstChild("Black") as IntValue).Value += 1;
							}
						}
					}
				}
			}
		});

		return;
	}

	// ── normal combo ─────────────────────────────────────────────────────────

	function findNearest(): [Model | undefined, boolean] {
		let noTP = false;
		let lowest = math.huge;
		let nearestPlayer: Model | undefined;
		const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
		const alive = Workspace.FindFirstChild("Alive") as Folder;
		for (const v of alive.GetChildren()) {
			const vModel = v as unknown as Model;
			if (vModel && vModel !== character && vModel.FindFirstChild("HumanoidRootPart")) {
				const vRoot = vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
				const distance = charRoot.Position.sub(vRoot.Position).Magnitude;
				if (distance < lowest && distance < 15) {
					lowest = distance;
					nearestPlayer = vModel;
					if (distance < 4) noTP = true;
				}
			}
		}
		return [nearestPlayer, noTP];
	}

	const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

	if (effects.FindFirstChild("LOCK")) {
		const [nearest, noTP] = findNearest();
		if (nearest && !noTP) {
			const nearRoot = nearest.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
			const ray = new Ray(
				charRoot.Position,
				new CFrame(charRoot.Position, nearRoot.Position).LookVector.mul(35),
			);
			const [hitPart, position] = Workspace.FindPartOnRay(ray, character);
			if (hitPart) {
				const assets = game.GetService("ServerStorage").FindFirstChild("Assets") as Folder;
				const p = (assets.FindFirstChild("Tele") as unknown as BasePart).Clone();
				p.Parent = Workspace;
				p.CFrame = charRoot.CFrame;
				(p.FindFirstChild("Gate") as Sound).Playing = true;
				task.spawn(() => {
					task.wait(0.1);
					(p.FindFirstChild("Shunpo") as ParticleEmitter).Enabled = false;
					task.wait(1);
					p.Destroy();
				});
				charRoot.CFrame = new CFrame(position);
			}
		}
	}

	const noair = new Instance("BoolValue");
	noair.Name = "NoAir";
	noair.Parent = effects;
	debrisAddItem(noair, 0.55);

	const anims = character.FindFirstChild("Anims") as Folder;
	const anim = humanoid.LoadAnimation(anims.FindFirstChild(`Hit${(effects.FindFirstChild("Hit") as IntValue).Value}`) as Animation);
	anim.Play();

	let last = false;
	if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
		(effects.FindFirstChild("Hit") as IntValue).Value += 1;
	} else {
		(effects.FindFirstChild("Hit") as IntValue).Value = 0;
		last = true;
	}

	const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value;
	task.spawn(() => {
		task.wait(1);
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
		let defaultDur = 0.4;
		for (const v of effects.GetChildren()) {
			if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
		}
		debrisAddItem(attackingVal, defaultDur);
		debrisAddItem(speedVal, defaultDur + 0.15);
		debrisAddItem(jumpVal, defaultDur + 0.15);
	} else {
		speedVal.Value = -600000;
		debrisAddItem(attackingVal, 1);
		debrisAddItem(speedVal, 1);
		debrisAddItem(jumpVal, 1);
	}

	task.wait(0.2);

	if (effects.FindFirstChild("Stunned")) return;

	const torso = character.FindFirstChild("Torso") as unknown as BasePart;
	const s = (script as Script & { Swing: Sound }).Swing.Clone();
	s.Parent = torso;
	debrisAddItem(s, 5);
	s.Pitch = math.random(10, 12) / 10;
	s.Playing = true;

	var attackingConn: RBXScriptConnection | undefined;
	const TaggedChars = new Map<Model, boolean>();

	task.spawn(() => {
		task.wait(0.2);
		attackingConn?.Disconnect();
	});

	attackingConn = RunService.Heartbeat.Connect(() => {
		if (effects.FindFirstChild("Stunned")) return;

		const HitChars = attackService.hitBox(
			character,
			charRoot.CFrame.mul(new CFrame(0, 0, -3)),
			3.25,
		) as unknown as Model[];

		if (HitChars.size() <= 0) return;

		for (const v of HitChars) {
			if (!TaggedChars.get(v)) {
				TaggedChars.set(v, true);

				const behindd = attackService.getBehind(character, v);
				const vEffects = v.FindFirstChild("Effects") as Folder;

				const bvel = new Instance("BodyVelocity");
				bvel.MaxForce = new Vector3(100000, 0, 100000);

				let cust: string | undefined;
				let knockOffBack = false;

				if (last) {
					bvel.Velocity = charRoot.CFrame.LookVector.mul(85);
					cust = "Fling";
					knockOffBack = true;
				} else {
					bvel.Velocity = charRoot.CFrame.LookVector.mul(15);
				}

				if (!last) {
					const c = bvel.Clone();
					c.Parent = charRoot;
					debrisAddItem(c, 0.1);
				}

				let bb = false;
				const gatesEffect = effects.FindFirstChild("Gates") as IntValue | undefined;
				if (gatesEffect) {
					const gate = gatesEffect.Value;
					if (gate === 7 && last) bb = true;
					if (gate === 8) bb = true;
				}

				const packet = {
					element: "Tai",
					typee: "Blunt",
					damage: 9.3,
					stun: 0.6,
					speed: -7,
					knockback: bvel,
					knockbackduration: 0.15,
					blockable: true,
					blockbreak: bb,
					ragdoll: false,
					behind: behindd,
					customanim: cust,
					boosttai: true,
					speedset: 6,
					stopcarry: knockOffBack,
				};

				damageService.damage(character, v as Model, packet as unknown as DamagePacket);

				const stats3 = game
					.GetService("ServerStorage")
					.FindFirstChild("PlayerData")
					?.FindFirstChild(v.Name) as Folder | undefined;
				if (stats3) {
					const clan = (stats3.FindFirstChild("Clan") as StringValue).Value;
					if (clan === "Yotsuki" as string && clan === "Rai" as string) {
						(stats3.FindFirstChild("Black") as IntValue).Value += 1;
					}
				}

				if (!last) {
					task.spawn(() => {
						task.wait(0.2);
						if (!v.FindFirstChild("Effects")) return;
						const trueblock = new Instance("BoolValue");
						trueblock.Name = "TrueBlock";
						trueblock.Parent = vEffects;
						debrisAddItem(trueblock, 0.2);
						let e: RBXScriptConnection | undefined;
						e = vEffects.ChildAdded.Connect((c) => {
							if (c.Name === "Stunned") {
								trueblock.Destroy();
								e?.Disconnect();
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

// ─── heavy ──────────────────────────────────────────────────────────────────

export function heavy(
	player: Player,
	damageService: DamageService,
	attackService: AttackService,
): void {
	const playerOrCharacter: Player | Model = player;

	let character!: Model;
	let puppetMaster: Model | undefined;
	let inAir = false;

	if ((playerOrCharacter as Instance).IsA("Player")) {
		character = (playerOrCharacter as Player).Character!;
		if (character.FindFirstChild("Owner")) {
			const ownerVal = character.FindFirstChild("Owner") as ObjectValue;
			if (ownerVal.Value !== undefined) {
				const pm = Players.FindFirstChild(
					(ownerVal.Value as Player).Name,
				) as Player | undefined;
				if (pm) puppetMaster = pm.Character as unknown as Model;
			} else {
				ownerVal.Destroy();
			}
		}
	} else {
		character = playerOrCharacter as unknown as unknown as Model;
		if (character.Name === "PuppetModel") {
			const ownerVal = character.FindFirstChild("Owner") as StringValue;
			const pm = Players.FindFirstChild(ownerVal.Value) as Player | undefined;
			if (pm) puppetMaster = pm.Character as unknown as Model;
		}
	}

	const humanoid = character.FindFirstChildOfClass("Humanoid")!;
	const effects = character.FindFirstChild("Effects") as Folder;

	if (effects.FindFirstChild("Executable") || effects.FindFirstChild("Ragdolled")) return;
	if (!(true /* TODO: shared.CanAttack */)) return;

	if (
		humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
		humanoid.GetState() === Enum.HumanoidStateType.Jumping
	) {
		inAir = true;
	}

	if (puppetMaster) {
		const pmEffects = puppetMaster.FindFirstChild("Effects") as Folder;
		if (pmEffects.FindFirstChild("AirCombo")) {
			const airCDVal = new Instance("Folder");
			airCDVal.Name = "AirCombo";
			airCDVal.Parent = effects;
			debrisAddItem(airCDVal, 1.5);

			const forceAirVal = new Instance("Folder");
			forceAirVal.Name = "ForceAir";
			forceAirVal.Parent = effects;
			debrisAddItem(forceAirVal, 1.5);
		}
		const pmHumanoid = puppetMaster.FindFirstChildOfClass("Humanoid")!;
		if (
			pmHumanoid.GetState() === Enum.HumanoidStateType.Freefall ||
			pmHumanoid.GetState() === Enum.HumanoidStateType.Jumping ||
			pmEffects.FindFirstChild("ForceAir")
		) {
			inAir = true;
		}
	}

	const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
	const torso = character.FindFirstChild("Torso") as unknown as BasePart;
	const anims = character.FindFirstChild("Anims") as Folder;

	// ── air M2 ───────────────────────────────────────────────────────────────
	if (
		(inAir || effects.FindFirstChild("ForceAir")) &&
		!effects.FindFirstChild("AirCombo") &&
		!effects.FindFirstChild("AirCDH") &&
		!effects.FindFirstChild("NoAir") &&
		!effects.FindFirstChild("NoAirM2")
	) {
		const airCDH = new Instance("Folder");
		airCDH.Name = "AirCDH";
		airCDH.Parent = effects;
		debrisAddItem(airCDH, 3);

		humanoid.LoadAnimation(anims.FindFirstChild("Blockbreak") as Animation).Play();

		const assets = game.GetService("ServerStorage").FindFirstChild("Assets") as Folder;
		for (const v of character.GetChildren()) {
			const bp = v as unknown as BasePart;
			if (
				bp.IsA("BasePart") &&
				(bp.Name.match("Arm") || bp.Name.match("Leg"))
			) {
				const trail = (assets.FindFirstChild("TrailPart") as unknown as BasePart).Clone();
				trail.Parent = bp;

				const weld = new Instance("Weld");
				weld.Parent = trail;
				weld.Part0 = trail as unknown as BasePart;
				weld.Part1 = bp;
				weld.C0 = new CFrame(0, 1, 0);

				task.spawn(() => {
					task.wait(0.8);
					(trail.FindFirstChild("Trail") as Trail).Enabled = false;
					task.wait(1);
					trail.Destroy();
				});
			}
		}

		const attackingVal = new Instance("BoolValue");
		attackingVal.Name = "Attacking";
		attackingVal.Parent = effects;

		const speedVal = new Instance("IntValue");
		speedVal.Name = "Speed";
		speedVal.Value = -99999;
		speedVal.Parent = effects;

		const jumpVal = new Instance("IntValue");
		jumpVal.Name = "Jump";
		jumpVal.Value = -9999999;
		jumpVal.Parent = effects;

		for (const v of charRoot.GetChildren()) {
			if (v.IsA("BodyVelocity")) v.Destroy();
		}

		let bvel: BodyVelocity | undefined = new Instance("BodyVelocity");
		bvel.MaxForce = new Vector3(10000, 10000, 10000);
		bvel.Velocity = new Vector3(0, 5, 0);
		bvel.Parent = charRoot;
		if (puppetMaster) {
			bvel.Parent = puppetMaster.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
		}
		debrisAddItem(bvel, 0.7);

		task.wait(0.1);

		const snd = (script as Script & { Sound: Sound }).Sound.Clone();
		snd.Parent = torso;
		snd.Playing = true;
		debrisAddItem(snd, 1);

		bvel.Velocity = charRoot.CFrame.LookVector.mul(15).add(new Vector3(0, -90, 0));

		debrisAddItem(speedVal, 0.9);
		debrisAddItem(jumpVal, 0.9);
		debrisAddItem(attackingVal, 0.9);

		var attackingConn: RBXScriptConnection | undefined;
		const TaggedChars = new Map<Model, boolean>();

		task.spawn(() => {
			task.wait(0.6);
			attackingConn?.Disconnect();
		});

		attackingConn = RunService.Heartbeat.Connect(() => {
			if (!character.FindFirstChild("HumanoidRootPart")) return;
			if (bvel) {
				bvel.Velocity = charRoot.CFrame.LookVector.mul(20).add(new Vector3(0, -80, 0));
			}
			if (
				humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
				humanoid.GetState() === Enum.HumanoidStateType.Jumping
			)
				return;

			bvel?.Destroy();
			bvel = undefined;
			if (effects.FindFirstChild("Stunned")) return;

			const HitChars = attackService.hitBox(
				character,
				charRoot.CFrame.mul(new CFrame(0, -2, -3)),
				3.5,
			) as unknown as Model[];

			if (HitChars.size() <= 0) return;

			for (const v of HitChars) {
				if (!TaggedChars.get(v)) {
					TaggedChars.set(v, true);

					const behindd = attackService.getBehind(character, v);
					const vEffects = v.FindFirstChild("Effects") as Folder;

					let knockback: BodyVelocity | undefined = new Instance("BodyVelocity");
					knockback.MaxForce = new Vector3(100000, 100000, 100000);
					knockback.Velocity = charRoot.CFrame.LookVector.mul(95);

					if (vEffects.FindFirstChild("Block")) knockback = undefined;

					const packet = {
						element: "Tai",
						typee: "Blunt",
						damage: 12,
						stun: 0.4,
						speed: -16,
						knockback: knockback,
						knockbackduration: 0.2,
						blockable: true,
						blockbreak: true,
						ragdoll: false,
						behind: behindd,
						boosttai: true,
						speedset: 0,
						customanim: "Fling",
						stopcarry: true,
					};

					damageService.damage(character, v as Model, packet as unknown as DamagePacket);
				}
			}
		});

		return;
	}

	// ── hit counter reference ────────────────────────────────────────────────
	let hit = effects.FindFirstChild("Hit") as IntValue;
	if (puppetMaster) {
		hit = (puppetMaster.FindFirstChild("Effects") as Folder).FindFirstChild("Hit") as IntValue;
	}

	// ── in-air heavy air combo ────────────────────────────────────────────────
	if ((inAir || effects.FindFirstChild("ForceAir")) && effects.FindFirstChild("AirCombo") && (effects.FindFirstChild("Hit") as IntValue).Value !== 0) {
		const airComboVal = new Instance("BoolValue");
		airComboVal.Name = "AirCombo";
		airComboVal.Parent = effects;
		debrisAddItem(airComboVal, 1.5);

		const NO = new Instance("BoolValue");
		NO.Name = "NoAir";
		NO.Parent = effects;
		debrisAddItem(NO, 1.5);

		const anim = humanoid.LoadAnimation(anims.FindFirstChild("AirHeavy") as Animation);
		anim.Play();

		let last = false;
		if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
			(effects.FindFirstChild("Hit") as IntValue).Value += 1;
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
			debrisAddItem(attackingVal, 1);
			debrisAddItem(speedVal, 1);
			debrisAddItem(jumpVal, 1);
		} else {
			speedVal.Value = -600000;
			debrisAddItem(attackingVal, 1);
			debrisAddItem(speedVal, 1);
			debrisAddItem(jumpVal, 1);
		}

		var attackingConn: RBXScriptConnection | undefined;
		let range = 6.5;
		let locked = false;

		task.wait(0.15);

		const swingSnd = (script as Script & { Swing: Sound }).Swing.Clone();
		swingSnd.Parent = torso;
		debrisAddItem(swingSnd, 5);
		swingSnd.Pitch = math.random(10, 12) / 10;
		swingSnd.Playing = true;

		let hitsomeone = false;
		task.spawn(() => {
			task.wait(0.1);
			attackingConn?.Disconnect();
			if (!hitsomeone) {
				const stunVal = new Instance("BoolValue");
				stunVal.Name = "Stunned";
				stunVal.Parent = effects;
				debrisAddItem(stunVal, 0.65);
			}
		});

		attackingConn = RunService.Heartbeat.Connect(() => {
			const alive = Workspace.FindFirstChild("Alive") as Folder;
			for (const v of alive.GetChildren()) {
				const vModel = v as unknown as Model;
				if (
					vModel.FindFirstChild("Humanoid") &&
					vModel !== character &&
					vModel.FindFirstChild("HumanoidRootPart")
				) {
					const vRoot = vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					const mag = charRoot.Position
						.add(charRoot.CFrame.LookVector.mul(range / 2))
						.sub(vRoot.Position).Magnitude;

					if (mag <= range && !locked) {
						const vEffects = vModel.FindFirstChild("Effects") as Folder;
						if (!vEffects.FindFirstChild("KnockedUp")) return;
						locked = true;
						hitsomeone = true;

						const behindd = attackService.getBehind(character, vModel);
						const cust = last ? "Fling" : undefined;

						for (const child of vRoot.GetChildren()) {
							if (child.IsA("BodyVelocity")) child.Destroy();
						}

						const bv = new Instance("BodyVelocity");
						bv.MaxForce = new Vector3(100000, 100000, 100000);
						bv.Velocity = charRoot.CFrame.LookVector.mul(90).add(new Vector3(0, -90, 0));

						task.spawn(() => {
							let ef: RBXScriptConnection | undefined;
							ef = RunService.Heartbeat.Connect(() => {
								if (bv && vModel.FindFirstChild("HumanoidRootPart")) {
									bv.Destroy();
									const ignore = [
										Workspace.FindFirstChild("Alive") as Instance,
										Workspace.FindFirstChild("Projectiles") as Instance,
									];
									const checkRay = new Ray(
										vRoot.Position,
										vRoot.CFrame.UpVector.mul(-5),
									);
									const [floorHit] = Workspace.FindPartOnRayWithIgnoreList(
										checkRay,
										ignore,
									);
									if (!floorHit) return;
									ef?.Disconnect();
									task.wait(0.15);
									const assets = game.GetService("ServerStorage").FindFirstChild("Assets") as Folder;
									if (floorHit.Name !== "Water") {
										const em = (assets.FindFirstChild("Boom") as ParticleEmitter).Clone();
										em.Parent = vRoot;
										em.Color = new ColorSequence(floorHit.Color);
										em.Emit(5);
										debrisAddItem(em, 3);

										const explSnd = (script as Script & { Explode: Sound }).Explode.Clone();
										explSnd.Parent = vModel.FindFirstChild("Head") as unknown as BasePart;
										explSnd.Playing = true;
										debrisAddItem(explSnd, 3);

										task.spawn(() => {
											for (let i = 0; i < 5; i++) {
												const debree = (assets.FindFirstChild("Debree") as unknown as BasePart).Clone();
												debree.Parent = Workspace;
												debree.CFrame = vRoot.CFrame.mul(new CFrame(0, 2, 0));
												debree.Material = floorHit.Material;
												debree.BrickColor = floorHit.BrickColor;
												debree.Velocity = new Vector3(
													math.random(-15, 15),
													60,
													math.random(-15, 15),
												);
												debree.RotVelocity = new Vector3(
													math.random(-5, 5),
													math.random(-5, 5),
													math.random(-5, 5),
												);
												debrisAddItem(debree, 4);
											}
										});
									} else {
										const em = (assets.FindFirstChild("Water") as ParticleEmitter).Clone();
										em.Parent = vRoot;
										em.Emit(8);
										debrisAddItem(em, 3);

										const splashSnd = (script as Script & { Splash: Sound }).Splash.Clone();
										splashSnd.Parent = vModel.FindFirstChild("Head") as unknown as BasePart;
										splashSnd.Playing = true;
										debrisAddItem(splashSnd, 3);
									}
								} else {
									ef?.Disconnect();
								}
							});
						});

						const packet = {
							element: "Tai",
							typee: "Blunt",
							damage: 9,
							stun: 0.8,
							speed: -7,
							knockback: bv,
							knockbackduration: 0.5,
							blockable: true,
							blockbreak: true,
							ragdoll: false,
							behind: behindd,
							customanim: cust,
							customsound: "Strong" as unknown as Sound,
							boosttai: true,
							speedset: 6,
						};

						damageService.damage(character, vModel as Model, packet as unknown as DamagePacket);
					}
				}
			}
		});

		return;
	}

	if (effects.FindFirstChild("AirCombo") && inAir) {
		print("Yes");
		return;
	}

	const localPlayer2 = Players.GetPlayerFromCharacter(character);
	if (
		humanoid.FloorMaterial === Enum.Material.Air &&
		!localPlayer2 &&
		!character.FindFirstChild("Owner")
	) {
		return;
	}

	// ── normal heavy combo ────────────────────────────────────────────────────
	const heavyAnim = humanoid.LoadAnimation(
		anims.FindFirstChild(`Heavy${(effects.FindFirstChild("Hit") as IntValue).Value}`) as Animation,
	);
	heavyAnim.Play();

	let last = false;
	if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
		(effects.FindFirstChild("Hit") as IntValue).Value += 1;
	} else {
		(effects.FindFirstChild("Hit") as IntValue).Value = 0;
		last = true;
	}

	const lastHit2 = (effects.FindFirstChild("Hit") as IntValue).Value;
	task.spawn(() => {
		task.wait(1.35);
		if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit2) (effects.FindFirstChild("Hit") as IntValue).Value = 0;
	});

	const attackingVal2 = new Instance("BoolValue");
	attackingVal2.Name = "Attacking";
	attackingVal2.Parent = effects;

	const speedVal2 = new Instance("IntValue");
	speedVal2.Name = "Speed";
	speedVal2.Value = -10;
	speedVal2.Parent = effects;

	const jumpVal2 = new Instance("IntValue");
	jumpVal2.Name = "Jump";
	jumpVal2.Value = -9999999;
	jumpVal2.Parent = effects;

	if (last) {
		const fuckOff = new Instance("BoolValue");
		fuckOff.Name = "NoAirM2";
		fuckOff.Parent = effects;
		debrisAddItem(fuckOff, 1.8);
	}

	if (!last) {
		let defaultDur = 0.6;
		for (const v of effects.GetChildren()) {
			if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
		}
		debrisAddItem(attackingVal2, defaultDur);
		debrisAddItem(speedVal2, defaultDur + 0.15);
		debrisAddItem(jumpVal2, defaultDur + 0.15);
	} else {
		speedVal2.Value = -600000;
		debrisAddItem(attackingVal2, 0.5);
		debrisAddItem(speedVal2, 0.5);
		debrisAddItem(jumpVal2, 0.5);
	}

	if (last) {
		task.wait(0.2);
	} else {
		task.wait(0.3);
	}

	if (effects.FindFirstChild("Stunned")) return;

	const swingFinal = (script as Script & { Swing: Sound }).Swing.Clone();
	swingFinal.Parent = torso;
	debrisAddItem(swingFinal, 5);
	swingFinal.Pitch = math.random(8, 10) / 10;
	swingFinal.Playing = true;

	let finalConn: RBXScriptConnection | undefined;
	const TaggedChars2 = new Map<Model, boolean>();

	task.spawn(() => {
		task.wait(0.2);
		finalConn?.Disconnect();
	});

	finalConn = RunService.Heartbeat.Connect(() => {
		if (effects.FindFirstChild("Stunned")) return;

		const HitChars = attackService.hitBox(
			character,
			charRoot.CFrame.mul(new CFrame(0, 0, -3)),
			3.25,
		) as unknown as Model[];

		if (HitChars.size() <= 0) return;

		for (const v of HitChars) {
			if (!TaggedChars2.get(v)) {
				TaggedChars2.set(v, true);

				const behindd = attackService.getBehind(character, v);
				const vEffects = v.FindFirstChild("Effects") as Folder;

				const bvel = new Instance("BodyVelocity");
				bvel.MaxForce = new Vector3(100000, 0, 100000);

				let cust: string | undefined;
				let timeed = 0.1;
				let stunnedd = 0.65;
				let animspeedd = 1;

				if (last) {
					const vBlock = vEffects.FindFirstChild("Block");
					if (!vBlock || behindd) {
						bvel.MaxForce = new Vector3(100000, 100000, 100000);
						bvel.Velocity = charRoot.CFrame.LookVector.mul(20).add(new Vector3(0, 15, 0));
						timeed = 1;
						stunnedd = 1.4;
						cust = "Fling";
						animspeedd = 0.25;

						const ku = new Instance("BoolValue");
						ku.Name = "KnockedUp";
						ku.Parent = vEffects;
						debrisAddItem(ku, 1.8);
					}
				} else {
					bvel.Velocity = charRoot.CFrame.LookVector.mul(15);
				}

				if (!last) {
					const c = bvel.Clone();
					c.Parent = charRoot;
					debrisAddItem(c, 0.1);
				}

				const packet = {
					element: "Tai",
					typee: "Blunt",
					damage: 9,
					stun: stunnedd,
					speed: -12,
					knockback: bvel,
					knockbackduration: timeed,
					blockable: true,
					blockbreak: false,
					ragdoll: false,
					behind: behindd,
					customanim: cust,
					boosttai: true,
					speedset: 4,
					animspeed: animspeedd,
				};

				damageService.damage(character, v as Model, packet as unknown as DamagePacket);

				if (!last) {
					task.spawn(() => {
						task.wait(0.2);
						if (!v.FindFirstChild("Effects")) return;
						const trueblock = new Instance("BoolValue");
						trueblock.Name = "TrueBlock";
						trueblock.Parent = vEffects;
						debrisAddItem(trueblock, 0.25);
						let e: RBXScriptConnection | undefined;
						e = vEffects.ChildAdded.Connect((c) => {
							if (c.Name === "Stunned") {
								print("Removed trueblock cause new stun :D");
								trueblock.Destroy();
								e?.Disconnect();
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

// ─── block ───────────────────────────────────────────────────────────────────

export function block(
	player: Player,
	_damageService: DamageService,
	_attackService: AttackService,
	state: boolean,
): void {
	const playerOrCharacter: Player | Model = player;

	let character!: Model;
	if ((playerOrCharacter as Instance).IsA("Player")) {
		character = (playerOrCharacter as Player).Character!;
	} else {
		character = playerOrCharacter as unknown as unknown as Model;
	}

	const humanoid = character.FindFirstChildOfClass("Humanoid")!;
	const effects = character.FindFirstChild("Effects") as Folder;
	const blocking = effects.FindFirstChild("Block");

	if (state === true && !blocking) {
		if (!(true /* TODO: shared.CanAttack */) && !effects.FindFirstChild("TrueBlock")) return;
		if (effects.FindFirstChild("KnockedUp")) return;

		if (!character.FindFirstChild("Susanoo") && !character.FindFirstChild("ItachiSusanoo")) {
			const anims = character.FindFirstChild("Anims") as Folder;
			const anim = humanoid.LoadAnimation(anims.FindFirstChild("Block") as Animation);
			(anim as unknown as { Name: string }).Name = "Block";
			anim.Play();
		}

		const speedVal = new Instance("IntValue");
		speedVal.Name = "Speed";
		speedVal.Value = -8;
		speedVal.Parent = effects;

		const jumpVal = new Instance("IntValue");
		jumpVal.Name = "Jump";
		jumpVal.Value = -99999999;
		jumpVal.Parent = effects;

		const blockVal = new Instance("StringValue");
		blockVal.Name = "Block";
		blockVal.Value = "Blunt";
		blockVal.Parent = effects;

		const torso = character.FindFirstChild("Torso") as unknown as BasePart;
		const hi = torso.FindFirstChild("hi") as Folder;
		(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = true;
		(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = true;
		(hi.FindFirstChild("Ring1") as ParticleEmitter).Enabled = true;

		if (!effects.FindFirstChild("Block")) {
			(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = false;
			(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = false;
		}

		const b1 = new Instance("Folder"); b1.Name = "Block"; b1.Parent = speedVal;
		const b2 = new Instance("Folder"); b2.Name = "Block"; b2.Parent = jumpVal;
		const b3 = new Instance("Folder"); b3.Name = "Block"; b3.Parent = blockVal;

		const RTounge = (character.FindFirstChild("Right Arm") as unknown as Model)
			?.FindFirstChild("Tongue" as any) as unknown as Model;
		const LTounge = (character.FindFirstChild("Left Arm") as unknown as Model)
			?.FindFirstChild("Tongue") as unknown as Model;

		if (RTounge && LTounge) {
			const anims = character.FindFirstChild("Anims") as Folder;
			const rAnim = RTounge.FindFirstChildOfClass("Humanoid")!.LoadAnimation(
				anims.FindFirstChild("TongueIdle") as Animation,
			);
			(rAnim as unknown as { Name: string }).Name = "Block";
			rAnim.Play();
			const lAnim = LTounge.FindFirstChildOfClass("Humanoid")!.LoadAnimation(
				anims.FindFirstChild("TongueIdle") as Animation,
			);
			(lAnim as unknown as { Name: string }).Name = "Block";
			lAnim.Play();
		}

		const anims = character.FindFirstChild("Anims") as Folder;

		if (character.FindFirstChild("Ribcage")) {
			const ribcage = character.FindFirstChild("Ribcage") as unknown as Model;
			const rAnim = ribcage.FindFirstChildOfClass("Humanoid")!.LoadAnimation(
				anims.FindFirstChild("RibBlock") as Animation,
			);
			(rAnim as unknown as { Name: string }).Name = "Block";
			rAnim.Play();
			const boost = new Instance("NumberValue");
			boost.Name = "DefenseBoost";
			boost.Parent = effects;
			boost.Value = 0.7;
			const b4 = new Instance("Folder"); b4.Name = "Block"; b4.Parent = boost;
		} else if (character.FindFirstChild("ItachiSusanoo")) {
			const boost = new Instance("NumberValue");
			boost.Name = "DefenseBoost";
			boost.Parent = effects;
			boost.Value = 0;
			const b4 = new Instance("Folder"); b4.Name = "Block"; b4.Parent = boost;
			const susanoo = character.FindFirstChild("ItachiSusanoo") as unknown as Model;
			const sAnim = susanoo.FindFirstChildOfClass("Humanoid")!.LoadAnimation(
				anims.FindFirstChild("ItachiSusanooBlock") as Animation,
			);
			(sAnim as unknown as { Name: string }).Name = "Block";
			sAnim.Play();
		} else if (character.FindFirstChild("Hiruko")) {
			const boost = new Instance("NumberValue");
			boost.Name = "DefenseBoost";
			boost.Parent = effects;
			boost.Value = 0.7;
			const b4 = new Instance("Folder"); b4.Name = "Block"; b4.Parent = boost;
			const hiruko = character.FindFirstChild("Hiruko") as unknown as Model;
			const hAnim = (hiruko.FindFirstChild("AnimationController") as AnimationController)
				.LoadAnimation(anims.FindFirstChild("HirukoBlock") as Animation);
			(hAnim as unknown as { Name: string }).Name = "Block";
			hAnim.Play();
		}

		if (character.FindFirstChild("RightSand")) {
			const boost = new Instance("NumberValue");
			boost.Name = "DefenseBoost";
			boost.Parent = effects;
			boost.Value = 0.8;
			const b4 = new Instance("Folder"); b4.Name = "Block"; b4.Parent = boost;
			const rightSand = character.FindFirstChild("RightSand") as unknown as Model;
			const rsAnim = (rightSand.FindFirstChild("AnimationController") as AnimationController)
				.LoadAnimation(anims.FindFirstChild("SandHandsBlock") as Animation);
			(rsAnim as unknown as { Name: string }).Name = "Block";
			rsAnim.Play();
		}
	} else if (state === false) {
		const torso = character.FindFirstChild("Torso") as unknown as BasePart;
		const hi = torso.FindFirstChild("hi") as Folder;
		(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = false;
		(hi.FindFirstChild("Ring1") as ParticleEmitter).Enabled = false;
		(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = false;

		if (!blocking) {
			(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = false;
			(hi.FindFirstChild("Ring1") as ParticleEmitter).Enabled = false;
			(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = false;
			return;
		}

		const RTounge = (character.FindFirstChild("Right Arm") as unknown as Model)
			?.FindFirstChild("Tongue" as any) as unknown as Model;
		const LTounge = (character.FindFirstChild("Left Arm") as unknown as Model)
			?.FindFirstChild("Tongue") as unknown as Model;

		if (RTounge && LTounge) {
			for (const v of RTounge.FindFirstChildOfClass("Humanoid")!.GetPlayingAnimationTracks()) {
				if ((v as unknown as { Name: string }).Name === "Block") {
					(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = false;
					(hi.FindFirstChild("Ring1") as ParticleEmitter).Enabled = false;
					(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = false;
					v.Stop(0.5);
				}
			}
			for (const v of LTounge.FindFirstChildOfClass("Humanoid")!.GetPlayingAnimationTracks()) {
				if ((v as unknown as { Name: string }).Name === "Block") {
					(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = false;
					(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = false;
					v.Stop(0.5);
				}
			}
		}

		for (const v of humanoid.GetPlayingAnimationTracks()) {
			if ((v as unknown as { Name: string }).Name === "Block") {
				(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = false;
				(hi.FindFirstChild("Ring1") as ParticleEmitter).Enabled = false;
				(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = false;
				v.Stop();
			}
		}

		for (const v of effects.GetChildren()) {
			if (v.FindFirstChild("Block")) {
				(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = false;
				(hi.FindFirstChild("Ring1") as ParticleEmitter).Enabled = false;
				(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = false;
				v.Destroy();
			}
		}

		if (character.FindFirstChild("Ribcage")) {
			const ribcage = character.FindFirstChild("Ribcage") as unknown as Model;
			for (const v of ribcage.FindFirstChildOfClass("Humanoid")!.GetPlayingAnimationTracks()) {
				if ((v as unknown as { Name: string }).Name === "Block") {
					(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = false;
					(hi.FindFirstChild("Ring1") as ParticleEmitter).Enabled = false;
					(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = false;
					v.Stop();
				}
			}
		}

		if (character.FindFirstChild("ItachiSusanoo")) {
			const susanoo = character.FindFirstChild("ItachiSusanoo") as unknown as Model;
			for (const v of susanoo.FindFirstChildOfClass("Humanoid")!.GetPlayingAnimationTracks()) {
				if ((v as unknown as { Name: string }).Name === "Block") {
					(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = false;
					(hi.FindFirstChild("Ring1") as ParticleEmitter).Enabled = false;
					(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = false;
					v.Stop();
				}
			}
		}

		if (character.FindFirstChild("RightSand")) {
			const rightSand = character.FindFirstChild("RightSand") as unknown as Model;
			for (const v of (rightSand.FindFirstChild("AnimationController") as AnimationController)
				.GetPlayingAnimationTracks()) {
				if ((v as unknown as { Name: string }).Name === "Block") {
					(hi.FindFirstChild("Ring") as ParticleEmitter).Enabled = false;
					(hi.FindFirstChild("Ring1") as ParticleEmitter).Enabled = false;
					(hi.FindFirstChild("Ring2") as ParticleEmitter).Enabled = false;
					v.Stop();
				}
			}
		}
	}
}

// ─── sub ─────────────────────────────────────────────────────────────────────

export function sub(
	player: Player,
	_damageService: DamageService,
	_attackService: AttackService,
): void {
	const playerOrCharacter: Player | Model = player;

	let character!: Model;
	if ((playerOrCharacter as Instance).IsA("Player")) {
		character = (playerOrCharacter as Player).Character!;
	} else {
		character = playerOrCharacter as unknown as unknown as Model;
	}

	const effects = character.FindFirstChild("Effects") as Folder;

	if (effects.FindFirstChild("SubCD")) return;

	const subVal = new Instance("BoolValue");
	subVal.Name = "Sub";
	subVal.Parent = effects;
	debrisAddItem(subVal, 0.5);

	const subCDVal = new Instance("BoolValue");
	subCDVal.Name = "SubCD";
	subCDVal.Parent = effects;
	debrisAddItem(subCDVal, 6);

	const dodge = new Instance("BoolValue");
	dodge.Name = "Dodge";
	dodge.Parent = effects;
	debrisAddItem(dodge, 0.2);

	const jutsuDodge = new Instance("BoolValue");
	jutsuDodge.Name = "JutsuDodge";
	jutsuDodge.Parent = effects;
	debrisAddItem(jutsuDodge, 0.5);

	// NOTE: AirComboVel / AirCombo / KnockedUp cleanup is commented out in the original Luau
}
