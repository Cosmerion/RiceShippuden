import { Service, OnInit } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, TweenService, RunService, Workspace } from "@rbxts/services";
import { DamagePacket, DamageResult } from "shared/types/DamagePacket";

// TODO: inject DataService

const colors: Record<number, Color3> = {
	[1]: Color3.fromRGB(206, 186, 146),
	[2]: Color3.fromRGB(182, 45, 59),
	[3]: Color3.fromRGB(217, 155, 9),
	[4]: Color3.fromRGB(15, 15, 15),
	[5]: Color3.fromRGB(129, 234, 255),
	[6]: Color3.fromRGB(145, 145, 145),
};

function addItem(x: Instance | undefined, t: number) {
	task.delay(t, () => {
		if (x?.IsDescendantOf(game)) x.Destroy();
	});
}

@Service()
export class DamageService implements OnInit {
	// Lazy references — resolved at runtime to avoid circular deps
	private getAttackService(): { StopBlock: (char: Model) => void; HitBox: (char: Model, cf: CFrame, radius: number) => Model[] } {
		// TODO: inject AttackService via constructor when circular dep is resolved
		return require(game
			.GetService("ServerScriptService")
			.WaitForChild("Services")
			.WaitForChild("AttackService") as ModuleScript) as never;
	}

	onInit() {
		// Service initialised
	}

