import { Service, OnStart } from "@flamework/core";
import { Players, HttpService, RunService } from "@rbxts/services";
import { DataService } from "./DataService";

// Webhook URLs for wipe/dojutsu events
const WIPE_URL =
	"https://discord.com/api/webhooks/1486355189358399701/k_qae_k_gNB_jS0S6AkkJrLKsbrcBUIgBIQxEj1VQoA3ks4HKzq4dfDTMjK3s0Lq60M9";
const DOJUTSU_URL =
	"https://discord.com/api/webhooks/1486355189358399701/k_qae_k_gNB_jS0S6AkkJrLKsbrcBUIgBIQxEj1VQoA3ks4HKzq4dfDTMjK3s0Lq60M9";

// 30 seconds on the test place, 12 hours on production
const QUARTER_HALF_A_DAY = RunService.IsStudio() ? 30 : 43200;

/** Sends a plain-text message to a Discord webhook. */
function sendWebhook(url: string, message: string, label: string): void {
	// TODO: route through WebhookService once it is ported to TypeScript
	const [success, err] = pcall(() => {
		HttpService.PostAsync(
			url,
			HttpService.JSONEncode({ content: message }),
			Enum.HttpContentType.ApplicationJson,
		);
	});
	if (!success) {
		warn(`[WipeService] Webhook "${label}" failed: ${err}`);
	}
}

@Service()
export class WipeService implements OnStart {
	constructor(private readonly dataService: DataService) {}

	onStart() {
		// No recurring logic required on start — wipe is invoked externally.
	}

