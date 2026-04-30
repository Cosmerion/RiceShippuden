import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, RunService, ServerStorage } from "@rbxts/services";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// Helper: zero-pad integer to 2 digits
// ---------------------------------------------------------------------------
function format(int: number): string {
	return string.format("%02i", int);
}

function convertToMS(seconds: number): string {
	const minutes = math.floor(seconds / 60);
	const secs = seconds - minutes * 60;
	return `${format(minutes)}:${format(secs)}`;
}

// ---------------------------------------------------------------------------
// Recipes (inlined from Recipes/*.luau)
// ---------------------------------------------------------------------------
const RECIPES: Record<string, Record<string, number>> = {
	"Explosive Kunais": { Iron: 2, Sulfur: 1, Coal: 1 },
	Katana: { Iron: 5, Steel: 2 },
	Kunai: { Iron: 3, Steel: 1 },
	Kunais: { Iron: 2 },
	Shurikens: { Iron: 2 },
};

// ---------------------------------------------------------------------------
// Furnace conversion map
//   string value  → unlock skill folders (special ores)
//   Tool instance → clone into backpack (raw ores)
// ---------------------------------------------------------------------------
type ConvertEntry =
	| { kind: "tool"; tool: Tool }
	| { kind: "skill"; primary: string; secondary: string };

function buildConvertTools(): Map<string, ConvertEntry> {
	const tools = ServerStorage.WaitForChild("Tools") as Folder;
	const map = new Map<string, ConvertEntry>();

	map.set("Raw Iron", { kind: "tool", tool: tools.WaitForChild("Iron") as Tool });
	map.set("Raw Steel", { kind: "tool", tool: tools.WaitForChild("Steel") as Tool });
	map.set("Gunbai Ore", { kind: "skill", primary: "Gunbai", secondary: "Gunbai Hurricane" });
	map.set("Hiramekarei Ore", {
		kind: "skill",
		primary: "Hiramekarei",
		secondary: "Release Hiramekarei",
	});
	map.set("Garian Ore", { kind: "skill", primary: "Garian Blade", secondary: "Garian Attack" });

	return map;
}

// ---------------------------------------------------------------------------
// Ore-tier drop table
//   key   = minimum mine level required to unlock the tier
//   inner = weight → Tool reference
// ---------------------------------------------------------------------------
function buildOreTiers(): Map<number, Map<number, Tool>> {
	const tools = ServerStorage.WaitForChild("Tools") as Folder;
	const tiers = new Map<number, Map<number, Tool>>();

	tiers.set(1, new Map<number, Tool>([
		[70, tools.WaitForChild("Coal") as Tool],
		[30, tools.WaitForChild("Raw Iron") as Tool],
	]));
	tiers.set(2, new Map<number, Tool>([
		[5, tools.WaitForChild("Raw Steel") as Tool],
	]));
	tiers.set(3, new Map<number, Tool>([
		[6, tools.WaitForChild("Sulfur") as Tool],
	]));

	return tiers;
}

