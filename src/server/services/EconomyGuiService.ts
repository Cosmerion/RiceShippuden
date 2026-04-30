import { Service, OnStart } from "@flamework/core";
import { Workspace, Players, ReplicatedStorage, ServerStorage, ServerScriptService, HttpService, CollectionService, RunService, TextService, TeleportService } from "@rbxts/services";
import { DataService } from "./DataService";

// TODO: Replace with a proper ported WebhookService once available
const webHook = {
	Send: (url: string, msg: string, label?: string) => {
		warn("[WebhookService not yet ported]", label, msg);
	},
};
const webhookUrl = "";
const researchUrl = "";

const MAX_ANBU = 5;
const ECO_MISSION_CD = 60 * 60 * 6; // 6 hours in seconds

const VILLAGE_COLORS: Record<string, BrickColor> = {
	Leaf: Color3.fromRGB(216, 46, 46),
	Sand: Color3.fromRGB(85, 170, 0),
	Mist: Color3.fromRGB(51, 129, 255),
	Whirlpool: Color3.fromRGB(255, 151, 46),
	Cloud: Color3.fromRGB(255, 213, 61),
	Stone: Color3.fromRGB(150, 63, 63),
	Sound: Color3.fromRGB(184, 170, 255),
	Akatsuki: Color3.fromRGB(200, 0, 0),
	Rogue: Color3.fromRGB(0, 0, 0),
};

const FAKE_NAMES = ["Jimmy", "Sally", "Carter", "Amy", "Nathen", "Crystal", "Justin", "Beatrice"];