	/**
	 * Wipes a player's data back to its default state.
	 *
	 * @param player   The player being wiped.
	 * @param giveEyes When true, nearby players may awaken/upgrade dojutsu as a
	 *                 side-effect of witnessing the wipe.
	 */
	wipe(player: Player, giveEyes: boolean): void {
		if (giveEyes) {
			const [success, msg] = pcall(() => {
				for (const other of Players.GetPlayers()) {
					if (other === player) continue;

					const character = other.Character;
					if (!character) continue;

					const otherRoot = character.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
					const playerRoot =
						player.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;

					if (!otherRoot || !playerRoot) continue;
					if (otherRoot.Position.sub(playerRoot.Position).Magnitude >= 125) continue;

					const effects = character.FindFirstChild("Effects");
					if (!effects) continue;

					// --- Determine close-friend status via Associates data ---
					let isCloseFriend = false;
					const associatesRaw = this.dataService.getStat(other, "Associates");
					if (associatesRaw !== undefined) {
						// Associates is stored as a JSON-encoded object keyed by "ID1<userId>" etc.
						const [decodeOk, decoded] = pcall(() =>
							HttpService.JSONDecode(tostring(associatesRaw)),
						);
						if (decodeOk && typeIs(decoded, "table")) {
							const assocTable = decoded as Record<string, number>;
							const timeTog = assocTable[`ID1${player.UserId}`];
							if (
								timeTog !== undefined &&
								timeTog >= QUARTER_HALF_A_DAY &&
								player.UserId !== other.UserId
							) {
								isCloseFriend = true;
							}
						}
					}

					const clan = this.dataService.getStat(other, "Clan") ?? "";

					// Track which awakenings occurred so we can activate tools afterwards
					let sharinganAwakened = false;
					let mangekyoAwakened = false;
					let ketsuryuganAwakened = false;

					// Pending stat updates — applied after all checks
					const toChange: Array<{ key: "LeftEyeType" | "RightEyeType"; value: string }> = [];

					const processEye = (side: "Left" | "Right") => {
						const eyeTypeKey = `${side}EyeType` as "LeftEyeType" | "RightEyeType";
						const eyeOwnerKey = `${side}EyeOwner` as "LeftEyeOwner" | "RightEyeOwner";

						const eyeType = this.dataService.getStat(other, eyeTypeKey);
						const eyeOwner = this.dataService.getStat(other, eyeOwnerKey);

						if (eyeType === undefined || eyeOwner === undefined) return;

						// Eyes that were transplanted from someone else don't awaken
						if (tostring(eyeOwner) !== tostring(other.UserId)) return;

						if (eyeType === "UnawakenedSharingan" && clan === "Uchiha") {
							sharinganAwakened = true;
							toChange.push({ key: eyeTypeKey, value: "1TomoeSharingan" });
							sendWebhook(
								DOJUTSU_URL,
								`${other.Name} awakened their ${side} Sharingan as a result of witnessing the wipe of ${player.Name}.`,
								"Dojutsu Webhook",
							);
						} else if (eyeType === "UnawakenedKetsuryugan" && clan === "Chinoike") {
							ketsuryuganAwakened = true;
							toChange.push({ key: eyeTypeKey, value: "Ketsuryugan" });
							sendWebhook(
								DOJUTSU_URL,
								`${other.Name} awakened their ${side} Ketsuryugan as a result of witnessing the wipe of ${player.Name}.`,
								"Dojutsu Webhook",
							);
						} else if (eyeType === "3TomoeSharingan" && isCloseFriend && clan === "Uchiha") {
							mangekyoAwakened = true;
							toChange.push({ key: eyeTypeKey, value: "NormalMS" });
							sendWebhook(
								DOJUTSU_URL,
								`${other.Name} awakened their ${side} Mangekyo Sharingan as a result of witnessing the wipe of ${player.Name}.`,
								"Dojutsu Webhook",
							);
						}
					};

					processEye("Left");
					processEye("Right");

					// Apply eye-type stat changes
					for (const change of toChange) {
						this.dataService.setStat(other, change.key, change.value);
					}

					// --- Activate Sharingan tool ---
					if (sharinganAwakened) {
						task.spawn(() => {
							// TODO: move Sharingan tool to ReplicatedStorage
							const sharinganTool = (other.FindFirstChildOfClass("Backpack") as Backpack).WaitForChild("Sharingan", 3) as
								| Tool
								| undefined;
							if (sharinganTool) {
								const forcedVal = new Instance("Folder");
								forcedVal.Name = "ForcedSharingan";
								forcedVal.Parent = effects;
								task.delay(60, () => forcedVal.Destroy());
								task.wait(0.1);
								const stateVal = sharinganTool.FindFirstChild("State") as
									| BoolValue
									| undefined;
								if (stateVal) stateVal.Value = true;
								// TODO: require Sharingan jutsu module from ReplicatedStorage
							}
						});
					}

					// --- Activate Mangekyo Sharingan tool ---
					if (mangekyoAwakened) {
						task.spawn(() => {
							// TODO: move Mangekyo Sharingan tool to ReplicatedStorage
							const msTool = (other.FindFirstChildOfClass("Backpack") as Backpack).WaitForChild("Mangekyo Sharingan", 3) as
								| Tool
								| undefined;
							if (msTool) {
								const forcedVal = new Instance("Folder");
								forcedVal.Name = "ForcedSharingan";
								forcedVal.Parent = effects;
								task.delay(60, () => forcedVal.Destroy());
								task.wait(0.1);
								const stateVal = msTool.FindFirstChild("State") as BoolValue | undefined;
								if (stateVal) stateVal.Value = true;
								// TODO: require Mangekyo Sharingan jutsu module from ReplicatedStorage
							}
						});
					}

					// --- Activate Ketsuryugan tool ---
					if (ketsuryuganAwakened) {
						task.spawn(() => {
							// TODO: move Ketsuryugan tool to ReplicatedStorage
							const ketsuryuganTool = (other.FindFirstChildOfClass("Backpack") as Backpack).WaitForChild("Ketsuryugan", 3) as
								| Tool
								| undefined;
							if (ketsuryuganTool) {
								const forcedVal = new Instance("Folder");
								forcedVal.Name = "ForcedKetsuryugan";
								forcedVal.Parent = effects;
								task.delay(60, () => forcedVal.Destroy());
								task.wait(0.1);
								const stateVal = ketsuryuganTool.FindFirstChild("State") as
									| BoolValue
									| undefined;
								if (stateVal) stateVal.Value = true;
								// TODO: require Ketsuryugan jutsu module from ReplicatedStorage
							}
						});
					}
				}
			});

			if (!success) {
				warn(`[WipeService] Error during dojutsu awakening pass: ${msg}`);
			}
		}

		// Notify Discord that the wipe happened
		sendWebhook(WIPE_URL, `${player.Name} has been wiped.`, "Wipe Webhook");

		// --- Reset player data to defaults ---
		this.dataService.setStat(player, "Currency", 0);
		this.dataService.setStat(player, "Name", "Not Chosen");
		this.dataService.setStat(player, "Gender", "Not Chosen");

		// Clear all learned skills, hotbar, cooldowns, and inventory
		this.dataService.setStat(player, "Skills", []);
		this.dataService.setStat(player, "Hotbar", []);
		this.dataService.setStat(player, "Cooldowns", {});
		this.dataService.setStat(player, "Inventory", []);

		// Reset progression stats
		this.dataService.setStat(player, "Experience", 0);
		this.dataService.setStat(player, "MissionExperience", 0);
		this.dataService.setStat(player, "ClanEXP", 0);
		this.dataService.setStat(player, "ClanPath", "");
		this.dataService.setStat(player, "ClanPathPicked", false);
		this.dataService.setStat(player, "Rank", 1);
		this.dataService.setStat(player, "Title", "");

		// Reset eye state
		this.dataService.setStat(player, "LeftEyeType", "");
		this.dataService.setStat(player, "RightEyeType", "");
		this.dataService.setStat(player, "LeftEyeOwner", "");
		this.dataService.setStat(player, "RightEyeOwner", "");
		this.dataService.setStat(player, "LeftEyeSkills", {});
		this.dataService.setStat(player, "RightEyeSkills", {});
		this.dataService.setStat(player, "MangekyoEXP", 0);

		// Reset social/family data
		this.dataService.setStat(player, "FamilyData", "");
		this.dataService.setStat(player, "FamilyID", "");
		this.dataService.setStat(player, "Associates", []);

		// TODO: call UpdateFamily(player) equivalent once FamilyService is ported
	}
}
