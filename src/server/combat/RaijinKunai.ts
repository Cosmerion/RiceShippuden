import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "../services/DamageService";
import { AttackService } from "../services/AttackService";

// ---------------------------------------------------------------------------
// Raijin Kunai � Block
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
			!(true /* TODO: shared.CanAttack */) &&
			!effects.FindFirstChild("TrueBlock")
		)
			return;
		if (effects.FindFirstChild("KnockedUp")) return;

		const animator = humanoid.WaitForChild("Animator") as Animator;
		const anim = animator.LoadAnimation(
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
// Raijin Kunai � Light (5-hit ground combo + air counter + air combo)
// Uses "Raijin" animation prefix, damage 8.5, highlight effect on hit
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
	if (!(true)) return;

	// Enable katana trail briefly
	for (const v of character.GetChildren()) {
		if (v.Name === "Katana" && v.FindFirstChild("Trail")) {
			(v.FindFirstChild("Trail") as Trail).Enabled = true;
			task.spawn(() => {
				task.wait(0.3);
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

	const animator = humanoid.WaitForChild("Animator") as Animator;

	// ---- Air Counter ---------------------------------------------------
	if (
		inAir &&
		!effects.FindFirstChild("AirCDL") &&
		!effects.FindFirstChild("AirCombo") &&
		!effects.FindFirstChild("NoAir")
	) {
		const airCDVal = new Instance("Folder");
		airCDVal.Name = "AirCDL";
		airCDVal.Parent = effects;
		task.delay(2, () => { if (airCDVal?.IsDescendantOf(game as any)) airCDVal.Destroy(); });

		animator
			.LoadAnimation(
				(character.FindFirstChild("Anims") as Folder).FindFirstChild(
					"KatanaCounter",
				) as Animation,
			)
			.Play();

		const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

		const bvel = new Instance("BodyVelocity");
		bvel.MaxForce = new Vector3(10000, 10000, 10000);
		bvel.Velocity = new Vector3(0, 0, 0);
		bvel.Parent = charRoot;
		task.delay(0.3, () => { if (bvel?.IsDescendantOf(game as any)) bvel.Destroy(); });

		const t55 = new Instance("NumberValue");
		t55.Name = "Punching";
		t55.Value = 0;
		t55.Parent = effects;
		task.delay(0.3, () => { if (t55?.IsDescendantOf(game)) t55.Destroy(); });

		const flyBypass = new Instance("NumberValue");
		flyBypass.Name = "FlyBypass";
		flyBypass.Value = 0;
		flyBypass.Parent = effects;
		task.delay(1, () => { if (flyBypass?.IsDescendantOf(game)) flyBypass.Destroy(); });

		const attackingVal = new Instance("BoolValue");
		attackingVal.Name = "Attacking";
		attackingVal.Parent = effects;
		task.delay(0.8, () => { if (attackingVal?.IsDescendantOf(game)) attackingVal.Destroy(); });

		task.wait(0.1);

		// Swing sound clone omitted � asset placed at runtime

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

		attackingConn = game
			.GetService("RunService")
			.Heartbeat.Connect(() => {
				if (effects.FindFirstChild("Stunned")) return;

				for (const v of (
					Workspace.FindFirstChild("Alive") as Folder
				).GetChildren()) {
					if (v.FindFirstChild("Humanoid") && v !== character) {
						const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
						const mag = vRoot.Position.sub(charRoot.Position).Magnitude;
						const vHum = v.FindFirstChildOfClass("Humanoid")!;

						if (
							mag < 18 &&
							!hitted &&
							(vHum.GetState() === Enum.HumanoidStateType.Freefall ||
								vHum.GetState() === Enum.HumanoidStateType.Jumping)
						) {
							if ((v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) return;

							hitted = true;

							const ray = new Ray(
								charRoot.Position,
								new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(25),
							);
							const [hit, position] = Workspace.FindPartOnRay(ray, character as unknown as BasePart);
							if (!hit) return;

							const ifram = new Instance("BoolValue");
							ifram.Name = "SuperArmor";
							ifram.Parent = character.FindFirstChild("Effects") as Folder;
							task.delay(0.1, () => { if (ifram?.IsDescendantOf(game)) ifram.Destroy(); });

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
							tween.Completed.Connect(() => { charRoot.Anchored = false; });

							const knockBvel = new Instance("BodyVelocity");
							knockBvel.MaxForce = new Vector3(100000, 100000, 100000);
							knockBvel.Velocity = new CFrame(
								charRoot.Position,
								vRoot.Position,
							).LookVector.mul(50);

							let stunn = 1;
							if ((v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) stunn = 0;

							const packet = {
								element: "Tai",
								typee: "Sharp",
								damage: 8.5,
								stun: stunn,
								speed: -9999,
								knockback: knockBvel,
								knockbackduration: 0.1,
								blockable: false,
								blockbreak: false,
								ragdoll: false,
								behind: false,
								customanim: "Fling",
								speedset: 0,
							};

							damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);

							// Highlight flash
							const hl = new Instance("Highlight");
							hl.Parent = v;
							const info = new TweenInfo(1);
							TweenService.Create(hl as any, info as unknown as TweenInfo, { FillTransparency: 1 } as any).Play();
							TweenService.Create(hl as any, info as unknown as TweenInfo, { OutlineTransparency: 1 } as any).Play();
							task.delay(0.5, () => { if (hl?.IsDescendantOf(game)) hl.Destroy(); });
						}
					}
				}
			});

		return;
	}

	let hit = effects.FindFirstChild("Hit") as IntValue;

	// ---- Air Combo -----------------------------------------------------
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
		NO.Parent = character.FindFirstChild("Effects") as Folder;
		task.delay(1.5, () => { if (NO?.IsDescendantOf(game)) NO.Destroy(); });

		const anim = animator.LoadAnimation(
			(character.FindFirstChild("Anims") as Folder).FindFirstChild(
				`Raijin${(effects.FindFirstChild("Hit") as IntValue).Value}`,
			) as Animation,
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

		const attackingInst = new Instance("BoolValue");
		attackingInst.Name = "Attacking";
		attackingInst.Parent = effects;

		const speedVal = new Instance("IntValue");
		speedVal.Name = "Speed";
		speedVal.Value = -7;
		speedVal.Parent = effects;

		const jumpVal = new Instance("IntValue");
		jumpVal.Name = "Jump";
		jumpVal.Value = -9999999;
		jumpVal.Parent = effects;

		if (!last) {
			let defaultTime = 0.45;
			for (const v of effects.GetChildren()) {
				if (v.Name === "ComboBoost") defaultTime -= (v as NumberValue).Value;
			}
			task.delay(defaultTime, () => { if (attackingInst?.IsDescendantOf(game as any)) attackingInst.Destroy(); });
			task.delay(defaultTime + 0.15, () => { if (speedVal?.IsDescendantOf(game)) speedVal.Destroy(); });
			task.delay(defaultTime + 0.15, () => { if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy(); });
		} else {
			speedVal.Value = -600000;
			task.delay(1, () => { if (attackingInst?.IsDescendantOf(game)) attackingInst.Destroy(); });
			task.delay(1, () => { if (speedVal?.IsDescendantOf(game)) speedVal.Destroy(); });
			task.delay(1, () => { if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy(); });
		}

		const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
		let enemy: Model | undefined;
		let enemyroot: BasePart | undefined;
		var attackingConn: RBXScriptConnection;
		let range = 5.5;
		let locked = false;

		task.wait(0.15);

		// Swing sound clone omitted � asset placed at runtime

		let hitsomeone = false;
		task.spawn(() => {
			task.wait(0.1);
			attackingConn!.Disconnect();
			if (!hitsomeone) {
				const stunVal = new Instance("BoolValue");
				stunVal.Name = "Stunned";
				stunVal.Parent = effects;
				task.delay(0.65, () => { if (stunVal?.IsDescendantOf(game)) stunVal.Destroy(); });
			}
		});

		attackingConn = game
			.GetService("RunService")
			.Heartbeat.Connect(() => {
				for (const v of (
					Workspace.FindFirstChild("Alive") as Folder
				).GetChildren()) {
					if (
						v.FindFirstChild("Humanoid") &&
						v !== character &&
						v.FindFirstChild("HumanoidRootPart")
					) {
						const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
						const mag = charRoot.Position
							.add(charRoot.CFrame.LookVector.mul(range / 2))
							.sub(vRoot.Position).Magnitude;

						if (mag <= range && !locked) {
							if (!(v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) return;
							locked = true;
							enemy = v as unknown as Model;
							enemyroot = vRoot;
							hitsomeone = true;

							const bug = new Instance("BoolValue");
							bug.Name = "ForceAir";
							bug.Parent = character.FindFirstChild("Effects") as Folder;
							task.delay(0.75, () => { if (bug?.IsDescendantOf(game)) bug.Destroy(); });

							const ku = new Instance("BoolValue");
							ku.Name = "KnockedUp";
							ku.Parent = v.FindFirstChild("Effects") as Folder;
							task.delay(1.5, () => { if (ku?.IsDescendantOf(game)) ku.Destroy(); });

							const noAirEnemy = new Instance("BoolValue");
							noAirEnemy.Name = "NoAir";
							noAirEnemy.Parent = v.FindFirstChild("Effects") as Folder;
							task.delay(1.5, () => { if (noAirEnemy?.IsDescendantOf(game)) noAirEnemy.Destroy(); });

							const behindd = attackService.getBehind(character, v as unknown as Model);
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

							for (const c of charRoot.GetChildren()) {
								if (c.IsA("BodyVelocity") && c.Name !== "AirComboVel") c.Destroy();
							}
							for (const c of enemyroot!.GetChildren()) {
								if (c.IsA("BodyVelocity") && c.Name !== "AirComboVel") c.Destroy();
							}

							// AirComboVel model asset handling omitted � placed at runtime
							let bv1: any = charRoot.FindFirstChild("AirComboVel") as BodyVelocity | undefined;
							if (bv1) (bv1.FindFirstChild("Time") as NumberValue).Value = 0.8;

							let bv2: any = enemyroot!.FindFirstChild("AirComboVel") as BodyVelocity | undefined;
							if (bv2) (bv2.FindFirstChild("Time") as NumberValue).Value = 0.8;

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
								damage: 8.5,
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

							damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);

							// Highlight flash
							const hl = new Instance("Highlight");
							hl.Parent = v;
							const info = new TweenInfo(1);
							TweenService.Create(hl as any, info as unknown as TweenInfo, { FillTransparency: 1 } as any).Play();
							TweenService.Create(hl as any, info as unknown as TweenInfo, { OutlineTransparency: 1 } as any).Play();
							task.delay(0.5, () => { if (hl?.IsDescendantOf(game)) hl.Destroy(); });
						}
					}
				}
			});

		return;
	}

	// ---- Normal Ground Combo ------------------------------------------
	const noair = new Instance("BoolValue");
	noair.Name = "NoAir";
	noair.Parent = effects;
	task.delay(0.55, () => { if (noair?.IsDescendantOf(game)) noair.Destroy(); });

	const anim = animator.LoadAnimation(
		(character.FindFirstChild("Anims") as Folder).FindFirstChild(
			`Raijin${(effects.FindFirstChild("Hit") as IntValue).Value}`,
		) as Animation,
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

	const attackingInst = new Instance("BoolValue");
	attackingInst.Name = "Attacking";
	attackingInst.Parent = effects;

	const speedVal = new Instance("IntValue");
	speedVal.Name = "Speed";
	speedVal.Value = -7;
	speedVal.Parent = effects;

	const jumpVal = new Instance("IntValue");
	jumpVal.Name = "Jump";
	jumpVal.Value = -9999999;
	jumpVal.Parent = effects;

	if (!last) {
		let defaultTime = 0.45;
		for (const v of effects.GetChildren()) {
			if (v.Name === "ComboBoost") defaultTime -= (v as NumberValue).Value;
		}
		task.delay(defaultTime, () => { if (attackingInst?.IsDescendantOf(game as any)) attackingInst.Destroy(); });
		task.delay(defaultTime + 0.15, () => { if (speedVal?.IsDescendantOf(game)) speedVal.Destroy(); });
		task.delay(defaultTime + 0.15, () => { if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy(); });
	} else {
		speedVal.Value = -600000;
		task.delay(1, () => { if (attackingInst?.IsDescendantOf(game)) attackingInst.Destroy(); });
		task.delay(1, () => { if (speedVal?.IsDescendantOf(game)) speedVal.Destroy(); });
		task.delay(1, () => { if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy(); });
	}

	task.wait(0.2);

	if (effects.FindFirstChild("Stunned")) return;

	// Swing sound clone omitted � asset placed at runtime

	const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
	var attackingConn: RBXScriptConnection;
	const TaggedChars = new Map<Model, boolean>();

	task.spawn(() => {
		task.wait(0.2);
		attackingConn!.Disconnect();
	});

	attackingConn = game
		.GetService("RunService")
		.Heartbeat.Connect(() => {
			if (effects.FindFirstChild("Stunned")) return;

			const HitChars = attackService.hitBox(
				character,
				charRoot.CFrame.mul(new CFrame(0, 0, -4)),
				3.5,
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
						bvel.Velocity = charRoot.CFrame.LookVector.mul(85);
					} else {
						bvel.Velocity = charRoot.CFrame.LookVector.mul(15);
					}

					if (!last) {
						const c = bvel.Clone();
						c.Parent = charRoot;
						task.delay(0.1, () => { if (c?.IsDescendantOf(game)) c.Destroy(); });
					}

					const packet = {
						element: "Tai",
						typee: "Sharp",
						damage: 8.5,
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

					// Highlight flash
					const hl = new Instance("Highlight");
					hl.Parent = v;
					const info = new TweenInfo(1);
					TweenService.Create(hl as any, info as unknown as TweenInfo, { FillTransparency: 1 } as any).Play();
					TweenService.Create(hl as any, info as unknown as TweenInfo, { OutlineTransparency: 1 } as any).Play();
					task.delay(0.5, () => { if (hl?.IsDescendantOf(game)) hl.Destroy(); });

					if (!last) {
						task.spawn(() => {
							task.wait(0.2);
							if (!v.FindFirstChild("Effects")) return;
							const vEffects = v.FindFirstChild("Effects") as Folder;
							const trueblock = new Instance("BoolValue");
							trueblock.Name = "TrueBlock";
							trueblock.Parent = vEffects;
							task.delay(0.2, () => { if (trueblock?.IsDescendantOf(game)) trueblock.Destroy(); });
							let e: RBXScriptConnection;
							e = vEffects.ChildAdded.Connect((c) => {
								if (c.Name === "Stunned") {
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
