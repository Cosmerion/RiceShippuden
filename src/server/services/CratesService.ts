import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// Outpost configuration
// ---------------------------------------------------------------------------

interface OutpostSettings {
	timer: number;
	max: number;
	allowed: Record<string, number>;
}

const OUTPOST_SETTINGS: Record<string, OutpostSettings> = {
	Farm: {
		timer: 600,
		max: 80,
		allowed: {
			Cheeseburger: 2,
			"Curry Rice": 2,
			"Curry Rice with Lao Gan Ma": 2,
			"Grilled Fish": 2,
			Kebab: 2,
			Pizza: 2,
			Soup: 2,
			"Spicy Fried Rice": 2,
			"Spicy Fried Rice with Lao Gan Ma": 2,
			"Sushi Platter": 2,
			Onigiri: 1,
			Ramen: 1,
			Dango: 1,
			Carrot: 2,
			Pepper: 2,
			Tomato: 2,
			Rice: 1,
		},
	},
	Quarry: {
		timer: 600,
		max: 120,
		allowed: {
			Coal: 1,
			"Raw Iron": 1,
			"Raw Steel": 1,
			Iron: 2,
			Steel: 2,
			Sulfur: 3,
		},
	},
	"Weapons Factory": {
		timer: 600,
		max: 180,
		allowed: {
			Kunais: 2,
			Shurikens: 2,
			Kunai: 4,
			Katana: 5,
		},
	},
};

// ---------------------------------------------------------------------------
// Base rewards per outpost (mutated locally per winner — copied each time)
// ---------------------------------------------------------------------------

interface OutpostRewards {
	exp: number;
	eco: number;
	cash: number;
}

