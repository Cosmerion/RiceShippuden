import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, TeleportService, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

const GAME_PLACE_ID = 16286079166;

@Service()
export class ChuninExamsService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		const isChuninExams = ReplicatedStorage.WaitForChild("IsChuninExams", 60) as BoolValue | undefined;
		if (!isChuninExams || !isChuninExams.Value) return;

		const timer = ReplicatedStorage.WaitForChild("ChuninExamsTimer") as IntValue;
		const examStage = ReplicatedStorage.WaitForChild("ChuninExamsStage") as IntValue;
		const partySystemFolder = ReplicatedStorage.WaitForChild("PartySystem");
		const parties = partySystemFolder.WaitForChild("Parties");

		// -----------------------------------------------------------------------
		// Phase 0 — 5-minute countdown; reload characters at the halfway point
		// -----------------------------------------------------------------------
		timer.Value = 300;
		let refyet = false;

		while (task.wait(1) && timer.Value > 0) {
			timer.Value -= 1;
			if (timer.Value === 150 && !refyet) {
				refyet = true;
				for (const player of Players.GetPlayers()) {
					player.LoadCharacter();
				}
			}
		}

		// -----------------------------------------------------------------------
		// Phase 0 → 1 — spectator/kage check & party membership validation
		// -----------------------------------------------------------------------
		const playerDataFolder = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;

		for (const player of Players.GetPlayers()) {
			// TODO: Title is read from ServerStorage.PlayerData because it is a
			// live BoolValue/StringValue folder, not persisted in ProfileService.
			const data = playerDataFolder?.FindFirstChild(player.Name) as Folder | undefined;
			const titleValue = data?.FindFirstChild("Title") as StringValue | undefined;
			const title = titleValue?.Value ?? "";

			if (title.lower().find("kage")[0] !== undefined || title === "Advisor") {
				// Spectators: teleport to prelim spawns and grant immunity flags
				const spawns = (Workspace.FindFirstChild("PreliminarySpawns") as Folder).GetChildren();
				const char = player.Character as Model | undefined;
				const hrp = char?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
				if (hrp) {
					hrp.CFrame = (spawns[math.random(0, spawns.size() - 1)] as BasePart).CFrame;
				}

				const effects = char?.FindFirstChild("Effects") as Folder | undefined;
				if (effects) {
					const iFrame = new Instance("BoolValue");
					iFrame.Name = "iFrame";
					iFrame.Parent = effects;

					const cantAttack = new Instance("BoolValue");
					cantAttack.Name = "CantAttack";
					cantAttack.Parent = effects;

					const noTools = new Instance("BoolValue");
					noTools.Name = "NoTools";
					noTools.Parent = effects;
				}
			} else {
				// Mark them as in the Chunin Exams via DataService
				const profile = this.dataService.getProfile(player);
				if (profile) {
					profile.Data.InChuninExams = true;
				} else if (data) {
					// Fallback: write to legacy ServerStorage folder
					// TODO: replace with DataService once profile is guaranteed loaded
					const inExams = data.FindFirstChild("InChuninExams") as BoolValue | undefined;
					if (inExams) inExams.Value = true;
				}

				// Kick players not in any party
				let found = false;
				for (const party of parties.GetChildren()) {
					const members = party.FindFirstChild("Members");
					if (members?.FindFirstChild(player.Name)) {
						found = true;
						break;
					}
				}
				if (!found) {
					player.Kick("make a party next time");
				}
			}
		}

		// -----------------------------------------------------------------------
		// Phase 1 — Forest of Death (scroll collection)
		// -----------------------------------------------------------------------
		let totalParties = parties.GetChildren().size();
		print("Total parties: " + tostring(totalParties));

		if (totalParties <= 1) {
			for (const v of Players.GetPlayers()) {
				v.Kick("not enough squads");
			}
			return;
		}

		timer.Value = 60 * 25;
		examStage.Value = 1;

		let earthScrolls = math.floor(totalParties / 2);
		let heavenScrolls = totalParties - earthScrolls;

		const tools = ServerStorage.FindFirstChild("Tools") as Folder;

		let currentSpawn = 1;
		for (const party of parties.GetChildren()) {
			const membersFolder = party.FindFirstChild("Members") as Folder;
			const members = membersFolder.GetChildren();
			const randomMember = Players.FindFirstChild(
				members[math.random(0, members.size() - 1)].Name,
			) as Player | undefined;

			// Distribute scrolls — one per team
			if (randomMember && ((math.random(1, 2) === 1 || heavenScrolls === 0) && earthScrolls > 0)) {
				earthScrolls -= 1;
				(tools.FindFirstChild("Earth Scroll") as Tool).Clone().Parent = randomMember.FindFirstChild("Backpack") as Backpack;
			} else if (randomMember && heavenScrolls > 0) {
				heavenScrolls -= 1;
				(tools.FindFirstChild("Heaven Scroll") as Tool).Clone().Parent = randomMember.FindFirstChild("Backpack") as Backpack;
			}

			// Teleport each member to a TOD spawn and give the Search tool
			for (const memberRef of members) {
				const player = Players.FindFirstChild(memberRef.Name) as Player | undefined;
				if (player) {
					const hrp = player.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
					if (hrp) {
						hrp.CFrame = (
							(Workspace.FindFirstChild("TODSpawns") as Folder).FindFirstChild(
								"TODSpawn" + currentSpawn,
							) as BasePart
						).CFrame;
					}
					(tools.FindFirstChild("Search") as Tool).Clone().Parent = player.FindFirstChild("Backpack") as Backpack;
				}
			}

			currentSpawn += 1;
			if (currentSpawn > 15) currentSpawn = 1;
		}

		// Redistribute scrolls when a scroll-holder leaves
		const getRandomPlayer = (except: Player): Player => {
			const list = Players.GetPlayers();
			let pick: Player;
			do {
				pick = list[math.random(0, list.size() - 1)];
			} while (pick === except);
			return pick;
		};

		const scrollRedistributeCon = Players.PlayerRemoving.Connect((player) => {
			const checkContainer = (container: Instance) => {
				for (const v of container.GetChildren()) {
					if (v.IsA("Tool") && (v.Name === "Heaven Scroll" || v.Name === "Earth Scroll")) {
						v.Destroy();
						(tools.FindFirstChild(v.Name) as Tool)
							.Clone().Parent = getRandomPlayer(player).FindFirstChild("Backpack") as Backpack;
					}
				}
			};
			checkContainer(player.FindFirstChild("Backpack") as Instance);
			if (player.Character) checkContainer(player.Character);
		});

		// Turn-in touch detection (FODEnd part)
		const successfulSquads: Instance[] = [];
		const turnInPart = Workspace.FindFirstChild("FODEnd") as BasePart;
		(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent).FireAllClients(turnInPart, true);

		let touchCd = false;
		const touchCon = turnInPart.Touched.Connect((hit) => {
			const model = hit.Parent as Model | undefined;
			const player = Players.GetPlayerFromCharacter(model!);
			const effects = model?.FindFirstChild("Effects") as Folder | undefined;

			if (!model?.FindFirstChild("Humanoid") || !player || !effects || effects.FindFirstChild("ChuninExamSpectate")) {
				return;
			}

			if (touchCd) return;
			touchCd = true;
			task.delay(0.25, () => { touchCd = false; });

			// Ignore players whose squad has already turned in
			for (const squad of successfulSquads) {
				if (squad.FindFirstChild("Members")?.FindFirstChild(player.Name)) return;
			}

			// Check if the touching player's party has both scroll types
			for (const party of parties.GetChildren()) {
				const membersFolder = party.FindFirstChild("Members") as Folder;
				const members = membersFolder.GetChildren();
				let playerIsInThisParty = false;
				for (const ref of members) {
					if (ref.Name === player.Name) { playerIsInThisParty = true; break; }
				}
				if (!playerIsInThisParty) continue;

				// Verify scrolls across the whole party
				let hasScrolls = false;
				pcall(() => {
					for (const memberRef of members) {
						const p = Players.FindFirstChild(memberRef.Name) as Player | undefined;
						if (!p) continue;
						let hasHeaven = !!(p.FindFirstChild("Backpack") as Backpack | undefined)?.FindFirstChild("Heaven Scroll")
							|| !!p.Character?.FindFirstChild("Heaven Scroll");
						let hasEarth = !!(p.FindFirstChild("Backpack") as Backpack | undefined)?.FindFirstChild("Earth Scroll")
							|| !!p.Character?.FindFirstChild("Earth Scroll");
						if (hasEarth && hasHeaven) hasScrolls = true;
					}
				});

				if (!hasScrolls) break;

				// Squad succeeded — teleport them to prelim area and mark spectate
				let success = false;
				for (const memberRef of members) {
					const p = Players.FindFirstChild(memberRef.Name) as Player | undefined;
					if (!p) continue;
					pcall(() => {
						const spawns = (Workspace.FindFirstChild("PreliminarySpawns") as Folder).GetChildren();
						const pHrp = p.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
						if (pHrp) {
							pHrp.CFrame = (spawns[math.random(0, spawns.size() - 1)] as BasePart).CFrame;
						}
						const pEffects = p.Character?.FindFirstChild("Effects") as Folder | undefined;
						if (pEffects && !pEffects.FindFirstChild("ChuninExamSpectate")) {
							const spectate = new Instance("BoolValue");
							spectate.Name = "ChuninExamSpectate";
							spectate.Parent = pEffects;
						}
						successfulSquads.push(party);
						success = true;
					});
				}

				if (success) totalParties -= 1;
				break;
			}
		});

		// Wait for FOD phase to end
		while (task.wait(1) && timer.Value > 0 && totalParties > 0) {
			timer.Value -= 1;
		}

		(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent).FireAllClients(turnInPart, false);
		examStage.Value = 2;
		timer.Value = 120;
		touchCon.Disconnect();
		scrollRedistributeCon.Disconnect();

		while (task.wait(1) && timer.Value > 0) {
			timer.Value -= 1;
		}

		// -----------------------------------------------------------------------
		// Phase 3 — Preliminary one-on-one matches
		// -----------------------------------------------------------------------
		examStage.Value = 3;
		const examStatus = ReplicatedStorage.FindFirstChild("ChuninExamStatus") as StringValue & {
			SubText: StringValue;
		};

		const winners: Player[] = [];
		const promotions: Player[] = [];
		let activePlayers: Player[] = [];

		// Collect all players who reached the prelims (have ChuninExamSpectate)
		for (const char of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
			const player = Players.GetPlayerFromCharacter(char as Model);
			const effects = (char as Model).FindFirstChild("Effects") as Folder | undefined;
			if (player && effects?.FindFirstChild("ChuninExamSpectate")) {
				activePlayers.push(player);
				// Mark ParticipatedInPrelims via DataService
				const profile = this.dataService.getProfile(player);
				if (profile) {
					profile.Data.ParticipatedInPrelims = true;
				} else {
					// TODO: replace with DataService when profile is guaranteed loaded
					const data = playerDataFolder?.FindFirstChild(player.Name) as Folder | undefined;
					const flag = data?.FindFirstChild("ParticipatedInPrelims") as BoolValue | undefined;
					if (flag) flag.Value = true;
				}
			}
		}

		const originalPlayerCount = activePlayers.size();
		let matchesPassed = 0;

		// Tournament loop
		while (activePlayers.size() > 0 || winners.size() > 1) {
			if (activePlayers.size() === 0) {
				examStatus.Value = "Proceeding to the next round.";
				activePlayers = [...winners];
				winners.clear();
				task.wait(2);
				continue;
			}

			matchesPassed += 1;
			const i1 = math.random(0, activePlayers.size() - 1);
			const player1 = activePlayers[i1];
			activePlayers.remove(i1);

			if (activePlayers.size() === 0) {
				// Free pass
				examStatus.Value = player1.Name + " has gotten a free pass to the next round.";
				winners.push(player1);
				if (matchesPassed >= math.floor(originalPlayerCount / 2)) {
					promotions.push(player1);
				}
				task.wait(2);
				continue;
			}

			const i2 = math.random(0, activePlayers.size() - 1);
			const player2 = activePlayers[i2];
			activePlayers.remove(i2);

			examStatus.Value = player1.Name + " vs " + player2.Name;
			task.wait(2);

			const p1alive = Players.FindFirstChild(player1.Name) !== undefined;
			const p2alive = Players.FindFirstChild(player2.Name) !== undefined;

			if (p1alive && p2alive) {
				const character1 = player1.Character as Model;
				const character2 = player2.Character as Model;
				let pauseTimer = false;

				pcall(() => {
					(character1.FindFirstChild("HumanoidRootPart") as BasePart).CFrame =
						(Workspace.FindFirstChild("FightSpawn1") as BasePart).CFrame;
					(character2.FindFirstChild("HumanoidRootPart") as BasePart).CFrame =
						(Workspace.FindFirstChild("FightSpawn2") as BasePart).CFrame;

					const resetFighter = (char: Model) => {
						const eff = char.FindFirstChild("Effects") as Folder | undefined;
						if (!eff) return;
						for (const v of eff.GetChildren()) {
							if (v.Name === "ChuninExamSpectate") v.Destroy();
						}
						const hum = char.FindFirstChildOfClass("Humanoid");
						if (hum) hum.Health = hum.MaxHealth;
						const chakra = eff.FindFirstChild("Chakra") as (NumberValue & { MaxValue: number }) | undefined;
						if (chakra) chakra.Value = chakra.MaxValue;
					};
					resetFighter(character1);
					resetFighter(character2);
				});

				timer.Value = 300;
				examStatus.SubText.Value =
					"Begin! <font color = '#FF0000'>" + timer.Value + "</font> seconds left.";

				let matchEnded = false;

				const playerRemovingCon = Players.PlayerRemoving.Connect((p) => {
					if (p === player1) {
						winners.push(player2);
						if (matchesPassed >= math.floor(originalPlayerCount / 2)) {
							promotions.push(player2);
						}
						matchEnded = true;
						playerRemovingCon.Disconnect();
						examStatus.Value = "Opponent forfeited. " + player2.Name + " wins.";
					} else if (p === player2) {
						winners.push(player1);
						if (matchesPassed >= math.floor(originalPlayerCount / 2)) {
							promotions.push(player1);
						}
						matchEnded = true;
						playerRemovingCon.Disconnect();
						examStatus.Value = "Opponent forfeited. " + player1.Name + " wins.";
					}
				});

				// Detect knockout via "Executable" child appearing in Effects
				let knockedCon1: RBXScriptConnection;
				let knockedCon2: RBXScriptConnection;

				const onKnocked = (child: Instance) => {
					if (child.Name !== "Executable") return;

					const knockedParent = child.Parent as Folder | undefined;
					const winner = knockedParent?.Parent === character1 ? player2 : player1;

					winners.push(winner);
					if (matchesPassed >= math.floor(originalPlayerCount / 2)) {
						promotions.push(winner);
					}

					knockedCon1.Disconnect();
					knockedCon2.Disconnect();

					pauseTimer = true;
					examStatus.Value = winner.Name + " has won.";
					examStatus.SubText.Value = "You may choose to end your opponent.";

					task.spawn(() => {
						task.wait(8);
						matchEnded = true;

						pcall(() => {
							if (knockedParent?.FindFirstChild("Ragdolled")) {
								(knockedParent.FindFirstChild("Ragdolled") as Instance).Parent = undefined!;
							}
							child.Parent = undefined!;

							const addSpectate = (char: Model | undefined) => {
								const eff = char?.FindFirstChild("Effects") as Folder | undefined;
								if (eff) {
									const val = new Instance("BoolValue");
									val.Name = "ChuninExamSpectate";
									val.Parent = eff;
								}
							};
							addSpectate(character1);
							addSpectate(character2);
						});
					});
				};

				knockedCon1 = (character1.FindFirstChild("Effects") as Folder).ChildAdded.Connect(onKnocked);
				knockedCon2 = (character2.FindFirstChild("Effects") as Folder).ChildAdded.Connect(onKnocked);

				// Per-second match countdown
				while (!matchEnded && timer.Value > 0) {
					task.wait(1);
					timer.Value -= 1;
					if (!pauseTimer) {
						examStatus.SubText.Value =
							"Begin! <font color = '#FF0000'>" + timer.Value + "</font> seconds left.";
					}
				}
				if (timer.Value === 0 && !pauseTimer) {
					examStatus.SubText.Value = "Both participants lost as they ran out of time.";
				}

				knockedCon1.Disconnect();
				knockedCon2.Disconnect();
				playerRemovingCon.Disconnect();

				// Return fighters to prelim area
				const spawns = (Workspace.FindFirstChild("PreliminarySpawns") as Folder).GetChildren();
				pcall(() => {
					const hrp1 = character1?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
					if (hrp1) hrp1.CFrame = (spawns[math.random(0, spawns.size() - 1)] as BasePart).CFrame;
					this.destroyClones(character1);
				});
				pcall(() => {
					const hrp2 = character2?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
					if (hrp2) hrp2.CFrame = (spawns[math.random(0, spawns.size() - 1)] as BasePart).CFrame;
					this.destroyClones(character2);
				});

			} else if (p1alive) {
				examStatus.Value = "Opponent not found. " + player1.Name + " gets a free pass to the next round.";
				winners.push(player1);
				if (matchesPassed >= math.floor(originalPlayerCount / 2)) {
					promotions.push(player1);
				}
			} else if (p2alive) {
				examStatus.Value = "Opponent not found. " + player2.Name + " gets a free pass to the next round.";
				winners.push(player2);
				if (matchesPassed >= math.floor(originalPlayerCount / 2)) {
					promotions.push(player2);
				}
			}

			task.wait(4);
		}

		// -----------------------------------------------------------------------
		// Phase 4 — Promotions & teleport home
		// -----------------------------------------------------------------------
		examStatus.Value = "The exams have ended!";
		examStatus.SubText.Value = "The promotions will be revealed soon.";
		task.wait(15);
		examStatus.SubText.Value = "";

		for (const candidate of promotions) {
			const profile = this.dataService.getProfile(candidate);
			if (profile && profile.Data.Title !== "Chunin") {
				examStatus.Value = candidate.Name + " has been promoted to Chunin!";
				if (profile.Data.Title === "Genin") {
					profile.Data.Title = "Chunin";
				}
				task.wait(5);
			} else if (!profile) {
				// TODO: replace with DataService when profile is guaranteed loaded
				const data = playerDataFolder?.FindFirstChild(candidate.Name) as Folder | undefined;
				const titleVal = data?.FindFirstChild("Title") as StringValue | undefined;
				if (data && titleVal && titleVal.Value !== "Chunin") {
					examStatus.Value = candidate.Name + " has been promoted to Chunin!";
					if (titleVal.Value === "Genin") titleVal.Value = "Chunin";
					task.wait(5);
				}
			}
		}

		examStatus.Value = "Congratulations to those promoted!";
		examStatus.SubText.Value = "Teleporting back...";

		for (const player of Players.GetPlayers()) {
			task.spawn(() => {
				const char = player.Character;
				const effects = char?.FindFirstChild("Effects") as Folder | undefined;
				if (effects?.FindFirstChild("Combat")) {
					effects.FindFirstChild("Combat")!.Destroy();
					// Clear combat/exam flags via DataService
					const profile = this.dataService.getProfile(player);
					if (profile) {
						profile.Data.InCombat = false;
						profile.Data.InChuninExams = false;
					} else {
						// TODO: replace with DataService when profile is guaranteed loaded
						const data = playerDataFolder?.FindFirstChild(player.Name) as Folder | undefined;
						const inCombat = data?.FindFirstChild("InCombat") as BoolValue | undefined;
						const inExams = data?.FindFirstChild("InChuninExams") as BoolValue | undefined;
						if (inCombat) inCombat.Value = false;
						if (inExams) inExams.Value = false;
					}
				}
				task.wait(2);
				TeleportService.Teleport(GAME_PLACE_ID, player);
			});
		}
	}

	// -------------------------------------------------------------------------
	// Private helpers
	// -------------------------------------------------------------------------

	/** Destroy non-player shadow clones belonging to `char` (if Cloned flag present). */
	private destroyClones(char: Model): void {
		const effects = char.FindFirstChild("Effects") as Folder | undefined;
		if (!effects?.FindFirstChild("Cloned")) return;

		for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
			const effFolder = v.FindFirstChild("Effects");
			if (
				v.Name === char.Name &&
				!Players.GetPlayerFromCharacter(v as Model) &&
				effFolder &&
				!effFolder.FindFirstChild("ShadowCloneHits")
			) {
				v.Destroy();
			}
		}
	}
}