// ---------------------------------------------------------------------------
// Weighted random selection (mirrors ServerFunctions.ChooseRarity)
// ---------------------------------------------------------------------------
function chooseRarity(ores: Map<number, Tool>): Tool | undefined {
	let totalWeight = 0;
	ores.forEach((_, weight) => (totalWeight += weight));

	const roll = math.random(1, totalWeight);
	let cumulative = 0;
	for (const [weight, tool] of ores) {
		cumulative += weight;
		if (roll <= cumulative) {
			return tool;
		}
	}
	return undefined;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class MineHandlerService implements OnStart {
	/** Tick timestamp of when each player joined (used for the 2-minute anti-bot gate) */
	private plrJoins = new Map<Player, number>();

	/** How many "raw" ores a player has mined this session (resets on furnace use) */
	private plrMined = new Map<Player, number>();

	private convertTools!: Map<string, ConvertEntry>;
	private oreTiers!: Map<number, Map<number, Tool>>;

	constructor(private dataService: DataService) {}

	onStart() {
		this.convertTools = buildConvertTools();
		this.oreTiers = buildOreTiers();

		Players.PlayerAdded.Connect((player) => {
			this.plrJoins.set(player, tick());
		});
		Players.PlayerRemoving.Connect((player) => {
			this.plrJoins.delete(player);
			this.plrMined.delete(player);
		});

		// Wire up remote function / event equivalents expected by the client
		this.wireRemotes();

		// Set up all mine structures already in the workspace
		const mineStuff = game.Workspace.WaitForChild("MineStuff") as Folder;
		for (const village of mineStuff.GetChildren()) {
			task.spawn(() => this.setupVillage(village as Folder));
		}
	}

	// -------------------------------------------------------------------------
	// Remote wiring
	// -------------------------------------------------------------------------

	private wireRemotes() {
		const script = game
			.GetService("ServerScriptService")
			.WaitForChild("PlayerInteraction")
			.WaitForChild("MineHandler") as Script & {
			CanMine: RemoteFunction;
			GiveFromOre: RemoteEvent;
		};

		(script.WaitForChild("CanMine") as RemoteFunction).OnServerInvoke = (player: Player) =>
			this.canMine(player);

		(script.WaitForChild("GiveFromOre") as RemoteEvent).OnServerEvent.Connect(
			(player: Player, _ore: unknown) => this.giveFromOre(player),
		);
	}

	// -------------------------------------------------------------------------
	// Mining permission check
	// -------------------------------------------------------------------------

	private canMine(player: Player): boolean {
		if (!RunService.IsStudio()) {
			const joinTime = this.plrJoins.get(player);
			if (joinTime === undefined) return false;
			if (tick() - joinTime < 120) return false;
		}

		const mined = this.plrMined.get(player);
		if (mined === undefined) {
			this.plrMined.set(player, 0);
			return true;
		}
		return mined < 5;
	}

	// -------------------------------------------------------------------------
	// Give ore drop to player
	// -------------------------------------------------------------------------

	private giveFromOre(player: Player) {
		if (!this.canMine(player)) return;

		// Read village from legacy ServerStorage.PlayerData folder
		const playerData = (
			ServerStorage.WaitForChild("PlayerData") as Folder
		).FindFirstChild(player.Name) as (Folder & { Village: StringValue }) | undefined;
		if (!playerData || !playerData.FindFirstChild("Village")) return;

		const villageStats = (
			ReplicatedStorage.WaitForChild("EconomyInfo").WaitForChild("Villages") as Folder
		).FindFirstChild(playerData.Village.Value) as
			| (Folder & { MineLevel: IntValue })
			| undefined;
		if (!villageStats || !villageStats.FindFirstChild("MineLevel")) return;

		const currentTier = villageStats.MineLevel.Value;

		// Merge all unlocked tier tables into a single weighted pool
		const ores = new Map<number, Tool>();
		this.oreTiers.forEach((tierOres, tierLevel) => {
			if (currentTier >= tierLevel) {
				tierOres.forEach((tool, weight) => ores.set(weight, tool));
			}
		});

		const oreTool = chooseRarity(ores);
		if (!oreTool) return;

		if (oreTool.Name.find("Raw")[0] !== undefined) {
			this.plrMined.set(player, (this.plrMined.get(player) ?? 0) + 1);
		}

		const newTool = oreTool.Clone();
		newTool.Parent = player.WaitForChild("Backpack") as Backpack;
	}

	// -------------------------------------------------------------------------
	// Per-village setup
	// -------------------------------------------------------------------------

	private setupVillage(village: Folder) {
		const villagesFolder = ReplicatedStorage.WaitForChild("EconomyInfo").WaitForChild(
			"Villages",
		) as Folder;
		const villageFolder = villagesFolder.WaitForChild(village.Name, 60) as
			| (Folder & { MineLevel: IntValue; ShopTax: IntValue })
			| undefined;
		if (!villageFolder) return;

		const mineLevel = villageFolder.WaitForChild("MineLevel", 60) as IntValue | undefined;
		if (!mineLevel) return;

		// --- Ores ---
		const oresFolder = village.FindFirstChild("Ores") as Folder | undefined;
		if (oresFolder) {
			for (const tierFolder of oresFolder.GetChildren()) {
				const levelNeeded = tonumber(tierFolder.Name) ?? 0;
				for (const orePart of (tierFolder as Folder).GetChildren()) {
					this.setupOre(orePart as BasePart, levelNeeded, mineLevel);
				}
			}

			mineLevel.GetPropertyChangedSignal("Value").Connect(() => {
				for (const tierFolder of oresFolder.GetChildren()) {
					const levelNeeded = tonumber(tierFolder.Name) ?? 0;
					if (mineLevel.Value >= levelNeeded) {
						for (const orePart of (tierFolder as Folder).GetChildren()) {
							const part = orePart as BasePart & { IsMined: BoolValue };
							const isMined = part.FindFirstChild("IsMined") as BoolValue | undefined;
							if (isMined && part.Transparency === 1) {
								isMined.Value = false;
								task.delay(0.1, () => {
									isMined.Value = true;
								});
							}
						}
					}
				}
			});
		}

		// --- Furnaces ---
		const furnacesFolder = village.FindFirstChild("Furnaces") as Folder | undefined;
		if (furnacesFolder) {
			for (const furnace of furnacesFolder.GetChildren()) {
				task.spawn(() => this.setupFurnace(furnace as Folder));
			}
		}

		// --- Craft stations ---
		const craftFolder = village.FindFirstChild("Craft") as Folder | undefined;
		if (craftFolder) {
			for (const craftPart of craftFolder.GetChildren()) {
				task.spawn(() => this.setupCraftStation(craftPart as BasePart & Part, village));
			}
		}
	}

	// -------------------------------------------------------------------------
	// Ore node setup
	// -------------------------------------------------------------------------

	private setupOre(v: BasePart, levelNeeded: number, levelVal: IntValue) {
		if (!v.IsA("BasePart")) return;

		// IsMined flag
		let minedVal = v.FindFirstChild("IsMined") as BoolValue | undefined;
		if (!minedVal) {
			minedVal = new Instance("BoolValue");
			minedVal.Name = "IsMined";
			minedVal.Value = false;
			minedVal.Parent = v;
		}
		if (minedVal.Value) return;

		// OriginalSize
		let origSize = v.FindFirstChild("OriginalSize") as Vector3Value | undefined;
		if (!origSize) {
			origSize = new Instance("Vector3Value");
			origSize.Name = "OriginalSize";
			origSize.Value = v.Size;
			origSize.Parent = v;
		}

		// OriginalCFrame
		let origCF = v.FindFirstChild("OriginalCFrame") as CFrameValue | undefined;
		if (!origCF) {
			origCF = new Instance("CFrameValue");
			origCF.Name = "OriginalCFrame";
			origCF.Value = v.CFrame;
			origCF.Parent = v;
		}

		// HitsTaken
		let hitsTaken = v.FindFirstChild("HitsTaken") as IntValue | undefined;
		if (!hitsTaken) {
			hitsTaken = new Instance("IntValue");
			hitsTaken.Name = "HitsTaken";
			hitsTaken.Value = 0;
			hitsTaken.Parent = v;
		}

		// MaxHits
		let maxHits = v.FindFirstChild("MaxHits") as IntValue | undefined;
		if (!maxHits) {
			maxHits = new Instance("IntValue");
			maxHits.Name = "MaxHits";
			maxHits.Value = 5;
			maxHits.Parent = v;
		}

		// If this ore tier is above the current mine level, hide it
		if (!(levelVal.Value >= levelNeeded)) {
			v.Transparency = 1;
			hitsTaken.Value = maxHits.Value;
			minedVal.Value = true;
			v.Size = new Vector3(0, 0, 0);
			v.CFrame = v.CFrame.mul(new CFrame(0, -8, 0));
		}

		// Capture locals for closure
		const _origSize = origSize;
		const _origCF = origCF;
		const _hitsTaken = hitsTaken;
		const _minedVal = minedVal;

		_minedVal.GetPropertyChangedSignal("Value").Connect(() => {
			if (_minedVal.Value === true) {
				task.wait(math.random(40, 60));
				if (levelVal.Value >= levelNeeded) {
					_minedVal.Value = false;
					v.Transparency = 0;
					v.Size = _origSize.Value;
					v.CFrame = _origCF.Value;
					_hitsTaken.Value = 0;
				}
			}
		});
	}

	// -------------------------------------------------------------------------
	// Furnace setup
	// -------------------------------------------------------------------------

	private setupFurnace(furnace: Folder) {
		const inputPart = furnace.FindFirstChild("Input") as BasePart | undefined;
		const timerPart = furnace.FindFirstChild("Display") as
			| (BasePart & { SurfaceGui: SurfaceGui & { TextLabel: TextLabel } })
			| undefined;

		if (!inputPart) return;

		// Fuel counter
		const amtLeftVal = new Instance("IntValue");
		amtLeftVal.Name = "AmountLeft";
		amtLeftVal.Value = 0;
		amtLeftVal.Parent = furnace;

		const mineHandler = game
			.GetService("ServerScriptService")
			.WaitForChild("PlayerInteraction")
			.WaitForChild("MineHandler") as Script & {
			Ignite: Sound;
			Flame: Sound;
		};

		// Flame audio
		const flameAudio = (mineHandler.WaitForChild("Flame") as Sound).Clone();
		const neonPart = furnace.WaitForChild("NeonPart") as BasePart;
		flameAudio.Parent = neonPart;
		flameAudio.Playing = false;

		const smokeParticle = furnace.WaitForChild("SmokeParticle") as BasePart & {
			ParticleEmitter: ParticleEmitter;
		};
		const fireParticle = furnace.WaitForChild("FireParticle") as BasePart & {
			Burn: ParticleEmitter;
		};

		// Touch handler
		inputPart.Touched.Connect((hit) => {
			const char = hit.Parent as Model;
			if (!char.FindFirstChild("Humanoid")) return;

			const tool = char.FindFirstChildOfClass("Tool");
			const player = Players.GetPlayerFromCharacter(char);
			if (!tool || !player) return;

			if (tool.Name === "Coal") {
				// Add fuel
				amtLeftVal.Value += 2;
				const sound = (mineHandler.WaitForChild("Ignite") as Sound).Clone();
				sound.Parent = inputPart;
				sound.Play();
				fireParticle.Burn.Emit(10);
				task.delay(1, () => {
					if (sound?.IsDescendantOf(game)) sound.Destroy();
				});
				tool.Destroy();
				return;
			}

			const convertEntry = this.convertTools.get(tool.Name);
			if (convertEntry && amtLeftVal.Value > 0) {
				this.plrMined.set(player, 0);
				amtLeftVal.Value -= 1;

				const sound = (mineHandler.WaitForChild("Ignite") as Sound).Clone();
				sound.Parent = inputPart;
				sound.Play();
				fireParticle.Burn.Emit(10);
				task.delay(1, () => {
					if (sound?.IsDescendantOf(game)) sound.Destroy();
				});

				if (convertEntry.kind === "skill") {
					// Unlock skill folders in ServerStorage.PlayerData
					const stats = (
						ServerStorage.WaitForChild("PlayerData") as Folder
					).FindFirstChild(player.Name) as
						| (Folder & { Skills: Folder })
						| undefined;
					if (stats) {
						const primary = new Instance("Folder");
						primary.Name = convertEntry.primary;
						primary.Parent = stats.WaitForChild("Skills") as Folder;

						const secondary = new Instance("Folder");
						secondary.Name = convertEntry.secondary;
						secondary.Parent = stats.WaitForChild("Skills") as Folder;
					}
					tool.Destroy();
				} else {
					// Clone refined tool into backpack
					const newTool = convertEntry.tool.Clone();
					newTool.Parent = player.WaitForChild("Backpack") as Backpack;
					tool.Destroy();
				}
			}
		});

		// Fuel countdown loop
		let countdown = false;
		amtLeftVal.GetPropertyChangedSignal("Value").Connect(() => {
			if (timerPart) {
				timerPart.SurfaceGui.TextLabel.Text = tostring(amtLeftVal.Value);
			}

			if (amtLeftVal.Value > 0) {
				neonPart.Color = Color3.fromRGB(213, 115, 61);
				smokeParticle.ParticleEmitter.Enabled = true;
				flameAudio.Playing = true;

				if (!countdown) {
					countdown = true;
					task.spawn(() => {
						task.wait(20);
						amtLeftVal.Value = 0;
						countdown = false;
					});
				}
			} else {
				neonPart.Color = Color3.fromRGB(0, 0, 0);
				smokeParticle.ParticleEmitter.Enabled = false;
				flameAudio.Playing = false;
			}
		});
	}

	// -------------------------------------------------------------------------
	// Craft station setup
	// -------------------------------------------------------------------------

	private setupCraftStation(craftPart: BasePart, _village: Folder) {
		const itemName = craftPart.Name;
		const recipeInfo = RECIPES[itemName];
		if (!recipeInfo) return;

		// Resolve itemInfo from the EconomyManager Items module
		const itemsFolder = game
			.GetService("ServerScriptService")
			.WaitForChild("PlayerInteraction")
			.WaitForChild("Economy")
			.WaitForChild("EconomyManager")
			.WaitForChild("Items") as Folder;
		const itemModule = itemsFolder.FindFirstChild(itemName) as ModuleScript | undefined;
		if (!itemModule) return;

		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const itemInfo = require(itemModule) as {
			AmountAllowed: number;
			Type: string;
			Tool: Tool;
			SkillNeeded?: string;
		};

		const mineHandler = game
			.GetService("ServerScriptService")
			.WaitForChild("PlayerInteraction")
			.WaitForChild("MineHandler") as Folder & { ShopTemplate: BasePart };

		const buyPlate = (mineHandler.WaitForChild("ShopTemplate") as BasePart).Clone() as BasePart & {
			Head: BasePart & {
				ClickDetector: ClickDetector;
				["Fail / Error SFX"]: Sound;
				["Cha Ching"]: Sound;
			};
		};

		const head = buyPlate.WaitForChild("Head") as typeof buyPlate.Head;
		head.CFrame = craftPart.CFrame;

		// Build display name from recipe
		let defaultName = `${itemName}:`;
		let int = 0;
		for (const [ingredientName, amt] of pairs(recipeInfo)) {
			defaultName += ` ${tostring(amt)} ${ingredientName}`;
			if (int !== 0) defaultName += ",";
			int += 1;
		}
		buyPlate.Name = defaultName;

		const trueColor = head.Color;
		buyPlate.Parent = craftPart.Parent;
		craftPart.Destroy();

		let clickable = true;
		const updateName = () => {
			head.Color = trueColor;
			buyPlate.Name = defaultName;
			clickable = true;
		};

		head.ClickDetector.MouseClick.Connect((player) => {
			if (!clickable) return;
			clickable = false;

			const stats = (
				ServerStorage.WaitForChild("PlayerData") as Folder
			).FindFirstChild(player.Name) as (Folder & { Skills: Folder }) | undefined;

			// --- Check ingredients ---
			let hasIngredients = true;
			for (const [ingredientName, amtNeeded] of pairs(recipeInfo)) {
				let has = 0;
				for (const v of (player.WaitForChild("Backpack") as Backpack).GetChildren()) {
					if (v.Name === ingredientName) has += 1;
				}
				if (has < amtNeeded) hasIngredients = false;
			}

			if (!hasIngredients) {
				head["Fail / Error SFX"].Playing = true;
				head.BrickColor = new BrickColor("Really red");
				buyPlate.Name = "Insufficient Ingredients";
				task.wait(1);
				updateName();
				return;
			}

			// --- Pouch / carry limit ---
			let amountCarrying = 0;
			let amountMax = 20;
			let amountAll = 0;

			const skills = stats?.WaitForChild("Skills") as Folder | undefined;
			if (skills) {
				if (skills.FindFirstChild("Pouch Upgrade 1")) amountMax += 15;
				if (skills.FindFirstChild("Pouch Upgrade 2")) amountMax += 10;
				if (skills.FindFirstChild("Pouch Upgrade 3")) amountMax += 20;
				if (skills.FindFirstChild("Pouch Upgrade 4")) amountMax += 10;
			}

			const backpack = player.WaitForChild("Backpack") as Backpack;
			const character = player.Character;

			for (const v of backpack.GetChildren()) {
				if (v.Name === itemName) amountCarrying += 1;
			}
			if (character) {
				for (const v of character.GetChildren()) {
					if (v.Name === itemName) amountCarrying += 1;
				}
			}

			const canCraft =
				amountCarrying < itemInfo.AmountAllowed ||
				itemInfo.Type === "Throwable" ||
				(itemInfo.Type === "Pouch" && skills && !skills.FindFirstChild(itemInfo.Tool.Name));

			if (canCraft) {
				if (itemInfo.Type !== "Throwable" && itemInfo.Type !== "Pouch") {
					// Check skill prerequisite
					if (
						itemInfo.SkillNeeded !== undefined &&
						skills &&
						!skills.FindFirstChild(itemInfo.SkillNeeded)
					) {
						head["Fail / Error SFX"].Playing = true;
						head.BrickColor = new BrickColor("Really red");
						buyPlate.Name = `You need to have learned ${itemInfo.SkillNeeded} to buy this!`;
						task.wait(1);
						updateName();
						return;
					}
					const item = itemInfo.Tool.Clone();
					item.Parent = backpack;
				} else if (itemInfo.Type === "Throwable") {
					let adding: (Tool & { Amount: IntValue }) | undefined;

					for (const v of backpack.GetChildren()) {
						const t = v as Tool & { Amount: IntValue };
						if (t.Name === itemName && t.FindFirstChild("Amount") && t.Amount.Value < amountMax) {
							adding = t;
						}
						if (v.FindFirstChild("Amount")) {
							amountAll += (v as Tool & { Amount: IntValue }).Amount.Value;
						}
					}
					if (character) {
						for (const v of character.GetChildren()) {
							const t = v as Tool & { Amount: IntValue };
							if (t.Name === itemName && t.FindFirstChild("Amount") && t.Amount.Value < amountMax) {
								adding = t;
							}
							if (v.FindFirstChild("Amount")) {
								amountAll += (t as Tool & { Amount: IntValue }).Amount.Value;
							}
						}
					}

					if (amountAll > amountMax) {
						head["Fail / Error SFX"].Playing = true;
						head.BrickColor = new BrickColor("Really red");
						buyPlate.Name = "Not enough pouch space left!";
						task.wait(1);
						updateName();
						return;
					}

					if (!adding) {
						if (amountCarrying < itemInfo.AmountAllowed) {
							const item = itemInfo.Tool.Clone();
							item.Parent = backpack;
						}
					} else {
						adding.Amount.Value = math.clamp(adding.Amount.Value + 5, 0, amountMax);
					}
				}
			} else {
				head["Fail / Error SFX"].Playing = true;
				head.BrickColor = new BrickColor("Really red");
				buyPlate.Name = `Only ${tostring(itemInfo.AmountAllowed)} allowed!`;
				task.wait(1);
				updateName();
				return;
			}

			// --- Consume ingredients ---
			for (const [ingredientName, amtNeeded] of pairs(recipeInfo)) {
				for (let i = 1; i <= amtNeeded; i++) {
					const toolToDelete = backpack.FindFirstChild(ingredientName);
					if (toolToDelete) toolToDelete.Destroy();
				}
			}

			head["Cha Ching"].Playing = true;
			head.BrickColor = new BrickColor("Bright green");
			buyPlate.Name = "Bought";
			task.wait(1);
			updateName();
		});
	}
}