	damage(character: Model | Player, hitchar: Model, packet: DamagePacket): LuaTuple<[boolean, Record<string, unknown>]> {
		const invis: (BasePart | Decal)[] = [];

		// Resolve Player -> Character
		if (character.IsA("Player")) {
			character = (character as Player).Character as Model;
		}
		const attacker = character as Model;

		let didHit = false;
		const extraInfo: Record<string, unknown> = {};

		const InvisChar = (char: Model, Time?: number) => {
			for (const v of char.GetDescendants()) {
				if (v.IsA("BasePart") && (v as BasePart).Transparency < 1) {
					(v as BasePart).Transparency = 1;
					invis.push(v as BasePart);
					if (Time !== undefined) {
						task.wait(Time);
						const idx = invis.indexOf(v as BasePart);
						if (idx !== -1) invis.remove(idx);
						(v as BasePart).Transparency = 0;
						if (v.FindFirstChild("fake")) (v as BasePart).Transparency = 0.99;
						const st = v.FindFirstChild("SetTransparency");
						if (st && st.IsA("NumberValue")) (v as BasePart).Transparency = (st as NumberValue).Value;
					}
				}
				if (v.IsA("Decal")) {
					(v as Decal).Transparency = 1;
					invis.push(v as Decal);
					if (Time !== undefined) {
						task.wait(Time);
						const idx = invis.indexOf(v as Decal);
						if (idx !== -1) invis.remove(idx);
						(v as Decal).Transparency = 0;
						if (v.FindFirstChild("fake")) (v as Decal).Transparency = 0.99;
						const st = v.FindFirstChild("SetTransparency");
						if (st && st.IsA("NumberValue")) (v as Decal).Transparency = (st as NumberValue).Value;
					}
				}
			}
		};

		const Uninvis = () => {
			for (const v of invis) {
				if (v.IsA("BasePart")) {
					(v as BasePart).Transparency = 0;
					if (v.FindFirstChild("fake")) (v as BasePart).Transparency = 0.99;
					const st = v.FindFirstChild("SetTransparency");
					if (st && st.IsA("NumberValue")) (v as BasePart).Transparency = (st as NumberValue).Value;
				} else if (v.IsA("Decal")) {
					(v as Decal).Transparency = 0;
				}
			}
			invis.clear();
		};

		const ShadowClone = (char: Model) => {
			const script = game.GetService("ServerScriptService")
				.FindFirstChild("Services")
				?.FindFirstChild("DamageService") as Script | undefined;
			if (!script) return;
			const afterimage = (script.FindFirstChild("Afterimage") as Model | undefined)?.Clone();
			if (!afterimage) return;
			afterimage.PivotTo((char.FindFirstChild("HumanoidRootPart") as BasePart).CFrame);
			afterimage.Parent = (Workspace.FindFirstChild("Effects") as Folder);
			addItem(afterimage, 0.5);
			for (const v of afterimage.GetChildren()) {
				if (v.IsA("BasePart")) {
					(v as BasePart).CanCollide = false;
					(v as BasePart).Anchored = true;
					const original = char.FindFirstChild(v.Name) as BasePart | undefined;
					if (original) (v as BasePart).CFrame = original.CFrame;
					for (let i = 0.5; i <= 1; i += 0.1) {
						(v as BasePart).Transparency = i;
						task.wait();
					}
					afterimage.Destroy();
				}
			}
		};

		const getReturnInfo = (): LuaTuple<[boolean, Record<string, unknown>]> =>
			$tuple(didHit, extraInfo);

		// --- Anti-cheat checks ---
		if (attacker.Name === "ExternalTV_Man" && hitchar.FindFirstChild("Effects")?.FindFirstChild("AntiExternalTool")) {
			const player = Players.GetPlayerFromCharacter(attacker);
			if (player) player.Kick();
			return getReturnInfo();
		}
		if (hitchar.Name === "ExternalTV_Man" && attacker.FindFirstChild("Effects")?.FindFirstChild("AntiExternalTool")) {
			const player = Players.FindFirstChild(hitchar.Name) as Player | undefined;
			if (player) player.Kick();
			return getReturnInfo();
		}
		if (attacker.Name === "RossThrowItBack" && hitchar.FindFirstChild("Effects")?.FindFirstChild("AntiRossTool")) {
			const player = Players.FindFirstChild(attacker.Name) as Player | undefined;
			if (player) player.Kick();
			return getReturnInfo();
		}
		if (hitchar.Name === "RossThrowItBack" && attacker.FindFirstChild("Effects")?.FindFirstChild("AntiRossTool")) {
			const player = Players.FindFirstChild(hitchar.Name) as Player | undefined;
			if (player) player.Kick();
			return getReturnInfo();
		}
		if (attacker.Name === "kalin4444" && hitchar.FindFirstChild("Effects")?.FindFirstChild("AntiKalinTool")) {
			const player = Players.GetPlayerFromCharacter(attacker);
			if (player) player.Kick();
			return getReturnInfo();
		}
		if (hitchar.Name === "kalin4444" && attacker.FindFirstChild("Effects")?.FindFirstChild("AntiKalinTool")) {
			const player = Players.FindFirstChild(hitchar.Name) as Player | undefined;
			if (player) player.Kick();
			return getReturnInfo();
		}

		// --- Basic validity checks ---
		if (!hitchar) return getReturnInfo();
		if (hitchar.FindFirstChildOfClass("ForceField")) return getReturnInfo();
		if (attacker.FindFirstChildOfClass("ForceField")) return getReturnInfo();
		if (!hitchar.FindFirstChild("Effects")) return getReturnInfo();
		if (!hitchar.FindFirstChild("Humanoid")) return getReturnInfo();

		const isChuninExams = ReplicatedStorage.FindFirstChild("IsChuninExams");
		const chuStage = ReplicatedStorage.FindFirstChild("ChuninExamsStage") as NumberValue | undefined;
		if (isChuninExams && chuStage && chuStage.Value === 0) return getReturnInfo();

		const hitEffects = hitchar.FindFirstChild("Effects") as Folder;
		const attackerEffects = attacker.FindFirstChild("Effects") as Folder;
		const hitHum = hitchar.FindFirstChildOfClass("Humanoid") as Humanoid;
		const script = game.GetService("ServerScriptService")
			.FindFirstChild("Services")
			?.FindFirstChild("DamageService") as Script | undefined;

		// --- damageHum inner function ---
		const damageHum = (hum: Humanoid, dmg: number) => {
			let minHp = 0.1;
			if (packet.executable) minHp = 0;

			const head = hitchar.FindFirstChild("Head") as BasePart | undefined;
			if (head && game.PlaceId === 11990496473) {
				let damCounter = head.FindFirstChild("DamageCounter") as BillboardGui | undefined;
				if (!damCounter && script) {
					damCounter = (script.FindFirstChild("DamageCounter") as BillboardGui | undefined)?.Clone();
				}
				if (damCounter) {
					damCounter.Adornee = head;
					const timerVal = damCounter.FindFirstChild("Timer") as NumberValue | undefined;
					const damVal = damCounter.FindFirstChild("Damage") as NumberValue | undefined;
					const sc = damCounter.FindFirstChild("Script") as Script | undefined;
					if (timerVal) timerVal.Value = 3;
					if (damVal) damVal.Value = (damVal.Value ?? 0) + dmg;
					if (sc) sc.Disabled = false;
					damCounter.Parent = head;
				}
			}

			if (hum.Health !== minHp) {
				const parent = hum.Parent as Model;
				const parentEffects = parent?.FindFirstChild("Effects") as Folder | undefined;
				if (
					parentEffects &&
					!parentEffects.FindFirstChild("Executable") &&
					parent !== attacker
				) {
					const hitByFolder = parentEffects.FindFirstChild("HitBy") as Folder | undefined;
					if (hitByFolder) {
						const existing = hitByFolder.FindFirstChild(attacker.Name) as NumberValue | undefined;
						if (!existing) {
							const dmgInst = new Instance("NumberValue");
							dmgInst.Name = attacker.Name;
							dmgInst.Value = dmg;
							dmgInst.Parent = hitByFolder;
							const lastHit = new Instance("NumberValue");
							lastHit.Name = "LastHit";
							lastHit.Value = tick();
							lastHit.Parent = dmgInst;
						} else {
							const lastHit = existing.FindFirstChild("LastHit") as NumberValue | undefined;
							if (lastHit) {
								if (tick() - lastHit.Value <= 5) {
									existing.Value += dmg;
									lastHit.Value = tick();
								} else {
									existing.Value = dmg;
									lastHit.Value = tick();
								}
							}
						}
					}
				}
				hum.Health = math.clamp(hum.Health - dmg, minHp, math.max(hum.MaxHealth, 0.15));
				const combo = attackerEffects?.FindFirstChild("Combo") as NumberValue | undefined;
				if (combo) combo.Value += 1;
			} else {
				print("Knock the person rn!");
				hum.Health = minHp + 0.1;
				RunService.Heartbeat.Wait();
				hum.Health = minHp;
			}
		};

		// --- Unpack packet fields ---
		let element = packet.element;
		let typee = packet.typee;
		let damage = packet.damage;
		let stun = packet.stun;
		const speed = packet.speed;
		let knockback = packet.knockback;
		const knockbackduration = packet.knockbackduration ?? 0;
		const blockable = packet.blockable ?? false;
		let blockbreak = packet.blockbreak ?? false;
		const ragdoll = packet.ragdoll ?? false;
		let behind = packet.behind ?? false;
		const customanim = packet.customanim;
		const playanim = packet.playanim;
		const subbable = packet.subbable !== false;
		const customsound = packet.customsound;
		const gentle = packet.gentle;
		const boosttai = packet.boosttai ?? false;
		let bleed = packet.bleed ?? false;
		const ice = packet.ice ?? false;
		const steameffect = packet.steamburn ?? false;
		const jumpset = packet.jumpset;
		const speedset = packet.speedset;
		const blueburn = packet.blueburn;
		const burntime = packet.burntime;
		const animspeed = packet.animspeed;
		const stopCarrying = packet.stopcarry ?? false;
		const projectileName = packet.projectilename;
		const HIDAN = packet.hidan ?? false;
		const kisame = packet.kisame ?? false;
		const nametag = packet.nametag;
		const distort = packet.distort ?? false;
		const noragdollhit = packet.noragdollhit ?? false;
		let poison = packet.poison;
		const poisonProc = packet.poisonproc ?? false;
		const chakraDrain = packet.chakradrain;
		const iceProc = packet.iceproc ?? false;
		const frostProc = packet.frostproc ?? false;
		const steelProc = packet.steelproc ?? false;
		const sixtyfour = packet.sixtyfour ?? false;
		const bleedproc = packet.bleedproc ?? false;
		const foxFire = packet.foxfire ?? false;
		const execute = packet.executable ?? false;
		const noanim = packet.noanim ?? false;
		const noleech = packet.noleech ?? false;
		const ignHydro = packet.ignoreHydro ?? false;
		const wrath = packet.wrath ?? false;
		const chakraSteal = packet.chakraSteal;
		const bonebreak = packet.bonebreak ?? false;
		const ignoreragdoll = packet.ignoreragdoll ?? false;
		const SwiftStrike = packet.SwiftStrike ?? false;
		const CrystalStealing = packet.CrystalStealing ?? false;
		const CrystalLifeStealing = packet.CrystalLifeStealing ?? false;

		// --- Poison immunity check ---
		let poisonImmune = false;
		const fromPlayer = Players.GetPlayerFromCharacter(attacker);
		if (fromPlayer) {
			// TODO: inject DataService — previously used game.ServerStorage.PlayerData:FindFirstChild(fromPlayer)
			const data = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(fromPlayer.Name);
			if (data) {
				const morph = data.FindFirstChild("Morph") as StringValue | undefined;
				if (morph && morph.Value === "Orochimaru") poisonImmune = true;
			}
		}

		// --- SProjIFrame check ---
		if (hitEffects.FindFirstChild("SProjIFrame")) {
			const sProjectileNames: Record<string, boolean> = {
				["Water Bowl"]: true,
				["Water Wall"]: true,
			};
			if (projectileName && sProjectileNames[projectileName]) return getReturnInfo();
		}
		if (hitEffects.FindFirstChild("iFrame")) return getReturnInfo();
		if (hitEffects.FindFirstChild("ChuninExamSpectate")) return getReturnInfo();
		if (attackerEffects.FindFirstChild("CantAttack")) return getReturnInfo();
		if (attackerEffects.FindFirstChild("ChuninExamSpectate")) return getReturnInfo();

		const only = hitEffects.FindFirstChild("OnlyAttackableBy") as ObjectValue | undefined;
		if (only && only.Value !== attacker && !attackerEffects.FindFirstChild("9HS")) return getReturnInfo();

		const canOnly = attackerEffects.FindFirstChild("CanOnlyAttack") as ObjectValue | undefined;
		if (canOnly && canOnly.Value !== hitchar) return getReturnInfo();

		if (hitEffects.FindFirstChild("Carried")) return getReturnInfo();
		if (hitEffects.FindFirstChild("SuperArmor")) {
			stun = 0;
			knockback = undefined;
			// knockbackduration left as-is (not mutated)
		}
		if (hitEffects.FindFirstChild("Block") && hitchar.FindFirstChild("ItachiSusanoo")) {
			const itachi = hitchar.FindFirstChild("ItachiSusanoo") as Model | undefined;
			if (itachi?.FindFirstChild("SusanooArmor")?.FindFirstChild("Shield")) {
				const shield = (itachi.FindFirstChild("SusanooArmor") as Model).FindFirstChild("Shield") as BasePart;
				const bp = shield.FindFirstChild("BlockParticle") as ParticleEmitter | undefined;
				if (bp) bp.Emit(80);
				blockbreak = false;
				behind = false;
			}
		}

		if (noragdollhit && hitEffects.FindFirstChild("Ragdolled")) return getReturnInfo();

		// --- World/early damage types ---
		if (typee === "World") {
			damageHum(hitHum, damage);
			didHit = true;
			return getReturnInfo();
		}

		if (typee === "Bugs" && hitEffects.FindFirstChild("HoneySoaked")) {
			damage *= 1.25;
		}

		let elec = false;
		if (attackerEffects.FindFirstChild("Electric") && typee === "Sharp") {
			elec = true;
			damage *= 1.15;
			stun += 0.2;
		}
		if (attackerEffects.FindFirstChild("VacuumBlade") && typee === "Sharp") {
			if (math.random(1, 6) === 1) bleed = true;
		}
		if (attackerEffects.FindFirstChild("ElectricGloves") && element === "Tai") {
			elec = true;
			damage *= 1.3;
			stun += 0.2;
		}
		if (attackerEffects.FindFirstChild("ReleasedDurendal") && typee === "Sharp") {
			damage *= 1.3;
		}
		if (attackerEffects.FindFirstChild("ReleasedHiramekarei") && typee === "Sharp") {
			damage *= 1.2;
		}

		// Hydrification iFrame
		if (hitEffects.FindFirstChild("iFrameE") && element !== "Lightning" && element !== "Chain" && !elec && !ignHydro) {
			extraInfo["Hydrification"] = true;
			return getReturnInfo();
		}
		if (hitEffects.FindFirstChild("iFrameE") && element === "Fire") {
			extraInfo["Hydrification"] = true;
			damage *= 0.5;
			stun = 0;
		}

		if (knockback) {
			if (hitEffects.FindFirstChild("Ragdolled")) {
				knockback.Velocity = knockback.Velocity.div(2);
			}
		}
		if (hitEffects.FindFirstChild("Ragdolled") && !ignoreragdoll) {
			stun /= 2;
			if (!hitEffects.FindFirstChild("WaterWave")) {
				damage /= 2;
			}
		}

		// Damage tracking values
		if (attackerEffects.FindFirstChild("DmgMade")) {
			const dmgMade = attackerEffects.FindFirstChild("DmgMade") as NumberValue;
			if (element === "Tai") dmgMade.Value += damage;
		}
		if (hitEffects.FindFirstChild("DmgTook")) {
			const dmgTook = hitEffects.FindFirstChild("DmgTook") as NumberValue;
			dmgTook.Value += damage;
		}

		if (stopCarrying) {
			const carrying = hitchar.FindFirstChild("Carrying");
			if (carrying) {
				carrying.Destroy();
				print("Stopped Carry");
			}
		}

		let trueblock = false;
		let blockin = false;

		// Clan modifiers
		const lalaLand = Players.GetPlayerFromCharacter(attacker);
		if (lalaLand) {
			// TODO: inject DataService — previously used serverFunctions.GetStat
			const playerData = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(lalaLand.Name);
			const clan = playerData?.FindFirstChild("Clan") as StringValue | undefined;
			if (clan && clan.Value === "Sarutobi" && element === "Fire") {
				damage *= 1.4;
			}
		}

		if (attackerEffects.FindFirstChild("SunBuff") && (element === "Tai" || element === "Fire")) {
			damage *= 1.05;
		}

		// Defense/Damage boost loops
		for (const v of hitEffects.GetChildren()) {
			if (v.Name === "DefenseBoost" && v.IsA("NumberValue")) {
				damage *= (v as NumberValue).Value;
			}
		}
		for (const v of attackerEffects.GetChildren()) {
			if (v.Name === "DamageBoost" && v.IsA("NumberValue")) damage *= (v as NumberValue).Value;
			if (v.Name === "TaiMultiplier" && element === "Tai" && typee !== "Sharp" && v.IsA("NumberValue")) damage *= (v as NumberValue).Value;
			if (v.Name === "SharpMultiplier" && element === "Sharp" && v.IsA("NumberValue")) damage *= (v as NumberValue).Value;
			if (v.Name === "TaiBoost" && element === "Tai" && boosttai && v.IsA("NumberValue")) damage += (v as NumberValue).Value;
			if (v.Name === "SharpBoost" && typee === "Sharp" && v.IsA("NumberValue")) damage += (v as NumberValue).Value;
			if (v.Name === "FireBoost" && element === "Fire" && v.IsA("NumberValue")) damage *= (v as NumberValue).Value;
			if (v.Name === "LightningBoost" && element === "Lightning" && v.IsA("NumberValue")) damage *= (v as NumberValue).Value;
			if (v.Name === "Burn" && element === "Wind" && v.IsA("NumberValue")) damage *= (v as NumberValue).Value;
		}

		if (hitEffects.FindFirstChild("LC") && element === "Wind") damage *= 1.15;
		if (attackerEffects.FindFirstChild("ChakraWeapon") && typee === "Sharp") damage *= 1.15;
		if (hitEffects.FindFirstChild("Metal") && element === "Fire") damage *= 1.35;

		// Clang (Metal/Ribcage + Sharp)
		let clang = false;
		if ((hitEffects.FindFirstChild("Metal") || hitEffects.FindFirstChild("Ribcage")) && typee === "Sharp" && hitchar.FindFirstChild("Torso")) {
			clang = true;
			damage *= 0.25;
			if (script) {
				const a = script.FindFirstChild("SwordBlock")?.Clone() as Sound | undefined;
				if (a) {
					a.Parent = hitchar.FindFirstChild("HumanoidRootPart") as BasePart;
					(a as Sound).Pitch = math.random(12, 15) / 10;
					(a as Sound).Playing = true;
					addItem(a, 1);
				}
				const l = script.FindFirstChild("PointLight")?.Clone() as PointLight | undefined;
				if (l) { l.Parent = hitchar.FindFirstChild("Torso"); addItem(l, 0.05); }
				const ef = script.FindFirstChild("Spark")?.Clone() as ParticleEmitter | undefined;
				if (ef) { ef.Parent = hitchar.FindFirstChild("Torso"); ef.Emit(5); addItem(ef, 2); }
			}
		}

		// KSBuff (Kuroshiro)
		if (attackerEffects.FindFirstChild("KSBuff") && element === "Tai") {
			const buffed = attackerEffects.FindFirstChild("KSBuff") as StringValue;
			if (buffed.Value === "Heal") {
				damage = -damage;
			} else if (buffed.Value === "Burn") {
				damage *= 1.80;
				const bs = ((ServerStorage.FindFirstChild("Assets") as Folder)
					.FindFirstChild("Kuroshiro") as Folder)
					.FindFirstChild("Burn")?.Clone() as Script | undefined;
				if (bs) bs.Parent = hitchar;
			}
		}

		// Sand armor
		if (hitEffects.FindFirstChild("SandArmorDamage")) {
			let col = colors[1];
			// TODO: inject DataService
			const hitdata = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(hitchar.Name);
			if (hitdata) {
				const clanType = (hitdata.FindFirstChild("ClanType") as NumberValue | undefined)?.Value ?? 0;
				if (clanType >= 990) col = colors[2];
				else if (clanType >= 980) col = colors[3];
				else if (clanType >= 970) col = colors[4];
				else if (clanType >= 960) col = colors[5];
				else if (clanType >= 950) col = colors[6];
			}
			if (script) {
				const expPart = script.FindFirstChild("SandExplode")?.Clone() as ParticleEmitter | undefined;
				if (expPart) {
					expPart.Color = new ColorSequence(col);
					expPart.Parent = hitchar.FindFirstChild("HumanoidRootPart");
					expPart.Emit(math.random(3, 4));
					addItem(expPart, 5);
				}
				const a = script.FindFirstChild("SandDamage")?.Clone() as Sound | undefined;
				if (a) {
					a.Parent = hitchar.FindFirstChild("HumanoidRootPart");
					(a as Sound).PlaybackSpeed = new Random().NextNumber(1.8, 2.2);
					(a as Sound).Play();
				}
			}
			const sandDmg = hitEffects.FindFirstChild("SandArmorDamage") as NumberValue;
			sandDmg.Value += damage;

			for (const v of hitchar.GetChildren()) {
				const fake = v.FindFirstChild("Sand") as BasePart | undefined;
				if (fake) {
					task.spawn(() => {
						TweenService.Create(fake, new TweenInfo(0.2), { Transparency: 0.5 } as never).Play();
						task.wait(0.2);
						TweenService.Create(fake, new TweenInfo(0.2), { Transparency: 1 } as never).Play();
					});
				}
			}
		}

		// Crystal sealed
		if (hitEffects.FindFirstChild("CrystalSealed")) {
			const sealamt = hitEffects.FindFirstChild("CrystalSealed") as IntValue;
			sealamt.Value -= 1;
			if (sealamt.Value <= 0) sealamt.Destroy();
			return getReturnInfo();
		}

		if (element !== "Tai" && element !== "Buki" && element !== "Sharp" && hitEffects.FindFirstChild("JIFrame")) {
			return getReturnInfo();
		}

		// Fury counter
		if (subbable) {
			const furyCounter = hitEffects.FindFirstChild("FuryCounter") as BoolValue | undefined;
			if (furyCounter && furyCounter.Value === false) {
				furyCounter.Value = true;
				const hrpA = attacker.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
				const hrpH = hitchar.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
				if (hrpA && hrpH && (hrpA.Position.sub(hrpH.Position)).Magnitude < 80) {
					const furyHit = hitEffects.FindFirstChild("FuryHit") as ObjectValue | undefined;
					if (furyHit) furyHit.Value = attacker;
				}
				return getReturnInfo();
			}
		}

		// Substitution / dodge
		if (subbable) {
			const dodge = hitEffects.FindFirstChild("Dodge");
			const jutsuDodge = hitEffects.FindFirstChild("JutsuDodge");
			const swiftEscape = hitEffects.FindFirstChild("SwiftEscape");

			if (dodge || jutsuDodge) {
				const isSubbing = hitEffects.FindFirstChild("iFrame");
				const subCost = damage * 1.3;
				const chakraVal = hitEffects.FindFirstChild("Chakra") as NumberValue | undefined;

				if (chakraVal && chakraVal.Value >= subCost && !isSubbing) {
					chakraVal.Value -= math.max(subCost, 0);
					extraInfo["Subbed"] = true;

					const doLog = () => {
						const log = ((ServerStorage.FindFirstChild("Assets") as Folder).FindFirstChild("Log") as BasePart | undefined)?.Clone();
						if (log) {
							log.Parent = (Workspace.FindFirstChild("Misc") as Folder);
							(log as BasePart).CFrame = (hitchar.FindFirstChild("HumanoidRootPart") as BasePart).CFrame.mul(new CFrame(0, 1.5, 0));
							const smoke = log.FindFirstChild("Smoke") as ParticleEmitter | undefined;
							if (smoke) smoke.Emit(5);
							addItem(log, 5);
						}
						if (script) {
							const poof = script.FindFirstChild("Poof")?.Clone() as Sound | undefined;
							if (poof) {
								poof.Parent = hitchar.FindFirstChild("HumanoidRootPart");
								(poof as Sound).Playing = true;
								addItem(poof, 2);
							}
						}
					};

					if ((element === "Tai" || element === "Sharp") && dodge) {
						const iFrame = new Instance("Folder");
						iFrame.Name = "iFrame";
						iFrame.Parent = hitEffects;
						addItem(iFrame, 0.2);
						hitchar.FindFirstChild("HumanoidRootPart")?.FindFirstChild("AirComboVel")?.Destroy();
						doLog();
						(hitchar.FindFirstChild("HumanoidRootPart") as BasePart).CFrame =
							(attacker.FindFirstChild("HumanoidRootPart") as BasePart).CFrame.mul(new CFrame(0, 0, 3));
						const stunInst = new Instance("BoolValue");
						stunInst.Name = "Stunned";
						stunInst.Parent = attackerEffects;
						addItem(stunInst, 1);
						const moveInst = new Instance("IntValue");
						moveInst.Name = "Speed";
						moveInst.Value = -99999;
						moveInst.Parent = attackerEffects;
						addItem(moveInst, 1);
						const jumpInst = new Instance("IntValue");
						jumpInst.Name = "Jump";
						jumpInst.Value = -99999;
						jumpInst.Parent = attackerEffects;
						addItem(jumpInst, 1);
						return getReturnInfo();
					} else if (element !== "Tai" && element !== "Sharp" && jutsuDodge) {
						const iFrame = new Instance("Folder");
						iFrame.Name = "iFrame";
						iFrame.Parent = hitEffects;
						addItem(iFrame, 0.2);
						const iFrameNew = new Instance("Folder");
						iFrameNew.Name = "SProjIFrame";
						iFrameNew.Parent = hitEffects;
						addItem(iFrameNew, 1.5);
						doLog();

						let yHeight = 15;
						if ((packet as unknown as { truesub?: boolean }).truesub) yHeight = 30;

						const rayParams = new RaycastParams();
						rayParams.FilterDescendantsInstances = [
							Workspace.FindFirstChild("Alive") as Folder,
							Workspace.FindFirstChild("Projectiles") as Folder,
						];
						rayParams.FilterType = Enum.RaycastFilterType.Blacklist;

						const hitcharHRP = hitchar.FindFirstChild("HumanoidRootPart") as BasePart;
						const attackerHRP = attacker.FindFirstChild("HumanoidRootPart") as BasePart;
						const rayResult = Workspace.Raycast(attackerHRP.Position, new Vector3(0, yHeight, 0), rayParams);
						if (rayResult) {
							yHeight = math.max(math.abs((rayResult.Position.Y - 1.5) - (attackerHRP.Position.Y - 1.5)), 0);
						}
						hitcharHRP.CFrame = hitcharHRP.CFrame.mul(new CFrame(0, yHeight, 0));
						return getReturnInfo();
					}
				}
			} else if (swiftEscape) {
				if (element === "Tai") {
					const hitcharHRP = hitchar.FindFirstChild("HumanoidRootPart") as BasePart;
					const attackerHRP = attacker.FindFirstChild("HumanoidRootPart") as BasePart;

					const swiftEscapeFolder = script?.FindFirstChild("SwiftEscape") as Folder | undefined;
					const FlipAnim = swiftEscapeFolder
						? hitHum.LoadAnimation(swiftEscapeFolder.FindFirstChild("Flip") as Animation)
						: undefined;

					hitcharHRP.FindFirstChild("AirComboVel")?.Destroy();
					InvisChar(hitchar);

					const DestroyLater: Instance[] = [];

					const attacking = new Instance("BoolValue");
					attacking.Name = "Attacking";
					attacking.Parent = hitEffects;
					DestroyLater.push(attacking);

					const SuperArmor = new Instance("Folder");
					SuperArmor.Name = "SuperArmor";
					SuperArmor.Parent = hitEffects;
					DestroyLater.push(SuperArmor);

					const iFrameInst = new Instance("BoolValue");
					iFrameInst.Name = "iFrame";
					iFrameInst.Parent = hitEffects;
					DestroyLater.push(iFrameInst);

					const speedInst = new Instance("IntValue");
					speedInst.Name = "Speed";
					speedInst.Value = -99999;
					speedInst.Parent = hitEffects;
					DestroyLater.push(speedInst);

					const jumpInst = new Instance("IntValue");
					jumpInst.Name = "Jump";
					jumpInst.Value = -99999;
					jumpInst.Parent = hitEffects;
					DestroyLater.push(jumpInst);

					this.damage(hitchar, attacker, {
						element: "Tai",
						typee: "Blunt",
						damage: 0.3,
						stun: 0.4,
					});

					const swiftGroundSlam = swiftEscapeFolder?.FindFirstChild("GroundSlam") as Animation | undefined;
					const Animation = swiftGroundSlam ? hitHum.LoadAnimation(swiftGroundSlam) : undefined;
					if (Animation) {
						Animation.Play();
						Animation.AdjustSpeed(1.8);
					}

					const vel = new Instance("BodyVelocity");
					vel.MaxForce = new Vector3(math.huge, math.huge, math.huge);
					vel.Velocity = attackerHRP.CFrame.LookVector.mul(-10).add(new Vector3(0, 25, 0));
					DestroyLater.push(vel);

					if (script) {
						const escapeSnd = (swiftEscapeFolder?.FindFirstChild("Escape") as Sound | undefined)?.Clone();
						if (escapeSnd) {
							escapeSnd.Parent = hitchar.FindFirstChild("Head");
							escapeSnd.Playing = true;
							addItem(escapeSnd, 2);
						}
						const flash = (swiftEscapeFolder?.FindFirstChild("ParticleEmitter2") as ParticleEmitter | undefined)?.Clone();
						if (flash) {
							flash.Parent = hitcharHRP;
							flash.Emit(5);
							addItem(flash, 2);
						}
					}

					if (Animation) {
						Animation.GetMarkerReachedSignal("Slam").Connect(() => {
							Uninvis();
							if (script) {
								const smash = (script.FindFirstChild("SwiftEscape")?.FindFirstChild("smash") as BasePart | undefined)?.Clone();
								if (smash) {
									smash.Parent = Workspace;
									(smash as BasePart).Position = attackerHRP.Position;
									const att = smash.FindFirstChild("Attachment") as Attachment | undefined;
									const att2 = smash.FindFirstChild("Attachment2") as Attachment | undefined;
									(att?.FindFirstChild("ParticleEmitter") as ParticleEmitter | undefined)?.Emit(30);
									(att2?.FindFirstChild("ParticleEmitter2") as ParticleEmitter | undefined)?.Emit(100);
									addItem(smash, 3);
								}
							}

							hitcharHRP.CFrame = attackerHRP.CFrame.mul(new CFrame(0, 5, 0));

							this.damage(hitchar, attacker, {
								element: "Tai",
								typee: "Blunt",
								damage: 15,
								stun: 2,
								speed: -7,
								knockback: undefined,
								knockbackduration: 0.15,
								blockable: true,
								blockbreak: false,
								ragdoll: false,
								behind: false,
								customanim: undefined,
								subbable: true,
							});

							FlipAnim?.Play();

							let ShadowCon: RBXScriptConnection | undefined;
							task.spawn(() => {
								ShadowCon = RunService.Heartbeat.Connect(() => {
									ShadowClone(hitchar);
								});
							});

							vel.Parent = hitcharHRP;
							InvisChar(hitchar);

							Animation!.GetMarkerReachedSignal("End").Connect(() => {
								FlipAnim?.Stop();
								Uninvis();
								ShadowCon?.Disconnect();
								for (const inst of DestroyLater) inst.Destroy();
							});
						});
					}

					return getReturnInfo();
				}
			}
		}

		// --- Gentle Fist (Byakugan) ---
		const byak = attackerEffects.FindFirstChild("ByakuganOn") as NumberValue | undefined;
		if (typee === "Blunt" && element === "Tai" && (gentle === 1 || gentle === 2 || gentle === 3) as unknown as boolean) {
			if (byak) {
				const twinDragon = attackerEffects.FindFirstChild("TwinDragonFist");
				let drain: number;
				if (hitEffects.FindFirstChild("ChakraSealed")) {
					drain = 4;
				} else {
					drain = 4 + byak.Value * 4;
				}
				if (sixtyfour) drain /= 3;
				if (twinDragon) drain += 15;

				const hitChakra = hitEffects.FindFirstChild("Chakra") as NumberValue | undefined;
				if (hitChakra) {
					if (!hitEffects.FindFirstChild("Block")) {
						hitChakra.Value -= drain;
					}
					if (byak.Value > 1 || sixtyfour) {
						if (!hitEffects.FindFirstChild("Block")) {
							let ghits = hitEffects.FindFirstChild("GentleHits") as IntValue | undefined;
							let procv = 0;
							if (ghits) {
								procv = ghits.Value + 1;
								ghits.Destroy();
								if (procv >= 14 && !hitEffects.FindFirstChild("ChakraSealCD")) {
									hitEffects.FindFirstChild("ChakraSealed")?.Destroy();
									// TODO: inject DataService
									const data = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(hitchar.Name);
									const titleVal = data?.FindFirstChild("Title") as StringValue | undefined;
									if (titleVal?.Value !== "Akatsuki") {
										const cproc = new Instance("Folder");
										cproc.Name = "ChakraSealed";
										cproc.Parent = hitEffects;
										addItem(cproc, 20);
									}
									const ccd = new Instance("Folder");
									ccd.Name = "ChakraSealCD";
									ccd.Parent = hitEffects;
									addItem(ccd, 30);
								} else {
									const newprocef = new Instance("IntValue");
									newprocef.Name = "GentleHits";
									newprocef.Value = procv;
									newprocef.Parent = hitEffects;
									addItem(newprocef, 30);
								}
							} else {
								const newprocef = new Instance("IntValue");
								newprocef.Name = "GentleHits";
								newprocef.Value = 1;
								newprocef.Parent = hitEffects;
								addItem(newprocef, 30);
							}
						}
					}
				}

				const torso = hitchar.FindFirstChild("Torso") as BasePart | undefined;
				const gentleAssets = ((ServerStorage.FindFirstChild("Assets") as Folder).FindFirstChild("GentleHits") as Folder | undefined);

				const spawnGentleEffect = (idx: number) => {
					if (!torso || !gentleAssets) return;
					const e = (gentleAssets.FindFirstChild(tostring(idx)) as ParticleEmitter | undefined)?.Clone();
					if (!e) return;
					e.Parent = torso;
					addItem(e, 2);
					if (behind) (e as ParticleEmitter).EmissionDirection = Enum.NormalId.Front;
					task.spawn(() => { task.wait(0.15); (e as ParticleEmitter).Enabled = false; });
				};

				if (gentle === 1) spawnGentleEffect(1);
				if (gentle === 2) spawnGentleEffect(2);
				if (gentle === 3) { spawnGentleEffect(1); spawnGentleEffect(2); }
			}
		}

		// --- Block check ---
		if (hitEffects.FindFirstChild("Block") && !behind) {
			blockin = true;
			if (knockback) {
				knockback.Velocity = knockback.Velocity.div(2);
				if (nametag === "Rising Wind") knockback = undefined;
			}
		}

		if (hitEffects.FindFirstChild("Block") && blockable && !blockbreak && !behind) {
			trueblock = true;
			const m = math.random(1, 4);
			hitHum.LoadAnimation(script?.FindFirstChild("Blocks")?.FindFirstChild(tostring(m)) as Animation).Play();
			extraInfo["Blocked"] = true;

			const blockVal = (hitEffects.FindFirstChild("Block") as StringValue | undefined)?.Value;

			if (blockVal === "Sharp" && typee === "Sharp" && !clang && script) {
				const a = script.FindFirstChild("SwordBlock")?.Clone() as Sound | undefined;
				if (a) { a.Parent = hitchar.FindFirstChild("HumanoidRootPart"); a.Pitch = math.random(12, 15) / 10; a.Playing = true; addItem(a, 1); }
				const l = script.FindFirstChild("PointLight")?.Clone() as PointLight | undefined;
				if (l) { l.Parent = hitchar.FindFirstChild("Torso"); addItem(l, 0.05); }
				const ef = script.FindFirstChild("Spark")?.Clone() as ParticleEmitter | undefined;
				if (ef) { ef.Parent = hitchar.FindFirstChild("Torso"); ef.Emit(5); addItem(ef, 2); }
			} else if (blockVal === "Blunt" && typee === "Sharp" && !clang && script) {
				const a = script.FindFirstChild("BlockSound")?.Clone() as Sound | undefined;
				if (a) { a.Parent = hitchar.FindFirstChild("HumanoidRootPart"); a.Pitch = math.random(12, 15) / 10; a.Playing = true; addItem(a, 1); }
				if (!(hitEffects.FindFirstChild("EarthGloves") || hitEffects.FindFirstChild("CES3") || hitEffects.FindFirstChild("HandGuard"))) {
					damageHum(hitHum, damage / 10);
					const m2 = math.random(1, 3);
					const s = (script.FindFirstChild("Stabs")?.FindFirstChild("Slash" + tostring(m2)) as Sound | undefined)?.Clone();
					if (s) { s.Parent = hitchar.FindFirstChild("HumanoidRootPart"); s.Playing = true; addItem(s, 1); }
					const bloods = script.FindFirstChild("Bloods")?.Clone() as ParticleEmitter | undefined;
					if (bloods) { bloods.Parent = hitchar.FindFirstChild("Torso"); bloods.Emit(5); addItem(bloods, 2); }
				}
			} else if (script) {
				const a = script.FindFirstChild("BlockSound")?.Clone() as Sound | undefined;
				if (a) { a.Parent = hitchar.FindFirstChild("HumanoidRootPart"); a.Pitch = math.random(12, 15) / 10; a.Playing = true; addItem(a, 1); }
			}
		}

		// ===== Main damage block (not blocked) =====
		if (!trueblock) {
			// OneCut passive
			if (attackerEffects.FindFirstChild("OneCut") && typee === "Sharp") {
				attacker.FindFirstChildOfClass("Humanoid")!.Health += 3;
				if (!hitchar.FindFirstChild("SPCOOL") && !hitchar.FindFirstChild("ShadowPassive")) {
					const sp = ((ServerStorage.FindFirstChild("Assets") as Folder).FindFirstChild("ShadowPassive") as Script | undefined)?.Clone();
					if (sp) { sp.Parent = hitchar; (sp as Script).Disabled = false; }
					const cd = new Instance("Folder");
					cd.Name = "SPCOOL";
					cd.Parent = hitchar;
					addItem(cd, 25);
				}
			}

			// Chain leech
			if (element === "Chain" && hitEffects.FindFirstChild("Chakra") && attackerEffects.FindFirstChild("Chakra") && !noleech) {
				const chakraVal = hitEffects.FindFirstChild("Chakra") as NumberValue & { MaxValue: number };
				const loss = chakraVal.MaxValue * 0.05;
				(hitEffects.FindFirstChild("Chakra") as NumberValue).Value -= loss;
				(attackerEffects.FindFirstChild("Chakra") as NumberValue).Value += loss;
			}

			// Cursed redirect
			if (hitEffects.FindFirstChild("Cursed")) {
				const cursedVal = (hitEffects.FindFirstChild("Cursed") as StringValue).Value;
				const chr = (Workspace.FindFirstChild("Alive") as Folder)?.FindFirstChild(cursedVal) as Model | undefined;
				if (chr) {
					damage = 0;
					typee = "Blunt";
					task.spawn(() => {
						const newpacket = { ...packet } as DamagePacket;
						newpacket.behind = true;
						newpacket.subbable = false;
						this.damage(hitchar, chr, newpacket);
					});
				}
			}

			// Poison proc
			if (poisonProc && !poisonImmune) {
				const procef = hitEffects.FindFirstChild("PoisonProc") as IntValue | undefined;
				if (procef) {
					const procv = procef.Value + 1;
					procef.Destroy();
					if (procv >= 7) {
						poison = true;
					} else {
						const np = new Instance("IntValue");
						np.Name = "PoisonProc";
						np.Value = procv;
						np.Parent = hitEffects;
						addItem(np, 30);
					}
				} else {
					const np = new Instance("IntValue");
					np.Name = "PoisonProc";
					np.Value = 1;
					np.Parent = hitEffects;
					addItem(np, 30);
				}
			}

			// Poison apply
			if ((typee === "Poison" || poison) && !hitEffects.FindFirstChild("Poison") && !poisonImmune) {
				const e = new Instance("BoolValue");
				e.Name = "Poison";
				let dmgPerTick = 0.5;
				if ((packet as unknown as { kusanagi?: boolean; stabby?: boolean }).kusanagi || (packet as unknown as { stabby?: boolean }).stabby) dmgPerTick = 0.75;

				if (typee === "Poison") {
					let wet: ParticleEmitter | undefined;
					if (!hitchar.FindFirstChild("Torso")?.FindFirstChild("PoisonWet") && script) {
						wet = (script.FindFirstChild("PoisonWet") as ParticleEmitter | undefined)?.Clone();
						if (wet) wet.Parent = hitchar.FindFirstChild("Torso");
					}
					e.Parent = hitEffects;
					addItem(e, 10);
					task.spawn(() => {
						while (e.Parent === hitEffects) {
							task.wait(0.2);
							damageHum(hitHum, dmgPerTick);
						}
						if (wet) wet.Destroy();
					});
				} else if (poison) {
					e.Parent = hitEffects;
					addItem(e, poison as unknown as number);
					let wet: ParticleEmitter | undefined;
					if (!hitchar.FindFirstChild("Torso")?.FindFirstChild("PoisonWet") && script) {
						wet = (script.FindFirstChild("PoisonWet") as ParticleEmitter | undefined)?.Clone();
						if (wet) wet.Parent = hitchar.FindFirstChild("Torso");
					}
					task.spawn(() => {
						while (e.Parent === hitEffects) {
							task.wait(0.2);
							damageHum(hitHum, dmgPerTick);
						}
						if (wet) wet.Destroy();
					});
				}
			}

			// CrystalStealing
			if (CrystalStealing) {
				task.spawn(() => {
					while (!hitEffects.FindFirstChild("IsCrystalSealed")) task.wait();
					print("ah");
					const chakra = hitEffects.FindFirstChild("Chakra") as NumberValue;
					const drain = 6;
					let particle: ParticleEmitter | undefined;
					let sound: Sound | undefined;
					if (script) {
						particle = (script.FindFirstChild("Lazy")?.FindFirstChild("Drain") as ParticleEmitter | undefined)?.Clone();
						if (particle) particle.Parent = hitchar.FindFirstChild("Torso");
						sound = (script.FindFirstChild("Lazy")?.FindFirstChild("DrainSound") as Sound | undefined)?.Clone();
						if (sound) { sound.Parent = hitchar.FindFirstChild("Torso"); sound.Play(); sound.Looped = true; }
					}
					while (!(chakra.Value <= 0 && !hitEffects.FindFirstChild("IsCrystalSealed"))) {
						task.wait(0.75);
						chakra.Value -= drain;
						(attackerEffects.FindFirstChild("Chakra") as NumberValue).Value += drain;
						print(hitEffects.FindFirstChild("IsCrystalSealed"));
					}
					particle?.Destroy();
					sound?.Destroy();
				});
			}

			// CrystalLifeStealing
			if (CrystalLifeStealing) {
				task.spawn(() => {
					while (!hitEffects.FindFirstChild("IsCrystalSealed")) task.wait();
					print("ah");
					let Health = hitchar.WaitForChild("Humanoid", math.huge) as Humanoid;
					const drain = 6;
					let particle: ParticleEmitter | undefined;
					let sound: Sound | undefined;
					if (script) {
						particle = (script.FindFirstChild("Lazy")?.FindFirstChild("Drain") as ParticleEmitter | undefined)?.Clone();
						if (particle) {
							particle.Parent = hitchar.FindFirstChild("Torso");
							particle.Color = new ColorSequence([
								new ColorSequenceKeypoint(0, Color3.fromRGB(255, 87, 87)),
								new ColorSequenceKeypoint(0.5, Color3.fromRGB(200, 56, 56)),
								new ColorSequenceKeypoint(1, Color3.fromRGB(255, 85, 85)),
							]);
						}
						sound = (script.FindFirstChild("Lazy")?.FindFirstChild("DrainSound") as Sound | undefined)?.Clone();
						if (sound) { sound.Parent = hitchar.FindFirstChild("Torso"); sound.Play(); sound.Looped = true; }
					}
					let hpVal = Health.Health;
					while (hitEffects.FindFirstChild("IsCrystalSealed") && hpVal > 1) {
						task.wait(0.75);
						print("Check");
						hpVal -= drain;
						const myHealth = attacker.FindFirstChildOfClass("Humanoid");
						if (myHealth) myHealth.Health += drain;
					}
					particle?.Destroy();
					sound?.Destroy();
				});
			}

			// Normal burn
			if ((typee === "Burn" || burntime) && !(hitEffects.FindFirstChild("Burn") || hitEffects.FindFirstChild("Wet") || hitEffects.FindFirstChild("Hydrification"))) {
				let burning = true;
				const brn = burntime ?? 7;
				task.spawn(() => { task.wait(brn); burning = false; });
				const ef = new Instance("BoolValue");
				ef.Name = "Burn";
				ef.Parent = hitEffects;
				addItem(ef, brn);
				if (script) {
					const emit = script.FindFirstChild("Burn")?.Clone() as ParticleEmitter | undefined;
					if (emit) { emit.Parent = hitchar.FindFirstChild("Torso"); addItem(emit, brn); }
					const flame = script.FindFirstChild("Flame")?.Clone() as Sound | undefined;
					if (flame) { flame.Parent = hitchar.FindFirstChild("Torso"); flame.Playing = true; addItem(flame, brn); }
					task.spawn(() => {
						while (!(hitEffects.FindFirstChild("Wet") || hitEffects.FindFirstChild("Hydrification")) && burning) {
							task.wait(0.1);
							damageHum(hitHum, 0.15);
						}
						if (hitEffects.FindFirstChild("Wet") || hitEffects.FindFirstChild("Hydrification")) {
							const cool = script.FindFirstChild("Extinguish")?.Clone() as ParticleEmitter | undefined;
							if (cool) { cool.Parent = hitchar.FindFirstChild("Torso"); cool.Emit(15); addItem(cool, 4); }
							const cool2 = script.FindFirstChild("Sizzle")?.Clone() as Sound | undefined;
							if (cool2) { cool2.Parent = hitchar.FindFirstChild("Torso"); cool2.Playing = true; addItem(cool2, 4); }
						}
						flame?.Destroy();
						if (emit) emit.Enabled = false;
						ef.Destroy();
						task.wait(2);
						emit?.Destroy();
					});
				}
			}

			// Blue burn
			if ((typee === "BBurn" || blueburn) && !(hitEffects.FindFirstChild("Burn") || hitEffects.FindFirstChild("Wet") || hitEffects.FindFirstChild("Hydrification"))) {
				let burning = true;
				const brn = (blueburn !== undefined && blueburn !== false) ? (blueburn as unknown as number) : 5;
				task.spawn(() => { task.wait(brn); burning = false; });
				const ef = new Instance("BoolValue");
				ef.Name = "Burn";
				ef.Parent = hitEffects;
				addItem(ef, brn);
				if (script) {
					const emit = script.FindFirstChild("BlueFire")?.Clone() as ParticleEmitter | undefined;
					if (emit) { emit.Parent = hitchar.FindFirstChild("Torso"); addItem(emit, brn); }
					const flame = script.FindFirstChild("Flame")?.Clone() as Sound | undefined;
					if (flame) { flame.Parent = hitchar.FindFirstChild("Torso"); flame.Playing = true; addItem(flame, brn); }
					task.spawn(() => {
						while (!(hitEffects.FindFirstChild("Wet") || hitEffects.FindFirstChild("Hydrification")) && burning) {
							task.wait(0.1);
							damageHum(hitHum, 0.4);
						}
						if (hitEffects.FindFirstChild("Wet") || hitEffects.FindFirstChild("Hydrification")) {
							const cool = script.FindFirstChild("Extinguish")?.Clone() as ParticleEmitter | undefined;
							if (cool) { cool.Parent = hitchar.FindFirstChild("Torso"); cool.Emit(15); addItem(cool, 4); }
							const cool2 = script.FindFirstChild("Sizzle")?.Clone() as Sound | undefined;
							if (cool2) { cool2.Parent = hitchar.FindFirstChild("Torso"); cool2.Playing = true; addItem(cool2, 4); }
						}
						flame?.Destroy();
						if (emit) emit.Enabled = false;
						ef.Destroy();
						task.wait(2);
						emit?.Destroy();
					});
				}
			}

			// Steel proc
			if (steelProc) {
				hitEffects.FindFirstChild("SteelProc")?.Destroy();
				const proc = new Instance("Folder");
				proc.Name = "SteelProc";
				proc.Parent = hitEffects;
				addItem(proc, 15);
			}

			// Ice proc
			if (iceProc) {
				const procef = hitEffects.FindFirstChild("IceProc") as IntValue | undefined;
				if (procef) {
					const procv = procef.Value + 1;
					procef.Destroy();
					if (procv >= 7) {
						if (script) {
							const ss = script.FindFirstChild("IceHit")?.Clone() as Sound | undefined;
							if (ss) { ss.Parent = hitchar.FindFirstChild("HumanoidRootPart"); ss.Play(); addItem(ss, 1); }
							const pert = script.FindFirstChild("IceProc")?.Clone() as ParticleEmitter | undefined;
							if (pert) { pert.Parent = hitchar.FindFirstChild("HumanoidRootPart"); pert.Emit(15); addItem(pert, 1); }
						}
						hitEffects.FindFirstChild("IceSlow")?.Destroy();
						const procspb = new Instance("Folder");
						procspb.Name = "IceSlow";
						procspb.Parent = hitEffects;
						addItem(procspb, 10);
					} else {
						const np = new Instance("IntValue");
						np.Name = "IceProc";
						np.Value = procv;
						np.Parent = hitEffects;
						addItem(np, 30);
					}
				} else {
					const np = new Instance("IntValue");
					np.Name = "IceProc";
					np.Value = 1;
					np.Parent = hitEffects;
					addItem(np, 30);
				}
			}

			// Frost proc
			if (frostProc) {
				const procef = hitEffects.FindFirstChild("IceProc") as IntValue | undefined;
				if (procef) {
					const procv = procef.Value + 1;
					procef.Destroy();
					if (procv >= 1) {
						if (script) {
							const ss = script.FindFirstChild("IceHit")?.Clone() as Sound | undefined;
							if (ss) { ss.Parent = hitchar.FindFirstChild("HumanoidRootPart"); ss.Play(); addItem(ss, 1); }
							const pert = script.FindFirstChild("IceProc")?.Clone() as ParticleEmitter | undefined;
							if (pert) { pert.Parent = hitchar.FindFirstChild("HumanoidRootPart"); pert.Emit(15); addItem(pert, 1); }
						}
						hitEffects.FindFirstChild("IceSlow")?.Destroy();
						const procspb = new Instance("Folder");
						procspb.Name = "IceSlow";
						procspb.Parent = hitEffects;
						addItem(procspb, 10);
					} else {
						const np = new Instance("IntValue");
						np.Name = "IceProc";
						np.Value = procv;
						np.Parent = hitEffects;
						addItem(np, 30);
					}
				} else {
					const np = new Instance("IntValue");
					np.Name = "IceProc";
					np.Value = 1;
					np.Parent = hitEffects;
					addItem(np, 30);
				}
			}

			// SwiftStrike — TODO: implement full logic
			if (SwiftStrike) {
				// TODO: implement SwiftStrike effect
			}

			// Ice (direct)
			if (ice) {
				const procef = hitEffects.FindFirstChild("IceProc") as IntValue | undefined;
				if (procef) {
					const procv = procef.Value + 1;
					procef.Destroy();
					if (procv >= 0) {
						if (script) {
							const ss = script.FindFirstChild("IceHit")?.Clone() as Sound | undefined;
							if (ss) { ss.Parent = hitchar.FindFirstChild("HumanoidRootPart"); ss.Play(); addItem(ss, 1); }
							const pert = script.FindFirstChild("IceProc")?.Clone() as ParticleEmitter | undefined;
							if (pert) { pert.Parent = hitchar.FindFirstChild("HumanoidRootPart"); pert.Emit(15); addItem(pert, 1); }
						}
						hitEffects.FindFirstChild("IceSlow")?.Destroy();
						const procspb = new Instance("Folder");
						procspb.Name = "IceSlow";
						procspb.Parent = hitEffects;
						addItem(procspb, 10);
					} else {
						const np = new Instance("IntValue");
						np.Name = "IceProc";
						np.Value = procv;
						np.Parent = hitEffects;
						addItem(np, 30);
					}
				} else {
					const np = new Instance("IntValue");
					np.Name = "IceProc";
					np.Value = 1;
					np.Parent = hitEffects;
					addItem(np, 30);
				}
			}

			// Fox fire proc
			if (foxFire) {
				const procef = hitEffects.FindFirstChild("Foxy") as NumberValue | undefined;
				if (procef) {
					const procv = procef.Value + 1;
					procef.Destroy();
					if (procv >= 2) {
						const stunVal = new Instance("Folder");
						stunVal.Name = "Stunned";
						stunVal.Parent = hitEffects;
						addItem(stunVal, 0.75);
					} else {
						const np = new Instance("NumberValue");
						np.Name = "Foxy";
						np.Value = procv;
						np.Parent = hitEffects;
						addItem(np, 0.8);
					}
				} else {
					const np = new Instance("NumberValue");
					np.Name = "Foxy";
					np.Value = 0;
					np.Parent = hitEffects;
					addItem(np, 0.8);
				}
			}

			// Bleed proc
			if (bleedproc) {
				const procef = hitEffects.FindFirstChild("BleedProc") as IntValue | undefined;
				if (procef) {
					const procv = procef.Value + 1;
					procef.Destroy();
					if (procv >= 7) {
						bleed = true;
					} else {
						const np = new Instance("IntValue");
						np.Name = "BleedProc";
						np.Value = procv;
						np.Parent = hitEffects;
						addItem(np, 30);
					}
				} else {
					const np = new Instance("IntValue");
					np.Name = "BleedProc";
					np.Value = 1;
					np.Parent = hitEffects;
					addItem(np, 30);
				}
			}

			// Splash / Wet
			if (typee === "Splash" && !hitEffects.FindFirstChild("Wet") && hitchar.FindFirstChild("Torso") && script) {
				const torso = hitchar.FindFirstChild("Torso") as BasePart;
				const wet = script.FindFirstChild("Wet")?.Clone() as ParticleEmitter | undefined;
				if (wet) { wet.Parent = torso; addItem(wet, 8); }
				const wetval = new Instance("IntValue");
				wetval.Name = "Speed";
				wetval.Value = -1;
				wetval.Parent = hitEffects;
				addItem(wetval, 8);
				const wet2 = new Instance("BoolValue");
				wet2.Name = "Wet";
				wet2.Parent = hitEffects;
				addItem(wet2, 8);
			}

			// Distort
			if (distort) {
				const hitPlayer = Players.GetPlayerFromCharacter(hitchar);
				if (hitPlayer) {
					(ReplicatedStorage.FindFirstChild("Distort") as RemoteEvent | undefined)?.FireClient(hitPlayer);
				}
			}

			// Shock
			if (typee === "Shock" && !hitEffects.FindFirstChild("SHOCKED")) {
				const aa = new Instance("Folder");
				aa.Name = "SHOCKED";
				aa.Parent = hitEffects;
				addItem(aa, 7);
				coroutine.wrap(() => {
					for (let i = 1; i <= 3; i++) {
						task.wait(2);
						damageHum(hitHum, 0.5);
						if (script) {
							const ef = script.FindFirstChild("Shock")?.Clone() as ParticleEmitter | undefined;
							if (ef) { ef.Parent = hitchar.FindFirstChild("HumanoidRootPart"); ef.Emit(10); addItem(ef, 2); }
							const snd = script.FindFirstChild("ShockS")?.Clone() as Sound | undefined;
							if (snd) { snd.Parent = hitchar.FindFirstChild("HumanoidRootPart"); snd.Playing = true; addItem(snd, 2); }
						}
						const stunInst = new Instance("BoolValue");
						stunInst.Name = "Stunned";
						stunInst.Parent = hitEffects;
						addItem(stunInst, 0.4);
						const spd = new Instance("IntValue");
						spd.Name = "SpeedSet";
						spd.Value = 6;
						spd.Parent = hitEffects;
						addItem(spd, 0.4);
						const mm = math.random(1, 3);
						hitHum.LoadAnimation(script?.FindFirstChild("Stuns")?.FindFirstChild(tostring(mm)) as Animation).Play();
					}
				})();
			}

			// ShockS
			if (typee === "ShockS" && !hitEffects.FindFirstChild("SHOCKED")) {
				const aa = new Instance("Folder");
				aa.Name = "SHOCKED";
				aa.Parent = hitEffects;
				addItem(aa, 7);
				coroutine.wrap(() => {
					task.wait(2);
					damageHum(hitHum, 0.5);
					if (script) {
						const ef = script.FindFirstChild("Shock")?.Clone() as ParticleEmitter | undefined;
						if (ef) { ef.Parent = hitchar.FindFirstChild("HumanoidRootPart"); ef.Emit(10); addItem(ef, 2); }
						const snd = script.FindFirstChild("ShockS")?.Clone() as Sound | undefined;
						if (snd) { snd.Parent = hitchar.FindFirstChild("HumanoidRootPart"); snd.Playing = true; addItem(snd, 2); }
					}
					const stunInst = new Instance("BoolValue");
					stunInst.Name = "Stunned";
					stunInst.Parent = hitEffects;
					addItem(stunInst, 0.4);
					const spd = new Instance("IntValue");
					spd.Name = "SpeedSet";
					spd.Value = 6;
					spd.Parent = hitEffects;
					addItem(spd, 0.4);
					const mm = math.random(1, 3);
					hitHum.LoadAnimation(script?.FindFirstChild("Stuns")?.FindFirstChild(tostring(mm)) as Animation).Play();
				})();
			}

			// Element interaction modifiers
			if (element === "Fire" && hitEffects.FindFirstChild("Wet")) damage *= 0.65;
			if ((element === "Lightning" || elec) && hitEffects.FindFirstChild("Wet")) {
				if (typee !== "WetBoost") damage *= 1.15;
				else if (element === "Lightning" && hitEffects.FindFirstChild("HealingCloak")) damage *= 0.8;
				else damage *= 1.3;
			}
			if (element === "Wind" && hitEffects.FindFirstChild("Burn")) damage *= 1.10;
			if (element === "Earth" && hitEffects.FindFirstChild("Wet") && script) {
				const swamp1 = script.FindFirstChild("Swamp1")?.Clone() as Sound | undefined;
				if (swamp1) { swamp1.Parent = attacker.FindFirstChild("Head"); swamp1.Playing = true; }
				const grime = script.FindFirstChild("Swamp")?.Clone() as ParticleEmitter | undefined;
				if (grime) { grime.Parent = hitchar.FindFirstChild("Torso"); addItem(grime, 2); }
				const speedInst = new Instance("IntValue");
				speedInst.Name = "SpeedSet";
				speedInst.Value = 4;
				speedInst.Parent = hitEffects;
				addItem(speedInst, 2);
			}

			// Bleed
			if (bleed) {
				if (!hitEffects.FindFirstChild("Bleed") && hitchar.FindFirstChild("Torso") && script) {
					const c = new Instance("BoolValue");
					c.Name = "Bleed";
					c.Parent = hitEffects;
					const particle = (script.FindFirstChild("BleedP")?.FindFirstChild("Attachment") as Attachment | undefined)?.Clone();
					if (particle) { particle.Parent = hitchar.FindFirstChild("Torso"); addItem(particle, 11); }
					addItem(c, 10);
					if (HIDAN) {
						attackerEffects.FindFirstChild("BLEEDED")?.Destroy();
						const BLEEDVAL = new Instance("StringValue");
						BLEEDVAL.Name = "BLEEDED";
						BLEEDVAL.Value = hitchar.Name;
						BLEEDVAL.Parent = attackerEffects;
					}
					task.spawn(() => {
						while (c.Parent === hitEffects) {
							task.wait(0.1);
							damageHum(hitHum, 0.25);
						}
						if (particle) (particle.FindFirstChild("Blood") as ParticleEmitter | undefined)!.Enabled = false;
					});
				}
			}

			// Bone break
			if (bonebreak) {
				if (!hitEffects.FindFirstChild("Bloods") && hitchar.FindFirstChild("Torso") && script) {
					const ef = script.FindFirstChild("Bloods")?.Clone() as ParticleEmitter | undefined;
					if (ef) { ef.Parent = hitchar.FindFirstChild("Torso"); ef.Emit(5); addItem(ef, 3); }
					const s = script.FindFirstChild("BlockBreak")?.Clone() as Sound | undefined;
					if (s) { s.Parent = hitchar.FindFirstChild("Head"); s.Play(); }
					const s2 = script.FindFirstChild("Crack")?.Clone() as Sound | undefined;
					if (s2) { s2.Parent = hitchar.FindFirstChild("Head"); s2.Play(); }
					const speedInst = new Instance("IntValue");
					speedInst.Name = "Speed";
					speedInst.Value = -3;
					speedInst.Parent = hitEffects;
					addItem(speedInst, 5);
				}
			}

			// Steam burn
			if (steameffect) {
				if (!hitEffects.FindFirstChild("SteamBurn") && hitchar.FindFirstChild("Torso") && script) {
					const c = new Instance("BoolValue");
					c.Name = "SteamBurn";
					c.Parent = hitEffects;
					const particle = script.FindFirstChild("Steam")?.Clone() as ParticleEmitter | undefined;
					if (particle) { particle.Parent = hitchar.FindFirstChild("Torso"); addItem(particle, 11); }
					addItem(c, 10);
					const steamhiss = script.FindFirstChild("SteamHiss")?.Clone() as Sound | undefined;
					if (steamhiss) { steamhiss.Parent = hitchar.FindFirstChild("Torso"); addItem(steamhiss, 10); }
					task.spawn(() => {
						while (c.Parent === hitEffects) {
							task.wait(1);
							particle?.Emit(10);
							damageHum(hitHum, 1);
							steamhiss?.Play();
						}
					});
				}
			}

			// Clone burst check
			if (hitEffects.FindFirstChild("Clone")) {
				extraInfo["Cloned"] = true;
				const p = new Instance("Part");
				p.Anchored = true;
				p.CanCollide = false;
				p.Transparency = 1;
				p.CFrame = (hitchar.FindFirstChild("HumanoidRootPart") as BasePart).CFrame;
				p.Parent = Workspace;
				if (script) {
					const smoke = script.FindFirstChild("Smoke")?.Clone() as ParticleEmitter | undefined;
					if (smoke) { smoke.Parent = p; smoke.Emit(5); }
					const poof = script.FindFirstChild("Poof")?.Clone() as Sound | undefined;
					if (poof) { poof.Parent = p; poof.Playing = true; }
				}
				addItem(p, 5);
				const cloneTarget = (hitEffects.FindFirstChild("Clone") as ObjectValue).Value as Model;
				(cloneTarget.FindFirstChild("Effects") as Folder).FindFirstChild("Cloned")?.Destroy();
				hitchar.Destroy();
				return getReturnInfo();
			}

			if (hitEffects.FindFirstChild("Cloned")) {
				extraInfo["Cloned"] = true;
				if (hitchar.FindFirstChild("GripSeat")) {
					const stuntInst = new Instance("BoolValue");
					stuntInst.Name = "Stunned";
					stuntInst.Parent = hitEffects;
					task.wait();
					stuntInst.Destroy();
				}
				const p = new Instance("Part");
				p.Anchored = true;
				p.CanCollide = false;
				p.Transparency = 1;
				p.CFrame = (hitchar.FindFirstChild("HumanoidRootPart") as BasePart).CFrame;
				p.Parent = Workspace;
				if (script) {
					const smoke = script.FindFirstChild("Smoke")?.Clone() as ParticleEmitter | undefined;
					if (smoke) { smoke.Parent = p; smoke.Emit(5); }
					const poof = script.FindFirstChild("Poof")?.Clone() as Sound | undefined;
					if (poof) { poof.Parent = p; poof.Playing = true; }
				}
				const clonedTarget = (hitEffects.FindFirstChild("Cloned") as ObjectValue).Value as Model;
				(hitchar.FindFirstChild("HumanoidRootPart") as BasePart).CFrame =
					(clonedTarget.FindFirstChild("HumanoidRootPart") as BasePart).CFrame;
				clonedTarget.Destroy();
				hitEffects.FindFirstChild("Cloned")?.Destroy();
			}

			// Ragdoll
			if (ragdoll) {
				if (hitHum.Sit) hitHum.Sit = false;
				if (!(!Players.GetPlayerFromCharacter(hitchar) && string.lower(hitchar.Name).match("tails")[0] !== undefined)) {
					const rag = new Instance("BoolValue");
					rag.Name = "Ragdolled";
					rag.Parent = hitEffects;
					addItem(rag, stun);
				}
			}

			if (!extraInfo["Cloned"]) didHit = true;
			damageHum(hitHum, damage);
			if (stun > 0) this.getAttackService().StopBlock(hitchar);

			// Shadow clone hit tracking
			if (hitEffects.FindFirstChild("ShadowCloneHits")) {
				const hitsTaken = hitEffects.FindFirstChild("ShadowCloneHits") as NumberValue;
				hitsTaken.Value += 1;
				if (hitsTaken.Value >= (hitsTaken as NumberValue & { MaxValue: number }).MaxValue) {
					const cloneTypeInst = hitEffects.FindFirstChild("ShadowCloneType") as StringValue | undefined;
					const cloneType = cloneTypeInst?.Value ?? "Shadow";

					if (cloneType === "Wood") {
						pcall(() => {
							const smokePart = new Instance("Part");
							smokePart.Size = (hitchar.FindFirstChild("Torso") as BasePart).Size;
							smokePart.Transparency = 1;
							smokePart.CanCollide = false;
							smokePart.CFrame = (hitchar.FindFirstChild("Torso") as BasePart).CFrame;
							smokePart.Anchored = true;
							smokePart.Parent = Workspace;
							const woodBreak = ((ServerStorage.FindFirstChild("Assets") as Folder).FindFirstChild("Wood Breaking") as Sound | undefined)?.Clone();
							if (woodBreak) { woodBreak.Parent = smokePart; woodBreak.Playing = true; }
							addItem(smokePart, 3);
							for (const v of hitchar.GetChildren()) {
								const bodyParts = ["Right Arm", "Left Arm", "Right Leg", "Left Leg", "Torso", "Head"];
								if (bodyParts.includes(v.Name) && v.IsA("BasePart")) {
									const cln = v.Clone() as BasePart;
									for (const ch of cln.GetChildren()) {
										if (ch.Name !== "Mesh" && ch.Name !== "Weld" && ch.Name !== "SpecialMesh") ch.Destroy();
									}
									cln.CanCollide = true;
									cln.Material = Enum.Material.Wood;
									cln.Parent = Workspace;
									cln.Transparency = 0;
									cln.Reflectance = 0;
									cln.Color = Color3.fromRGB(86, 66, 54);
									cln.Size = cln.Size.add(new Vector3(0.01, 0.01, 0.01));
									cln.AssemblyLinearVelocity = new Vector3(math.random(-10, 10), math.random(-10, 10), math.random(-10, 10));
									cln.AssemblyAngularVelocity = new Vector3(math.random(-10, 10), math.random(-10, 10), math.random(-10, 10));
									addItem(cln, 10);
								}
							}
						});
						hitchar.Destroy();
						hitsTaken.Destroy();
					} else if (cloneType === "Explosive" && hitchar.FindFirstChild("Torso")) {
						pcall(() => {
							const smokePart = new Instance("Part");
							smokePart.Size = (hitchar.FindFirstChild("Torso") as BasePart).Size;
							smokePart.Transparency = 1;
							smokePart.CanCollide = false;
							smokePart.CFrame = (hitchar.FindFirstChild("Torso") as BasePart).CFrame;
							smokePart.Anchored = true;
							smokePart.Parent = Workspace;
							const expPos = (hitchar.FindFirstChild("HumanoidRootPart") as BasePart).CFrame.Position;
							const Effects = (ReplicatedStorage.FindFirstChild("LocalEffects") as Folder)?.FindFirstChild("Remotes") as Folder | undefined;
							(Effects?.FindFirstChild("Explosion") as RemoteEvent | undefined)?.FireAllClients(new CFrame(expPos), 0.2, 5, true, true);
							for (const v of Players.GetChildren()) {
								const pl = v as Player;
								if (pl.Character?.FindFirstChild("HumanoidRootPart")) {
									const mag = (expPos.sub((pl.Character.FindFirstChild("HumanoidRootPart") as BasePart).Position)).Magnitude;
									if (mag < 20) {
										(ReplicatedStorage.FindFirstChild("screenShake") as RemoteEvent | undefined)?.FireClient(pl, 5, 45);
									}
								}
							}
							const tagged = new Map<Model, boolean>();
							const HitChars = this.getAttackService().HitBox(hitchar, new CFrame(expPos), 15);
							for (const v of HitChars) {
								if (!tagged.get(v)) {
									tagged.set(v, true);
									const kbVel = new Instance("BodyVelocity");
									kbVel.MaxForce = new Vector3(100000, 100000, 100000);
									kbVel.Velocity = new CFrame(expPos, (v.FindFirstChild("HumanoidRootPart") as BasePart).Position)
										.LookVector.mul(70)
										.add(new Vector3(0, 40, 0));
									const expPacket: DamagePacket = {
										element: "Explosion",
										typee: "Explosion",
										damage: 40,
										stun: 1,
										speed: -9,
										knockback: undefined,
										knockbackduration: 0.2,
										blockable: false,
										blockbreak: false,
										ragdoll: false,
										behind: false,
										customanim: undefined,
									};
									this.damage(hitchar, v, expPacket);
								}
							}
						});
						hitchar.Destroy();
						hitsTaken.Destroy();
					} else if (cloneType === "Water" && hitchar.FindFirstChild("Torso")) {
						pcall(() => {
							const smokePart = new Instance("Part");
							smokePart.Size = (hitchar.FindFirstChild("Torso") as BasePart).Size;
							smokePart.Transparency = 1;
							smokePart.CanCollide = false;
							smokePart.CFrame = (hitchar.FindFirstChild("Torso") as BasePart).CFrame;
							smokePart.Anchored = true;
							smokePart.Parent = Workspace;
							const waterCloneAssets = ((ServerStorage.FindFirstChild("Assets") as Folder).FindFirstChild("WaterClone") as Folder | undefined);
							const water = waterCloneAssets?.FindFirstChild("Water")?.Clone() as ParticleEmitter | undefined;
							if (water) { water.Parent = smokePart; water.Emit(6); addItem(water, 2); }
							const poof = waterCloneAssets?.FindFirstChild("Poof")?.Clone() as Sound | undefined;
							if (poof) { poof.Parent = smokePart; poof.Playing = true; }
							addItem(smokePart, 3);
							for (const v of hitchar.GetChildren()) {
								const bodyParts = ["Right Arm", "Left Arm", "Right Leg", "Left Leg", "Torso", "Head"];
								if (bodyParts.includes(v.Name) && v.IsA("BasePart")) {
									const cln = v.Clone() as BasePart;
									for (const ch of cln.GetChildren()) {
										if (ch.Name !== "Mesh" && ch.Name !== "Weld" && ch.Name !== "SpecialMesh") ch.Destroy();
									}
									cln.CanCollide = false;
									cln.Material = Enum.Material.Plastic;
									cln.Parent = Workspace;
									cln.Transparency = 0.5;
									cln.Anchored = true;
									cln.Reflectance = 0;
									cln.Color = Color3.fromRGB(9, 137, 207);
									cln.Size = cln.Size.add(new Vector3(0.01, 0.01, 0.01));
									TweenService.Create(cln, new TweenInfo(0.5), { Transparency: 1 } as never).Play();
									addItem(cln, 10);
								}
							}
						});
						hitchar.Destroy();
						hitsTaken.Destroy();
					} else if (cloneType === "Zetsu") {
						pcall(() => {
							const smokePart = new Instance("Part");
							smokePart.Size = (hitchar.FindFirstChild("Torso") as BasePart).Size;
							smokePart.Transparency = 1;
							smokePart.CanCollide = false;
							smokePart.CFrame = (hitchar.FindFirstChild("Torso") as BasePart).CFrame;
							smokePart.Anchored = true;
							smokePart.Parent = Workspace;
							const ragInst = new Instance("BoolValue");
							ragInst.Name = "Ragdolled";
							ragInst.Parent = hitEffects;
							const stunnedInst = new Instance("BoolValue");
							stunnedInst.Name = "Attacking";
							stunnedInst.Parent = hitEffects;
							for (const v of hitchar.GetChildren()) {
								if (v.IsA("Part")) {
									TweenService.Create(v as BasePart, new TweenInfo(1, Enum.EasingStyle.Bounce, Enum.EasingDirection.InOut), { Transparency: 1, Size: (v as BasePart).Size.add(new Vector3(0.5, 0.3, 0.6)) } as never).Play();
								}
							}
							task.spawn(() => {
								task.wait(2);
								const tree = ((ServerStorage.FindFirstChild("Assets") as Folder).FindFirstChild("ZetsuTree") as Model | undefined)?.Clone();
								if (tree) {
									tree.PrimaryPart = tree.FindFirstChild("Primary") as BasePart;
									tree.SetPrimaryPartCFrame((hitchar.FindFirstChild("HumanoidRootPart") as BasePart).CFrame);
									tree.Parent = Workspace;
									addItem(tree, 20);
								}
								const jutsuRoots = (game.GetService("ServerScriptService").FindFirstChild("Jutsus") as Folder | undefined)?.FindFirstChild("Roots") as Folder | undefined;
								const rootSnd = jutsuRoots?.FindFirstChild("Sound")?.Clone() as Sound | undefined;
								if (rootSnd) { rootSnd.Parent = smokePart; rootSnd.Playing = true; }
								addItem(smokePart, 3);
								hitchar.Destroy();
								hitsTaken.Destroy();
								// TODO: inject DataService
								const stats = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(attacker.Name);
								if (stats) {
									(stats.FindFirstChild("Experience") as NumberValue).Value += 20;
									(stats.FindFirstChild("Currency") as NumberValue).Value += 40;
								}
							});
						});
					} else if (cloneType === "PopKaboom") {
						pcall(() => {
							const smokePart = new Instance("Part");
							smokePart.Size = (hitchar.FindFirstChild("Torso") as BasePart).Size;
							smokePart.Transparency = 1;
							smokePart.CanCollide = false;
							smokePart.CFrame = (hitchar.FindFirstChild("Torso") as BasePart).CFrame;
							smokePart.Anchored = true;
							smokePart.Parent = Workspace;
							const bloodCloneAssets = ((ServerStorage.FindFirstChild("Assets") as Folder).FindFirstChild("BloodClone") as Folder | undefined);
							const water = bloodCloneAssets?.FindFirstChild("Water")?.Clone() as ParticleEmitter | undefined;
							if (water) { water.Parent = smokePart; water.Emit(6); addItem(water, 2); }
							const poof = bloodCloneAssets?.FindFirstChild("Poof")?.Clone() as Sound | undefined;
							if (poof) { poof.Parent = smokePart; poof.Playing = true; }
							addItem(smokePart, 3);
							const bsplat1 = bloodCloneAssets?.FindFirstChild("bsplat1")?.Clone() as Sound | undefined;
							if (bsplat1) { bsplat1.Parent = smokePart; bsplat1.Playing = true; }
							const bsplat2 = bloodCloneAssets?.FindFirstChild("bsplat2")?.Clone() as Sound | undefined;
							if (bsplat2) { bsplat2.Parent = smokePart; bsplat2.Playing = true; }
							for (const v of hitchar.GetChildren()) {
								const bodyParts = ["Right Arm", "Left Arm", "Right Leg", "Left Leg", "Torso", "Head"];
								if (bodyParts.includes(v.Name) && v.IsA("BasePart")) {
									const cln = v.Clone() as BasePart;
									for (const ch of cln.GetChildren()) {
										if (ch.Name !== "Mesh" && ch.Name !== "Weld" && ch.Name !== "SpecialMesh") ch.Destroy();
									}
									cln.CanCollide = false;
									cln.Material = Enum.Material.Plastic;
									cln.Parent = Workspace;
									cln.Transparency = 0.5;
									cln.Anchored = true;
									cln.Reflectance = 0;
									cln.Color = Color3.fromRGB(109, 0, 0);
									cln.Size = cln.Size.add(new Vector3(0.01, 0.01, 0.01));
									TweenService.Create(cln, new TweenInfo(0.5), { Transparency: 1 } as never).Play();
									addItem(cln, 10);
								}
							}
						});
						hitchar.Destroy();
						hitsTaken.Destroy();
					} else if (cloneType === "ZetsuPlayer") {
						pcall(() => {
							const smokePart = new Instance("Part");
							smokePart.Size = (hitchar.FindFirstChild("Torso") as BasePart).Size;
							smokePart.Transparency = 1;
							smokePart.CanCollide = false;
							smokePart.CFrame = (hitchar.FindFirstChild("Torso") as BasePart).CFrame;
							smokePart.Anchored = true;
							smokePart.Parent = Workspace;
							const ragInst2 = new Instance("BoolValue");
							ragInst2.Name = "Ragdolled";
							ragInst2.Parent = hitEffects;
							const stunnedInst2 = new Instance("BoolValue");
							stunnedInst2.Name = "Attacking";
							stunnedInst2.Parent = hitEffects;
							for (const v of hitchar.GetChildren()) {
								if (v.IsA("Part")) {
									TweenService.Create(v as BasePart, new TweenInfo(1, Enum.EasingStyle.Bounce, Enum.EasingDirection.InOut), { Transparency: 1, Size: (v as BasePart).Size.add(new Vector3(0.5, 0.3, 0.6)) } as never).Play();
								}
							}
							task.spawn(() => {
								task.wait(2);
								const tree = ((ServerStorage.FindFirstChild("Assets") as Folder).FindFirstChild("ZetsuTree") as Model | undefined)?.Clone();
								if (tree) {
									tree.PrimaryPart = tree.FindFirstChild("Primary") as BasePart;
									tree.SetPrimaryPartCFrame((hitchar.FindFirstChild("HumanoidRootPart") as BasePart).CFrame);
									tree.Parent = Workspace;
									addItem(tree, 20);
								}
								const jutsuRoots2 = (game.GetService("ServerScriptService").FindFirstChild("Jutsus") as Folder | undefined)?.FindFirstChild("Roots") as Folder | undefined;
								const rootSnd2 = jutsuRoots2?.FindFirstChild("Sound")?.Clone() as Sound | undefined;
								if (rootSnd2) { rootSnd2.Parent = smokePart; rootSnd2.Playing = true; }
								addItem(smokePart, 3);
								hitchar.Destroy();
								hitsTaken.Destroy();
							});
						});
					} else if (cloneType === "Crow") {
						pcall(() => {
							const smokePart = new Instance("Part");
							smokePart.Size = (hitchar.FindFirstChild("Torso") as BasePart).Size;
							smokePart.Transparency = 1;
							smokePart.CanCollide = false;
							smokePart.CFrame = (hitchar.FindFirstChild("Torso") as BasePart).CFrame;
							smokePart.Anchored = true;
							smokePart.Parent = Workspace;
							const jutsuSS = (game.GetService("ServerScriptService").FindFirstChild("Jutsus") as Folder | undefined);
							const crowSwarm = jutsuSS?.FindFirstChild("Crow Clone Swarm") as Folder | undefined;
							const smok = crowSwarm?.FindFirstChild("Crows")?.Clone() as ParticleEmitter | undefined;
							if (smok) {
								smok.Parent = smokePart;
								smok.Enabled = true;
								task.delay(2, () => { smok.Enabled = false; });
							}
							const crowSound = crowSwarm?.FindFirstChild("Crows Cawing")?.Clone() as Sound | undefined;
							if (crowSound) { crowSound.Parent = smokePart; crowSound.Playing = true; }
							addItem(smokePart, 3);
						});
						hitchar.Destroy();
					} else {
						pcall(() => {
							const smokePart = new Instance("Part");
							smokePart.Size = (hitchar.FindFirstChild("Torso") as BasePart).Size;
							smokePart.Transparency = 1;
							smokePart.CanCollide = false;
							smokePart.CFrame = (hitchar.FindFirstChild("Torso") as BasePart).CFrame;
							smokePart.Anchored = true;
							smokePart.Parent = Workspace;
							const jutsuClone = (game.GetService("ServerScriptService").FindFirstChild("Jutsus") as Folder | undefined)?.FindFirstChild("Clone") as Folder | undefined;
							const smok = jutsuClone?.FindFirstChild("Smoke")?.Clone() as ParticleEmitter | undefined;
							if (smok) { smok.Parent = smokePart; smok.Emit(5); }
							const poof = jutsuClone?.FindFirstChild("Poof")?.Clone() as Sound | undefined;
							if (poof) { poof.Parent = smokePart; poof.Playing = true; }
							addItem(smokePart, 3);
							for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
								const vEffects = (v as Model).FindFirstChild("Effects") as Folder | undefined;
								if (vEffects?.FindFirstChild("HasClone") && v.Name === hitchar.Name) {
									vEffects.FindFirstChild("HasClone")?.Destroy();
								}
							}
						});
						hitchar.Destroy();
						hitsTaken.Destroy();
					}
				}
			}

			if (!hitchar.FindFirstChild("Effects")) return getReturnInfo();

			// Combat flag logic
			const realu = Players.GetPlayerFromCharacter(attacker);
			const realh = Players.GetPlayerFromCharacter(hitchar);
			if (realu && realh) {
				// TODO: inject DataService
				const attackerData = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(attacker.Name);
				const hitcharData = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(hitchar.Name);
				const attackerVillage = (attackerData?.FindFirstChild("Village") as StringValue | undefined)?.Value;
				const hitcharVillage = (hitcharData?.FindFirstChild("Village") as StringValue | undefined)?.Value;
				if (hitchar.Name !== "Rich" && (attackerVillage !== hitcharVillage || attackerVillage === "Rogue")) {
					hitEffects.FindFirstChild("Combat")?.Destroy();
					const co2 = new Instance("BoolValue");
					co2.Name = "Combat";
					co2.Parent = hitEffects;
					addItem(co2, 90);
					if (hitcharData) (hitcharData.FindFirstChild("InCombat") as BoolValue).Value = true;
				}
			} else if (realh) {
				hitEffects.FindFirstChild("Combat")?.Destroy();
				const co2 = new Instance("BoolValue");
				co2.Name = "Combat";
				co2.Parent = hitEffects;
				addItem(co2, 90);
				// TODO: inject DataService
				const hitcharData2 = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(hitchar.Name);
				if (hitcharData2) (hitcharData2.FindFirstChild("InCombat") as BoolValue).Value = true;
			}

			hitEffects.FindFirstChild("Combat2")?.Destroy();
			const co3 = new Instance("BoolValue");
			co3.Name = "Combat2";
			co3.Parent = hitEffects;
			addItem(co3, 30);

			const NOREGEN = new Instance("BoolValue");
			NOREGEN.Name = "NoRegen";
			NOREGEN.Parent = hitEffects;
			addItem(NOREGEN, 80);

			if (chakraDrain) {
				(hitEffects.FindFirstChild("Chakra") as NumberValue).Value -= chakraDrain;
			}

			// Kisame chakra drain
			if (kisame && hitEffects.FindFirstChild("Chakra") && (hitEffects.FindFirstChild("Chakra") as NumberValue).Value > 15 && !hitEffects.FindFirstChild("Executable")) {
				const chakra = hitEffects.FindFirstChild("Chakra") as NumberValue;
				const val = damage + 7;
				chakra.Value = math.max(chakra.Value - val, 0);
				(attackerEffects.FindFirstChild("Chakra") as NumberValue).Value += val;
				const katana = attacker.FindFirstChild("Katana") as Model | undefined;
				const chakraAbsorb = katana?.FindFirstChild("ChakraAbsorb") as ParticleEmitter | undefined;
				if (chakraAbsorb) chakraAbsorb.Emit(20);
			}

			// Chakra steal
			if (chakraSteal !== undefined) {
				const chakra = hitEffects.FindFirstChild("Chakra") as NumberValue;
				chakra.Value = math.max(chakra.Value - 2, 0);
				(attackerEffects.FindFirstChild("Chakra") as NumberValue).Value += 2;
			}

			// Wrath (life steal)
			if (wrath) {
				const val = 2;
				hitHum.Health = math.max(hitHum.Health - val, 0);
				attacker.FindFirstChildOfClass("Humanoid")!.Health += val;
			}

			// Hidan self-heal
			if (HIDAN) {
				attacker.FindFirstChildOfClass("Humanoid")!.Health += damage;
			}

			// BoneGuard retaliation
			if (hitEffects.FindFirstChild("BoneGuard")) {
				damage *= 0.85;
				if (element === "Tai" && typee === "Blunt" && !(attackerEffects.FindFirstChild("EarthGloves") || attackerEffects.FindFirstChild("Metal"))) {
					damageHum(attacker.FindFirstChildOfClass("Humanoid")!, 5);
					if (!attackerEffects.FindFirstChild("Bleed") && attacker.FindFirstChild("Torso") && script) {
						const c = new Instance("BoolValue");
						c.Name = "Bleed";
						c.Parent = attackerEffects;
						const particle = (script.FindFirstChild("BleedP")?.FindFirstChild("Attachment") as Attachment | undefined)?.Clone();
						if (particle) { particle.Parent = attacker.FindFirstChild("Torso"); addItem(particle, 11); }
						addItem(c, 5);
						task.spawn(() => {
							while (c.Parent === attackerEffects) {
								task.wait(0.1);
								damageHum(attacker.FindFirstChildOfClass("Humanoid")!, 0.15);
							}
							if (particle) (particle.FindFirstChild("Blood") as ParticleEmitter | undefined)!.Enabled = false;
						});
					}
				}
			}

			if (hitEffects.FindFirstChild("UpgradedBoneGuard")) {
				damage *= 0.75;
				if (element === "Tai" && typee === "Blunt") {
					damageHum(attacker.FindFirstChildOfClass("Humanoid")!, 5);
					if (!attackerEffects.FindFirstChild("Bleed") && attacker.FindFirstChild("Torso") && script) {
						const c = new Instance("BoolValue");
						c.Name = "Bleed";
						c.Parent = attackerEffects;
						const particle = (script.FindFirstChild("BleedP")?.FindFirstChild("Attachment") as Attachment | undefined)?.Clone();
						if (particle) { particle.Parent = attacker.FindFirstChild("Torso"); addItem(particle, 11); }
						addItem(c, 5);
						task.spawn(() => {
							while (c.Parent === attackerEffects) {
								task.wait(0.1);
								damageHum(attacker.FindFirstChildOfClass("Humanoid")!, 0.15);
							}
							if (particle) (particle.FindFirstChild("Blood") as ParticleEmitter | undefined)!.Enabled = false;
						});
					}
				}
			}

			// Stun + animations + sounds
			if (stun > 0 || (packet as unknown as { kunaigenjutsu?: boolean }).kunaigenjutsu === true || playanim) {
				if (typee === "Blunt" && customsound === undefined && !clang && script) {
					const m = math.random(1, 3);
					const s = script.FindFirstChild("Smacks")?.FindFirstChild("Smack" + tostring(m))?.Clone() as Sound | undefined;
					if (s) { s.Parent = hitchar.FindFirstChild("HumanoidRootPart"); s.Playing = true; addItem(s, 1); }
				} else if (typee === "Sharp" && customsound === undefined && !clang && script) {
					const m = math.random(1, 3);
					const s = script.FindFirstChild("Stabs")?.FindFirstChild("Slash" + tostring(m))?.Clone() as Sound | undefined;
					if (s) { s.Parent = hitchar.FindFirstChild("HumanoidRootPart"); s.Playing = true; addItem(s, 1); }
					if (elec && script) {
						const ef = script.FindFirstChild("Shock")?.Clone() as ParticleEmitter | undefined;
						if (ef) { ef.Parent = hitchar.FindFirstChild("HumanoidRootPart"); ef.Emit(10); addItem(ef, 2); }
						const shockSnd = script.FindFirstChild("ShockS")?.Clone() as Sound | undefined;
						if (shockSnd) { shockSnd.Parent = hitchar.FindFirstChild("HumanoidRootPart"); shockSnd.Playing = true; addItem(shockSnd, 2); }
					}
				} else if (customsound !== undefined && script) {
					const s = script.FindFirstChild(customsound.Name ?? "")?.Clone() as Sound | undefined;
					if (s) { s.Parent = hitchar.FindFirstChild("HumanoidRootPart"); s.Playing = true; addItem(s, 5); }
				}

				if (!customanim) {
					if (!Players.GetPlayerFromCharacter(hitchar) && string.lower(hitchar.Name).match("tails")[0] !== undefined) {
						const val = new Instance("BoolValue");
						val.Name = "TB_RecentFlinch";
						val.Parent = hitEffects;
						addItem(val, 3.5);
					}
					if (!hitEffects.FindFirstChild("TB_RecentFlinch") && !noanim && script) {
						const m = math.random(1, 3);
						if (hitchar.IsDescendantOf(Workspace) && hitHum.IsDescendantOf(Workspace)) {
							const anim = hitHum.LoadAnimation(script.FindFirstChild("Stuns")?.FindFirstChild(tostring(m)) as Animation);
							anim.Play();
							if (animspeed) anim.AdjustSpeed(animspeed);
						}
					}
				} else {
					if (customanim !== "None" && script) {
						const anim = hitHum.LoadAnimation(script.FindFirstChild("Stuns")?.FindFirstChild(customanim) as Animation);
						anim.Play();
						if (animspeed) anim.AdjustSpeed(animspeed);
					}
				}

				if (!(packet as unknown as { kunaigenjutsu?: boolean }).kunaigenjutsu) {
					const stunV = new Instance("BoolValue");
					stunV.Name = "Stunned";
					stunV.Parent = hitEffects;
					addItem(stunV, stun);
				}

				if (speed !== undefined) {
					const speedV = new Instance("IntValue");
					speedV.Name = "Speed";
					speedV.Value = speed;
					speedV.Parent = hitEffects;
					addItem(speedV, stun + 0.2);
					const jumpV = new Instance("IntValue");
					jumpV.Name = "Jump";
					jumpV.Value = -999999;
					jumpV.Parent = hitEffects;
					addItem(jumpV, stun + 0.2);
				}

				if (speedset !== undefined) {
					const speedV2 = new Instance("IntValue");
					speedV2.Name = "SpeedSet";
					speedV2.Value = speedset;
					speedV2.Parent = hitEffects;
					addItem(speedV2, stun + 0.2);
				}
			}
		} // end !trueblock

