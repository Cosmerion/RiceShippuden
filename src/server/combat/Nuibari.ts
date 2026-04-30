import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import { debrisAddItem, getCharacter } from "server/combat/CombatUtil";




export function light(playerOrCharacter: Player | Model, damageService: any, attackService: any) {
const Parry = require((game.GetService("ServerScriptService") as ServerScriptService).FindFirstChild("Services").CombatFunctions.Katana.Parry)

	let character: any;
	if (playerOrCharacter.IsA("Player")) {
		character = playerOrCharacter.Character
	} else {
		character = playerOrCharacter
	}
	const humanoid = character.Humanoid
	const effects = (character.FindFirstChild("Effects") as Folder)
	// const speedModifier = 1.5
	

	if (!(shared as any).CanAttack(character)) { return }

	for (const v of (character.GetChildren()) as any[]) {
		if (v.Name == "Katana" && v.FindFirstChild("Trail")) {
			v.FindFirstChild("Trail").Enabled = true
			task.spawn(() => {
				task.wait(0.3)
				v.FindFirstChild("Trail").Enabled = false
			})
		}
	}

	let inAir = false

	if (humanoid.GetState() == Enum.HumanoidStateType.Freefall || humanoid.GetState() == Enum.HumanoidStateType.Jumping || effects.FindFirstChild("ForceAir")) {
		inAir = true
	}

	// counter dat bithc
	// ------------------------
	if (inAir && !effects.FindFirstChild("AirCDL") && !effects.FindFirstChild("AirCombo") && !effects.FindFirstChild("NoAir")) {

		const airCDVal = new Instance("Folder")
		airCDVal.Name = "AirCDL"
		airCDVal.Parent = effects

		debrisAddItem(airCDVal, 2)

		const anim = humanoid.LoadAnimation((character.FindFirstChild("Anims") as any)?.FindFirstChild("KatanaCounter" as any));
anim.Play();

		const bvel = new Instance("BodyVelocity", (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart))
		bvel.MaxForce = new Vector3(10000,10000,10000)
		bvel.Velocity = new Vector3(0,0,0)

		debrisAddItem(bvel, 0.3)

		const attacking = new Instance("BoolValue", effects)
		attacking.Name = "Attacking"
		debrisAddItem(attacking, 0.8)

		task.wait(0.1)

		const s = (script as any).Swing.Clone() as Sound
		s.Parent = character.Torso
		debrisAddItem(s,5)
		const rand = math.random(10,12)/10
		s.Pitch = rand
		s.Playing = true

		const speed = new Instance("IntValue", effects)
		speed.Name = "Speed"
		speed.Value = -99999
		debrisAddItem(speed, 0.2)

		const jump = new Instance("IntValue", effects)
		jump.Name = "Jump"
		jump.Value = -9999999
		debrisAddItem(jump, 0.2)

		let hitted = false
		var attackingConn: RBXScriptConnection;
		task.spawn(() => {
			task.wait(0.2)
			attackingConn.Disconnect()
		})

		attackingConn = RunService.Heartbeat.Connect(() => {

			if (effects.FindFirstChild("Stunned")) { return }

			for (const v of ((Workspace.FindFirstChild("Alive") as Folder).GetChildren()) as any[]) {
				if (v.FindFirstChild("Humanoid") && v !== character) {

					const mag = ((v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position.sub((character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).Position)).Magnitude

					if (mag < 18 && !hitted && ((v.FindFirstChild("Humanoid") as Humanoid).GetState() == Enum.HumanoidStateType.Freefall || (v.FindFirstChild("Humanoid") as Humanoid).GetState() == Enum.HumanoidStateType.Jumping)) {

						if ((v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) { /* print("retardesd") */ return }
						if ((v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position.Y < (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).Position.Y) { return }

						hitted = true

						const ray = new Ray((character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).Position, new CFrame((character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).Position,(v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position).LookVector.mul(25))
						const [hit, position] = Workspace.FindPartOnRay(ray, character)

						if (!hit) { return }

						const ifram = new Instance("BoolValue", (character.FindFirstChild("Effects") as Folder))
						ifram.Name = "SuperArmor"
						debrisAddItem(ifram, 0.1)

						const tweenInfo = new TweenInfo(0.1,Enum.EasingStyle.Linear, Enum.EasingDirection.Out)

						(character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).Anchored = true

						const tween = TweenService.Create((character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart) as any, tweenInfo as unknown as TweenInfo, {CFrame: new CFrame(position as any)});
tween.Play();

						tween.Completed.Connect(() => {
							(character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).Anchored = false
						})

						// (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).CFrame = new CFrame(position)

						const bvel = new Instance("BodyVelocity")
						bvel.MaxForce = new Vector3(100000,100000,100000)
						bvel.Velocity = new CFrame((character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).Position, (v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position).LookVector.mul(50)

						let stunn = 1
						if ((v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) {
							// print("nice try")
							stunn = 0
						}
						
						let bleedd = false

						if (math.random(1,25) > 24) {
							bleedd = true
						}

						

						const packet = {
							element: "Tai",
							typee: "Sharp",
							damage: 7,
							stun: stunn,
							speed: -9999,
							knockback: bvel,
							knockbackduration: 0.1,
							blockable: false,
							blockbreak: false,
							ragdoll: false,
							behind: false,
							customanim: "Fling",
							speedset: 0,
							bleed = bleedd
						}
						let vfx = script.FindFirstChild("Blooderffect")
						if (!vfx) return;
						vfx = vfx.Clone()
						vfx.Parent = Workspace;
				;(vfx as unknown as unknown as BasePart).CFrame = (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).CFrame.mul(new CFrame(0,0,-2.5))
						;(vfx as unknown as unknown as BasePart).CanCollide = false;
				;(vfx as unknown as unknown as BasePart).CanTouch = false;
				;(vfx as unknown as unknown as BasePart).Anchored = true

						const GTE = spawn

						GTE(() => {
							for (const v2 of (vfx.GetDescendants()) as any[]) {
								if (v2.IsA("ParticleEmitter")) { 
									const EMC = v2.GetAttribute("EmitCount") || 10
									v2.Emit(EMC)
									print(EMC, "Emitted")
								}
							}
						})


						task.delay(2, () => {
							vfx.Destroy()
						})
						damageService.damage(character, v, (packet as unknown as DamagePacket))

					}

				}
			}

		})

		return
	}

	let hit = (effects.FindFirstChild("Hit") as IntValue)

	// in the airr yeah
	// -------------------------------------------------------
	if (inAir && effects.FindFirstChild("AirCombo")) {

		const NODASH = new Instance("BoolValue", effects)
		NODASH.Name = "NoDash"
		debrisAddItem(NODASH, 0.2)

		const val = new Instance("BoolValue", effects)
		val.Name = "AirCombo"
		debrisAddItem(val, 1.5)

		const NO = new Instance("BoolValue", (character.FindFirstChild("Effects") as Folder))
		NO.Name = "NoAir"
		debrisAddItem(NO, 1.5)

		/* const ku = new Instance("BoolValue", (character.FindFirstChild("Effects") as Folder))
		ku.Name = "KnockedUp"
		debrisAddItem(ku, 1.5) */// 
		const anim = humanoid.LoadAnimation((character.FindFirstChild("Anims") as Folder).FindFirstChild("KatanaAir" + (effects.FindFirstChild("Hit") as IntValue).Value))
		anim.Play()

		let last = false
		let first = false

		if ((effects.FindFirstChild("Hit") as IntValue).Value == 0) {
			first = true
		}

		if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
			(effects.FindFirstChild("Hit") as IntValue).Value = (effects.FindFirstChild("Hit") as IntValue).Value + 1
		} else {
			(effects.FindFirstChild("Hit") as IntValue).Value = 0
			last = true
			// print("last")
		}

		const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value

		task.spawn(() => {
			task.wait(1.5)
			if ((effects.FindFirstChild("Hit") as IntValue).Value == lastHit) {
				(effects.FindFirstChild("Hit") as IntValue).Value = 0
			}
		})

		const attacking = new Instance("BoolValue", effects)
		attacking.Name = "Attacking"

		const speed = new Instance("IntValue", effects)
		speed.Name = "Speed"
		speed.Value = -6

		const jump = new Instance("IntValue", effects)
		jump.Name = "Jump"
		jump.Value = -9999999

		if (!last) {
			let defaultDur = 0.45
			for (const v of (effects.GetChildren()) as any[]) {
				if (v.Name == "ComboBoost") {
					defaultDur = defaultDur - v.Value
				}
			}
			debrisAddItem(attacking, defaultDur)
			debrisAddItem(speed, defaultDur + 0.15)
			debrisAddItem(jump, defaultDur + 0.15)
		} else {
			speed.Value = -600000
			debrisAddItem(attacking, 1)
			debrisAddItem(speed, 1)
			debrisAddItem(jump, 1)
		}

		let enemy: any;
		let enemyroot: any;
		var attackingConn: RBXScriptConnection;
		let range = 5.5
		let locked = false

		task.wait(0.15)

		const s = (script as any).Swing.Clone() as Sound
		s.Parent = character.Torso
		debrisAddItem(s,5)
		const rand = math.random(10,12)/10
		s.Pitch = rand
		s.Playing = true

		let hitsomeone = false
		var attackingConn: RBXScriptConnection;
		task.spawn(() => {
			task.wait(0.1)
			attackingConn.Disconnect()
			// idiot missed put this here so nikka cänt späm it
			if (!hitsomeone) {
				const s = new Instance("BoolValue", effects)
				s.Name = "Stunned"
				debrisAddItem(s, 0.65)
			}
		})

		attackingConn = RunService.Heartbeat.Connect(() => {
			for (const v of ((Workspace.FindFirstChild("Alive") as Folder).GetChildren()) as any[]) {
				if (v.FindFirstChild("Humanoid") && v !== character && v.FindFirstChild("HumanoidRootPart")) {
					const mag = (((character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).Position.add((character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).CFrame.LookVector.mul(range).div(2))).sub((v.FindFirstChild("HumanoidRootPart") as unknown as BasePart).Position)).Magnitude
					if (mag <= range) {
						if (!locked) {
							if (!(v.FindFirstChild("Effects") as Folder).FindFirstChild("KnockedUp")) { return }
							locked = true
							enemy = v
							enemyroot = (v.FindFirstChild("HumanoidRootPart") as unknown as BasePart)

							hitsomeone = true

							/* const counter = new Instance("BoolValue")
							counter.Name = "AirCombo"
							counter.Parent = enemy?.FindFirstChild("Effects" as any)
							debrisAddItem(counter, 1.5) */// 
							const bug = new Instance("BoolValue", (character.FindFirstChild("Effects") as Folder))
							bug.Name = "ForceAir"
							debrisAddItem(bug, 0.75)

							const ku = new Instance("BoolValue", enemy?.FindFirstChild("Effects"))
							ku.Name = "KnockedUp"
							debrisAddItem(ku, 1.5)

							const NO = new Instance("BoolValue", enemy?.FindFirstChild("Effects"))
							NO.Name = "NoAir"
							debrisAddItem(NO, 1.5)

							const behindd = attackService.getBehind(character,v)

							let cust = undefined
							if (last) {
								cust = "Fling"
							}	

							task.spawn(() => {
								if (!first) { return }
								enemy.HumanoidRootPart.CFrame = (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).CFrame.mul(new CFrame(0,0,-4)).mul(CFrame.Angles(0,math.pi,0))
								task.wait(0.1)
								if (!last) {
									enemy.HumanoidRootPart.CFrame = (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).CFrame.mul(new CFrame(0,0,-4)).mul(CFrame.Angles(0,math.pi,0))
								}
							})

							for (const v of ((character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).GetChildren()) as any[]) {
								if (v.IsA("BodyVelocity") && v.Name !== "AirComboVel") {
									// print(v.Name)
									v.Destroy()
								}
							}
							for (const v of (enemyroot.GetChildren()) as any[]) {
								if (v.IsA("BodyVelocity") && v.Name !== "AirComboVel") {
									v.Destroy()
								}
							}

							let bv1: BodyVelocity | undefined;
							if (!(character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).FindFirstChild("AirComboVel")) {
								const bv1 = (script as any).AirComboVel.Clone() as BodyVelocity & { Time: IntValue; Script: Script }
								(bv1 as any).Time.Value = 0.8
								bv1.Script.Disabled = false
								bv1.Parent = (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart)
							} else {
								bv1 = (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).FindFirstChild("AirComboVel")
								(bv1 as any).Time.Value = 0.8
							}

							let bv2: any; if (!enemyroot.FindFirstChild("AirComboVel")) { bv2 = (script as any).AirComboVel.Clone() as BodyVelocity & { Time: IntValue; Script: Script }
								(bv2 as any).Time.Value = 0.8
								bv2.Script.Disabled = false
								bv2.Parent = enemyroot

								if (last) {
									const check = new CFrame((character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).Position, enemyroot.Position).LookVector.mul(15)
									debrisAddItem(bv2,0.1)
									bv2.Velocity = check.mul(5)
								}
							} else {
								bv2 = enemyroot.FindFirstChild("AirComboVel")
								(bv2 as any).Time.Value = 0.8
							}

							const check = new CFrame((character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).Position, enemyroot.Position).LookVector.mul(15)

							if (bv1) {
								bv1.Velocity = check
								task.spawn(() => {
									task.wait(0.1)
									if (!last) {
										bv1.Velocity = new Vector3(0,2,0)
									} else {
										task.wait(0.5)
										bv1.Destroy()
									}
								})
							}

							if (bv2) {
								if (last) {
									bv2.Velocity = check.mul(5)
								} else {
									bv2.Velocity = check 	
								}
								task.spawn(() => {
									task.wait(0.1)

									if (!last) {
										bv2.Velocity = new Vector3(0,2,0)
									} else {
										bv2.Destroy()
									}
								})
							}

							if (effects.FindFirstChild("Stunned")) { return }
							
							let bleedd = false

							if (math.random(1,25) > 24) {
								bleedd = true
							}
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
								bleed: bleedd,
							}
							let vfx = script.FindFirstChild("Blooderffect")
							if (!vfx) return;
							vfx = vfx.Clone()
							vfx.Parent = Workspace;
				;(vfx as unknown as unknown as BasePart).CFrame = (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).CFrame.mul(new CFrame(0,0,-2.5))
							;(vfx as unknown as unknown as BasePart).CanCollide = false;
				;(vfx as unknown as unknown as BasePart).CanTouch = false;
				;(vfx as unknown as unknown as BasePart).Anchored = true

							const GTE = spawn

							GTE(() => {
								for (const v2 of (vfx.GetDescendants()) as any[]) {
									if (v2.IsA("ParticleEmitter")) { 
										const EMC = v2.GetAttribute("EmitCount") || 10
										v2.Emit(EMC)
										print(EMC, "Emitted")
									}
								}
							})


							task.delay(2, () => {
								vfx.Destroy()
							})
							damageService.damage(character, v, (packet as unknown as DamagePacket))

						}
					}
				}
			}
		})

		return

	}

	// normal combo
	// ----------------------------------------------------------------------

	const noair = new Instance("BoolValue", effects)
	noair.Name = "NoAir"
	debrisAddItem(noair, 0.55)

	const anim = humanoid.LoadAnimation((character.FindFirstChild("Anims") as Folder).FindFirstChild("Nuibari" + (effects.FindFirstChild("Hit") as IntValue).Value))
	anim.Play()

	let last = false

	if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
		(effects.FindFirstChild("Hit") as IntValue).Value = (effects.FindFirstChild("Hit") as IntValue).Value + 1
	} else {
		(effects.FindFirstChild("Hit") as IntValue).Value = 0
		last = true
	}

	const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value

	task.spawn(() => {
		task.wait(1)
		if ((effects.FindFirstChild("Hit") as IntValue).Value == lastHit) {
			(effects.FindFirstChild("Hit") as IntValue).Value = 0
		}
	})

	const attacking = new Instance("BoolValue", effects)
	attacking.Name = "Attacking"

	const speed = new Instance("IntValue", effects)
	speed.Name = "Speed"
	speed.Value = -6

	const jump = new Instance("IntValue", effects)
	jump.Name = "Jump"
	jump.Value = -9999999

	if (!last) {
		let defaultDur = 0.45
		for (const v of (effects.GetChildren()) as any[]) {
			if (v.Name == "ComboBoost") {
				defaultDur = defaultDur - v.Value
			}
		}
		debrisAddItem(attacking, defaultDur)
		debrisAddItem(speed, defaultDur + 0.15)
		debrisAddItem(jump, defaultDur + 0.15)
	} else {
		speed.Value = -600000
		debrisAddItem(attacking, 1)
		debrisAddItem(speed, 1)
		debrisAddItem(jump, 1)
	}

	task.wait(0.2)

	if (effects.FindFirstChild("Stunned")) { return }

	const s = (script as any).Swing.Clone() as Sound
	s.Parent = character.Torso
	debrisAddItem(s,5)
	const rand = math.random(10,12)/10
	s.Pitch = rand
	s.Playing = true

	var attackingConn: RBXScriptConnection;
	const TaggedChars = {}

	task.spawn(() => {
		task.wait(0.2)
		attackingConn.Disconnect() 
	})

	attackingConn = RunService.Heartbeat.Connect(() => {

		let range = 3.25
		if (effects.FindFirstChild("CES3")) { range = 5.7

		}

		if (effects.FindFirstChild("Stunned")) { return }

		const HitChars = attackService.hitBox(character, (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).CFrame.mul(new CFrame(0,0,-3)), range)

		if (HitChars.size() <= 0) { return }
		let Cancel = false

		for (const v of (HitChars) as any[]) {


			if (Cancel) {
				return
			}

			if (v.GetAttribute("CanParry") && !v.GetAttribute("ParryEffectSpawned")) {
				v.SetAttribute("ParryEffectSpawned", true) // Prevent multiple spawns
				Parry.Parry(character, v)



				task.delay(1, () => {
					if (v) {
						v.SetAttribute("ParryEffectSpawned", false)
					}
				})
				Cancel = true
				return
			}

			if (!TaggedChars[v]) {

				TaggedChars[v] = true

				const behindd = attackService.getBehind(character,v)

				const bvel = new Instance("BodyVelocity")
				bvel.MaxForce = new Vector3(100000,0,100000)

				let cust = undefined

				if (last) {
					bvel.Velocity = (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).CFrame.LookVector.mul(85)
					cust = "Fling"
				} else {
					bvel.Velocity = (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).CFrame.LookVector.mul(15)
				}

				if (!last) {
					const c = bvel.Clone()
					c.Parent = (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart)
					debrisAddItem(c,0.1)
				}
				let bleedd = false

				if (math.random(1,25) > 24) {
					bleedd = true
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
					bleed: bleedd,
				}
				let vfx = script.FindFirstChild("Blooderffect")
				if (!vfx) return;
				vfx = vfx.Clone()
				vfx.Parent = Workspace;
				;(vfx as unknown as unknown as BasePart).CFrame = (character.FindFirstChild("HumanoidRootPart") as unknown as unknown as BasePart).CFrame.mul(new CFrame(0,0,-2.5))
				;(vfx as unknown as unknown as BasePart).CanCollide = false;
				;(vfx as unknown as unknown as BasePart).CanTouch = false;
				;(vfx as unknown as unknown as BasePart).Anchored = true

				const GTE = spawn

				GTE(() => {
					for (const v2 of (vfx.GetDescendants()) as any[]) {
						if (v2.IsA("ParticleEmitter")) { 
							const EMC = v2.GetAttribute("EmitCount") || 10
							v2.Emit(EMC)
							print(EMC, "Emitted")
						}
					}
				})


				task.delay(2, () => {
					vfx.Destroy()
				})
				damageService.damage(character, v, (packet as unknown as DamagePacket))
				
				let blocktime = 0.2
				if (effects.FindFirstChild("UchihaReflex")) {
					blocktime = 0.4
				}
				if (!last) {
					task.spawn(() => {
						task.wait(0.2)
						if (!v.FindFirstChild("Effects")) { return }
						const trueblock = new Instance("BoolValue", (v.FindFirstChild("Effects") as Folder))
						trueblock.Name = "TrueBlock"
						debrisAddItem(trueblock,blocktime)
						let e: any;
						e = (v.FindFirstChild("Effects") as Folder).ChildAdded.Connect((c) => {
							if (c.Name == "Stunned") {
								// print("Removed trueblock cause new stun :D")
								trueblock.Destroy()
								e.Disconnect()
							}
						})
						task.wait(.2)
						e.Disconnect()
					})
				}

			}

		}

	})
	
}




export function block(playerOrCharacter: Player | Model, state: boolean) {
	
	let character: any;
	if (playerOrCharacter.IsA("Player")) {
		character = playerOrCharacter.Character
	} else {
		character = playerOrCharacter
	}
	const humanoid = character.Humanoid
	const effects = (character.FindFirstChild("Effects") as Folder)
	const blocking = effects.FindFirstChild("Block")
	
	let parrycd = false

	if (state == true && !blocking) {

		if (!(shared as any).CanAttack(character) && !effects.FindFirstChild("TrueBlock") && !effects.FindFirstChild("CanBlock")) { return }
		if (effects.FindFirstChild("KnockedUp")) { return }

		const anim = character.Humanoid.LoadAnimation((character.FindFirstChild("Anims") as any)?.FindFirstChild("KatanaBlock" as any))
		anim.Name = "Block"
		anim.Play()

		const speed = new Instance("IntValue")
		speed.Name = "Speed"
		speed.Value = -8
		speed.Parent = effects

		const jump = new Instance("IntValue")
		jump.Name = "Jump"
		jump.Value = -99999999
		jump.Parent = effects

		const block = new Instance("StringValue")
		block.Name = "Block"
		block.Value = "Sharp"
		block.Parent = effects

		const b1 = new Instance("Folder", speed)
		b1.Name = "Block"

		const b2 = new Instance("Folder", jump)
		b2.Name = "Block"

		const b3 = new Instance("Folder", block)
		b3.Name = "Block"
		
		if (parrycd == false) {
			parrycd = true
			character.SetAttribute("CanParry",true)
			warn("parry?")
			task.delay(0.4, () => {
				character.SetAttribute("CanParry",false)
				task.task.wait(0.5)
				parrycd = false
			})
		} else {
		}
	} else if (state == false) {

		if (!blocking) { return }

		// task.wait(0.35)

		for (const v of (humanoid.GetPlayingAnimationTracks()) as any[]) {
			if (v.Name == "Block") {
				v.Stop()
			}
		}

		for (const v of (effects.GetChildren()) as any[]) {
			if (v.FindFirstChild("Block")) {
				v.Destroy()
			}
		}

	}
	
}



