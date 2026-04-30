import { Service, OnStart } from "@flamework/core";
import { Workspace, Players, ReplicatedStorage, ServerStorage, MessagingService } from "@rbxts/services";

// TODO: migrate from Aero — replace with real DataService calls once Aero is removed
const serverData = {
	Get: (_key: string, _default: unknown) => ({
		Await: () => [true, _default] as LuaTuple<[boolean, unknown]>,
	}),
	Set: (_key: string, _value: unknown) => {},
};

// TODO: WebhookService — replace require() once WebhookService is ported
const webHook = undefined;

// ---------------------------------------------------------------------------
// Static data tables
// ---------------------------------------------------------------------------

const villageKeys: Record<string, string> = {
	Leaf: "LeafData",
	Mist: "MistData",
	Stone: "StoneData",
	Cloud: "CloudData",
	Sand: "SandData",
	Whirlpool: "WhirlpoolData",
	Sound: "SoundData",
	Rogue: "RogueData",
	Akatsuki: "AkatsukiData",
};

const otherKeys: Record<string, string> = {
	ShopTax: "ShopTaxData",
	MissionTax: "MissionTaxData",
	Bank: "BankData",
	Enemies: "EnemiesData",
	Allies: "AlliesData",
	Warred: "WarredData",
	Anbu: "AnbuData",
	Cooldowns: "CooldownsData",
	AnbuHitStatus: "AnbuHitStatusData",
	MineLevel: "MineLevelData",
};

const MissionReward: Record<string, number> = {
	Water: 40,
	Trash: 40,
	Rats: 40,
	// Pizza: 130,
	Pixel: 40,
	Litter: 40,
	Forest: 130,
	Antenna: 130,
	// Pig: 125,
	Dojo: 145,
	// Letter: 140,
	Scroll: 150,
	Subdue: 145,
	Headband: 150,
	Escort: 150,
	Bomb: 150,
	Cart: 400,
	"Intelligence Run - Desert": 150,
	"Intelligence Run - Snow": 150,
	"Intelligence Run - Forest": 150,
};

const AcademyMissions: Record<string, true> = { Trash: true, Water: true, Litter: true };
const GeninMissions: Record<string, true> = { Forest: true, Pig: true, Antenna: true };
const ChuninMissions: Record<string, true> = { Dojo: true, Headband: true };
const JouninMissions: Record<string, true> = { Escort: true, Scroll: true, Subdue: true, Bomb: true };
const ContractMissions: Record<string, true> = {
	"Intelligence Run - Desert": true,
	"Intelligence Run - Snow": true,
	"Intelligence Run - Forest": true,
	Cart: true,
};

const Kages = [
	"Hokage",
	"Tsuchikage",
	"Mizukage",
	"Uzukage",
	"Raikage",
	"Kazekage",
	"Takikage",
	"Yukikage",
];

// ---------------------------------------------------------------------------
// Messaging helpers
// ---------------------------------------------------------------------------

interface EconomyUpdateMessage {
	ValueName: string;
	NewValue: unknown;
	Village: string;
}

// Per-village map of valueName → Instance so the MessagingService subscriber
// can locate and update the right IntValue / NumberValue / StringValue.
type SubscribedVals = Record<string, Record<string, ValueBase>>;

// Tracks values that are being updated from a cross-server message so the
// .Changed handler doesn't re-publish the same change.
type DontSaveSet = Set<ValueBase>;

// ---------------------------------------------------------------------------
// addValue config shape
// ---------------------------------------------------------------------------