		// ===== Blockbreak damage =====
		if (blockable && blockbreak && blockin) {
			damageHum(hitHum, damage / 2);
			if (script) {
				const s = script.FindFirstChild("BlockBreak")?.Clone() as Sound | undefined;
				if (s) { s.Parent = hitchar.FindFirstChild("Torso"); s.Playing = true; addItem(s, 2); }
			}
			if (stun > 0) this.getAttackService().StopBlock(hitchar);
			if (stun > 0 && script) {
				if (customanim !== "None") {
					const m = math.random(1, 3);
					hitHum.LoadAnimation(script.FindFirstChild("Stuns")?.FindFirstChild(tostring(m)) as Animation).Play();
				}
				const stunV = new Instance("BoolValue");
				stunV.Name = "Stunned";
				stunV.Parent = hitEffects;
				addItem(stunV, stun * 2);
				const speedV = new Instance("IntValue");
				speedV.Name = "Speed";
				speedV.Value = -99999;
				speedV.Parent = hitEffects;
				addItem(speedV, stun * 2);
				const jumpV = new Instance("IntValue");
				jumpV.Name = "Jump";
				jumpV.Value = -999999;
				jumpV.Parent = hitEffects;
				addItem(jumpV, stun * 2);
			}
		}

		// ===== Knockback =====
		if (knockback && !(!Players.GetPlayerFromCharacter(hitchar) && string.lower(hitchar.Name).match("tails")[0] !== undefined)) {
			if (typee === "Explosion") {
				for (const v of (hitchar.FindFirstChild("HumanoidRootPart") as BasePart).GetChildren()) {
					if (v.IsA("BodyVelocity") && v.Name !== "AirComboVel") v.Destroy();
				}
			}
			knockback.Parent = hitchar.FindFirstChild("HumanoidRootPart");
			addItem(knockback, knockbackduration);
		}

		return getReturnInfo();
	}
}
