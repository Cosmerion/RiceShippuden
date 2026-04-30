import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "../services/DamageService";
import { AttackService } from "../services/AttackService";

// ---------------------------------------------------------------------------
// Bubble Trident
// ---------------------------------------------------------------------------

export function block(playerOrCharacter: Player | Model, state: boolean): void {
	const character =
		(playerOrCharacter as Player).IsA !== undefined &&
		(playerOrCharacter as Player).IsA("Player")
			? (playerOrCharacter as Player).Character!
			: (playerOrCharacter as unknown as Model);

	const humanoid = character.FindFirstChildOfClass("Humanoid")!;
	const effects = character.FindFirstChild("Effects") as Folder;
	const blocking = effects.FindFirstChild("Block");

	if (state === true && !blocking) {
		// TODO: shared.CanAttack
		if (!true && !effects.FindFirstChild("TrueBlock")) return;
		if (effects.FindFirstChild("KnockedUp")) return;

		const anim = humanoid.LoadAnimation(
			(character.FindFirstChild("Anims") as Folder).FindFirstChild("KatanaBlock") as Animation,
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

export function light(
	player: Player,
	damageService: DamageService,
	attackService: AttackService,
): void {
	const playerOrCharacter: Player | Model = player;

	const character =
		(playerOrCharacter as Player).IsA !== undefined &&
		(playerOrCharacter as Player).IsA("Player")
			? (playerOrCharacter as Player).Character!
			: (playerOrCharacter as unknown as Model);

	const humanoid = character.FindFirstChildOfClass("Humanoid")!;
	const effects = character.FindFirstChild("Effects") as Folder;

	// TODO: shared.CanAttack
	if (!true) return;

	// Enable blade trails
	for (const v of character.GetChildren()) {
		if ((v as unknown as Model).GetAttribute("KatanaModel")) {
			const blade = (v as unknown as Model).FindFirstChild("Blade") as unknown as BasePart | undefined;
			const trail = blade?.FindFirstChild("Trail") as Trail | undefined;
			if (trail) {
				trail.Enabled = true;
				task.spawn(() => {
					task.wait(0.3);
					trail.Enabled = false;
				});
			}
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

	// ---- Air counter -------------------------------------------------------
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
			if (airCDVal?.IsDescendantOf(game)) airCDVal.Destroy();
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

		const s = (
			(game.GetService("ServerScriptService") as unknown as DataModel).FindFirstChild(
				"Swing",
			) as Sound
		)?.Clone();
		if (s) {
			s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
			task.delay(5, () => {
				if (s?.IsDescendantOf(game)) s.Destroy();
			});
			s.Pitch = math.random(10, 12) / 10;
			(s as unknown as { Playing: boolean }).Playing = true;
		}

		const speedVal = new Instance("IntValue");
		speedVal.Name = "Speed";
		speedVal.Value = -99999;
		speedVal.Parent = effects;
		task.delay(0.2, () => {
			if (speedVal?.IsDescendantOf(game)) speedVal.Destroy();
		});

		const jumpVal = new Instance("IntValue");
		jumpVal.Name = "Jump";
		jumpVal.Value = -9999999;
		jumpVal.Parent = effects;
		task.delay(0.2, () => {
			if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy();
		});

		let hitted = false;
		var attackingConn: RBXScriptConnection | undefined;

		task.spawn(() => {
			task.wait(0.2);
			attackingConn?.Disconnect();
		});

		attackingConn = game
			.GetService("RunService")
			.Heartbeat.Connect(() => {
				if (effects.FindFirstChild("Stunned")) return;

				for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
					if (v.FindFirstChildOfClass("Humanoid") && v !== character) {
						const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
						const charRoot = character.FindFirstChild(
							"HumanoidRootPart",
						) as unknown as BasePart;
						const mag = vRoot.Position.sub(charRoot.Position).Magnitude;
						const vHum = v.FindFirstChildOfClass("Humanoid")!;

						if (
							mag < 18 &&
							!hitted &&
							(vHum.GetState() === Enum.HumanoidStateType.Freefall ||
								vHum.GetState() === Enum.HumanoidStateType.Jumping)
						) {
							const vEffects = v.FindFirstChild("Effects") as Folder;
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
							ifram.Parent = character.FindFirstChild("Effects") as Folder;
							task.delay(0.1, () => {
								if (ifram?.IsDescendantOf(game)) ifram.Destroy();
							});

							const tweenInfo = new TweenInfo(
								0.1,
								Enum.EasingStyle.Linear,
								Enum.EasingDirection.Out,
							);

							charRoot.Anchored = true;
							const tween = TweenService.Create(charRoot as any, tweenInfo as unknown as TweenInfo, {
								CFrame: new CFrame(position as any),
							});
							tween.Play();
							tween.Completed.Connect(() => {
								charRoot.Anchored = false;
							});

							const knockbvel = new Instance("BodyVelocity");
							knockbvel.MaxForce = new Vector3(100000, 100000, 100000);
							knockbvel.Velocity = new CFrame(
								charRoot.Position,
								vRoot.Position,
							).LookVector.mul(50);

							let stunn = 1;
							if (vEffects.FindFirstChild("KnockedUp")) stunn = 0;

							const packet = {
								element: "Tai",
								typee: "Splash",
								damage: 12,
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
							};

							damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
						}
					}
				}
			});

		return;
	}

	let hit = effects.FindFirstChild("Hit") as IntValue;

	// ---- Air combo ---------------------------------------------------------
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

		const noAirVal = new Instance("BoolValue");
		noAirVal.Name = "NoAir";
		noAirVal.Parent = character.FindFirstChild("Effects") as Folder;
		task.delay(1.5, () => {
			if (noAirVal?.IsDescendantOf(game)) noAirVal.Destroy();
		});

		const animName = "KatanaAir" + (effects.FindFirstChild("Hit") as IntValue).Value;
		const anim = humanoid.LoadAnimation(
			(character.FindFirstChild("Anims") as Folder).FindFirstChild(animName) as Animation,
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
			let def = 0.45;
			for (const v of effects.GetChildren()) {
				if (v.Name === "ComboBoost") def -= (v as NumberValue).Value;
			}
			task.delay(def, () => {
				if (attackingVal?.IsDescendantOf(game as any)) attackingVal.Destroy();
			});
			task.delay(def + 0.15, () => {
				if (speedVal?.IsDescendantOf(game)) speedVal.Destroy();
			});
			task.delay(def + 0.15, () => {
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
		var attackingConn: RBXScriptConnection | undefined;
		let range = 5.5;
		let locked = false;

		task.wait(0.15);

		const swingSound = ((game as unknown as { Swing: Sound }).Swing as Sound)?.Clone();
		if (swingSound) {
			swingSound.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
			task.delay(5, () => {
				if (swingSound?.IsDescendantOf(game)) swingSound.Destroy();
			});
			swingSound.Pitch = math.random(10, 12) / 10;
			(swingSound as unknown as { Playing: boolean }).Playing = true;
		}

		let hitsomeone = false;
		let attackingConn2: RBXScriptConnection | undefined;

		task.spawn(() => {
			task.wait(0.1);
			attackingConn2?.Disconnect();
			if (!hitsomeone) {
				const stunVal = new Instance("BoolValue");
				stunVal.Name = "Stunned";
				stunVal.Parent = effects;
				task.delay(0.65, () => {
					if (stunVal?.IsDescendantOf(game)) stunVal.Destroy();
				});
			}
		});

		attackingConn2 = game
			.GetService("RunService")
			.Heartbeat.Connect(() => {
				for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
					const vModel = v as unknown as Model;
					if (
						vModel.FindFirstChildOfClass("Humanoid") &&
						v !== character &&
						vModel.FindFirstChild("HumanoidRootPart")
					) {
						const charRoot = character.FindFirstChild(
							"HumanoidRootPart",
						) as unknown as BasePart;
						const vRoot = vModel.FindFirstChild(
							"HumanoidRootPart",
						) as unknown as BasePart;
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
							bug.Parent = character.FindFirstChild("Effects") as Folder;
							task.delay(0.75, () => {
								if (bug?.IsDescendantOf(game)) bug.Destroy();
							});

							const ku = new Instance("BoolValue");
							ku.Name = "KnockedUp";
							ku.Parent = vEffects;
							task.delay(1.5, () => {
								if (ku?.IsDescendantOf(game)) ku.Destroy();
							});

							const noAir2 = new Instance("BoolValue");
							noAir2.Name = "NoAir";
							noAir2.Parent = vEffects;
							task.delay(1.5, () => {
								if (noAir2?.IsDescendantOf(game)) noAir2.Destroy();
							});

							const behindd = attackService.getBehind(character, vModel);
							const cust = last ? "Fling" : undefined;

							task.spawn(() => {
								if (!first) return;
								enemyroot!.CFrame = charRoot.CFrame
									.mul(new CFrame(0, 0, -4))
									.mul(CFrame.Angles(0, math.pi, 0));
								task.wait(0.1);
								if (!last) {
									enemyroot!.CFrame = charRoot.CFrame
										.mul(new CFrame(0, 0, -4))
										.mul(CFrame.Angles(0, math.pi, 0));
								}
							});

							// Clear non-AirComboVel BodyVelocities
							for (const ch of charRoot.GetChildren()) {
								if (
									(ch as Instance).IsA("BodyVelocity") &&
									ch.Name !== "AirComboVel"
								)
									ch.Destroy();
							}
							for (const ch of enemyroot!.GetChildren()) {
								if (
									(ch as Instance).IsA("BodyVelocity") &&
									ch.Name !== "AirComboVel"
								)
									ch.Destroy();
							}

							// AirComboVel for character
							let bv1: BodyVelocity & { Time: IntValue } | undefined;
							const existingBv1 = charRoot.FindFirstChild(
								"AirComboVel",
							) as (BodyVelocity & { Time: IntValue }) | undefined;
							if (!existingBv1) {
								const newBv1 = (
									game.GetService("ServerStorage") as unknown as DataModel
								)
									.FindFirstChild("AirComboVel")!
									.Clone() as BodyVelocity & { Time: IntValue; Script: Script };
								newBv1.Time.Value = 0.8;
								newBv1.FindFirstChildOfClass("Script")!.Disabled = false;
								newBv1.Parent = charRoot;
								bv1 = newBv1;
							} else {
								bv1 = existingBv1;
								(bv1 as any).Time.Value = 0.8;
							}

							// AirComboVel for enemy
							let bv2: BodyVelocity & { Time: IntValue } | undefined;
							const existingBv2 = enemyroot!.FindFirstChild(
								"AirComboVel",
							) as (BodyVelocity & { Time: IntValue }) | undefined;
							if (!existingBv2) {
								const newBv2 = (
									game.GetService("ServerStorage") as unknown as DataModel
								)
									.FindFirstChild("AirComboVel")!
									.Clone() as BodyVelocity & { Time: IntValue; Script: Script };
								newBv2.Time.Value = 0.8;
								newBv2.FindFirstChildOfClass("Script")!.Disabled = false;
								newBv2.Parent = enemyroot!;
								if (last) {
									const check = new CFrame(
										charRoot.Position,
										enemyroot!.Position,
									).LookVector.mul(15);
									task.delay(0.1, () => {
										if (newBv2?.IsDescendantOf(game)) newBv2.Destroy();
									});
									newBv2.Velocity = check.mul(5);
								}
								bv2 = newBv2;
							} else {
								bv2 = existingBv2;
								(bv2 as any).Time.Value = 0.8;
							}

							const check = new CFrame(
								charRoot.Position,
								enemyroot!.Position,
							).LookVector.mul(15);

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
								typee: "Splash",
								damage: 10,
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

	// ---- Normal ground combo -----------------------------------------------
	const noair = new Instance("BoolValue");
	noair.Name = "NoAir";
	noair.Parent = effects;
	task.delay(0.55, () => {
		if (noair?.IsDescendantOf(game)) noair.Destroy();
	});

	const animName = "Katana" + (effects.FindFirstChild("Hit") as IntValue).Value;
	const anim = humanoid.LoadAnimation(
		(character.FindFirstChild("Anims") as Folder).FindFirstChild(animName) as Animation,
	);
	anim.Play();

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
		let def = 0.45;
		for (const v of effects.GetChildren()) {
			if (v.Name === "ComboBoost") def -= (v as NumberValue).Value;
		}
		task.delay(def, () => {
			if (attackingVal?.IsDescendantOf(game as any)) attackingVal.Destroy();
		});
		task.delay(def + 0.15, () => {
			if (speedVal?.IsDescendantOf(game)) speedVal.Destroy();
		});
		task.delay(def + 0.15, () => {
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

	const swingSound = ((game as unknown as { Swing: Sound }).Swing as Sound)?.Clone();
	if (swingSound) {
		swingSound.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
		task.delay(5, () => {
			if (swingSound?.IsDescendantOf(game)) swingSound.Destroy();
		});
		swingSound.Pitch = math.random(10, 12) / 10;
		(swingSound as unknown as { Playing: boolean }).Playing = true;
	}

	var attackingConn: RBXScriptConnection | undefined;
	const TaggedChars = new Map<Model, boolean>();

	task.spawn(() => {
		task.wait(0.2);
		attackingConn?.Disconnect();
	});

	attackingConn = game
		.GetService("RunService")
		.Heartbeat.Connect(() => {
			if (effects.FindFirstChild("Stunned")) return;

			const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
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
						typee: "Splash",
						damage: 9,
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
					};

					damageService.damage(character, v as Model, packet as unknown as DamagePacket);

					if (!last) {
						task.spawn(() => {
							task.wait(0.2);
							const vEffects = v.FindFirstChild("Effects") as Folder | undefined;
							if (!vEffects) return;
							const trueblock = new Instance("BoolValue");
							trueblock.Name = "TrueBlock";
							trueblock.Parent = vEffects;
							task.delay(0.2, () => {
								if (trueblock?.IsDescendantOf(game)) trueblock.Destroy();
							});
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