function getBaseRewards(outpost: string): OutpostRewards {
	if (outpost === "Quarry") return { exp: 1000, eco: 1850, cash: 2500 };
	if (outpost === "Weapons Factory") return { exp: 1500, eco: 2500, cash: 3250 };
	return { exp: 500, eco: 800, cash: 1500 }; // Farm (default)
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class CratesService implements OnStart {
	/** Connection used to notify newly-joined players about an active crate. */
	private playerLoop: RBXScriptConnection | undefined;

	constructor(private dataService: DataService) {}

	onStart() {
		const outpostsFolder = Workspace.WaitForChild("Missions")
			.WaitForChild("Outposts") as Folder;

		for (const b of outpostsFolder.GetDescendants()) {
			const outpost = (b.Parent as Instance).Name;
			const settings = OUTPOST_SETTINGS[outpost];
			if (!settings) continue;

			task.spawn(() => {
				if (b.IsA("BasePart") && b.Name === "Max") {
					// Update the max-capacity surface GUI
					const surfaceGui = b.FindFirstChild("SurfaceGui") as SurfaceGui | undefined;
					if (surfaceGui) {
						(surfaceGui.FindFirstChild("TextLabel") as TextLabel).Text =
							`Maximum Crate Capacity: ${settings.max}`;
					}
				} else if (b.IsA("BasePart") && b.Name === "Next") {
					// Countdown timer displayed on the "Next shipment" sign
					task.spawn(() => this.runCountdown(b as BasePart, outpost, settings));
				}
			});

			task.spawn(() => {
				if (b.IsA("BasePart") && b.Name === "TurnIn") {
					this.bindTurnIn(b as BasePart, outpost, settings);
				}
			});
		}
	}

	// -------------------------------------------------------------------------
	// Countdown loop for a single "Next" part
	// -------------------------------------------------------------------------

	private runCountdown(nextPart: BasePart, outpost: string, settings: OutpostSettings): void {
		const textLabel = (
			(nextPart.FindFirstChild("SurfaceGui") as SurfaceGui)
				.FindFirstChild("TextLabel") as TextLabel
		);

		let countdown = settings.timer;

		while (true) {
			game.GetService("RunService").Heartbeat.Wait();

			if (textLabel.Text === "Next shipment in: ...") {
				textLabel.Text = `Next shipment in: ${countdown}`;

				// Count down second by second
				while (countdown > 0) {
					task.wait(1);
					countdown -= 1;
					textLabel.Text = `Next shipment in: ${countdown}`;
				}

				// Countdown finished — decide what happens next
				countdown = settings.timer;

				const outpostFolder = nextPart.Parent as Folder;
				const active = outpostFolder.FindFirstChild("Active") as BoolValue;
				const supply = outpostFolder.FindFirstChild("Supply") as IntValue;

				if (!active.Value) {
					if (supply.Value >= settings.max) return;
					supply.Value += 10;
					textLabel.Text = "Next shipment in: ...";
				} else {
					// Wait until the crate delivery event ends
					while (active.Value) {
						task.wait();
					}
					textLabel.Text = "Next shipment in: ...";
				}
			}
		}
	}

	// -------------------------------------------------------------------------
	// Bind supply accumulation and crate spawning to a "TurnIn" part
	// -------------------------------------------------------------------------

	private bindTurnIn(
		turnInPart: BasePart,
		outpost: string,
		settings: OutpostSettings,
	): void {
		const outpostFolder = turnInPart.Parent as Folder;
		const supply = outpostFolder.FindFirstChild("Supply") as IntValue;
		const active = outpostFolder.FindFirstChild("Active") as BoolValue;
		const display = outpostFolder.FindFirstChild("Display") as BasePart;
		const surfaceGui = display.FindFirstChild("SurfaceGui") as SurfaceGui;
		const displayLabel = surfaceGui.FindFirstChild("TextLabel") as TextLabel;

		// Update display whenever supply changes
		supply.Changed.Connect(() => {
			displayLabel.Text = tostring(supply.Value);

			if (supply.Value === settings.max && !active.Value) {
				// TODO: replace WebhookService call — move webhook firing to a
				// dedicated WebhookService or HTTP utility when ported to TS
				// webHook:Send(url, `The ${outpost}'s outpost needs a crate delivered!`)

				supply.Value = 0;
				active.Value = true;

				// Spawn crate from ServerStorage
				// TODO: move Assets.Crate to ReplicatedStorage so clients can stream it
				const crateTemplate = (
					ServerStorage.WaitForChild("Assets") as Folder
				).WaitForChild("Crate") as Model;
				const crate = crateTemplate.Clone();

				const crateMain = crate.WaitForChild("Main") as BasePart & {
					PU: ProximityPrompt;
					TorsoWeld: Weld;
				};
				(crateMain.WaitForChild("PU") as ProximityPrompt & { ObjectText: string }).ObjectText =
					`${outpost}'s Crate`;

				const miscFolder = Workspace.WaitForChild("Misc") as Folder;
				crate.Parent = miscFolder;
				crate.SetPrimaryPartCFrame(
					(outpostFolder.FindFirstChild("CrateSpawn") as BasePart).CFrame.mul(
						new CFrame(0, 1.8, 0),
					),
				);

				// Notify players who join while the crate is active
				task.spawn(() => {
					this.playerLoop = Players.PlayerAdded.Connect((playerWhoJustJoined) => {
						if (crate.IsDescendantOf(miscFolder)) {
							playerWhoJustJoined.RequestStreamAroundAsync(crateMain.Position);
							(ReplicatedStorage.FindFirstChild("MissionText") as RemoteEvent).FireClient(
								playerWhoJustJoined,
								false,
								"Secure the crate for various rewards!",
								false,
								undefined,
								false,
								false,
							);
							(ReplicatedStorage.FindFirstChild("MessageText") as RemoteEvent).FireClient(
								playerWhoJustJoined,
								`SCOUT INTEL: The ${outpost} Outpost has completed a shipment`,
								2,
								true,
							);
							(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent).FireClient(
								playerWhoJustJoined,
								crate,
								true,
								false,
							);
						}
					});
				});

				// Notify all currently-connected players
				for (const player of Players.GetPlayers()) {
					player.RequestStreamAroundAsync(crateMain.Position);
					(ReplicatedStorage.FindFirstChild("MissionText") as RemoteEvent).FireClient(
						player,
						false,
						"Secure the crate for various rewards!",
						false,
						undefined,
						false,
						false,
					);
					(ReplicatedStorage.FindFirstChild("MessageText") as RemoteEvent).FireClient(
						player,
						`SCOUT INTEL: The ${outpost} Outpost has completed a shipment`,
						2,
						true,
					);
					(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent).FireClient(
						player,
						crate,
						true,
						false,
					);
				}

				// ---------------------------------------------------------------
				// Proximity prompt — crate pickup interaction
				// ---------------------------------------------------------------

				let crateHolder: Player | undefined;

				(crateMain.WaitForChild("PU") as ProximityPrompt).Triggered.Connect((playerWhoClicked: Player) => {
					const chr = playerWhoClicked.Character;
					if (!chr) return;
					if (chr.FindFirstChild("Crate")) return;
					if ((crateMain.WaitForChild("TorsoWeld") as Weld).Part1 !== undefined) return;

					const effects = chr.FindFirstChild("Effects") as Folder;
					if (
						effects.FindFirstChild("Block") ||
						effects.FindFirstChild("Stunned") ||
						effects.FindFirstChild("Ragdolled") ||
						effects.FindFirstChild("Carried") ||
						effects.FindFirstChild("Cloned")
					) {
						return;
					}

					let cancelled = false;

					// "NoSub" flag — prevents substitution during pickup animation
					const noSub = new Instance("Folder");
					noSub.Name = "NoSub";
					noSub.Parent = effects;

					// TODO: move HoldCrate animation to ReplicatedStorage
					// (was: script.FindFirstChild("HoldCrate"))
					const humanoid = chr.FindFirstChildOfClass("Humanoid")!;

					// Play the scroll-grab pickup animation
					// TODO: move ScrollGrab animation to ReplicatedStorage
					// (was: playerWhoClicked.Character.Anims.ScrollGrab)
					const anims = chr.FindFirstChild("Anims") as Folder | undefined;
					const anim = humanoid.LoadAnimation(
						anims?.FindFirstChild("ScrollGrab") as Animation,
					);
					anim.Play();
					anim.AdjustSpeed(0.75);

					// Apply stun state during the 2-second pickup window
					const stu = new Instance("BoolValue");
					stu.Name = "Stunned";
					stu.Parent = effects;

					const wa = new Instance("IntValue");
					wa.Name = "SpeedSet";
					wa.Value = 0;
					wa.Parent = effects;

					const ju = new Instance("IntValue");
					ju.Name = "JumpSet";
					ju.Value = 0;
					ju.Parent = effects;

					humanoid.AutoRotate = false;

					// Watch for external stun interrupts during the window
					const wasd = effects.ChildAdded.Connect((c) => {
						if (c.Name === "Stunned") {
							cancelled = true;
							wasd.Disconnect();
							stu.Destroy();
							wa.Destroy();
							ju.Destroy();
							anim.Stop();
							humanoid.AutoRotate = true;
							if (crateHolder === Players.GetPlayerFromCharacter(chr)) {
								crateHolder = undefined;
							}
						}
					});

					task.wait(2);

					// --- Post-wait cleanup helpers ---

					const cancelPickup = () => {
						wasd.Disconnect();
						noSub.Destroy();
						stu.Destroy();
						wa.Destroy();
						ju.Destroy();
						anim.Stop();
						humanoid.AutoRotate = true;
						if (crateHolder === Players.GetPlayerFromCharacter(chr)) {
							crateHolder = undefined;
						}
					};

					if (crate.Parent !== miscFolder) {
						wasd.Disconnect();
						stu.Destroy();
						noSub.Destroy();
						wa.Destroy();
						ju.Destroy();
						anim.Stop();
						humanoid.AutoRotate = true;
						if (crateHolder === Players.GetPlayerFromCharacter(chr)) {
							crateHolder = undefined;
						}
						return;
					}

					if (cancelled) {
						cancelPickup();
						return;
					}

					// Pickup succeeded — clear stun state and start carry
					wasd.Disconnect();
					stu.Destroy();
					noSub.Destroy();
					wa.Destroy();
					ju.Destroy();
					anim.Stop();
					humanoid.AutoRotate = true;

					// TODO: move HoldCrate animation to ReplicatedStorage
					// (was: script.FindFirstChild("HoldCrate"))
					const holdCrateAnim = humanoid.LoadAnimation(
						(chr.FindFirstChild("Anims") as Folder | undefined)
							?.FindFirstChild("HoldCrate") as Animation,
					);
					holdCrateAnim.Play();

					crate.Parent = chr;
					crateHolder = Players.GetPlayerFromCharacter(chr) ?? undefined;

					const carrying = new Instance("BoolValue");
					carrying.Name = "Carryingg";
					carrying.Parent = effects;

					// Make all crate parts non-collidable and massless while carried
					for (const v of crate.GetChildren()) {
						if (v.IsA("BasePart")) {
							v.CanCollide = false;
							v.Massless = true;
							v.Anchored = false;
						}
					}

					(crateMain.WaitForChild("TorsoWeld") as Weld).Part1 =
						chr.FindFirstChild("Torso") as BasePart;
					(crateMain.WaitForChild("PU") as ProximityPrompt).Enabled = false;

					const dropOff = outpostFolder.FindFirstChild("DropOff") as BasePart;
					playerWhoClicked.RequestStreamAroundAsync(dropOff.Position);
					(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent).FireClient(
						playerWhoClicked,
						dropOff,
						true,
						false,
					);
					(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent).FireClient(
						playerWhoClicked,
						crate,
						false,
						false,
					);

					// -----------------------------------------------------------
					// dropBox — place crate back in the world on interruption
					// -----------------------------------------------------------

					const dropBox = () => {
						if (!crate.IsDescendantOf(Workspace)) {
							carrying.Destroy();
							return;
						}

						holdCrateAnim.Stop();

						for (const v of crate.GetChildren()) {
							if (v.IsA("BasePart")) {
								v.CanCollide = true;
								v.Massless = false;
								v.Anchored = true;
							}
						}

						(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent).FireClient(
							playerWhoClicked,
							crate,
							true,
							false,
						);
						(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent).FireClient(
							playerWhoClicked,
							dropOff,
							false,
							false,
						);

						crate.Parent = miscFolder;
						(crateMain.WaitForChild("TorsoWeld") as Weld).Part1 = undefined;
						crateMain.Anchored = true;
						crateMain.CanCollide = true;
						(crateMain.WaitForChild("PU") as ProximityPrompt).Enabled = true;
						crateHolder = undefined;

						// Raycast downwards to place crate on the ground
						const rootPart = playerWhoClicked.Character
							?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
						if (rootPart) {
							const ignore = [
								Workspace.FindFirstChild("Alive") as Instance,
								Workspace.FindFirstChild("Projectiles") as Instance,
							];
							const ray = new Ray(rootPart.Position, new Vector3(0, -10000, 0));
							const [hit, pos] = (Workspace as any).FindPartOnRayWithIgnoreList(ray, ignore) as LuaTuple<[BasePart | undefined, Vector3, Vector3, Enum.Material]>;
							if (hit) {
								crate.SetPrimaryPartCFrame(new CFrame(pos).mul(new CFrame(0, 1, 0)));
							}
						}
					};

					// -----------------------------------------------------------
					// Win — crate delivered to drop-off
					// -----------------------------------------------------------

					const win = (winner: Player) => {
						if (this.playerLoop) {
							this.playerLoop.Disconnect();
							this.playerLoop = undefined;
						}

						const profile = this.dataService.getProfile(winner);
						if (!profile) return;

						// Announce the winner to everyone
						for (const v of Players.GetPlayers()) {
							(ReplicatedStorage.FindFirstChild("MissionText") as RemoteEvent).FireClient(
								v,
								true,
								`${
									(
										(winner.Character
											?.FindFirstChild("Effects") as Folder)
											?.FindFirstChild("DisplayName") as StringValue
									)?.Value ?? winner.Name
								} has secured the crate`,
								true,
								2,
								undefined,
								false,
							);
						}

						(ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent).FireClient(
							playerWhoClicked,
							dropOff,
							false,
							false,
						);

						carrying.Destroy();
						crate.Destroy();

						// Restore winner's health and chakra
						const winnerHumanoid = winner.Character?.FindFirstChildOfClass("Humanoid");
						if (winnerHumanoid) {
							winnerHumanoid.Health = winnerHumanoid.MaxHealth;
						}
						const winnerEffects = winner.Character?.FindFirstChild("Effects") as Folder | undefined;
						const chakra = winnerEffects?.FindFirstChild("Chakra") as
							| (NumberValue & { MaxValue: number })
							| undefined;
						if (chakra) chakra.Value = chakra.MaxValue;

						// -----------------------------------------------------------
						// Rewards — mirrors the Lua logic exactly
						// -----------------------------------------------------------

						const rewards = getBaseRewards(outpost);

						if (outpost === "Farm") {
							// Talent: Farmers Favorite
							// TODO: profile.Data has no "Talents" map — check PlayerTalents string[]
							const hasFarmersFavorite = profile.Data.PlayerTalents.includes(
								"Farmers Favorite",
							);
							let pitchforkChance: number;
							if (!hasFarmersFavorite) {
								pitchforkChance = math.random(1, 250);
							} else {
								rewards.cash += 500;
								rewards.exp += 450;
								pitchforkChance = math.random(1, 80);
							}

							// Skill unlock: Pitchfork
							if (
								pitchforkChance === 1 &&
								!profile.Data.Skills.includes("Pitchfork")
							) {
								profile.Data.Skills.push("Pitchfork");
							}

							// TODO: profile.Data has no LastRankUpValue field
							// Original: data.LastRankUpValue.Value -= 600 (clamp to 0)
							// Add LastRankUpValue: number to PlayerData when needed

						} else if (outpost === "Quarry") {
							// Talent: Miners Favorite
							// TODO: profile.Data has no "Talents" map — check PlayerTalents string[]
							const hasMinersFavorite = profile.Data.PlayerTalents.includes(
								"Miners Favorite",
							);
							if (hasMinersFavorite) {
								rewards.cash += 800;
								rewards.exp += 750;
							}

							// TODO: profile.Data has no LastRankUpValue field
							// Original: data.LastRankUpValue.Value -= 900 (clamp to 0)

						} else if (outpost === "Weapons Factory") {
							// Talent: Merchants Favorite
							// TODO: profile.Data has no "Talents" map — check PlayerTalents string[]
							const hasMerchantsFavorite = profile.Data.PlayerTalents.includes(
								"Merchants Favorite",
							);
							if (hasMerchantsFavorite) {
								rewards.cash += 1100;
								rewards.exp += 1050;
							}

							// TODO: profile.Data has no LastRankUpValue field
							// Original: data.LastRankUpValue.Value -= 1200 (clamp to 0)
						}

						// Apply experience (clamped) and currency
						profile.Data.Experience = math.clamp(
							profile.Data.Experience + rewards.exp,
							0,
							2000,
						);
						profile.Data.Currency += rewards.cash;

						// TODO: profile.Data has no EconomyInfo/Villages/Bank field
						// Original: game.ReplicatedStorage.EconomyInfo.Villages[data.Village.Value].Bank.Value += eco
						// Wire up to EconomyService when available

						active.Value = false;
						crateHolder = undefined;

						// TODO: replace WebhookService call when ported to TS
						// webHook:Send(url, `${outpost} has completed a crate shipment.`)
					};

					// -----------------------------------------------------------
					// DropOff touch — triggers win for the carrier
					// -----------------------------------------------------------

					const tCon1 = dropOff.Touched.Connect((hit) => {
						const hitChar = hit.Parent as Model | undefined;
						if (!hitChar) return;
						const hitPlayer = Players.GetPlayerFromCharacter(hitChar);
						if (!hitPlayer) return;

						const carrierChar = chr;
						const player = Players.GetPlayerFromCharacter(carrierChar);
						if (!hitChar.FindFirstChild("Crate")) return;
						if (!player) return;

						if (this.playerLoop) {
							this.playerLoop.Disconnect();
							this.playerLoop = undefined;
						}

						carrying.Destroy();
						tCon1.Disconnect();
						win(player);
					});

					// -----------------------------------------------------------
					// Ragdoll listener — drop crate
					// -----------------------------------------------------------

					const dropCon = effects.ChildAdded.Connect((child) => {
						if (child.Name === "Ragdolled") {
							carrying.Destroy();
							dropCon.Disconnect();
							dropBox();
						}
					});

					// -----------------------------------------------------------
					// Death listener — drop crate
					// -----------------------------------------------------------

					const deathCon = humanoid.Died.Connect(() => {
						if (crateHolder !== playerWhoClicked) {
							carrying.Destroy();
							deathCon.Disconnect();
							return;
						}
						carrying.Destroy();
						deathCon.Disconnect();
						dropBox();
					});

					// -----------------------------------------------------------
					// Remote drop request from client
					// -----------------------------------------------------------

					(ReplicatedStorage.FindFirstChild("dropcrate") as RemoteEvent).OnServerEvent.Connect(
						(player) => {
							if (player === crateHolder) {
								carrying.Destroy();
								dropCon.Disconnect();
								dropBox();
								crateHolder = undefined;
							}
						},
					);

					// Wait until the crate leaves the workspace (picked up or destroyed)
					while (crate.IsDescendantOf(Workspace)) {
						task.wait();
					}

					task.wait(0.1);

					if (!chr.IsDescendantOf(Workspace)) {
						// character is gone — nothing to clean up
					} else {
						holdCrateAnim.Stop();
					}
				});

				// ---------------------------------------------------------------
				// TurnIn touch — accept tools from players and add to supply
				// ---------------------------------------------------------------

				turnInPart.Touched.Connect((hit) => {
					const alive = Workspace.FindFirstChild("Alive") as Folder | undefined;
					if (!hit.Parent) return;
					if (!alive?.IsAncestorOf(hit.Parent)) return;

					const hitPlayer = Players.GetPlayerFromCharacter(hit.Parent as Model);
					if (!hitPlayer) return;

					const hitChar = hit.Parent as Model;
					if (!hitChar.FindFirstChildOfClass("Humanoid")) return;

					const tool = hitChar.FindFirstChildOfClass("Tool");
					if (!tool) return;

					const toolValue = settings.allowed[tool.Name];
					if (toolValue === undefined) return;

					if (supply.Value >= settings.max || active.Value) return;

					supply.Value += toolValue;
					tool.Destroy();
				});
			}
		});
	}
}