@Service()
export class EconomyGuiService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		// Move EconomyGui from StarterGui onto this script's equivalent container if present
		const starterGui = game.GetService("StarterGui");
		const econGui = starterGui.FindFirstChild("EconomyGui");
		if (econGui) {
			// TODO: In TS the "script" equivalent is the ModuleScript/server script container —
			// this re-parenting was done in Luau to store the GUI template on the script.
			// With Flamework this template should live in ReplicatedStorage or ServerStorage instead.
			warn("[EconomyGuiService] EconomyGui template re-parenting not implemented. Move template to ServerStorage.");
		}

		// Wait a few seconds for other services to initialise (matches original `wait(3)`)
		task.wait(3);

		// TODO: `supplies` in the original was a global set at the bottom of the script.
		// Replace with a proper reference once SupplyMission module is ported.
		const supplies = (ServerStorage as unknown as { Missions: { Supplies: ModuleScript } }).Missions?.Supplies;

		// Wire up the GiveGui BindableEvent so other scripts can trigger GUI creation
		const giveGuiEvent = (script as unknown as { GiveGui: BindableEvent }).GiveGui;
		if (giveGuiEvent) {
			giveGuiEvent.Event.Connect((player: Player, village: string, blah: boolean | undefined) => {
				this.giveGui(player, village, blah, supplies);
			});
		}

		// Studio convenience: auto-give GUI to known dev accounts
		const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
		if (game.PlaceId === 12426780027 && RunService.IsStudio()) {
			const fireyMcBlox = Players.FindFirstChild("FireyMcBlox") as Player | undefined;
			if (fireyMcBlox && playerData) {
				const data = playerData.WaitForChild("FireyMcBlox", 66) as Folder | undefined;
				const village = (data?.FindFirstChild("Village") as StringValue | undefined)?.Value;
				if (village) giveGuiEvent?.Fire(fireyMcBlox, village);
			}
			const slussBat = Players.FindFirstChild("SlussBat") as Player | undefined;
			if (slussBat && playerData) {
				const data = playerData.WaitForChild("SlussBat", 66) as Folder | undefined;
				const village = (data?.FindFirstChild("Village") as StringValue | undefined)?.Value;
				if (village) giveGuiEvent?.Fire(slussBat, village);
			}
		}
	}

	// ---------------------------------------------------------------------------
	// Village relationship helper (mirrors the Luau `swi` function)
	// ---------------------------------------------------------------------------

	/**
	 * Updates village relationship values (Allies / Enemies / Warred) in
	 * ReplicatedStorage.EconomyInfo and handles the cross-village mirroring.
	 *
	 * @param relationValue - The StringValue instance (e.g. villageInfo.Allies / .Enemies / .Warred)
	 * @param targetVillage - Name of the other village being targeted
	 * @param newValue      - The value to store (true, 1, etc.)
	 * @param mode          - Pass "Neutral" to clear the relationship instead
	 */
	private setVillageRelation(
		relationValue: StringValue,
		targetVillage: string,
		newValue: unknown,
		mode?: string,
	): void {
		const villageInfo = relationValue.Parent as Folder;
		const econVillages = (ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder | undefined)
			?.FindFirstChild("Villages") as Folder | undefined;
		if (!econVillages) return;

		const warred: Record<string, unknown> = HttpService.JSONDecode(
			(villageInfo.FindFirstChild("Warred") as StringValue).Value,
		);
		if (warred[targetVillage]) return; // already at war — no state changes

		if (mode === "Neutral") {
			// Clear ally entry on both sides; add enemy=false locally
			const allies: Record<string, unknown> = HttpService.JSONDecode(
				(villageInfo.FindFirstChild("Allies") as StringValue).Value,
			);
			delete allies[targetVillage];
			(villageInfo.FindFirstChild("Allies") as StringValue).Value = HttpService.JSONEncode(allies);

			const theirAllies: Record<string, unknown> = HttpService.JSONDecode(
				(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Allies") as StringValue | undefined)?.Value ?? "{}",
			);
			delete theirAllies[villageInfo.Name];
			(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Allies") as StringValue).Value =
				HttpService.JSONEncode(theirAllies);

			const enemies: Record<string, unknown> = HttpService.JSONDecode(
				(villageInfo.FindFirstChild("Enemies") as StringValue).Value,
			);
			enemies[targetVillage] = false;
			(villageInfo.FindFirstChild("Enemies") as StringValue).Value = HttpService.JSONEncode(enemies);
			return;
		}

		// Check mutual enemy status before allowing an ally request
		const localEnemies: Record<string, boolean> = HttpService.JSONDecode(
			(villageInfo.FindFirstChild("Enemies") as StringValue).Value,
		);
		const theirEnemies: Record<string, boolean> = HttpService.JSONDecode(
			(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Enemies") as StringValue | undefined)?.Value ?? "{}",
		);
		if (
			(localEnemies[targetVillage] === true || theirEnemies[villageInfo.Name] === true) &&
			relationValue.Name === "Allies"
		) {
			return;
		}

		// Write the new value into the relation
		const current: Record<string, unknown> = HttpService.JSONDecode(relationValue.Value) as unknown as Record<string, unknown>;
		current[targetVillage] = newValue;
		relationValue.Value = HttpService.JSONEncode(current);

		if (relationValue.Name === "Enemies" || relationValue.Name === "Warred") {
			// Strip ally entries on both sides
			const localAllies: Record<string, unknown> = HttpService.JSONDecode(
				(villageInfo.FindFirstChild("Allies") as StringValue).Value,
			);
			delete localAllies[targetVillage];
			(villageInfo.FindFirstChild("Allies") as StringValue).Value = HttpService.JSONEncode(localAllies);

			const theirAllies2: Record<string, unknown> = HttpService.JSONDecode(
				(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Allies") as StringValue | undefined)?.Value ?? "{}",
			);
			delete theirAllies2[villageInfo.Name];
			(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Allies") as StringValue).Value =
				HttpService.JSONEncode(theirAllies2);

			// Mark them as our enemy on their side
			const theirEnemiesMut: Record<string, boolean> = HttpService.JSONDecode(
				(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Enemies") as StringValue | undefined)?.Value ?? "{}",
			);
			theirEnemiesMut[villageInfo.Name] = true;
			(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Enemies") as StringValue).Value =
				HttpService.JSONEncode(theirEnemiesMut);
		}

		if (relationValue.Name === "Warred") {
			// Escalate to full war on both sides
			const localEnemiesMut: Record<string, boolean> = HttpService.JSONDecode(
				(villageInfo.FindFirstChild("Enemies") as StringValue).Value,
			);
			localEnemiesMut[targetVillage] = true;
			(villageInfo.FindFirstChild("Enemies") as StringValue).Value = HttpService.JSONEncode(localEnemiesMut);

			const localWarred: Record<string, unknown> = HttpService.JSONDecode(
				(villageInfo.FindFirstChild("Warred") as StringValue).Value,
			);
			localWarred[targetVillage] = 1;
			(villageInfo.FindFirstChild("Warred") as StringValue).Value = HttpService.JSONEncode(localWarred);

			const theirEnemiesWar: Record<string, boolean> = HttpService.JSONDecode(
				(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Enemies") as StringValue | undefined)?.Value ?? "{}",
			);
			theirEnemiesWar[villageInfo.Name] = true;
			(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Enemies") as StringValue).Value =
				HttpService.JSONEncode(theirEnemiesWar);

			const theirWarred: Record<string, unknown> = HttpService.JSONDecode(
				(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Warred") as StringValue | undefined)?.Value ?? "{}",
			);
			theirWarred[villageInfo.Name] = 1;
			(econVillages.FindFirstChild(targetVillage)?.FindFirstChild("Warred") as StringValue).Value =
				HttpService.JSONEncode(theirWarred);
		}
	}

	// ---------------------------------------------------------------------------
	// Title rank helper
	// ---------------------------------------------------------------------------

	private getTitleValue(title: string): number {
		if (title === "Rogue") return 0;
		if (title === "Genin") return 2;
		if (title === "Chunin") return 3;
		if (title === "Special Jounin") return 4;
		if (title === "Jounin") return 5;
		return 1; // Academy Student / unknown
	}

	// ---------------------------------------------------------------------------
	// Core GUI builder — called once per authorised player per village
	// ---------------------------------------------------------------------------

	private giveGui(player: Player, village: string, blah: boolean | undefined, supplies: ModuleScript | undefined): void {
		const econVillages = (ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder | undefined)
			?.FindFirstChild("Villages") as Folder | undefined;
		const economyInfo = econVillages?.FindFirstChild(village) as Folder | undefined;
		if (!economyInfo) return;

		// TODO: EconomyGui / EconomyGui1 templates should live in ServerStorage.
		// Clone the appropriate template based on `blah`.
		const scriptObj = script as unknown as {
			EconomyGui: ScreenGui & { Handler: Folder };
			EconomyGui1: ScreenGui & { Handler: Folder };
			AnbuHit: Script;
			Scroll: Part;
			ResearchBar: ScreenGui;
			Alert: ScreenGui;
		};

		let newGui: ScreenGui & { Handler: Folder };
		if (blah === true) {
			newGui = scriptObj.EconomyGui1.Clone() as ScreenGui & { Handler: Folder };
		} else if (blah === undefined) {
			newGui = scriptObj.EconomyGui.Clone() as ScreenGui & { Handler: Folder };
		} else {
			return;
		}

		(newGui.Handler.FindFirstChild("Village") as StringValue).Value = village;
		newGui.Parent = player.FindFirstChildOfClass("PlayerGui");

		const handler = newGui.Handler as unknown as Record<string, RemoteEvent & RemoteFunction>;

		// ------------------------------------------------------------------
		// ChangeTax
		// ------------------------------------------------------------------
		(handler["ChangeTax"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, ...args: unknown[]) => {
				const taxType = args[0] as string;
				const rawValue = args[1] as number;
				if (firingPlayer !== player) {
					firingPlayer.Kick("exploiterrerre!?!?!?!");
					return;
				}
				const taxValue = economyInfo.FindFirstChild(taxType + "Tax") as IntValue | undefined;
				if (!taxValue) return;
				let clamped = math.floor(math.clamp(rawValue, 0, 200));
				if (taxType === "Mission" && clamped > 100) clamped = 100;
				taxValue.Value = clamped;
			},
		);

		// ------------------------------------------------------------------
		// BuyStock
		// ------------------------------------------------------------------
		(handler["BuyStock"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, ...args: unknown[]) => {
				const itemName = args[0] as string;
				const amount = args[1] as number;
				if (firingPlayer !== player) {
					firingPlayer.Kick("exploiterrerre!?!?!?!");
					return;
				}
				const itemValue = (economyInfo.FindFirstChild("Items") as Folder | undefined)?.FindFirstChild(
					itemName,
				) as (IntValue & { KagePrice: IntValue }) | undefined;
				if (!itemValue) return;
				const kagePrice = itemValue.FindFirstChild("KagePrice") as IntValue | undefined;
				if (!kagePrice) return;
				const clampedAmount = math.floor(math.clamp(amount, 1, 100));
				const costToBuy = kagePrice.Value * clampedAmount;
				const bank = economyInfo.FindFirstChild("Bank") as IntValue;
				if (bank.Value < costToBuy) return;
				bank.Value -= costToBuy;
				itemValue.Value += clampedAmount;
			},
		);

		// ------------------------------------------------------------------
		// GetVillagers
		// ------------------------------------------------------------------
		(handler["GetVillagers"] as unknown as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		) => {
			const sVillage = args[0] as string;
			const extraArgs = (args as string[]).filter((_, i) => i >= 1);
			if (firingPlayer !== player) {
				firingPlayer.Kick("exploiterrerre!?!?!?!");
				return undefined;
			}
			const resolvedVillage = sVillage ?? village;
			const villagers: { PlayerName: string }[] = [];

			for (const v of Players.GetPlayers()) {
				// TODO: Replace ServerStorage.PlayerData lookups with DataService once fully migrated
				const pStats = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(
					v.Name,
				) as Folder | undefined;

				const inVillage =
					pStats !== undefined &&
					(pStats.FindFirstChild("Village") as StringValue | undefined)?.Value === resolvedVillage;
				const isRogued =
					pStats !== undefined &&
					(pStats.FindFirstChild("Village") as StringValue | undefined)?.Value === "Rogue" &&
					(pStats.FindFirstChild("HeadbandVillage") as StringValue | undefined)?.Value === resolvedVillage;
				const inOtherVillage = pStats !== undefined && pStats.FindFirstChild("Village") !== undefined;

				const hasArgs = extraArgs.size() > 0;

				if (hasArgs) {
					const other = extraArgs[0] === "Other";
					if (other && (inOtherVillage || RunService.IsStudio())) {
						villagers.push({ PlayerName: v.Name });
					} else {
						for (const sTitle of extraArgs) {
							const titleVal = (pStats?.FindFirstChild("Title") as StringValue | undefined)?.Value ?? "";
							if (titleVal.lower().match(sTitle.lower())[0] !== undefined && (inVillage || isRogued)) {
								villagers.push({ PlayerName: v.Name });
							}
						}
					}
				} else {
					villagers.push({ PlayerName: v.Name });
				}
			}
			return villagers;
		};

		// ------------------------------------------------------------------
		// GetPlrStats
		// ------------------------------------------------------------------
		(handler["GetPlrStats"] as unknown as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		) => {
			const playerToGet = args[0] as Player;
			if (firingPlayer !== player) {
				firingPlayer.Kick("exploiterrerre!?!?!?!");
				return undefined;
			}
			const allowedStats: Record<string, boolean> = { PaidToEco: true };
			// TODO: Replace with DataService.getStat once PlayerData schema is unified
			const pStats = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(
				playerToGet.Name,
			) as Folder | undefined;
			if (!pStats) return undefined;
			const toReturn: Record<string, unknown> = {};
			for (const [statName] of pairs(allowedStats)) {
				const found = pStats.FindFirstChild(statName as string) as ValueBase | undefined;
				if (found) toReturn[statName as string] = (found as IntValue).Value;
			}
			return toReturn;
		};

		// ------------------------------------------------------------------
		// RogueVillager
		// ------------------------------------------------------------------
		(handler["RogueVillager"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, ...args: unknown[]) => {
				const playerToRogue = args[0] as Player;
				const a = args[1] as boolean | undefined;
				if (firingPlayer !== player) {
					firingPlayer.Kick("exploiterrerre!?!?!?!");
					return;
				}
				// TODO: Replace ServerStorage.PlayerData lookups with DataService
				const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
				if (a === false) {
					const pStats = playerData?.FindFirstChild(playerToRogue.Name) as Folder | undefined;
					if (!pStats) return;
					const villageVal = pStats.FindFirstChild("Village") as StringValue | undefined;
					if (villageVal?.Value === village) {
						(pStats.FindFirstChild("Village") as StringValue).Value = "Rogue";
						(pStats.FindFirstChild("Title") as StringValue).Value = "Rogue";
						(pStats.FindFirstChild("Anbu") as BoolValue).Value = false;
					}
				} else if (a === true) {
					const fStats = playerData?.FindFirstChild(firingPlayer.Name) as Folder | undefined;
					const pStats = playerData?.FindFirstChild(playerToRogue.Name) as Folder | undefined;
					if (!pStats || !fStats) return;
					if (
						(fStats.FindFirstChild("Village") as StringValue | undefined)?.Value !==
						(pStats.FindFirstChild("HeadbandVillage") as StringValue | undefined)?.Value
					)
						return;
					const fChar = firingPlayer.Character;
					const pChar = playerToRogue.Character;
					if (!fChar || !pChar) return;
					const fRoot = fChar.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
					const pRoot = pChar.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
					if (!fRoot || !pRoot) return;
					if (fRoot.Position.sub(pRoot.Position).Magnitude > 100) return;
					const rank = (pStats.FindFirstChild("Rank") as IntValue | undefined)?.Value ?? 0;
					const am = 10000 + rank * 500;
					const bank = economyInfo.FindFirstChild("Bank") as IntValue;
					if (bank.Value >= am && !playerToRogue.FindFirstChild("WFA")) {
						const waiting = new Instance("Folder");
						waiting.Name = "WFA";
						waiting.Parent = playerToRogue;
						const msg = `Would you like to return to ${firingPlayer.Name}'s village?`;
						const yesNoRemote = (ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined)
							?.FindFirstChild("YesNoPrompt") as RemoteFunction | undefined;
						const result = yesNoRemote?.InvokeClient(playerToRogue, msg) as boolean | undefined;
						if (result === true) {
							bank.Value -= am;
							(pStats.FindFirstChild("Village") as StringValue).Value = (
								pStats.FindFirstChild("HeadbandVillage") as StringValue
							).Value;
							(pStats.FindFirstChild("Title") as StringValue).Value = "Academy Student";
							waiting.Destroy();
						} else if (result === false) {
							waiting.Destroy();
						}
					}
				}
			},
		);

		// ------------------------------------------------------------------
		// ChangeTitle — build price table from template GUI
		// ------------------------------------------------------------------
		const defaultTitles: Record<string, number> = {};
		const titlePrices = scriptObj.EconomyGui.Handler.FindFirstChild("TitlePrices") as
			| (Folder & { Custom: IntValue })
			| undefined;
		const customPrice = titlePrices?.FindFirstChild("Custom") as IntValue | undefined;
		if (titlePrices) {
			for (const v of titlePrices.GetChildren()) {
				if (v.Name !== "Custom") {
					defaultTitles[v.Name] = (v as IntValue).Value;
				}
			}
		}

		(handler["ChangeTitle"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, ...args: unknown[]) => {
				const playerToChange = args[0] as Player;
				const newTitle = args[1] as string;
				if (firingPlayer !== player) {
					firingPlayer.Kick("exploiterrerre!?!?!?!");
					return;
				}
				// TODO: Replace ServerStorage.PlayerData lookup with DataService
				const pStats = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(
					playerToChange.Name,
				) as Folder | undefined;
				if (!pStats) return;
				const villageVal = (pStats.FindFirstChild("Village") as StringValue | undefined)?.Value;
				if (villageVal !== village) return;

				let price = defaultTitles[newTitle];
				let resolvedTitle = newTitle;
				if (price === undefined) {
					// Custom title — filter it
					const filtered = TextService.FilterStringAsync(newTitle, player.UserId);
					resolvedTitle = filtered.GetNonChatStringForBroadcastAsync();
					price = customPrice?.Value ?? 0;
				}
				const bank = economyInfo.FindFirstChild("Bank") as IntValue;
				if (bank.Value < price) return;

				const titleVal = pStats.FindFirstChild("Title") as StringValue;
				const rankVal = pStats.FindFirstChild("Rank") as IntValue;
				const prelims = pStats.FindFirstChild("ParticipatedInPrelims") as BoolValue | undefined;
				const jouninExams = pStats.FindFirstChild("ParticipatedInJouninExams") as BoolValue | undefined;

				const isValidPromotion =
					resolvedTitle === "Academy Student" ||
					(resolvedTitle === "Genin" && titleVal.Value === "Academy Student" && rankVal.Value >= 5) ||
					(resolvedTitle === "Chunin" && titleVal.Value === "Genin" && rankVal.Value >= 8) ||
					(resolvedTitle === "Special Jounin" && titleVal.Value === "Chunin" && rankVal.Value >= 14) ||
					(resolvedTitle === "Jounin" && titleVal.Value === "Special Jounin" && rankVal.Value >= 20);

				if (isValidPromotion) {
					if (resolvedTitle === "Chunin" && prelims?.Value) {
						price = 1000;
					}
					// Jounin exam discount intentionally left commented out (matches original)
					bank.Value -= price;
					titleVal.Value = resolvedTitle;
				}
			},
		);

		// ------------------------------------------------------------------
		// CheckTitle
		// ------------------------------------------------------------------
		(handler["CheckTitle"] as unknown as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		): boolean => {
			const titleToCheck = args[0] as string;
			if (firingPlayer !== player) {
				firingPlayer.Kick("exploiterrerre!?!?!?!");
				return false;
			}
			const filtered = TextService.FilterStringAsync(titleToCheck, player.UserId);
			const clean = filtered.GetNonChatStringForBroadcastAsync();
			return clean === titleToCheck;
		};

		// ------------------------------------------------------------------
		// EvaluateTitle
		// ------------------------------------------------------------------
		(handler["EvaluateTitle"] as unknown as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		): number => {
			const playerToCheck = args[0] as Player;
			if (firingPlayer !== player) {
				firingPlayer.Kick("exploiterrerre!?!?!?!");
				return 0;
			}
			// TODO: Replace ServerStorage.PlayerData lookup with DataService
			const title =
				(
					(ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
						?.FindFirstChild(playerToCheck.Name)
						?.FindFirstChild("Title") as StringValue | undefined
				)?.Value ?? "Academy Student";
			return this.getTitleValue(title);
		};

		// ------------------------------------------------------------------
		// CheckIfParticipatedInChuninExams
		// ------------------------------------------------------------------
		(handler["CheckIfParticipatedInChuninExams"] as unknown as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		): boolean => {
			const playerToCheck = args[0] as Player;
			if (firingPlayer !== player) {
				firingPlayer.Kick("exploiterrerre!?!?!?!");
				return false;
			}
			// TODO: Replace ServerStorage.PlayerData lookup with DataService
			return (
				(
					(ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
						?.FindFirstChild(playerToCheck.Name)
						?.FindFirstChild("ParticipatedInPrelims") as BoolValue | undefined
				)?.Value ?? false
			);
		};

		// ------------------------------------------------------------------
		// CheckIfParticipatedInJouninExams
		// ------------------------------------------------------------------
		(handler["CheckIfParticipatedInJouninExams"] as unknown as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		): boolean => {
			const playerToCheck = args[0] as Player;
			if (firingPlayer !== player) {
				firingPlayer.Kick("exploiterrerre!?!?!?!");
				return false;
			}
			// TODO: Replace ServerStorage.PlayerData lookup with DataService
			return (
				(
					(ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
						?.FindFirstChild(playerToCheck.Name)
						?.FindFirstChild("ParticipatedInJouninExams") as BoolValue | undefined
				)?.Value ?? false
			);
		};

		// ------------------------------------------------------------------
		// CheckRank
		// ------------------------------------------------------------------
		(handler["CheckRank"] as unknown as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		): number => {
			const playerToCheck = args[0] as Player;
			if (firingPlayer !== player) {
				firingPlayer.Kick("exploiterrerre!?!?!?!");
				return 0;
			}
			// TODO: Replace ServerStorage.PlayerData lookup with DataService
			return (
				(
					(ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
						?.FindFirstChild(playerToCheck.Name)
						?.FindFirstChild("Rank") as IntValue | undefined
				)?.Value ?? 0
			);
		};

		// ------------------------------------------------------------------
		// ChangeAnbu
		// ------------------------------------------------------------------
		const anbuPrice =
			(scriptObj.EconomyGui.Handler.FindFirstChild("AnbuPrice") as IntValue | undefined)?.Value ?? 0;

		(handler["ChangeAnbu"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, ...args: unknown[]) => {
				const playerToChange = args[0] as Player;
				const anbuState = args[1] as boolean;
				if (firingPlayer !== player) {
					firingPlayer.Kick("exploiterrerre!?!?!?!");
					return;
				}
				// TODO: Replace ServerStorage.PlayerData lookup with DataService
				const pStats = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(
					playerToChange.Name,
				) as Folder | undefined;
				if (!pStats) return;
				if ((pStats.FindFirstChild("Village") as StringValue | undefined)?.Value !== village) return;
				const titleVal = (pStats.FindFirstChild("Title") as StringValue | undefined)?.Value ?? "";
				const bank = economyInfo.FindFirstChild("Bank") as IntValue;
				const anbuCount = economyInfo.FindFirstChild("Anbu") as IntValue;
				if (
					anbuState === true &&
					titleVal !== "Genin" &&
					titleVal !== "Academy Student" &&
					!titleVal.lower().find("kage")[0]
				) {
					if (bank.Value < anbuPrice || anbuCount.Value >= MAX_ANBU) return;
					anbuCount.Value += 1;
					bank.Value -= anbuPrice;
					(pStats.FindFirstChild("Anbu") as BoolValue).Value = anbuState;
				}
			},
		);

		// ------------------------------------------------------------------
		// UpgradeMineLevel
		// ------------------------------------------------------------------
		const mineLevelPrice =
			((scriptObj.EconomyGui.Handler.FindFirstChild("MineLevelPrice") as IntValue | undefined)?.Value ?? 0) +
			((economyInfo.FindFirstChild("MineLevel") as IntValue | undefined)?.Value ?? 0) * 500;

		(handler["UpgradeMineLevel"] as unknown as RemoteEvent).OnServerEvent.Connect((firingPlayer: Player) => {
			if (firingPlayer !== player) {
				firingPlayer.Kick("exploiterrerre!?!?!?!");
				return;
			}
			const bank = economyInfo.FindFirstChild("Bank") as IntValue;
			const mineLevel = economyInfo.FindFirstChild("MineLevel") as IntValue;
			if (bank.Value < mineLevelPrice) return;
			if (mineLevel.Value >= 3) return;
			mineLevel.Value += 1;
			bank.Value -= mineLevelPrice;
		});

		// ------------------------------------------------------------------
		// VillageTem — set village relationships (Allies / Enemies / Warred)
		// ------------------------------------------------------------------
		(handler["VillageTem"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, ...args: unknown[]) => {
				const thing5 = args[0] as string;
				const thing9 = args[1] as string;
				if (firingPlayer !== player) {
					firingPlayer.Kick("a");
					return;
				}
				if (thing9 === "Rogue") return;
				const econVillagesFolder = (ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder | undefined)
					?.FindFirstChild("Villages") as Folder | undefined;
				if (!econVillagesFolder) return;
				if (village !== thing9 && thing5 !== "Neutral") {
					const rel = econVillagesFolder.FindFirstChild(village)?.FindFirstChild(thing5) as
						| StringValue
						| undefined;
					if (rel) this.setVillageRelation(rel, thing9, true);
				} else if (village !== thing9) {
					const alliesRel = econVillagesFolder.FindFirstChild(village)?.FindFirstChild("Allies") as
						| StringValue
						| undefined;
					if (alliesRel) this.setVillageRelation(alliesRel, thing9, true, "Neutral");
				}
			},
		);

		// ------------------------------------------------------------------
		// MigrateReq — recruit a player from another village
		// ------------------------------------------------------------------
		(handler["MigrateReq"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, ...args: unknown[]) => {
				const selectedPlayer = args[0] as Player | undefined;
				if (firingPlayer !== player) {
					firingPlayer.Kick("a");
					return;
				}
				if (selectedPlayer === undefined) return;
				// TODO: Replace ServerStorage.PlayerData lookup with DataService
				const playerDataFolder = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
				const fStats = playerDataFolder?.FindFirstChild(firingPlayer.Name) as Folder | undefined;
				const pStats = playerDataFolder?.FindFirstChild(selectedPlayer.Name) as Folder | undefined;
				if (!pStats || !fStats) return;
				if (
					(fStats.FindFirstChild("Village") as StringValue | undefined)?.Value ===
					(pStats.FindFirstChild("HeadbandVillage") as StringValue | undefined)?.Value
				)
					return;
				const fChar = firingPlayer.Character;
				const sChar = selectedPlayer.Character;
				const fRoot = fChar?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
				const sRoot = sChar?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
				if (!fRoot || !sRoot) return;
				if (fRoot.Position.sub(sRoot.Position).Magnitude > 100) return;
				const rank = (pStats.FindFirstChild("Rank") as IntValue | undefined)?.Value ?? 0;
				const am = 10000 + rank * 500;
				const bank = economyInfo.FindFirstChild("Bank") as IntValue;
				if (bank.Value >= am && !selectedPlayer.FindFirstChild("WFA")) {
					const waiting = new Instance("Folder");
					waiting.Name = "WFA";
					waiting.Parent = selectedPlayer;
					const msg = `Would you like to migrate to ${firingPlayer.Name}'s village?`;
					const yesNoRemote = (ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined)
						?.FindFirstChild("YesNoPrompt") as RemoteFunction | undefined;
					const result = yesNoRemote?.InvokeClient(selectedPlayer, msg) as boolean | undefined;
					if (result === true) {
						bank.Value -= am;
						(pStats.FindFirstChild("Village") as StringValue).Value = (
							fStats.FindFirstChild("Village") as StringValue
						).Value;
						(pStats.FindFirstChild("HeadbandVillage") as StringValue).Value = (
							fStats.FindFirstChild("HeadbandVillage") as StringValue
						).Value;
						(pStats.FindFirstChild("Title") as StringValue).Value = "Academy Student";
						waiting.Destroy();
					} else if (result === false) {
						waiting.Destroy();
					}
				}
			},
		);

		// ------------------------------------------------------------------
		// AnbuHitReq
		// ------------------------------------------------------------------
		(handler["AnbuHitReq"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, ...args: unknown[]) => {
				const selectedPlayer = args[0] as Player | undefined;
				if (firingPlayer !== player) {
					firingPlayer.Kick("a");
					return;
				}
				if (selectedPlayer === undefined) return;
				// TODO: Replace ServerStorage.PlayerData lookup with DataService
				const playerDataFolder = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
				const fStats = playerDataFolder?.FindFirstChild(firingPlayer.Name) as Folder | undefined;
				const pStats = playerDataFolder?.FindFirstChild(selectedPlayer.Name) as Folder | undefined;
				if (!pStats || !fStats) return;
				const pChar = selectedPlayer.Character;
				if (!pChar) return;
				const pEffects = pChar.FindFirstChild("Effects") as Folder | undefined;
				if (pEffects?.FindFirstChild("Carried")) return;
				if (pEffects?.FindFirstChild("Executable")) return;
				const pHumanoid = pChar.FindFirstChildOfClass("Humanoid");
				if (!pHumanoid || pHumanoid.Health <= pHumanoid.MaxHealth / 2) return;
				const fVillage = (fStats.FindFirstChild("HeadbandVillage") as StringValue | undefined)?.Value ?? "";
				const pHeadband = (pStats.FindFirstChild("HeadbandVillage") as StringValue | undefined)?.Value ?? "";
				if (fVillage === pHeadband && !RunService.IsStudio()) return;
				if (ServerScriptService.FindFirstChild(fVillage + "AnbuHit")) return;
				const anbuHitStatus = economyInfo.FindFirstChild("AnbuHitStatus") as StringValue | undefined;
				if (anbuHitStatus?.Value === "In Progress") {
					warn("Anbu Hit already in progress");
					return;
				}

				const title = (pStats.FindFirstChild("Title") as StringValue | undefined)?.Value ?? "";
				let titleval = 1;
				if (title === "Rogue") titleval = 0;
				else if (title === "Chunin") titleval = 3;
				else if (title === "Special Jounin") titleval = 4;
				else if (title === "Jounin") titleval = 5;
				else if (title.lower().match("kage")[0] !== undefined) titleval = 6;

				const cds: Record<string, number> = HttpService.JSONDecode(
					(economyInfo.FindFirstChild("Cooldowns") as StringValue | undefined)?.Value ?? "{}",
				);
				let offCD = false;
				if (!cds["AnbuHit"]) offCD = true;
				else if (tick() - cds["AnbuHit"] > 172800) offCD = true;

				const rank = (pStats.FindFirstChild("Rank") as IntValue | undefined)?.Value ?? 0;
				const startPrice = titleval === 0 ? 3500 : 13500;
				const am = math.floor(startPrice + rank * 500 + titleval * 1333);
				const bank = economyInfo.FindFirstChild("Bank") as IntValue;

				if (bank.Value >= am && !firingPlayer.FindFirstChild("WFA") && offCD) {
					const waiting = new Instance("Folder");
					waiting.Name = "WFA";
					waiting.Parent = firingPlayer;
					const yesNoRemote = (ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined)
						?.FindFirstChild("YesNoPrompt") as RemoteFunction | undefined;
					const result = yesNoRemote?.InvokeClient(firingPlayer, "Are you sure?") as boolean | undefined;
					if (result === true) {
						// Wait for character to exist
						while (!selectedPlayer.Character) task.wait();

						const msg = `${firingPlayer.Name} (${fVillage}) has started an anbu hunt on ${selectedPlayer.Name}.`;
						webHook.Send(webhookUrl, msg, "Anbu Hits Webhook");

						cds["AnbuHit"] = tick();
						(economyInfo.FindFirstChild("Cooldowns") as StringValue).Value = HttpService.JSONEncode(cds);

						CollectionService.AddTag(selectedPlayer, "BeingHunted");

						if (anbuHitStatus) anbuHitStatus.Value = "In Progress";
						bank.Value -= am;
						waiting.Destroy();

						const bE = new Instance("StringValue");
						bE.Name = "BeingHunted";
						bE.Value = (fStats.FindFirstChild("Village") as StringValue | undefined)?.Value ?? "";
						bE.Parent = selectedPlayer.Character;

						task.spawn(() => {
							task.wait(600);
							bE.Destroy();
							if (CollectionService.HasTag(selectedPlayer, "BeingHunted")) {
								CollectionService.RemoveTag(selectedPlayer, "BeingHunted");
							}
						});

						// Clone and configure the AnbuHit script
						const ab = scriptObj.AnbuHit.Clone();
						(ab.FindFirstChild("User") as StringValue).Value = firingPlayer.Name;
						(ab.FindFirstChild("Info") as ObjectValue).Value = economyInfo;
						(ab.FindFirstChild("Op") as StringValue).Value = selectedPlayer.Name;
						ab.Name = fVillage + "AnbuHit";
						ab.Parent = ServerScriptService;
						ab.Disabled = false;
					} else if (result === false) {
						waiting.Destroy();
					}
				} else if (!offCD && !firingPlayer.FindFirstChild("WFA")) {
					const length = 2;
					const personalAlert = (ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined)
						?.FindFirstChild("PersonalAlert") as RemoteEvent | undefined;
					personalAlert?.FireClient(firingPlayer, "On Cooldown", length);
					const waiting = new Instance("Folder");
					waiting.Name = "WFA";
					waiting.Parent = firingPlayer;
					task.delay(length, () => {
						if (waiting?.IsDescendantOf(game)) waiting.Destroy();
					});
				}
			},
		);

		// ------------------------------------------------------------------
		// ResearchReq — Scroll Research event
		// ------------------------------------------------------------------
		(handler["ResearchReq"] as unknown as RemoteEvent).OnServerEvent.Connect((firingPlayer: Player) => {
			if (firingPlayer !== player) {
				firingPlayer.Kick("a");
				return;
			}
			// TODO: Replace ServerStorage.PlayerData lookup with DataService
			const fStats = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(
				firingPlayer.Name,
			) as Folder | undefined;
			if (!fStats) return;
			const researchActive = ReplicatedStorage.FindFirstChild("ResearchActive") as BoolValue | undefined;
			if (researchActive?.Value === true) {
				warn("Research already in progress");
				return;
			}

			const cds: Record<string, number> = HttpService.JSONDecode(
				(economyInfo.FindFirstChild("Cooldowns") as StringValue | undefined)?.Value ?? "{}",
			);
			let offCD = false;
			if (!cds["ScrollResearch"]) offCD = true;
			else if (tick() - cds["ScrollResearch"] > 172800) offCD = true;

			const startPrice = 25000;
			const tweenInfo = new TweenInfo(1, Enum.EasingStyle.Quint, Enum.EasingDirection.Out);
			const bank = economyInfo.FindFirstChild("Bank") as IntValue;

			// Error label inside the GUI
			const erMes = (
				newGui.FindFirstChild("Main") as Frame | undefined
			)
				?.FindFirstChild("Scroll Research")
				?.FindFirstChild("Main")
				?.FindFirstChild("Action")
				?.FindFirstChild("Error") as TextLabel | undefined;
			if (erMes) erMes.Text = "";

			if (bank.Value >= startPrice && offCD) {
				if (researchActive) researchActive.Value = true;
				bank.Value -= startPrice;
				cds["ScrollResearch"] = tick();
				(economyInfo.FindFirstChild("Cooldowns") as StringValue).Value = HttpService.JSONEncode(cds);

				const villageThatStartedEvent = (fStats.FindFirstChild("Village") as StringValue | undefined)?.Value ?? "";

				if (researchActive?.Value === true) {
					webHook.Send(researchUrl, `@here The ${villageThatStartedEvent} Village has started a scroll research.`);

					const scroll = scriptObj.Scroll.Clone();
					scroll.Parent = Workspace.FindFirstChild("Misc") as Folder;

					let isGettingCharged = false;
					const ResearchScore = ReplicatedStorage.WaitForChild("ResearchScore", 30) as IntValue | undefined;
					let completed = false;
					let countdown = 1200;

					// Countdown timer coroutine
					task.spawn(() => {
						while (countdown > 0 && !completed) {
							task.wait(1);
							countdown -= 1;
						}
						if (researchActive) researchActive.Value = false;
						for (const v of Players.GetPlayers()) {
							const pg = v.FindFirstChildOfClass("PlayerGui");
							if (pg?.FindFirstChild("ResearchBar")) pg.FindFirstChild("ResearchBar")!.Destroy();
							const countdownRemote = ReplicatedStorage.FindFirstChild("Countdown") as RemoteEvent | undefined;
							countdownRemote?.FireClient(v, false);
							const missionText = ReplicatedStorage.FindFirstChild("MissionText") as RemoteEvent | undefined;
							missionText?.FireClient(v, false, "SCROLL RESEARCH EVENT", true);
							scroll.Destroy();
							const placeTarget = ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent | undefined;
							const standPart = (
								Workspace.FindFirstChild("Missions") as Folder | undefined
							)
								?.FindFirstChild("Research")
								?.FindFirstChild("StandPart") as BasePart | undefined;
							placeTarget?.FireClient(v, standPart, false, false);
						}
					});

					const standPart = (Workspace.FindFirstChild("Missions") as Folder | undefined)
						?.FindFirstChild("Research")
						?.FindFirstChild("StandPart") as BasePart | undefined;

					// Notify any newly-joining players
					let playerAddedConn: RBXScriptConnection | undefined;
					task.spawn(() => {
						playerAddedConn = Players.PlayerAdded.Connect((joiningPlayer) => {
							if (researchActive?.Value !== true) return;
							const missionText = ReplicatedStorage.FindFirstChild("MissionText") as RemoteEvent | undefined;
							missionText?.FireClient(joiningPlayer, false, "SCROLL RESEARCH EVENT", false);
							const countdownRemote = ReplicatedStorage.FindFirstChild("Countdown") as RemoteEvent | undefined;
							countdownRemote?.FireClient(joiningPlayer, true, countdown);
							if (standPart) joiningPlayer.RequestStreamAroundAsync(standPart.Position);
							const placeTarget = ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent | undefined;
							placeTarget?.FireClient(joiningPlayer, standPart, true, true);
							const pg = joiningPlayer.WaitForChild("PlayerGui", 30) as PlayerGui | undefined;
							if (pg && ResearchScore) {
								const bar = scriptObj.ResearchBar.Clone();
								bar.Parent = pg;
								const filler = bar
									.FindFirstChild("Frame")
									?.FindFirstChild("Background")
									?.FindFirstChild("Filler") as Frame | undefined;
								if (filler) {
									(filler as unknown as { BackgroundColor: BrickColor }).BackgroundColor =
										VILLAGE_COLORS[villageThatStartedEvent] ?? new BrickColor(Color3.fromRGB(0, 255, 0));
									filler.TweenSize(
										new UDim2(ResearchScore.Value / 500, 0, 1, 0),
										Enum.EasingDirection.Out,
										Enum.EasingStyle.Quad,
										1,
										true,
									);
								}
							}
						});
					});

					// Notify all current players
					for (const v of Players.GetPlayers()) {
						const missionText = ReplicatedStorage.FindFirstChild("MissionText") as RemoteEvent | undefined;
						missionText?.FireClient(v, false, "SCROLL RESEARCH EVENT", false);
						const countdownRemote = ReplicatedStorage.FindFirstChild("Countdown") as RemoteEvent | undefined;
						countdownRemote?.FireClient(v, true, countdown);
						if (standPart) v.RequestStreamAroundAsync(standPart.Position);
						const placeTarget = ReplicatedStorage.FindFirstChild("placeTarget") as RemoteEvent | undefined;
						placeTarget?.FireClient(v, standPart, true, true);
						const pg = v.WaitForChild("PlayerGui", 30) as PlayerGui | undefined;
						if (pg && ResearchScore) {
							const bar = scriptObj.ResearchBar.Clone();
							bar.Parent = pg;
							const filler = bar
								.FindFirstChild("Frame")
								?.FindFirstChild("Background")
								?.FindFirstChild("Filler") as Frame | undefined;
							if (filler) {
								(filler as unknown as { BackgroundColor: BrickColor }).BackgroundColor =
									VILLAGE_COLORS[villageThatStartedEvent] ?? new BrickColor(Color3.fromRGB(0, 255, 0));
								filler.TweenSize(
									new UDim2(ResearchScore.Value / 500, 0, 1, 0),
									Enum.EasingDirection.Out,
									Enum.EasingStyle.Quad,
									1,
									true,
								);
							}
						}
					}

					// Update all research bars when score changes
					if (ResearchScore) {
						task.spawn(() => {
							ResearchScore.GetPropertyChangedSignal("Value").Connect(() => {
								for (const v of Players.GetPlayers()) {
									const pg = v.FindFirstChildOfClass("PlayerGui");
									const bar = pg?.FindFirstChild("ResearchBar") as ScreenGui | undefined;
									const filler = bar
										?.FindFirstChild("Frame")
										?.FindFirstChild("Background")
										?.FindFirstChild("Filler") as Frame | undefined;
									if (filler) {
										const ts = game.GetService("TweenService");
										const tween = ts.Create(filler, tweenInfo, {
											Size: new UDim2(ResearchScore.Value / 500, 0, 1, 0),
										});
										tween.Play();
									}
								}
							});
						});

						// StandPart touch detection
						if (standPart) {
							standPart.Touched.Connect((hit) => {
								const plr = Players.GetPlayerFromCharacter(hit.Parent as Model);
								if (!plr) return;
								// TODO: Replace ServerStorage.PlayerData lookup with DataService
								const plrData = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
									?.FindFirstChild(plr.Name) as Folder | undefined;
								const humanoid = hit.Parent?.FindFirstChildOfClass("Humanoid");
								const effects = hit.Parent?.FindFirstChild("Effects") as Folder | undefined;
								if (
									humanoid &&
									humanoid.Health > 0 &&
									!effects?.FindFirstChild("isTouchingPart") &&
									!isGettingCharged &&
									(plrData?.FindFirstChild("Village") as StringValue | undefined)?.Value === villageThatStartedEvent
								) {
									isGettingCharged = true;
									const isTouching = new Instance("BoolValue");
									isTouching.Name = "isTouchingPart";
									isTouching.Value = true;
									isTouching.Parent = effects;

									// Charge loop
									task.spawn(() => {
										while (
											effects?.FindFirstChild("isTouchingPart") &&
											(ResearchScore?.Value ?? 0) < 500 &&
											humanoid.Health > 0
										) {
											task.wait(0.01);
											if ((ResearchScore?.Value ?? 0) >= 500) break;
											if (ResearchScore) ResearchScore.Value += 0.03;
										}

										if ((ResearchScore?.Value ?? 0) >= 500 && !completed) {
											if (playerAddedConn) playerAddedConn.Disconnect();
											completed = true;

											const randPct = math.random(1, 150);
											let scrollType = "Common Scroll";
											if (randPct <= 75) scrollType = "Uncommon Scroll";
											else if (randPct <= 100) scrollType = "Rare Scroll";

											// Award the scroll to whoever is still on the part
											let winner: Player | undefined;
											for (const v of Players.GetPlayers()) {
												const vEffects = v.Character?.FindFirstChild("Effects") as Folder | undefined;
												const vData = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
													?.FindFirstChild(v.Name) as Folder | undefined;
												if (
													vEffects?.FindFirstChild("isTouchingPart") &&
													(vData?.FindFirstChild("Village") as StringValue | undefined)?.Value ===
														villageThatStartedEvent
												) {
													winner = v;
												}
											}

											if (winner) {
												const toolTemplate = (
													ServerStorage.FindFirstChild("Tools") as Folder | undefined
												)?.FindFirstChild(scrollType) as Tool | undefined;
												const s = toolTemplate?.Clone();
												if (s) s.Parent = winner.FindFirstChildOfClass("Backpack");
												webHook.Send(
													webhookUrl,
													`${villageThatStartedEvent} has obtained a ${scrollType} from the research event.`,
												);
											}
										}
										isGettingCharged = false;
									});

									// TouchEnded — remove isTouchingPart after 1 second
									standPart.TouchEnded.Connect((endHit) => {
										const endPlr = Players.GetPlayerFromCharacter(endHit.Parent as Model);
										if (!endPlr) return;
										const endEffects = endHit.Parent?.FindFirstChild("Effects") as Folder | undefined;
										const touchingVal = endEffects?.FindFirstChild("isTouchingPart") as Instance | undefined;
										if (touchingVal) {
											task.delay(1, () => {
												if (touchingVal?.IsDescendantOf(game)) touchingVal.Destroy();
											});
											isGettingCharged = false;
										}
									});
								}
							});
						}
					}
				}
			} else if (!offCD && !firingPlayer.FindFirstChild("WFA")) {
				const length = 2;
				const personalAlert = (ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined)
					?.FindFirstChild("PersonalAlert") as RemoteEvent | undefined;
				personalAlert?.FireClient(firingPlayer, "On Cooldown", length);
				const waiting = new Instance("Folder");
				waiting.Name = "WFA";
				waiting.Parent = firingPlayer;
				task.delay(length, () => {
					if (waiting?.IsDescendantOf(game)) waiting.Destroy();
				});
			}
		});

		// ------------------------------------------------------------------
		// Jounin Exams
		// ------------------------------------------------------------------
		const jouninExamParty: Player[] = [];
		const jouninAgreedVillages: string[] = [village];
		let jouninBeganExam = false;

		const jouninPlaceId = 7028856383;
		const jouninBankCost = 6000;
		// Studio override: 0 players needed; prod: 8
		const jouninMinPlayers = game.PlaceId === 12426780027 ? 0 : 8;

		(newGui.FindFirstChild("SendJouninExamsRequest") as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		): boolean => {
			const vil = args[0] as string;
			if (firingPlayer !== player) {
				firingPlayer.Kick("a");
				return false;
			}
			for (const v of Players.GetPlayers()) {
				// TODO: Replace ServerStorage.PlayerData lookup with DataService
				const titleStat = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
					?.FindFirstChild(v.Name)
					?.FindFirstChild("Title") as StringValue | undefined;
				const villageStat = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
					?.FindFirstChild(v.Name)
					?.FindFirstChild("Village") as StringValue | undefined;
				if (
					titleStat &&
					(titleStat.Value.match("kage")[0] !== undefined || titleStat.Value.match("Advisor")[0] !== undefined) &&
					villageStat?.Value === vil
				) {
					const yesNoRemote = (ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined)
						?.FindFirstChild("YesNoPrompt") as RemoteFunction | undefined;
					const result = yesNoRemote?.InvokeClient(
						v,
						`Would you like to join ${firingPlayer.Name}'s Jounin Exams?`,
					) as boolean | undefined;
					if (result === true) jouninAgreedVillages.unshift(vil);
					return result ?? false;
				}
			}
			return false;
		};

		(newGui.FindFirstChild("SendJouninExamsRequest1") as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		): boolean => {
			const vilName = args[0] as string;
			if (firingPlayer !== player) {
				firingPlayer.Kick("a");
				return false;
			}
			const vil = Players.FindFirstChild(vilName) as Player | undefined;
			if (!vil) return false;
			// TODO: Replace ServerStorage.PlayerData lookup with DataService
			const titleStat = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
				?.FindFirstChild(vil.Name)
				?.FindFirstChild("Title") as StringValue | undefined;
			if (
				titleStat &&
				!titleStat.Value.match("kage")[0] &&
				titleStat.Value === "Special Jounin"
			) {
				const yesNoRemote = (ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined)
					?.FindFirstChild("YesNoPrompt") as RemoteFunction | undefined;
				let result = yesNoRemote?.InvokeClient(
					vil,
					`Would you like to join ${firingPlayer.Name}'s Jounin Exams?`,
				) as boolean | undefined;
				for (const v of jouninExamParty) {
					if (v === vil) result = false;
				}
				if (result === true) {
					jouninExamParty.push(vil);
					return true;
				}
			}
			return false;
		};

		(handler["BeginJouninExam"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, _people: unknown) => {
				if (firingPlayer !== player) {
					firingPlayer.Kick("ape");
					return;
				}
				// TODO: Replace ServerStorage.PlayerData lookup with DataService
				const stat = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(
					firingPlayer.Name,
				) as Folder | undefined;
				if (!stat) return;
				if (jouninExamParty.size() < jouninMinPlayers) return;
				if (jouninBeganExam) return;

				const ogVilla = (stat.FindFirstChild("Village") as StringValue | undefined)?.Value ?? "";
				const ogVillaBank = (
					(ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder | undefined)
						?.FindFirstChild("Villages")
						?.FindFirstChild(ogVilla)
						?.FindFirstChild("Bank") as IntValue | undefined
				);
				if (!ogVillaBank || ogVillaBank.Value <= jouninBankCost) return;
				// Bank deduction commented out in original — preserving intent
				// ogVillaBank.Value -= jouninBankCost;
				jouninBeganExam = true;

				const codeResult = TeleportService.ReserveServer(jouninPlaceId);
				const code = codeResult[0];

				// Add kage/advisor players from agreed villages
				for (const v of Players.GetPlayers()) {
					// TODO: Replace ServerStorage.PlayerData lookup with DataService
					const vStats = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(
						v.Name,
					) as Folder | undefined;
					if (!vStats) continue;
					const isAllowed = jouninAgreedVillages.some(
						(av) => av === (vStats.FindFirstChild("Village") as StringValue | undefined)?.Value,
					);
					const vTitle = (vStats.FindFirstChild("Title") as StringValue | undefined)?.Value ?? "";
					if (
						isAllowed &&
						(vTitle.match("kage")[0] !== undefined || vTitle.match("Advisor")[0] !== undefined)
					) {
						jouninExamParty.push(v);
						const vChar = v.Character;
						const vEffects = vChar?.FindFirstChild("Effects") as Folder | undefined;
						if (vChar && vEffects?.FindFirstChild("Combat")) {
							vEffects.FindFirstChild("Combat")!.Destroy();
							(vStats.FindFirstChild("InCombat") as BoolValue | undefined &&
								((vStats.FindFirstChild("InCombat") as BoolValue).Value = false));
						}
					}
				}

				task.wait(1);
				TeleportService.TeleportToPrivateServer(jouninPlaceId, code, jouninExamParty);
			},
		);

		// ------------------------------------------------------------------
		// Chunin Exams
		// ------------------------------------------------------------------
		const chuExamParty: Player[] = [];
		const chuAgreedVillages: string[] = [village];
		let chuBeganExam = false;

		const chuPlaceId = 16436550230;
		const chuBankCost = 2000;
		const chuMinParty = 12;

		(newGui.FindFirstChild("SendChuninExamsRequest") as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		): boolean => {
			const vil = args[0] as string;
			if (firingPlayer !== player) {
				firingPlayer.Kick("a");
				return false;
			}
			for (const v of Players.GetPlayers()) {
				// TODO: Replace ServerStorage.PlayerData lookup with DataService
				const titleStat = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
					?.FindFirstChild(v.Name)
					?.FindFirstChild("Title") as StringValue | undefined;
				const villageStat = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
					?.FindFirstChild(v.Name)
					?.FindFirstChild("Village") as StringValue | undefined;
				if (
					titleStat &&
					(titleStat.Value.match("kage")[0] !== undefined || titleStat.Value.match("Advisor")[0] !== undefined) &&
					villageStat?.Value === vil
				) {
					const yesNoRemote = (ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined)
						?.FindFirstChild("YesNoPrompt") as RemoteFunction | undefined;
					const result = yesNoRemote?.InvokeClient(
						v,
						`Would you like to join ${firingPlayer.Name}'s Chunin Exams?`,
					) as boolean | undefined;
					if (result === true) chuAgreedVillages.unshift(vil);
					return result ?? false;
				}
			}
			return false;
		};

		(newGui.FindFirstChild("SendChuninExamsRequest1") as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			...args: unknown[]
		): boolean => {
			const vilName = args[0] as string;
			if (firingPlayer !== player) {
				firingPlayer.Kick("a");
				return false;
			}
			const vil = Players.FindFirstChild(vilName) as Player | undefined;
			if (!vil) return false;
			// TODO: Replace ServerStorage.PlayerData lookup with DataService
			const titleStat = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
				?.FindFirstChild(vil.Name)
				?.FindFirstChild("Title") as StringValue | undefined;
			if (titleStat && !titleStat.Value.match("kage")[0] && titleStat.Value === "Genin") {
				const yesNoRemote = (ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined)
					?.FindFirstChild("YesNoPrompt") as RemoteFunction | undefined;
				let result = yesNoRemote?.InvokeClient(
					vil,
					`Would you like to join ${firingPlayer.Name}'s Chunin Exams?`,
				) as boolean | undefined;
				for (const v of chuExamParty) {
					if (v === vil) result = false;
				}
				if (result === true) {
					chuExamParty.push(vil);
					return true;
				}
			}
			return false;
		};

		(handler["BeginExam"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, _people: unknown) => {
				if (firingPlayer !== player) {
					firingPlayer.Kick("ape");
					return;
				}
				// TODO: Replace ServerStorage.PlayerData lookup with DataService
				const stat = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(
					firingPlayer.Name,
				) as Folder | undefined;
				if (!stat) return;
				if (chuExamParty.size() < chuMinParty) return;
				if (chuBeganExam) return;

				const ogVilla = (stat.FindFirstChild("Village") as StringValue | undefined)?.Value ?? "";
				const ogVillaBank = (
					(ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder | undefined)
						?.FindFirstChild("Villages")
						?.FindFirstChild(ogVilla)
						?.FindFirstChild("Bank") as IntValue | undefined
				);
				if (!ogVillaBank || ogVillaBank.Value <= chuBankCost) return;
				ogVillaBank.Value -= chuBankCost;
				chuBeganExam = true;

				const codeResult = TeleportService.ReserveServer(chuPlaceId);
				const code = codeResult[0];

				// Purge disconnected players
				for (let i = 0; i < chuExamParty.size(); i++) {
					if (!chuExamParty[i] || !chuExamParty[i].Parent) {
						delete (chuExamParty as unknown as Record<number, unknown>)[i];
					}
				}

				// Add kage/advisor players from agreed villages
				for (const v of Players.GetPlayers()) {
					// TODO: Replace ServerStorage.PlayerData lookup with DataService
					const vStats = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)?.FindFirstChild(
						v.Name,
					) as Folder | undefined;
					if (!vStats) continue;
					const isAllowed = chuAgreedVillages.some(
						(av) => av === (vStats.FindFirstChild("Village") as StringValue | undefined)?.Value,
					);
					const vTitle = (vStats.FindFirstChild("Title") as StringValue | undefined)?.Value ?? "";
					if (isAllowed && (vTitle.match("kage")[0] !== undefined || vTitle.match("Advisor")[0] !== undefined)) {
						chuExamParty.push(v);
						const vChar = v.Character;
						const vEffects = vChar?.FindFirstChild("Effects") as Folder | undefined;
						if (vChar && vEffects?.FindFirstChild("Combat")) {
							vEffects.FindFirstChild("Combat")!.Destroy();
							if (vStats.FindFirstChild("InCombat")) {
								(vStats.FindFirstChild("InCombat") as BoolValue).Value = false;
							}
						}
					}
				}

				task.wait(1);
				TeleportService.TeleportToPrivateServer(chuPlaceId, code, chuExamParty);
			},
		);

		// ------------------------------------------------------------------
		// CheckSupplyMissionCooldown
		// ------------------------------------------------------------------
		(handler["CheckSupplyMissionCooldown"] as unknown as RemoteFunction).OnServerInvoke = (
			firingPlayer: Player,
			..._args: unknown[]
		): number | undefined => {
			if (firingPlayer !== player) {
				firingPlayer.Kick("mutt");
				return undefined;
			}
			const cds: Record<string, number> = HttpService.JSONDecode(
				(economyInfo.FindFirstChild("Cooldowns") as StringValue | undefined)?.Value ?? "{}",
			);
			return cds["Supply"] !== undefined ? ECO_MISSION_CD - (tick() - cds["Supply"]) : undefined;
		};

		// ------------------------------------------------------------------
		// StartSupplyMission
		// ------------------------------------------------------------------
		(handler["StartSupplyMission"] as unknown as RemoteEvent).OnServerEvent.Connect(
			(firingPlayer: Player, ...args: unknown[]) => {
				const sanbu = args[0] as string[] | undefined;
				const svil = args[1] as string | undefined;
				if (firingPlayer !== player) {
					firingPlayer.Kick("mutt");
					return;
				}

				const maxAllies = 5;
				const list: string[] = [];
				let membs = 0;

				const playerDataFolder = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;

				for (const name of sanbu ?? []) {
					const plr = Players.FindFirstChild(name) as Player | undefined;
					const data = plr && (playerDataFolder?.FindFirstChild(plr.Name) as Folder | undefined);
					const titleVal = (data?.FindFirstChild("Title") as StringValue | undefined)?.Value ?? "";
					const villageVal = (data?.FindFirstChild("Village") as StringValue | undefined)?.Value;
					if (
						data &&
						villageVal === village &&
						(titleVal.lower().match("jounin")[0] !== undefined || titleVal.lower().match("advisor")[0] !== undefined) &&
						(list.size() < maxAllies || RunService.IsStudio())
					) {
						list.push(name);
					}
					if (data && villageVal === svil) membs += 1;
				}

				for (const plr of Players.GetPlayers()) {
					const data = playerDataFolder?.FindFirstChild(plr.Name) as Folder | undefined;
					if (data && (data.FindFirstChild("Village") as StringValue | undefined)?.Value === svil) {
						membs += 1;
					}
				}

				if (RunService.IsStudio()) list.push(player.Name);

				const cost = 200 * math.max(list.size() / 2 + 0.5, 1);
				const cds: Record<string, number> = HttpService.JSONDecode(
					(economyInfo.FindFirstChild("Cooldowns") as StringValue | undefined)?.Value ?? "{}",
				);
				const offCD = cds["Supply"] !== undefined && tick() - cds["Supply"] >= ECO_MISSION_CD;
				const membsReq = RunService.IsStudio() ? 0 : game.PlaceId === 12426780027 ? 0 : 5;

				const erMes = (newGui.FindFirstChild("Main") as Frame | undefined)
					?.FindFirstChild("Economy Missions")
					?.FindFirstChild("Main")
					?.FindFirstChild("Action")
					?.FindFirstChild("Error") as TextLabel | undefined;
				if (erMes) erMes.Text = "";

				const suppliesActive = supplies && (require(supplies) as { Active: { Value: boolean } }).Active;

				if (
					list.size() > 0 &&
					(offCD || !cds["Supply"]) &&
					membs >= membsReq &&
					(!suppliesActive || !suppliesActive.Value) &&
					svil !== undefined &&
					svil !== village
				) {
					print("Started Supply Mission");
					cds["Supply"] = tick();
					(economyInfo.FindFirstChild("Cooldowns") as StringValue).Value = HttpService.JSONEncode(cds);

					const msg = `${village} (${firingPlayer.Name}) has begun an economic attack on ${svil}.`;
					// NOTE: original called coroutine.wrap incorrectly — fixed to task.spawn
					task.spawn(() => webHook.Send(webhookUrl, msg, "Economy Mission Webhook"));

					for (const iPlayer of Players.GetPlayers()) {
						const data = playerDataFolder?.FindFirstChild(iPlayer.Name) as Folder | undefined;
						if (data && (data.FindFirstChild("Village") as StringValue | undefined)?.Value === svil) {
							const alert = scriptObj.Alert.Clone();
							alert.Parent = iPlayer.FindFirstChildOfClass("PlayerGui");
							task.delay(10, () => {
								if (alert?.IsDescendantOf(game)) alert.Destroy();
							});
						}
					}

					if (supplies) {
						(require(supplies) as { Mission: (list: string[], village: string, svil: string) => void }).Mission(
							list,
							village,
							svil,
						);
					}
				} else {
					print("CD:", offCD, cds["Supply"]);
					(handler["StartSupplyMission"] as unknown as RemoteEvent).FireClient(firingPlayer);

					if (erMes) {
						if (membs < membsReq) {
							erMes.Text = `Not enough opposing village members (atleast ${membsReq} needed)`;
						} else if (list.size() <= 0) {
							erMes.Text = "You have no anbu selected";
						} else if (suppliesActive?.Value) {
							erMes.Text = "A supply mission is already underway in this server";
						} else if (!svil) {
							erMes.Text = "No opposing village selected";
						} else if (cds["Supply"] !== undefined && tick() - cds["Supply"] < ECO_MISSION_CD) {
							erMes.Text = "On cooldown";
						} else {
							erMes.Text = "An error has occured. Contact a developer";
						}
					}
				}
			},
		);
	}
}
