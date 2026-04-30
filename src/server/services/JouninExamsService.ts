import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, TeleportService, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

const GAME_PLACE_ID = 16286079166;

@Service()
export class JouninExamsService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		const isJouninExams = ReplicatedStorage.WaitForChild("IsJouninExams", 60) as BoolValue | undefined;
		if (!isJouninExams || !isJouninExams.Value) return;

		const timer = ReplicatedStorage.WaitForChild("JouninExamsTimer") as IntValue;
		const examStage = ReplicatedStorage.WaitForChild("JouninExamsStage") as IntValue;
		const partySystemFolder = ReplicatedStorage.WaitForChild("PartySystem");
		const parties = partySystemFolder.WaitForChild("Parties");

		// -----------------------------------------------------------------------
		// Phase 0 — Initial 200-second countdown
		// (Character reload at 150s is commented out in the original; preserved here)
		// -----------------------------------------------------------------------
		timer.Value = 200;

		while (task.wait(1) && timer.Value > 0) {
			timer.Value -= 1;
			// NOTE: original had a commented-out LoadCharacter block at timer == 150;
			// left inactive intentionally to match source behaviour.
		}

		// -----------------------------------------------------------------------
		// Phase 0 → 1 — Spectator/kage check & party membership validation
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
				// Mark them as in the Jounin Exams via DataService
				const profile = this.dataService.getProfile(player);
				if (profile) {
					profile.Data.InJouninExams = true;
				} else if (data) {
					// TODO: replace with DataService once profile is guaranteed loaded
					const inExams = data.FindFirstChild("InJouninExams") as BoolValue | undefined;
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
		// Phase 1 — TOD (Tree of Death) spawning
		// Scroll distribution and turn-in touch detection are commented out in the
		// original Jounin script; preserved as inactive to match source behaviour.
		// -----------------------------------------------------------------------
		let totalParties = parties.GetChildren().size();
		print("Total parties: " + tostring(totalParties));

		if (totalParties <= 1) {
			for (const v of Players.GetPlayers()) {
				v.Kick("not enough squads");
			}
			return;
		}

		// Teleport each party to a TOD spawn (no scrolls for Jounin exam)
		let currentSpawn = 1;
		for (const party of parties.GetChildren()) {
			const membersFolder = party.FindFirstChild("Members") as Folder;
			const members = membersFolder.GetChildren();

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
					// NOTE: Search tool distribution is commented out in the original.
				}
			}

			currentSpawn += 1;
			if (currentSpawn > 6) currentSpawn = 1;
		}

		// PlayerRemoving stub — scroll redistribution intentionally disabled for Jounin
		const _playerRemovingScrollCon = Players.PlayerRemoving.Connect((_player) => {
			// NOTE: scroll redistribution is commented out in the original Jounin script.
		});

		// NOTE: The FOD touch-detection block in the original Jounin script is partially
		// uncommented but contains a logical error (calling :FindFirstChild on a Player[]).
		// It is preserved below in its corrected, inactive equivalent — the code path
		// that auto-marks every loaded party as successful without a scroll/touch check.
		// This matches the intent of the original (all squads pass the TOD phase).
		for (const party of parties.GetChildren()) {
			const membersFolder = party.FindFirstChild("Members") as Folder;
			const members = membersFolder.GetChildren();

			let success = false;
			for (const memberRef of members) {
				const p = Players.FindFirstChild(memberRef.Name) as Player | undefined;
				if (!p) continue;
				pcall(() => {
					const spawns = (Workspace.FindFirstChild("PreliminarySpawns") as Folder).GetChildren();
					const hrp = p.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
					if (hrp) {
						hrp.CFrame = (spawns[math.random(0, spawns.size() - 1)] as BasePart).CFrame;
					}
					const effects = p.Character?.FindFirstChild("Effects") as Folder | undefined;
					if (effects && !effects.FindFirstChild("ChuninExamSpectate")) {
						const spectate = new Instance("BoolValue");
						spectate.Name = "ChuninExamSpectate";
						spectate.Parent = effects;
					}
					success = true;
				});
			}
			if (success) totalParties -= 1;
		}

		// Wait for TOD phase to end
		while (task.wait(1) && timer.Value > 0 && totalParties > 0) {
			timer.Value -= 1;
		}
		_playerRemovingScrollCon.Disconnect();

		examStage.Value = 2;
		timer.Value = 120;

		while (task.wait(1) && timer.Value > 0) {
			timer.Value -= 1;
		}

		// -----------------------------------------------------------------------
		// Phase 3 — Preliminary one-on-one matches
		// -----------------------------------------------------------------------
		examStage.Value = 3;
		const examStatus = ReplicatedStorage.FindFirstChild("JouninExamStatus") as StringValue & {
			SubText: StringValue;
		};

		const winners: Player[] = [];
		const promotions: Player[] = [];
		let activePlayers: Player[] = [];

		// Collect players who reached the prelims (have ChuninExamSpectate flag)
		for (const char of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
			const player = Players.GetPlayerFromCharacter(char as Model);
			const effects = (char as Model).FindFirstChild("Effects") as Folder | undefined;
			if (player && effects?.FindFirstChild("ChuninExamSpectate")) {
				activePlayers.push(player);
				// Mark ParticipatedInJouninExams via DataService
				const profile = this.dataService.getProfile(player);
				if (profile) {
					profile.Data.ParticipatedInJouninExams = true;
				} else {
					// TODO: replace with DataService when profile is guaranteed loaded
					const data = playerDataFolder?.FindFirstChild(player.Name) as Folder | undefined;
					const flag = data?.FindFirstChild("ParticipatedInJouninExams") as BoolValue | undefined;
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
			if (profile && profile.Data.Title !== "Jounin") {
				examStatus.Value = candidate.Name + " has been promoted to Jounin!";
				if (profile.Data.Title === "Special Jounin") {
					profile.Data.Title = "Jounin";
				}
				task.wait(5);
			} else if (!profile) {
				// TODO: replace with DataService when profile is guaranteed loaded
				const data = playerDataFolder?.FindFirstChild(candidate.Name) as Folder | undefined;
				const titleVal = data?.FindFirstChild("Title") as StringValue | undefined;
				if (data && titleVal && titleVal.Value !== "Jounin") {
					examStatus.Value = candidate.Name + " has been promoted to Jounin!";
					if (titleVal.Value === "Special Jounin") titleVal.Value = "Jounin";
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
						// NOTE: original writes InChuninExams here (not InJouninExams);
						// preserved intentionally to match source behaviour.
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