interface AddValueConfig {
	valueType: "IntValue" | "NumberValue" | "StringValue";
	valueName: string;
	key: string;
	defaultValue: number | string;
	dataFolder: Instance;
	village: string;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class EconomyService implements OnStart {
	private subscribedVals: SubscribedVals = {};
	private dontSaveVals: DontSaveSet = new Set();

	onStart() {
		this.setupMessaging();
		this.initVillages();
	}

	// -------------------------------------------------------------------------
	// Cross-server messaging
	// -------------------------------------------------------------------------

	private setupMessaging() {
		if (!game.GetService("RunService").IsStudio()) {
			MessagingService.SubscribeAsync("ECONOMY_VALUE_UPDATE", (message) => {
				const messageData = message.Data as EconomyUpdateMessage;
				const updateValueName = messageData["ValueName"];
				const newValue = messageData["NewValue"];
				const forVillage = messageData["Village"];

				if (updateValueName !== undefined && newValue !== undefined && forVillage !== undefined) {
					const villageVals = this.subscribedVals[forVillage];
					if (villageVals) {
						const foundVal = villageVals[updateValueName];
						if (foundVal) {
							this.dontSaveVals.add(foundVal);
							(foundVal as IntValue | NumberValue | StringValue).Value = newValue as never;
							task.wait();
							this.dontSaveVals.delete(foundVal);
						}
					}
				}
			});
		}
	}

	// -------------------------------------------------------------------------
	// Village initialisation
	// -------------------------------------------------------------------------

	private initVillages() {
		for (const [villageName, villageKey] of pairs(villageKeys)) {
			task.spawn(() => this.setupVillage(villageName, villageKey));
		}
	}

	private setupVillage(villageName: string, villageKey: string) {
		const economyVillages = ReplicatedStorage.WaitForChild("EconomyInfo").WaitForChild(
			"Villages",
		) as Folder;

		let villageFolder = economyVillages.FindFirstChild(villageName) as Folder | undefined;
		if (!villageFolder) {
			villageFolder = new Instance("Folder");
			villageFolder.Name = villageName;
			villageFolder.Parent = economyVillages;
		}

		const villageShopTax =
			(villageFolder.FindFirstChild("ShopTax") as IntValue | undefined) ??
			this.addValue({
				valueName: "ShopTax",
				valueType: "IntValue",
				defaultValue: 10,
				key: villageKey + otherKeys["ShopTax"],
				dataFolder: villageFolder,
				village: villageName,
			});

		const _villageMissionTax =
			(villageFolder.FindFirstChild("MissionTax") as IntValue | undefined) ??
			this.addValue({
				valueName: "MissionTax",
				valueType: "IntValue",
				defaultValue: 10,
				key: villageKey + otherKeys["MissionTax"],
				dataFolder: villageFolder,
				village: villageName,
			});

		// Note: original Lua re-uses the villageMissionTax variable name for MineLevel (likely a copy-paste bug — preserved here).
		const _villageMineLevel =
			(villageFolder.FindFirstChild("MineLevel") as IntValue | undefined) ??
			this.addValue({
				valueName: "MineLevel",
				valueType: "IntValue",
				defaultValue: 1,
				key: villageKey + otherKeys["MineLevel"],
				dataFolder: villageFolder,
				village: villageName,
			});

		const villageBank =
			(villageFolder.FindFirstChild("Bank") as NumberValue | undefined) ??
			this.addValue({
				valueName: "Bank",
				valueType: "NumberValue",
				defaultValue: 15000,
				key: villageKey + otherKeys["Bank"],
				dataFolder: villageFolder,
				village: villageName,
			});

		const _anbu =
			(villageFolder.FindFirstChild("Anbu") as NumberValue | undefined) ??
			this.addValue({
				valueName: "Anbu",
				valueType: "NumberValue",
				defaultValue: 0,
				key: villageKey + otherKeys["Anbu"],
				dataFolder: villageFolder,
				village: villageName,
			});

		const _enemies =
			(villageFolder.FindFirstChild("Enemies") as StringValue | undefined) ??
			this.addValue({
				valueName: "Enemies",
				valueType: "StringValue",
				defaultValue: "{}",
				key: villageKey + otherKeys["Enemies"],
				dataFolder: villageFolder,
				village: villageName,
			});

		const _allies =
			(villageFolder.FindFirstChild("Allies") as StringValue | undefined) ??
			this.addValue({
				valueName: "Allies",
				valueType: "StringValue",
				defaultValue: "{}",
				key: villageKey + otherKeys["Allies"],
				dataFolder: villageFolder,
				village: villageName,
			});

		const _warred =
			(villageFolder.FindFirstChild("Warred") as StringValue | undefined) ??
			this.addValue({
				valueName: "Warred",
				valueType: "StringValue",
				defaultValue: "{}",
				key: villageKey + otherKeys["Warred"],
				dataFolder: villageFolder,
				village: villageName,
			});

		// Note: original Lua uses otherKeys.Enemies key for "Wipe" (likely a bug — preserved faithfully).
		const _wipe =
			(villageFolder.FindFirstChild("Wipe") as StringValue | undefined) ??
			this.addValue({
				valueName: "Wipe",
				valueType: "StringValue",
				defaultValue: "{}",
				key: villageKey + otherKeys["Enemies"],
				dataFolder: villageFolder,
				village: villageName,
			});

		const _cooldowns =
			(villageFolder.FindFirstChild("Cooldowns") as StringValue | undefined) ??
			this.addValue({
				valueName: "Cooldowns",
				valueType: "StringValue",
				defaultValue: "{}",
				key: villageKey + otherKeys["Cooldowns"],
				dataFolder: villageFolder,
				village: villageName,
			});

		// Note: original Lua declares AnbuHitStatus twice (copy-paste) — collapsed to one here.
		const _anbuHitStatus =
			(villageFolder.FindFirstChild("AnbuHitStatus") as StringValue | undefined) ??
			this.addValue({
				valueName: "AnbuHitStatus",
				valueType: "StringValue",
				defaultValue: "",
				key: villageKey + otherKeys["AnbuHitStatus"],
				dataFolder: villageFolder,
				village: villageName,
			});

		// ----- Shop items -----
		const itemInfoFolder = new Instance("Folder");
		itemInfoFolder.Name = "Items";
		itemInfoFolder.Parent = villageFolder;

		const itemsContainer = script.FindFirstChild("Items") as Folder | undefined;
		if (!itemsContainer) return;

		for (const itemModule of itemsContainer.GetChildren()) {
			task.spawn(() =>
				this.setupShopItem(
					itemModule as ModuleScript,
					villageName,
					villageKey,
					villageFolder!,
					itemInfoFolder,
					villageShopTax! as IntValue,
					villageBank! as NumberValue,
				),
			);
		}
	}

	// -------------------------------------------------------------------------
	// Shop item setup
	// -------------------------------------------------------------------------

	private setupShopItem(
		itemModule: ModuleScript,
		villageName: string,
		villageKey: string,
		_villageFolder: Folder,
		itemInfoFolder: Folder,
		villageShopTax: IntValue,
		villageBank: NumberValue,
	) {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const itemInfo = require(itemModule) as {
			KagePrice: number;
			SellPrice: number;
			Type: string;
			AmountAllowed: number;
			Tool: Tool | string;
			SkillNeeded?: string;
			ItemNeeded?: string;
		};

		let itemVal: IntValue;

		if (villageName !== "Rogue" && villageName !== "Akatsuki") {
			itemVal = this.addValue({
				valueName: itemModule.Name,
				valueType: "IntValue",
				defaultValue: 0,
				key: villageKey + itemModule.Name + "1",
				dataFolder: itemInfoFolder,
				village: villageName,
			}) as IntValue;
		} else {
			itemVal = new Instance("IntValue");
			itemVal.Name = itemModule.Name;
			itemVal.Value = 999;
			itemVal.Parent = itemInfoFolder;
		}

		const kagePriceVal = new Instance("NumberValue");
		kagePriceVal.Name = "KagePrice";
		kagePriceVal.Value = itemInfo.KagePrice;
		kagePriceVal.Parent = itemVal;

		const shopsFolder = (Workspace.FindFirstChild("Shops") as Folder | undefined)?.FindFirstChild(
			villageName,
		) as Folder | undefined;
		if (!shopsFolder) return;

		for (const v of shopsFolder.GetChildren()) {
			if (v.IsA("BasePart") && v.Name === itemModule.Name) {
				const shopTemplate = script.FindFirstChild("ShopTemplate");
				if (!shopTemplate) continue;

				const shopClone = shopTemplate.Clone() as Model & {
					Value: StringValue;
					Head: BasePart & {
						ClickDetector: ClickDetector;
						["Fail / Error SFX"]: Sound;
						["Cha Ching"]: Sound;
						Color: Color3;
						BrickColor: BrickColor;
					};
				};
				(shopClone.FindFirstChild("Value") as StringValue).Value = itemModule.Name;

				let clickable = true;
				const truecolor = shopClone.Head.Color;
				const cost = villageName === "Akatsuki" ? 0 : itemInfo.SellPrice;

				const updateName = () => {
					if (itemVal.Value > 0) {
						shopClone.Head.Color = truecolor;
						shopClone.Name =
							`${itemModule.Name} | $${cost} (+$${math.floor(cost * (villageShopTax.Value / 100))}) | (${itemVal.Value})`;
						clickable = true;
					} else {
						shopClone.Name = "[OUT OF STOCK]";
						shopClone.Head.Color = new Color3(252 / 255, 38 / 255, 27 / 255);
						clickable = true;
					}
				};
				updateName();

				shopClone.Head.ClickDetector.MouseClick.Connect((player) => {
					if (!clickable) return;
					if (itemVal.Value <= 0) {
						updateName();
						return;
					}
					clickable = false;

					const stats = ServerStorage.FindFirstChild("PlayerData")?.FindFirstChild(
						player.Name,
					) as Folder | undefined;
					if (!stats) {
						clickable = true;
						return;
					}

					const currency = stats.FindFirstChild("Currency") as IntValue | NumberValue;
					const taxAmount = math.max(0, cost * (villageShopTax.Value / 100));
					const buyingPrice = math.max(0, cost + taxAmount);

					const deductMoney = () => {
						(currency as IntValue).Value -= buyingPrice;
						const paidToEco = stats.FindFirstChild("PaidToEco") as NumberValue | undefined;
						const playerVillage = (stats.FindFirstChild("Village") as StringValue | undefined)
							?.Value;
						if (playerVillage === villageName && paidToEco) {
							paidToEco.Value += taxAmount;
						}
					};

					shopClone.Head["Fail / Error SFX"].Playing = false;
					shopClone.Head["Cha Ching"].Playing = false;

					const playerTitle = (stats.FindFirstChild("Title") as StringValue | undefined)?.Value ?? "";
					const playerVillage = (stats.FindFirstChild("Village") as StringValue | undefined)?.Value ?? "";
					const element1Known = (stats.FindFirstChild("Element1Known") as BoolValue | undefined)?.Value ?? false;

					const failCondition =
						currency.Value < buyingPrice ||
						(playerVillage !== villageName && villageName !== "Rogue") ||
						(itemModule.Name === "Chakra Paper" &&
							element1Known &&
							(playerTitle === "Academy Student" || playerTitle === "Genin")) ||
						(itemModule.Name === "Flak" &&
							(playerTitle === "Academy Student" || playerTitle === "Genin")) ||
						((itemModule.Name === "Pouch Upgrade 3" || itemModule.Name === "Pouch Upgrade 4") &&
							(playerTitle === "Academy Student" || playerTitle === "Genin"));

					if (failCondition) {
						shopClone.Head["Fail / Error SFX"].Playing = true;
						shopClone.Head.BrickColor = new BrickColor("Really red");
						if (playerVillage !== villageName && villageName !== "Rogue") {
							shopClone.Name = "This village does not sell to you.";
						} else if (currency.Value < buyingPrice) {
							shopClone.Name = "Not enough cash!";
						} else {
							shopClone.Name = "The vendor is refusing to sell to a low rank.";
						}
						task.wait(1);
						updateName();
						return;
					}

					// Gourd special case
					if (
						itemInfo.Type === "Gourd" &&
						!stats.FindFirstChild("Skills")?.FindFirstChild("Gourd")
					) {
						const clan = (stats.FindFirstChild("Clan") as StringValue | undefined)?.Value ?? "";
						if (clan !== "Kazesuna") {
							shopClone.Head["Fail / Error SFX"].Playing = true;
							shopClone.Head.BrickColor = new BrickColor("Really red");
							shopClone.Name = "You need to be kazesuna to purchase this.";
							task.wait(1);
							updateName();
							return;
						}
						const newjutsu = new Instance("Folder");
						newjutsu.Name = "Gourd";
						newjutsu.Parent = stats.FindFirstChild("Skills");

						const gourdAsset = (
							ServerStorage.FindFirstChild("Assets") as Folder | undefined
						)?.FindFirstChild("Gourd") as Accessory | undefined;
						if (gourdAsset) {
							const character = player.Character;
							const humanoid = character?.FindFirstChildOfClass("Humanoid");
							humanoid?.AddAccessory(gourdAsset.Clone());
						}
						const existingGourd =
							player.FindFirstChild("Backpack")?.FindFirstChild("Refill Sand") ??
							player.Character?.FindFirstChild("Refill Sand");
						if (!existingGourd) {
							const refillTool = (
								ServerStorage.FindFirstChild("JutsuTools") as Folder | undefined
							)?.FindFirstChild("Refill Sand") as Tool | undefined;
							if (refillTool) {
								refillTool.Clone().Parent = player.FindFirstChild("Backpack");
							}
						}
						deductMoney();
						villageBank.Value += taxAmount;
						itemVal.Value = math.max(0, itemVal.Value - 1);
					}

					// Pouch capacity calculation
					let amountCarrying = 0;
					let amountMax = 20;
					let amountAll = 0;
					const skills = stats.FindFirstChild("Skills") as Folder | undefined;

					if (skills?.FindFirstChild("Pouch Upgrade 1")) amountMax += 15;
					if (skills?.FindFirstChild("Pouch Upgrade 2")) amountMax += 10;
					if (skills?.FindFirstChild("Pouch Upgrade 3")) amountMax += 20;
					if (skills?.FindFirstChild("Pouch Upgrade 4")) amountMax += 10;

					for (const item of (player.FindFirstChild("Backpack") as Backpack)?.GetChildren() ?? []) {
						if (item.Name === itemModule.Name) amountCarrying++;
					}
					for (const item of player.Character?.GetChildren() ?? []) {
						if (item.Name === itemModule.Name) amountCarrying++;
					}

					if (
						amountCarrying < itemInfo.AmountAllowed ||
						itemInfo.Type === "Throwable" ||
						(itemInfo.Type === "Pouch" && !skills?.FindFirstChild(itemInfo.Tool as string))
					) {
						if (itemInfo.Type !== "Throwable" && itemInfo.Type !== "Pouch") {
							if (
								itemInfo.SkillNeeded !== undefined &&
								!skills?.FindFirstChild(itemInfo.SkillNeeded)
							) {
								shopClone.Head["Fail / Error SFX"].Playing = true;
								shopClone.Head.BrickColor = new BrickColor("Really red");
								shopClone.Name = `You need to have learned ${itemInfo.SkillNeeded} to buy this!`;
								task.wait(1);
								updateName();
								return;
							}
							const toolAsset = itemInfo.Tool as Tool;
							toolAsset.Clone().Parent = player.FindFirstChild("Backpack");
							deductMoney();
							villageBank.Value += taxAmount;
							itemVal.Value = math.max(0, itemVal.Value - 1);
						} else if (itemInfo.Type === "Throwable") {
							let adding: Tool | undefined;

							for (const item of (player.FindFirstChild("Backpack") as Backpack)?.GetChildren() ?? []) {
								const amtVal = item.FindFirstChild("Amount") as IntValue | undefined;
								if (item.Name === itemModule.Name && amtVal && amtVal.Value < amountMax) {
									adding = item as Tool;
								}
								if (amtVal) amountAll += amtVal.Value;
							}
							for (const item of player.Character?.GetChildren() ?? []) {
								const amtVal = item.FindFirstChild("Amount") as IntValue | undefined;
								if (item.Name === itemModule.Name && amtVal && amtVal.Value < amountMax) {
									adding = item as Tool;
								}
								if (amtVal) amountAll += amtVal.Value;
							}

							if (amountAll > amountMax) {
								shopClone.Head["Fail / Error SFX"].Playing = true;
								shopClone.Head.BrickColor = new BrickColor("Really red");
								shopClone.Name = "Not enough pouch space left!";
								task.wait(1);
								updateName();
								return;
							}

							if (!adding) {
								if (amountCarrying < itemInfo.AmountAllowed) {
									(itemInfo.Tool as Tool).Clone().Parent = player.FindFirstChild("Backpack");
									deductMoney();
									villageBank.Value += taxAmount;
									itemVal.Value = math.max(0, itemVal.Value - 1);
								}
							} else {
								const addingAmt = adding.FindFirstChild("Amount") as IntValue;
								addingAmt.Value = math.clamp(addingAmt.Value + 5, 0, amountMax);
								deductMoney();
								villageBank.Value += taxAmount;
								itemVal.Value = math.max(0, itemVal.Value - 1);
							}
						} else if (itemInfo.Type === "Pouch") {
							if (
								itemInfo.ItemNeeded !== undefined &&
								!skills?.FindFirstChild(itemInfo.ItemNeeded)
							) {
								shopClone.Head["Fail / Error SFX"].Playing = true;
								shopClone.Head.BrickColor = new BrickColor("Really red");
								shopClone.Name = "You need the previous pouch upgrade!";
								task.wait(1);
								updateName();
								return;
							}
							if (skills?.FindFirstChild(itemInfo.Tool as string)) {
								shopClone.Head["Fail / Error SFX"].Playing = true;
								shopClone.Head.BrickColor = new BrickColor("Really red");
								shopClone.Name = "You already have this!";
								task.wait(1);
								updateName();
								return;
							}

							const newSkill = new Instance("Folder");
							newSkill.Name = itemInfo.Tool as string;
							newSkill.Parent = skills;

							const pouches = (
								ServerStorage.FindFirstChild("Assets") as Folder | undefined
							)?.FindFirstChild("Pouches") as Folder | undefined;
							const humanoid = player.Character?.FindFirstChildOfClass("Humanoid");

							if (newSkill.Name === "Pouch Upgrade 3") {
								player.Character?.FindFirstChild("Pouch1")?.Destroy();
								const p3 = pouches?.FindFirstChild("Pouch3") as Accessory | undefined;
								if (p3 && humanoid) humanoid.AddAccessory(p3.Clone());
							} else if (newSkill.Name === "Pouch Upgrade 1") {
								const p1 = pouches?.FindFirstChild("Pouch1") as Accessory | undefined;
								if (p1 && humanoid) humanoid.AddAccessory(p1.Clone());
							}
							if (newSkill.Name === "Pouch Upgrade 2") {
								const p2 = pouches?.FindFirstChild("Pouch2") as Accessory | undefined;
								if (p2 && humanoid) humanoid.AddAccessory(p2.Clone());
							}
							if (newSkill.Name === "Pouch Upgrade 4") {
								const p4 = pouches?.FindFirstChild("Pouch4") as Accessory | undefined;
								if (p4 && humanoid) humanoid.AddAccessory(p4.Clone());
							}

							deductMoney();
							villageBank.Value += taxAmount;
							itemVal.Value = math.max(0, itemVal.Value - 1);
						}
					} else {
						shopClone.Head["Fail / Error SFX"].Playing = true;
						shopClone.Head.BrickColor = new BrickColor("Really red");
						shopClone.Name = `Only ${itemInfo.AmountAllowed} allowed!`;
						task.wait(1);
						updateName();
						return;
					}

					shopClone.Head["Cha Ching"].Playing = true;
					clickable = false;
					shopClone.Head.BrickColor = new BrickColor("Bright green");
					shopClone.Name = "Bought";
					task.wait(1);
					updateName();
				});

				itemVal.GetPropertyChangedSignal("Value").Connect(() => {
					if (clickable) updateName();
				});
				villageShopTax.GetPropertyChangedSignal("Value").Connect(() => {
					if (clickable) updateName();
				});

				shopClone.Parent = v.Parent;
				shopClone.GetPivot(); // ensure CFrame is accessible
				(shopClone as Model).PivotTo((v as BasePart).CFrame);
				v.Destroy();
			}
		}
	}

	// -------------------------------------------------------------------------
	// addValue — creates a typed Instance backed by a DataStore key
	// -------------------------------------------------------------------------

	private addValue(data: AddValueConfig): ValueBase {
		const { valueType, valueName, key, defaultValue, dataFolder, village } = data;

		if (!valueName || !valueType || !key || defaultValue === undefined || !village) {
			let errString = "Expected<";
			if (!valueName) errString += "valueName,";
			else if (!valueType) errString += "valueType,";
			else if (!key) errString += "key,";
			else if (defaultValue === undefined) errString += "defaultValue,";
			else if (!village) errString += "village,";
			errString = errString.sub(1, errString.size() - 1) + ">";
			print(`[DataStore Error]:addValue:${valueName ?? ""}${errString}:Got<nil>`);
			return new Instance("IntValue"); // fallback so callers never get undefined
		}

		if (!this.subscribedVals[village]) {
			this.subscribedVals[village] = {};
		}

		const value = new Instance(valueType) as IntValue | NumberValue | StringValue;
		value.Name = valueName;
		this.subscribedVals[village][valueName] = value;

		const [_success, firstValue] = serverData.Get(key, defaultValue).Await();
		(value as IntValue).Value = firstValue as never;
		value.Parent = dataFolder;

		value.GetPropertyChangedSignal("Value").Connect(() => {
			if (!this.dontSaveVals.has(value)) {
				if (!game.GetService("RunService").IsStudio()) {
					MessagingService.PublishAsync("ECONOMY_VALUE_UPDATE", {
						ValueName: valueName,
						NewValue: (value as IntValue).Value,
						Village: village,
					});
				}
				serverData.Set(key, (value as IntValue).Value);
			}
		});

		return value;
	}

	// -------------------------------------------------------------------------
	// Mission helpers
	// -------------------------------------------------------------------------

	private checkTier(playerMember: Instance, mission: string): boolean {
		const data = ServerStorage.FindFirstChild("PlayerData")?.FindFirstChild(
			playerMember.Name,
		) as Folder | undefined;
		const title = (data?.FindFirstChild("Title") as StringValue | undefined)?.Value ?? "";

		if (GeninMissions[mission]) {
			if (title === "Chunin" || title === "Special Jounin" || title === "Jounin") return true;
		} else if (ChuninMissions[mission]) {
			if (title === "Jounin" || title === "Special Jounin") return true;
		} else if (JouninMissions[mission]) {
			// Jounin missions — no automatic upgrade pass
		} else if (ContractMissions[mission]) {
			// Contract missions — no automatic upgrade pass
		} else {
			if (title !== "Academy Student") return true;
		}
		return false;
	}

	// -------------------------------------------------------------------------
	// Public economy API
	// -------------------------------------------------------------------------

	/** Called when a party completes a mission successfully. */
	missionWon(
		party: Instance & { Members: Folder },
		missionName: string,
		questType: string,
	): void {
		let pay = MissionReward[missionName];
		if (pay === undefined) {
			warn("[MissionWon] Missing MissionReward for:", missionName);
			pay = 0;
		}

		print(party, missionName, questType);

		let village = "";
		const partyMembers: string[] = [];

		for (const v of party.Members.GetChildren()) {
			const data = ServerStorage.FindFirstChild("PlayerData")?.FindFirstChild(v.Name) as
				| Folder
				| undefined;
			village = (data?.FindFirstChild("Village") as StringValue | undefined)?.Value ?? village;
		}

		const missionTaxVal = (
			ReplicatedStorage.FindFirstChild("EconomyInfo")
				?.FindFirstChild("Villages")
				?.FindFirstChild(village) as Folder | undefined
		)?.FindFirstChild("MissionTax") as IntValue | undefined;

		let tax = pay * ((missionTaxVal?.Value ?? 0) / 100);

		let missionPay: number;
		if (questType === "EnemyQ") {
			missionPay = math.random(14, 18) * 10;
		} else if (questType === "NormalQ") {
			missionPay = math.random(3, 5) * 10;
		} else {
			missionPay = math.random(13, 16) * 10;
		}
		print("Original mission pay: " + tostring(missionPay));

		for (const v of party.Members.GetChildren()) {
			const plr = Players.FindFirstChild(v.Name) as Player | undefined;
			if (!plr) continue;

			partyMembers.push(plr.Name);

			const data = ServerStorage.FindFirstChild("PlayerData")?.FindFirstChild(v.Name) as
				| Folder
				| undefined;
			if (data) {
				const currencyVal = data.FindFirstChild("Currency") as IntValue | NumberValue;
				currencyVal.Value += pay - tax;
				print(pay - tax);

				if (data.FindFirstChild("Associates") && !AcademyMissions[missionName]) {
					const assocVal = data.FindFirstChild("Associates") as StringValue;
					const accs = game
						.GetService("HttpService")
						.JSONDecode(assocVal.Value) as Record<string, number>;

					for (const plra of party.Members.GetChildren()) {
						if (plra.Name !== v.Name) {
							const plraPlayer = Players.FindFirstChild(plra.Name) as Player | undefined;
							if (plraPlayer) {
								const key = "ID1" + tostring(plraPlayer.UserId);
								const timer = (accs[key] ?? 0) + 180;
								accs[key] = timer;
							}
						}
					}

					assocVal.Value = game.GetService("HttpService").JSONEncode(accs);
				}
			}

			let toPay = missionPay;
			const vData = ServerStorage.FindFirstChild("PlayerData")?.FindFirstChild(v.Name) as
				| Folder
				| undefined;
			const vTitle = (vData?.FindFirstChild("Title") as StringValue | undefined)?.Value ?? "";
			const vRank = (vData?.FindFirstChild("Rank") as IntValue | undefined)?.Value ?? 0;

			if (this.checkTier(v, missionName)) {
				if (AcademyMissions[missionName]) {
					if (
						vData &&
						(vTitle === "Genin" ||
							(Kages.includes(vTitle) && vRank <= 8))
					) {
						toPay = toPay / 2;
						tax = tax / 2;
					} else {
						toPay = 0;
						tax = 0;
					}
				} else if (GeninMissions[missionName]) {
					toPay = missionPay / 3;
				} else if (ChuninMissions[missionName]) {
					toPay = missionPay / 2;
				}
			}

			// Weights training multiplier
			let multi = 1;
			const weightsVal = plr.Character?.FindFirstChild("Effects")?.FindFirstChild(
				"Weights",
			) as BoolValue | undefined;
			if (weightsVal?.Value === true) {
				weightsVal.Value = false;
				multi = 1.25;
			}

			const missionExpVal = vData?.FindFirstChild("MissionExperience") as
				| IntValue
				| NumberValue
				| undefined;
			const expVal = vData?.FindFirstChild("Experience") as IntValue | NumberValue | undefined;

			// Intelligence Run / Cart — mission experience rewards
			if (missionName === "Intelligence Run - Forest") {
				const randomize = math.random(150, 180);
				if (missionExpVal)
					missionExpVal.Value = math.clamp(missionExpVal.Value + randomize * multi, 0, 2000);
			} else if (missionName === "Intelligence Run - Snow") {
				const randomize = math.random(180, 200);
				if (missionExpVal)
					missionExpVal.Value = math.clamp(missionExpVal.Value + randomize * multi, 0, 2000);
			} else if (missionName === "Intelligence Run - Desert") {
				const randomize = math.random(200, 300);
				if (missionExpVal)
					missionExpVal.Value = math.clamp(missionExpVal.Value + randomize * multi, 0, 2000);
			} else if (missionName === "Cart") {
				const randomize = math.random(200, 300);
				if (missionExpVal)
					missionExpVal.Value = math.clamp(missionExpVal.Value + randomize * multi, 0, 2000);
			}

			const isContract =
				missionName === "Intelligence Run - Desert" ||
				missionName === "Intelligence Run - Snow" ||
				missionName === "Intelligence Run - Forest" ||
				missionName === "Cart";

			const isJouninPlus =
				vTitle === "Jounin" ||
				vTitle === "Rogue" ||
				vTitle === "Advisor" ||
				(Kages.includes(vTitle) && vRank >= 20);

			if ((isJouninPlus && !AcademyMissions[missionName]) || isContract) {
				const clanVal = (vData?.FindFirstChild("Clan") as StringValue | undefined)?.Value ?? "";
				if (clanVal === "Senju" || isContract) {
					if (expVal)
						expVal.Value = math.clamp(expVal.Value + math.random(16, 18), 0, 3100);
				} else {
					if (!isContract) return;
					if (expVal)
						expVal.Value = math.clamp(expVal.Value + math.random(16, 18), 0, 2600);
				}
				if (missionExpVal)
					missionExpVal.Value = math.clamp(missionExpVal.Value + toPay * multi, 0, 2000);
			} else if (vRank > 23 || isContract) {
				const clanVal = (vData?.FindFirstChild("Clan") as StringValue | undefined)?.Value ?? "";
				if (clanVal === "Senju" || isContract) {
					if (expVal)
						expVal.Value = math.clamp(expVal.Value + math.random(16, 18), 0, 3100);
				} else {
					if (!isContract) return;
					if (expVal)
						expVal.Value = math.clamp(expVal.Value + math.random(16, 18), 0, 2600);
				}
				if (missionExpVal)
					missionExpVal.Value = math.clamp(missionExpVal.Value + toPay * multi, 0, 2000);
			} else {
				if (!isContract) return;
				if (Kages.includes(vTitle) && expVal) {
					expVal.Value = math.clamp(expVal.Value + math.random(16, 18), 0, 2600);
				}
				if (missionExpVal)
					missionExpVal.Value = math.clamp(missionExpVal.Value + toPay * multi, 0, 2000);
			}
		}

		const villageEcoFolder = ReplicatedStorage.FindFirstChild("EconomyInfo")
			?.FindFirstChild("Villages")
			?.FindFirstChild(village) as Folder | undefined;
		const bankVal = villageEcoFolder?.FindFirstChild("Bank") as NumberValue | undefined;
		if (bankVal) bankVal.Value += tax;
	}

	/** Called when a party fails a mission. */
	missionLost(party: Instance & { Members: Folder }, _missionName: string): void {
		const missionPay = math.random(12, 16) * -10;

		for (const v of party.Members.GetChildren()) {
			const data = ServerStorage.FindFirstChild("PlayerData")?.FindFirstChild(v.Name) as
				| Folder
				| undefined;
			if (data) {
				const missionExpVal = data.FindFirstChild("MissionExperience") as
					| IntValue
					| NumberValue
					| undefined;
				const expVal = data.FindFirstChild("Experience") as IntValue | NumberValue | undefined;
				if (missionExpVal) {
					missionExpVal.Value = math.clamp(
						missionExpVal.Value - missionPay,
						-200,
						2000,
					);
					if (missionExpVal.Value <= -200) {
						missionExpVal.Value = 0;
						if (expVal)
							expVal.Value = math.clamp(expVal.Value - 20, 0, 696969);
					}
				}
			}
		}
	}

	/** Called when a player fails a solo job. */
	jobLost(player: Player, _job: string): void {
		const missionPay = math.random(12, 16) * -10;
		const data = ServerStorage.FindFirstChild("PlayerData")?.FindFirstChild(player.Name) as
			| Folder
			| undefined;
		if (data) {
			const missionExpVal = data.FindFirstChild("MissionExperience") as
				| IntValue
				| NumberValue
				| undefined;
			const expVal = data.FindFirstChild("Experience") as IntValue | NumberValue | undefined;
			if (missionExpVal) {
				missionExpVal.Value = math.clamp(missionExpVal.Value - missionPay, -200, 2000);
				if (missionExpVal.Value <= -200) {
					missionExpVal.Value = 0;
					if (expVal) expVal.Value = math.clamp(expVal.Value - 20, 0, 696969);
				}
			}
		}
	}

	/**
	 * Check a village's JSON-encoded relationship table.
	 * e.g. checkVil("Leaf", "Enemies", "Sand")
	 */
	checkVil(village: string, field: string, key: string): unknown {
		if (village === "Akatsuki") return undefined;
		const valInstance = (
			ReplicatedStorage.FindFirstChild("EconomyInfo")
				?.FindFirstChild("Villages")
				?.FindFirstChild(village) as Folder | undefined
		)?.WaitForChild(field) as StringValue | undefined;
		if (!valInstance) return undefined;
		return (game.GetService("HttpService").JSONDecode(valInstance.Value) as Record<string, unknown>)[
			key
		];
	}

	/**
	 * Add war XP between two villages; if xp exceeds 5000 the war ends and
	 * the winner takes half the loser's bank and items.
	 */
	addWarXP(attackerVillage: string, defenderVillage: string, amount: number): void {
		const HttpService = game.GetService("HttpService");
		const economyVillages = ReplicatedStorage.FindFirstChild("EconomyInfo")?.FindFirstChild(
			"Villages",
		) as Folder | undefined;
		if (!economyVillages) return;

		const attackerWarredVal = economyVillages
			.FindFirstChild(attackerVillage)
			?.FindFirstChild("Warred") as StringValue | undefined;
		if (!attackerWarredVal) return;

		const warredData = HttpService.JSONDecode(attackerWarredVal.Value) as Record<string, number>;
		warredData[defenderVillage] = (warredData[defenderVillage] ?? 0) + amount;
		attackerWarredVal.Value = HttpService.JSONEncode(warredData);

		if (warredData[defenderVillage] > 5000) {
			// Remove war entry from attacker side
			const updatedAttackerWarred = HttpService.JSONDecode(attackerWarredVal.Value) as Record<
				string,
				number
			>;
			delete updatedAttackerWarred[defenderVillage];
			attackerWarredVal.Value = HttpService.JSONEncode(updatedAttackerWarred);

			// Remove war entry from defender side
			const defenderWarredVal = economyVillages
				.FindFirstChild(defenderVillage)
				?.FindFirstChild("Warred") as StringValue | undefined;
			if (defenderWarredVal) {
				const defWarred = HttpService.JSONDecode(defenderWarredVal.Value) as Record<
					string,
					number
				>;
				delete defWarred[attackerVillage];
				defenderWarredVal.Value = HttpService.JSONEncode(defWarred);
			}

			// Transfer half the loser's bank to the winner
			const attackerBankVal = economyVillages
				.FindFirstChild(attackerVillage)
				?.FindFirstChild("Bank") as NumberValue | undefined;
			const defenderBankVal = economyVillages
				.FindFirstChild(defenderVillage)
				?.FindFirstChild("Bank") as NumberValue | undefined;
			if (attackerBankVal && defenderBankVal) {
				const loot = defenderBankVal.Value / 2;
				attackerBankVal.Value += loot;
				defenderBankVal.Value -= loot;
			}

			// Transfer half the loser's item stock to the winner
			const defenderItems = economyVillages
				.FindFirstChild(defenderVillage)
				?.FindFirstChild("Items") as Folder | undefined;
			const attackerItems = economyVillages
				.FindFirstChild(attackerVillage)
				?.FindFirstChild("Items") as Folder | undefined;
			if (defenderItems && attackerItems) {
				for (const itemVal of defenderItems.GetChildren()) {
					const defItem = itemVal as IntValue;
					const atkItem = attackerItems.FindFirstChild(itemVal.Name) as IntValue | undefined;
					if (atkItem) {
						atkItem.Value += math.floor(defItem.Value / 2);
					}
					defItem.Value = math.floor(defItem.Value / 2);
				}
			}
		}
	}

	/** Award a flat bonus to a village's bank for winning a war. */
	winWar(village: string): void {
		const bankVal = (
			ReplicatedStorage.FindFirstChild("EconomyInfo")
				?.FindFirstChild("Villages")
				?.FindFirstChild(village) as Folder | undefined
		)?.FindFirstChild("Bank") as NumberValue | undefined;
		if (bankVal) bankVal.Value += 25000;
	}
}
