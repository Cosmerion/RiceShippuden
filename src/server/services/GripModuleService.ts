import { Service, OnStart } from "@flamework/core";
import { Players, ServerStorage, ReplicatedStorage, CollectionService, Workspace } from "@rbxts/services";
import { DamageService } from "./DamageService";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Mirrors the Luau `round(number, decimalPlaces)` helper. */
function round(n: number, decimalPlaces: number): number {
	const factor = 10 ** decimalPlaces;
	return math.round(n * factor) / factor;
}

/**
 * Schedules destruction of an Instance after `t` seconds.
 * Mirrors `game.Debris:AddItem` and the project-wide `_G.AddItem`.
 */
function addItem(inst: Instance | undefined, t: number): void {
	task.delay(t, () => {
		if (inst?.IsDescendantOf(game)) inst.Destroy();
	});
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class GripModuleService implements OnStart {
	constructor(private readonly damageService: DamageService) {}

	onStart(): void {
		// Service ready — grip logic is invoked externally via performGrip().
	}

	// -------------------------------------------------------------------------
	// Public API
	// -------------------------------------------------------------------------

	/**
	 * Attempts to grip an executable target near `char`.
	 * Translated 1-to-1 from GripModule/init.luau.
	 */
	performGrip(char: Model): void {
		const player = Players.GetPlayerFromCharacter(char);
		const hum = char.FindFirstChildOfClass("Humanoid") as Humanoid;
		const effects = char.FindFirstChild("Effects") as Folder;

		// ----- early-out guards -----

		if (effects.FindFirstChild("Gripping")) {
			const stun = new Instance("BoolValue");
			stun.Name = "Stunned";
			stun.Parent = effects;
			addItem(stun, 0.1);
			return;
		}

		if (
			effects.FindFirstChild("Stunned") ||
			effects.FindFirstChild("Ragdolled") ||
			effects.FindFirstChild("Invis") ||
			effects.FindFirstChild("iFrameE") ||
			effects.FindFirstChild("iFrame") ||
			effects.FindFirstChild("NoGrip") ||
			effects.FindFirstChild("Carrying") ||
			effects.FindFirstChild("Executable") ||
			char.FindFirstChild("ForceField")
		) {
			return;
		}

		if (hum.FloorMaterial === Enum.Material.Air) return;

		const spawnbox = Workspace.FindFirstChild("SPAWNBOX") as BasePart | undefined;
		if (spawnbox) {
			const hrp = char.FindFirstChild("HumanoidRootPart") as BasePart;
			const mag = hrp.Position.sub(spawnbox.Position).Magnitude;
			if (mag < 100) return;
		}

		// ----- scan Alive folder for a valid grip target -----

		let grippp = false;

		const alive = Workspace.FindFirstChild("Alive") as Folder;
		for (const v of alive.GetChildren() as Model[]) {
			const vEffects = v.FindFirstChild("Effects") as Folder | undefined;
			const vHum = v.FindFirstChildOfClass("Humanoid") as Humanoid | undefined;
			if (!vEffects || !vHum) continue;

			if (
				vEffects.FindFirstChild("Ragdolled") &&
				vEffects.FindFirstChild("Executable") &&
				!vEffects.FindFirstChild("Carried") &&
				vHum.Health > 0
			) {
				const charHRP = char.FindFirstChild("HumanoidRootPart") as BasePart;
				const vHRP = v.FindFirstChild("HumanoidRootPart") as BasePart;
				const mag = charHRP.Position.sub(vHRP.Position).Magnitude;

				if (mag < 6 && !grippp) {
					// Ground-check ray
					const ignore = [
						Workspace.FindFirstChild("Alive") as Instance,
						Workspace.FindFirstChild("Projectiles") as Instance,
					];
					const ray = new Ray(
						charHRP.CFrame.mul(new CFrame(0, 0, -0.5)).Position,
						new Vector3(0, -25, 0),
					);
					const [hit, pos] = Workspace.FindPartOnRayWithIgnoreList(ray, ignore);
					if (!hit) return;

					grippp = true;

					// ---- determine grip type ----
					let typee: "Melee" | "Kunai" | "Sword" | "Rod" = "Melee";

					let immortal = false;
					const targetPlayer = Players.GetPlayerFromCharacter(v);
					if (targetPlayer) {
						const stats = (ServerStorage.FindFirstChild("PlayerData") as Folder).FindFirstChild(
							v.Name,
						) as Folder | undefined;
						if (stats?.FindFirstChild("Skills")?.FindFirstChild("Immortal")) {
							immortal = true;
						}
					}

					if (!player) return; // gripping char must have a player

					const stat = (ServerStorage.FindFirstChild("PlayerData") as Folder).FindFirstChild(
						player.Name,
					) as Folder;
					let stats: Folder;
					if (v.Name !== "Rich") {
						stats = (ServerStorage.FindFirstChild("PlayerData") as Folder).FindFirstChild(
							v.Name,
						) as Folder;
					} else {
						stats = v.FindFirstChild("Stats") as Folder;
					}

					let villagergrip = false;
					const statVillage = (stat.FindFirstChild("Village") as StringValue).Value;
					const targetVillage = (stats.FindFirstChild("Village") as StringValue).Value;
					if (statVillage === targetVillage && statVillage !== "") {
						villagergrip = true;
					}

					const leftEye = (stat.FindFirstChild("LeftEyeType") as StringValue | undefined)?.Value;
					const rightEye = (stat.FindFirstChild("RightEyeType") as StringValue | undefined)?.Value;
					if (
						(leftEye === "Rinnegan" || rightEye === "Rinnegan") &&
						!char.FindFirstChildOfClass("Tool")
					) {
						typee = "Rod";
					}

					for (const item of char.GetChildren()) {
						if (item.Name === "Kunai" && item.IsA("Tool")) {
							typee = "Kunai";
						}
					}

					for (const item of char.GetChildren()) {
						if (
							(item.Name === "Katana" && item.IsA("Tool")) ||
							item.Name === "Black Rod" ||
							item.Name === "Ice Sword" ||
							(item.Name === "Bone Sword" && item.IsA("Tool"))
						) {
							typee = "Sword";
						}
					}

					// ---- seat / weld setup ----

					hum.AutoRotate = false;
					vHum.AutoRotate = false;

					const Seat = new Instance("Seat");
					Seat.Name = "GripSeat";
					Seat.CanCollide = false;
					Seat.Anchored = true;

					let seatCF = new CFrame(pos).mul(new CFrame(0, 0.85, 0)).mul(CFrame.Angles(0, math.rad(90), 0));
					seatCF = new CFrame(seatCF.Position, charHRP.CFrame.mul(new CFrame(0, 0, -10000)).Position);
					Seat.CFrame = seatCF;
					Seat.Transparency = 1;
					Seat.Parent = char;
					addItem(Seat, 3.5);

					Seat.Sit(vHum);

					const weld = new Instance("Weld");
					weld.Part0 = charHRP;
					weld.Part1 = Seat;
					weld.C0 = new CFrame(0, -2.5, -1);
					weld.Parent = Seat;
					Seat.Anchored = false;

					// ---- super-armor bookkeeping ----

					let HadSuperArmor = false;
					if (char.FindFirstChild("Effects")?.FindFirstChild("SuperArmor")) {
						HadSuperArmor = true;
						(char.FindFirstChild("Effects") as Folder)
							.FindFirstChild("SuperArmor")
							?.Destroy();
					}

					// ---- animations + sounds per type ----

					let trueGrip = true;
					let ExeAnimation: AnimationTrack;
					let StunAnimation: AnimationTrack;

					const anims = char.FindFirstChild("Anims") as Folder;

					if (typee === "Melee") {
						ExeAnimation = hum.LoadAnimation(anims.FindFirstChild("Grip") as Animation);
						ExeAnimation.Play();
						StunAnimation = vHum.LoadAnimation(anims.FindFirstChild("Gripped") as Animation);
						StunAnimation.Play();

						task.spawn(() => {
							task.wait(3);
							if (trueGrip) {
								const smack = (ServerStorage.FindFirstChild("DamageAssets") as Folder | undefined)
									?.FindFirstChild("Smack1") as Sound | undefined;
								if (smack) {
									const s = smack.Clone();
									s.Parent = char.FindFirstChild("HumanoidRootPart") as BasePart;
									s.Play();
									task.delay(s.TimeLength + 0.1, () => s.Destroy());
								}
							}
						});
					} else if (typee === "Kunai") {
						ExeAnimation = hum.LoadAnimation(anims.FindFirstChild("KunaiGrip") as Animation);
						ExeAnimation.Play();
						StunAnimation = vHum.LoadAnimation(anims.FindFirstChild("KunaiGripped") as Animation);
						StunAnimation.Play();

						task.spawn(() => {
							const stabsFolder = (ServerStorage.FindFirstChild("DamageAssets") as Folder | undefined)
								?.FindFirstChild("Stabs") as Folder | undefined;
							const slashSounds = stabsFolder
								? [
									stabsFolder.FindFirstChild("Slash1") as Sound | undefined,
									stabsFolder.FindFirstChild("Slash2") as Sound | undefined,
									stabsFolder.FindFirstChild("Slash3") as Sound | undefined,
								  ]
								: [];
							const playSlash = (idx: number) => {
								const snd = slashSounds[idx];
								if (!snd) return;
								const s = snd.Clone();
								s.Parent = char.FindFirstChild("HumanoidRootPart") as BasePart;
								s.Play();
								task.delay(s.TimeLength + 0.1, () => s.Destroy());
							};
							task.wait(0.65);
							if (trueGrip) playSlash(0);
							task.wait(0.8);
							if (trueGrip) playSlash(1);
							task.wait(1.4);
							if (trueGrip) playSlash(2);
						});
					} else if (typee === "Sword") {
						ExeAnimation = hum.LoadAnimation(anims.FindFirstChild("SwordGrip") as Animation);
						ExeAnimation.Play();
						StunAnimation = vHum.LoadAnimation(anims.FindFirstChild("SwordGripped") as Animation);
						StunAnimation.Play();

						task.spawn(() => {
							const stabsFolder = (ServerStorage.FindFirstChild("DamageAssets") as Folder | undefined)
								?.FindFirstChild("Stabs") as Folder | undefined;
							const slash1 = stabsFolder?.FindFirstChild("Slash1") as Sound | undefined;
							task.wait(2.6);
							if (trueGrip && slash1) {
								const s = slash1.Clone();
								s.Parent = char.FindFirstChild("HumanoidRootPart") as BasePart;
								s.Play();
								task.delay(s.TimeLength + 0.1, () => s.Destroy());
							}
						});
					} else {
						// "Rod"
						const rod = (
							(ServerStorage.FindFirstChild("Assets") as Folder).FindFirstChild("Rod") as Model
						).Clone();
						rod.Parent = char;
						const rodWeld = rod.FindFirstChild("Rod") as Weld;
						rodWeld.Part0 = char.FindFirstChild("Right Arm") as BasePart;

						ExeAnimation = hum.LoadAnimation(anims.FindFirstChild("RodGrip") as Animation);
						ExeAnimation.Play();
						StunAnimation = vHum.LoadAnimation(anims.FindFirstChild("SwordGripped") as Animation);
						StunAnimation.Play();
						addItem(rod, 3);

						task.spawn(() => {
							const stabsFolder = (ServerStorage.FindFirstChild("DamageAssets") as Folder | undefined)
								?.FindFirstChild("Stabs") as Folder | undefined;
							const slash1 = stabsFolder?.FindFirstChild("Slash1") as Sound | undefined;
							task.wait(2.6);
							if (trueGrip && slash1) {
								const s = slash1.Clone();
								s.Parent = char.FindFirstChild("HumanoidRootPart") as BasePart;
								s.Play();
								task.delay(s.TimeLength + 0.1, () => s.Destroy());
							}
						});
					}

					// ---- Seat.Changed — handle early dismount ----

					let change: RBXScriptConnection;
					change = (Seat as unknown as BasePart).Changed.Connect(() => {
						if ((Seat as unknown as { Occupant: string }).Occupant === "") {
							if (v?.FindFirstChild("Humanoid")) {
								(v.FindFirstChildOfClass("Humanoid") as Humanoid).Sit = false;
								const eff = v.FindFirstChild("Effects") as Folder | undefined;
								if (eff) {
									const ragdolled = new Instance("Folder");
									ragdolled.Name = "Ragdolled";
									ragdolled.Parent = eff;
									addItem(ragdolled, 5);
									const executable = new Instance("Folder");
									executable.Name = "Executable";
									executable.Parent = eff;
									addItem(executable, 3);
								}
							}
							if (HadSuperArmor) {
								const S = new Instance("BoolValue");
								S.Name = "SuperArmor";
								S.Parent = char.FindFirstChild("Effects") as Folder;
							}
							Seat.Destroy();
							change.Disconnect();
						}
					});

					// ---- status values on gripping char ----

					const stun = new Instance("BoolValue");
					stun.Name = "Stunned";
					stun.Parent = effects;

					const speed = new Instance("IntValue");
					speed.Name = "Speed";
					speed.Value = -999999999999;
					speed.Parent = effects;

					const jump = new Instance("IntValue");
					jump.Name = "Jump";
					jump.Value = -99999999999;
					jump.Parent = effects;

					const carried = new Instance("BoolValue");
					carried.Name = "Carried";
					carried.Parent = vEffects;

					const jumpBoost = new Instance("IntValue");
					jumpBoost.Name = "NOJUMP";
					jumpBoost.Parent = vEffects;

					const grip = new Instance("BoolValue");
					grip.Name = "Gripping";
					grip.Parent = effects;

					// ---- ExeAnimation.Stopped — grip completed successfully ----

					let add: RBXScriptConnection;

					let ngi: RBXScriptConnection;
					ngi = ExeAnimation!.Stopped.Connect(() => {
						if (trueGrip) {
							grip.Destroy();
							jumpBoost.Destroy();
							Seat.Destroy();
							StunAnimation!.Stop();
							stun.Destroy();
							jump.Destroy();
							speed.Destroy();
							add.Disconnect();

							if (!immortal) {
								v.BreakJoints();

								if (HadSuperArmor) {
									const S = new Instance("BoolValue");
									S.Name = "SuperArmor";
									S.Parent = char.FindFirstChild("Effects") as Folder;
								}

								const pData = (
									ServerStorage.FindFirstChild("PlayerData") as Folder
								).FindFirstChild(player.Name) as Folder;

								if (
									v.Name !== "Rich" &&
									(pData.FindFirstChild("Clan") as StringValue).Value !== "Bossraid" &&
									(pData.FindFirstChild("Clan") as StringValue).Value !== "Raidboss"
								) {
									// ---- chunin exams / player-target loot logic ----
									const playerObject = Players.GetPlayerFromCharacter(v);
									if (playerObject) {
										// Heaven/Earth scroll transfer — attacker's backpack
										for (const item of (playerObject.FindFirstChildOfClass("Backpack") as Backpack).GetChildren()) {
											if (
												item.IsA("Tool") &&
												(item.Name === "Heaven Scroll" || item.Name === "Earth Scroll")
											) {
												(
													(ServerStorage.FindFirstChild("Tools") as Folder).FindFirstChild(
														item.Name,
													) as Tool
												)
													.Clone()
													.Parent = player.FindFirstChildOfClass("Backpack") as Backpack;
												item.Destroy();
											}
										}
										for (const item of v.GetChildren()) {
											if (
												item.IsA("Tool") &&
												(item.Name === "Heaven Scroll" || item.Name === "Earth Scroll")
											) {
												(
													(ServerStorage.FindFirstChild("Tools") as Folder).FindFirstChild(
														item.Name,
													) as Tool
												)
													.Clone()
													.Parent = player.FindFirstChildOfClass("Backpack") as Backpack;
												item.Destroy();
											}
										}

										const vStats = (
											ServerStorage.FindFirstChild("PlayerData") as Folder
										).FindFirstChild(v.Name) as Folder;

										// Require WIPE module (legacy pattern kept as-is)
										const wipeModule = require(
											game
												.GetService("ServerScriptService")
												.WaitForChild("Services")
												.WaitForChild("WIPE") as ModuleScript,
										) as { Wipe: (player: Player, full: boolean) => void };

										const moneygain = round(
											(vStats.FindFirstChild("Currency") as IntValue).Value / 3.5,
											0,
										);
										let xpgain = 25;

										const jinVal = vStats.FindFirstChild("Jin") as IntValue | undefined;
										if (jinVal && jinVal.Value !== -1) {
											const jinEXP = vStats.FindFirstChild("JinEXP") as IntValue;
											jinEXP.Value = math.max(
												jinEXP.Value - math.random(4, 8),
												0,
											);
										}

										// Title → rank multiplier (x) for FlakGrips
										const titleVal = (vStats.FindFirstChild("Title") as StringValue).Value;
										let x = 0;
										if (titleVal === "Chunin") x = 3;
										else if (titleVal === "Special Jounin") x = 4;
										else if (titleVal === "Jounin") x = 5;
										else if (titleVal === "Advisor") x = 6;
										else if (string.find(titleVal, "kage")[0] !== undefined) x = 999;

										const gotGripped = new Instance("BoolValue");
										gotGripped.Name = "GotGripped";
										gotGripped.Parent = vEffects;
										addItem(gotGripped, 1);

										const flakGrips = vStats.FindFirstChild("FlakGrips") as IntValue;
										flakGrips.Value += 1;
										if (flakGrips.Value >= x) {
											task.delay(10, () => {
												flakGrips.Value = 0;
											});
										}

										const rankdif =
											(stat.FindFirstChild("Rank") as IntValue).Value -
											(vStats.FindFirstChild("Rank") as IntValue).Value;

										xpgain = round(
											xpgain *
												((vStats.FindFirstChild("Rank") as IntValue).Value / 24) *
												2.1,
											0,
										);

										if (!villagergrip && rankdif <= 12) {
											(vStats.FindFirstChild("Currency") as IntValue).Value -= moneygain;
											(stat.FindFirstChild("Currency") as IntValue).Value += moneygain;
										}

										let valid = false;
										if (
											!(rankdif >= 12 && statVillage !== "Rogue") &&
											!villagergrip
										) {
											(stat.FindFirstChild("Experience") as IntValue).Value += xpgain;
											(vStats.FindFirstChild("Experience") as IntValue).Value =
												math.clamp(
													(vStats.FindFirstChild("Experience") as IntValue).Value -
														xpgain * 1.5,
													0,
													10000,
												);
											(stat.FindFirstChild("Notoriety") as IntValue).Value += 1;
											(vStats.FindFirstChild("Notoriety") as IntValue).Value = 0;
											valid = true;
										}

										// Random pouch wipe (1 in 8 chance)
										const pouchRoll = math.random(1, 8);
										if (pouchRoll === 1) {
											warn(vStats.Name + " has unluckily lost their pouch upgrades :(");
											for (const skill of (
												vStats.FindFirstChild("Skills") as Folder
											).GetChildren()) {
												if (string.find(skill.Name, "Pouch")[0] !== undefined) {
													skill.Destroy();
												}
											}
										}

										// Throwable redistribution (always runs)
										const throwableNames = new Set([
											"Kunais",
											"Poisoned Kunais",
											"Explosive Kunais",
											"Explosive Seals",
											"Shurikens",
											"Senbons",
											"Smoke Bombs",
											"Flash Bombs",
										]);
										for (const item of targetPlayer!.Backpack.GetChildren()) {
											if (
												item.IsA("Tool") &&
												throwableNames.has(item.Name)
											) {
												const throwable = item.Name;
												const throwableAmount = (
													item.FindFirstChild("Amount") as IntValue
												).Value;
												print(throwable, throwableAmount);
												item.Destroy();
												task.delay(8, () => {
													const f = (
														(ServerStorage.FindFirstChild("Tools") as Folder).FindFirstChild(
															throwable,
														) as Tool
													).Clone();
													f.Parent = targetPlayer!.Backpack;
													(f.FindFirstChild("Amount") as IntValue).Value =
														throwableAmount;
												});
											}
										}

										// Flying Thunder God tag cleanup
										if (stat.FindFirstChild("Skills")?.FindFirstChild("F1ying Thunder God")) {
											for (const tag of (
												stat.FindFirstChild("FTGTags") as Folder
											).GetChildren()) {
												tag.Destroy();
											}
										}

										// Random gourd loss (1 in 8 chance)
										const gourdRoll = math.random(1, 8);
										if (gourdRoll === 1) {
											warn(player.Name + " has lost their gourd due to math.random.");
											const vSkills = vStats.FindFirstChild("Skills") as Folder;
											if (vSkills.FindFirstChild("Gourd")) {
												vSkills.FindFirstChild("Gourd")!.Destroy();
												vSkills.FindFirstChild("Refill Sand")?.Destroy();
											}
										}

										// Akatsuki wipe
										if (
											(vStats.FindFirstChild("Title") as StringValue).Value === "Akatsuki"
										) {
											wipeModule.Wipe(Players.GetPlayerFromCharacter(v)!, true);
											const akatTheme = Workspace.FindFirstChild("AkatTheme");
											if (akatTheme) {
												akatTheme.Destroy();
												const sound = new Instance("Sound");
												sound.SoundId = "rbxassetid://841298199";
												sound.Parent = Workspace;
												sound.Volume = 1;
												sound.Play();
											}
										}

										// GripInfo folder (for webhook / notifications)
										if (valid && !villagergrip) {
											const gripInfoVal = new Instance("Folder");
											gripInfoVal.Name = "Grip";
											const grippedName = new Instance("StringValue");
											grippedName.Value = playerObject.Name;
											grippedName.Name = "Gripped";
											grippedName.Parent = gripInfoVal;
											const killerName = new Instance("StringValue");
											killerName.Value = player.Name;
											killerName.Name = "Killer";
											killerName.Parent = gripInfoVal;
											gripInfoVal.Parent = ServerStorage.FindFirstChild(
												"GripInfo",
											) as Folder;
											addItem(gripInfoVal, 10);
										}

										// War XP & wipe checks
										// NOTE: _G.CheckVil / _G.AddWarXP are legacy globals kept as casts
										const gCheckVil = (_G as Record<string, unknown>)["CheckVil"] as
											| ((v1: string, rel: string, v2: string) => boolean)
											| undefined;
										const gAddWarXP = (_G as Record<string, unknown>)["AddWarXP"] as
											| ((v1: string, v2: string, xp: number) => void)
											| undefined;

										if (gCheckVil?.(statVillage, "Warred", targetVillage)) {
											gAddWarXP?.(statVillage, targetVillage, 170);
											const warRoll = math.random(1, 13);
											if (
												warRoll === 999 &&
												(vStats.FindFirstChild("Title") as StringValue).Value !==
													"Academy Student"
											) {
												wipeModule.Wipe(Players.GetPlayerFromCharacter(v)!, true);
												gAddWarXP?.(statVillage, targetVillage, 80);
												if (
													(vStats.FindFirstChild("Title") as StringValue).Value.match(
														"kage",
													)
												) {
													gAddWarXP?.(statVillage, targetVillage, 9500);
												}
												return;
											}
										}

										// Chunin Exams random wipe
										if (ReplicatedStorage.FindFirstChild("IsChuninExams")) {
											const examRoll = math.random(1, 10);
											if (examRoll === 1) {
												wipeModule.Wipe(Players.GetPlayerFromCharacter(v)!, true);
												return;
											}
										}

										// BeingHunted checks
										const beingHunted = v.FindFirstChild("BeingHunted") as
											| StringValue
											| undefined;
										if (beingHunted && beingHunted.Value === "Akatsuki") {
											wipeModule.Wipe(Players.GetPlayerFromCharacter(v)!, true);
											CollectionService.RemoveTag(
												Players.GetPlayerFromCharacter(v)!,
												"BeingHunted",
											);
										}

										const anbuVal = stat.FindFirstChild("Anbu") as
											| BoolValue
											| undefined;
										if (
											beingHunted &&
											anbuVal?.Value &&
											beingHunted.Value === statVillage
										) {
											print(v.Name, "hmm?");
											const villageInfo = (
												(ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder)
													.FindFirstChild("Villages") as Folder
											).FindFirstChild(statVillage) as Folder;

											const anbuRoll = math.random(1, 10);
											if (anbuRoll <= 10) {
												print("rip", v.Name);
												const anbuHitStatus = villageInfo.FindFirstChild(
													"AnbuHitStatus",
												) as StringValue;
												if (anbuHitStatus.Value === "In Progress") {
													anbuHitStatus.Value = "Over";
												}
												wipeModule.Wipe(Players.GetPlayerFromCharacter(v)!, true);
												CollectionService.RemoveTag(
													Players.GetPlayerFromCharacter(v)!,
													"BeingHunted",
												);
												return;
											} else {
												print("Anbu hunt failed", v.Name);
												const anbuHitStatus = villageInfo.FindFirstChild(
													"AnbuHitStatus",
												) as StringValue;
												if (anbuHitStatus.Value === "In Progress") {
													anbuHitStatus.Value = "Failed";
												}
											}
										}
									}
								}
							}

							// ---- post-grip cleanup (non-immortal path rejoins here) ----
							hum.AutoRotate = true;
							if (v?.FindFirstChild("Humanoid")) {
								(v.FindFirstChildOfClass("Humanoid") as Humanoid).Sit = false;
							}
							const eff = v.FindFirstChild("Effects") as Folder | undefined;
							if (eff) {
								if (HadSuperArmor) {
									const S = new Instance("BoolValue");
									S.Name = "SuperArmor";
									S.Parent = char.FindFirstChild("Effects") as Folder;
								}
								const ragdolled = new Instance("Folder");
								ragdolled.Name = "Ragdolled";
								ragdolled.Parent = eff;
								addItem(ragdolled, 5);
								const executable = new Instance("Folder");
								executable.Name = "Executable";
								executable.Parent = eff;
								addItem(executable, 5);
							}
							(v.FindFirstChildOfClass("Humanoid") as Humanoid).AutoRotate = true;
							change.Disconnect();
							carried.Destroy();
							ngi.Disconnect();
						}
					});

					// ---- effects.ChildAdded — grip interrupted by stun ----

					add = effects.ChildAdded.Connect((c: Instance) => {
						if (c.Name === "Stunned") {
							grip.Destroy();
							ngi.Disconnect();
							jumpBoost.Destroy();
							trueGrip = false;
							Seat.Destroy();
							ExeAnimation!.Stop();
							StunAnimation!.Stop();
							stun.Destroy();
							jump.Destroy();
							speed.Destroy();
							add.Disconnect();

							if (HadSuperArmor) {
								const S = new Instance("Folder");
								S.Name = "SuperArmor";
								S.Parent = char.FindFirstChild("Effects") as Folder;
							}

							hum.AutoRotate = true;
							if (v?.FindFirstChild("Humanoid")) {
								(v.FindFirstChildOfClass("Humanoid") as Humanoid).Sit = false;
							}
							const eff = v.FindFirstChild("Effects") as Folder | undefined;
							if (eff) {
								const ragdolled = new Instance("Folder");
								ragdolled.Name = "Ragdolled";
								ragdolled.Parent = eff;
								addItem(ragdolled, 5);
								const executable = new Instance("Folder");
								executable.Name = "Executable";
								executable.Parent = eff;
								addItem(executable, 5);
							}
							(v.FindFirstChildOfClass("Humanoid") as Humanoid).AutoRotate = true;
							change.Disconnect();
							carried.Destroy();
						}
					});
				} // end mag < 6 && !grippp
			}
		} // end for alive children
	}
}
