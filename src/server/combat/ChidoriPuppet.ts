import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import {
    debrisAddItem,
} from "server/combat/CombatUtil";
// --- helpers ----------------------------------------------------------------


// --- light ------------------------------------------------------------------
// Source: ChidoriPuppet/Light/init.luau
// Assets referenced by script.Swing and script.AirComboVel:
// TODO: move Swing asset to ReplicatedStorage
// TODO: move AirComboVel asset to ReplicatedStorage

export function light(
	player: Player,
	damageService: DamageService,
	attackService: AttackService,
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

	// TODO: shared.CanAttack � replace with actual CanAttack check when available
	// if (!(shared as any).CanAttack(character)) return;

	// -- trail enable on Katana children -------------------------------------
	for (const v of character.GetChildren()) {
		if (v.Name === "Katana" && v.FindFirstChild("Trail")) {
			(v.FindFirstChild("Trail") as Trail).Enabled = true;
			task.spawn(() => {
				task.wait(0.3);
				const trail = v.FindFirstChild("Trail") as Trail | undefined;
				if (trail) trail.Enabled = false;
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

	const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
	const torso = character.FindFirstChild("Torso") as unknown as BasePart;
	const anims = character.FindFirstChild("Anims") as Folder;

	// -- air counter ----------------------------------------------------------
	if (
		inAir &&
		!effects.FindFirstChild("AirCDL") &&
		!effects.FindFirstChild("AirCombo") &&
		!effects.FindFirstChild("NoAir")
	) {
		const airCDVal = new Instance("Folder");
		airCDVal.Name = "AirCDL";
		airCDVal.Parent = effects;
		debrisAddItem(airCDVal, 2);

		humanoid.LoadAnimation(anims.FindFirstChild("KatanaCounter") as Animation).Play();

		const bvel = new Instance("BodyVelocity");
		bvel.MaxForce = new Vector3(10000, 10000, 10000);
		bvel.Velocity = new Vector3(0, 0, 0);
		bvel.Parent = charRoot;
		debrisAddItem(bvel, 0.3);

		const attackingVal = new Instance("BoolValue");
		attackingVal.Name = "Attacking";
		attackingVal.Parent = effects;
		debrisAddItem(attackingVal, 0.8);

		task.wait(0.1);

		// TODO: move Swing asset to ReplicatedStorage
		// const s = ReplicatedStorage.Swing.Clone();
		const s = new Instance("Sound");
		s.Name = "Swing";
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
				const vModel = v as unknown as Model;
				if (vModel.FindFirstChild("Humanoid") && vModel !== character) {
					const vRoot = vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
					if (!vRoot) continue;

					const mag = vRoot.Position.sub(charRoot.Position).Magnitude;

					if (mag < 18 && !hitted) {
						const vHumanoid = vModel.FindFirstChildOfClass("Humanoid")!;
						if (
							vHumanoid.GetState() === Enum.HumanoidStateType.Freefall ||
							vHumanoid.GetState() === Enum.HumanoidStateType.Jumping
						) {
							const vEffects = vModel.FindFirstChild("Effects") as Folder;
							if (vEffects.FindFirstChild("KnockedUp")) return;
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
							ifram.Parent = effects;
							debrisAddItem(ifram, 0.1);

							const tweenInfo = new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);

							charRoot.Anchored = true;
							const tween = TweenService.Create(charRoot as any, tweenInfo as unknown as TweenInfo, {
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
								typee: "Sharp",
								damage: 7,
								stun: stunn,
								speed: -9999,
								knockback: kbvel,
								knockbackduration: 0.1,
								blockable: false,
								blockbreak: false,
								ragdoll: false,
								behind: false,
								customanim: "Fling",
								speedset: 0,
							};

							damageService.damage(character, vModel as Model, packet as unknown as DamagePacket);
						}
					}
				}
			}
		});

		return;
	}

	// -- hit counter ----------------------------------------------------------
	let hit = effects.FindFirstChild("Hit") as IntValue;

	// -- in-air air-combo -----------------------------------------------------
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

		const anim = humanoid.LoadAnimation(
			anims.FindFirstChild(`KatanaAir${(effects.FindFirstChild("Hit") as IntValue).Value}`) as Animation,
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
			let defaultDur = 0.45;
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
		let range = 5.5;
		let locked = false;

		task.wait(0.15);

		// TODO: move Swing asset to ReplicatedStorage
		// const s2 = ReplicatedStorage.Swing.Clone();
		const s2 = new Instance("Sound");
		s2.Name = "Swing";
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

						// TODO: move AirComboVel asset to ReplicatedStorage
						let bv1: BodyVelocity | undefined;
						if (!charRoot.FindFirstChild("AirComboVel")) {
							// const newBv1 = ReplicatedStorage.AirComboVel.Clone();
							// (newBv1.FindFirstChild("Time") as NumberValue).Value = 0.8;
							// (newBv1.FindFirstChild("Script") as Script).Disabled = false;
							// newBv1.Parent = charRoot;
							// bv1 = newBv1;
						} else {
							bv1 = charRoot.FindFirstChild("AirComboVel") as BodyVelocity;
							(bv1.FindFirstChild("Time") as NumberValue).Value = 0.8;
						}

						let bv2: BodyVelocity | undefined;
						if (!enemyroot!.FindFirstChild("AirComboVel")) {
							// const newBv2 = ReplicatedStorage.AirComboVel.Clone();
							// (newBv2.FindFirstChild("Time") as NumberValue).Value = 0.8;
							// (newBv2.FindFirstChild("Script") as Script).Disabled = false;
							// newBv2.Parent = enemyroot;
							// if (last) {
							//     const check = new CFrame(charRoot.Position, enemyroot!.Position).LookVector.mul(15);
							//     debrisAddItem(newBv2, 0.1);
							//     newBv2.Velocity = check.mul(5);
							// }
							// bv2 = newBv2;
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
							typee: "Sharp",
							damage: 6,
							stun: 0.8,
							speed: -7,
							knockback: undefined as unknown as BodyVelocity,
							knockbackduration: 0,
							blockable: true,
							blockbreak: false,
							ragdoll: false,
							behind: behindd,
							customanim: cust,
							speedset: 7,
						};

						damageService.damage(character, vModel as Model, packet as unknown as DamagePacket);
					}
				}
			}
		});

		return;
	}

	// -- normal combo ---------------------------------------------------------

	const noair = new Instance("BoolValue");
	noair.Name = "NoAir";
	noair.Parent = effects;
	debrisAddItem(noair, 0.55);

	const anim = humanoid.LoadAnimation(
		anims.FindFirstChild(`Katana${(effects.FindFirstChild("Hit") as IntValue).Value}`) as Animation,
	);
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
		let defaultDur = 0.45;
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

	// TODO: move Swing asset to ReplicatedStorage
	// const s = ReplicatedStorage.Swing.Clone();
	const s = new Instance("Sound");
	s.Name = "Swing";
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
			charRoot.CFrame.mul(new CFrame(0, 0, -4)),
			3.5,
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
				if (last) {
					bvel.Velocity = charRoot.CFrame.LookVector.mul(85);
					cust = "Fling";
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
					typee: "ShockS",
					damage: 8,
					stun: 1,
					speed: -10,
					knockback: bvel,
					knockbackduration: 0.1,
					blockable: true,
					blockbreak: false,
					ragdoll: false,
					behind: behindd,
					customanim: cust,
					speedset: 7,
				};

				damageService.damage(character, v as Model, packet as unknown as DamagePacket);

				if (!last) {
					task.spawn(() => {
						task.wait(0.2);
						if (!v.FindFirstChild("Effects")) return;

						let blocktime = 0.2;
						if (effects.FindFirstChild("UchihaReflex")) blocktime = 0.4;

						const trueblock = new Instance("BoolValue");
						trueblock.Name = "TrueBlock";
						trueblock.Parent = vEffects;
						debrisAddItem(trueblock, blocktime);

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

// --- block ------------------------------------------------------------------
// Source: ChidoriPuppet/Block.luau

export function block(
	player: Player,
	damageService: DamageService,
	attackService: AttackService,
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
		// TODO: shared.CanAttack � replace with actual check when available
		// if (!(shared as any).CanAttack(character) && !effects.FindFirstChild("TrueBlock") && !effects.FindFirstChild("CanBlock")) return;
		if (effects.FindFirstChild("KnockedUp")) return;

		const anims = character.FindFirstChild("Anims") as Folder;
		const anim = humanoid.LoadAnimation(anims.FindFirstChild("KatanaBlock") as Animation);
		anim.Name = "Block";
		anim.Play();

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
		blockVal.Value = "Sharp";
		blockVal.Parent = effects;

		// Marker children that tag these values as block-owned (destroyed on block release)
		const b1 = new Instance("Folder");
		b1.Name = "Block";
		b1.Parent = speedVal;

		const b2 = new Instance("Folder");
		b2.Name = "Block";
		b2.Parent = jumpVal;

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
