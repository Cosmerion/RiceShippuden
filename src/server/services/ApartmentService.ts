import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, RunService, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

const APARTMENT_PRICE = 5;
const KITCHEN_INTERACT_RADIUS = 10;

@Service()
export class ApartmentService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		this.setupMakeFoodRemote();
		this.setupPublicKitchens();
		this.setupApartments();
	}

	// -------------------------------------------------------------------------
	// Food crafting remote
	// -------------------------------------------------------------------------

	private setupMakeFoodRemote() {
		const remotes = ReplicatedStorage.WaitForChild("Remotes") as Folder;
		const makeFoodRemote = remotes.WaitForChild("MakeFood") as RemoteEvent;

		makeFoodRemote.OnServerEvent.Connect((player, foodname) => {
			if (typeOf(foodname) !== "string") return;

			const recipes = ReplicatedStorage.WaitForChild("Recipes") as Folder;
			const recipe = recipes.FindFirstChild(foodname as string);
			if (!recipe) return;

			const recipeInfo = require(recipe as ModuleScript) as {
				Ingredients: Record<string, number>;
				Tool: Tool;
			};

			const requiredIngredients = recipeInfo.Ingredients;
			const toolToGive = recipeInfo.Tool;

			if (!requiredIngredients || !toolToGive) return;

			// Check the player has all required ingredients
			let hasIngredients = true;
			for (const [ingredientName, amtNeeded] of pairs(requiredIngredients)) {
				let has = 0;
				for (const v of (player.FindFirstChildOfClass("Backpack") as Backpack).GetChildren()) {
					if (v.Name === ingredientName) has += 1;
				}
				if (has < amtNeeded) hasIngredients = false;
				print(ingredientName, has, amtNeeded);
			}

			if (!hasIngredients) return;

			// Consume the ingredients
			for (const [ingredientName, count] of pairs(requiredIngredients)) {
				for (let i = 1; i <= count; i++) {
					const toolToDelete = (player.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild(ingredientName);
					if (toolToDelete) {
						toolToDelete.Destroy();
					} else {
						return;
					}
				}
			}

			// Give the crafted tool
			const toolClone = toolToGive.Clone();
			toolClone.Parent = player.FindFirstChildOfClass("Backpack") as Backpack;
		});
	}

	// -------------------------------------------------------------------------
	// Kitchen setup (shared between public kitchens and apartments)
	// -------------------------------------------------------------------------

	private setupKitchen(kitchen: Model, owner?: ObjectValue) {
		const kitchenGuiTemplate = ReplicatedStorage.FindFirstChild("KitchenGui") as ScreenGui | undefined;

		let clickDetector = kitchen.FindFirstChildOfClass("ClickDetector");
		if (!clickDetector) {
			clickDetector = new Instance("ClickDetector");
			clickDetector.Parent = kitchen;
		}

		clickDetector.MouseClick.Connect((player) => {
			if (owner) {
				if (player !== owner.Value) return;
			}

			if (player.FindFirstChildOfClass("PlayerGui")?.FindFirstChild("KitchenGui")) return;

			const char = player.Character;
			if (!char) return;

			const hrt = char.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
			if (!hrt) return;

			const primaryPart = kitchen.PrimaryPart;
			if (!primaryPart) return;

			if (hrt.Position.sub(primaryPart.Position).Magnitude >= KITCHEN_INTERACT_RADIUS) return;

			if (!kitchenGuiTemplate) {
				return;
			}

			const gui = kitchenGuiTemplate.Clone();
			gui.Parent = player.FindFirstChildOfClass("PlayerGui");

			// Close the GUI when the player walks away
			task.spawn(() => {
				while (true) {
					task.wait();
					if (!gui.Parent || !char.Parent || !player.Parent || !hrt.Parent) break;
					const dist = hrt.Position.sub(primaryPart.Position).Magnitude;
					if (dist >= KITCHEN_INTERACT_RADIUS) {
						gui.Destroy();
						break;
					}
				}
			});
		});
	}

	// -------------------------------------------------------------------------
	// Public kitchens
	// -------------------------------------------------------------------------

	private setupPublicKitchens() {
		const publicKitchens = Workspace.WaitForChild("PublicKitchens") as Folder;
		for (const kitchen of publicKitchens.GetChildren()) {
			this.setupKitchen(kitchen as Model);
		}
	}

	// -------------------------------------------------------------------------
	// Apartments
	// -------------------------------------------------------------------------

	private setupApartments() {

		const apartmentsFolder = Workspace.WaitForChild("Apartments") as Folder;
		const economyVillages = (
			ReplicatedStorage.WaitForChild("EconomyInfo") as Folder
		).WaitForChild("Villages") as Folder;

		for (const village of apartmentsFolder.GetChildren()) {
			const villageFolder = economyVillages.WaitForChild(village.Name, 60) as Folder | undefined;
			if (!villageFolder) continue;

			const villageShopTax = villageFolder.WaitForChild("ShopTax", 60) as IntValue | undefined;
			if (!villageShopTax) continue;

			for (const apt of village.GetChildren()) {
				const aptModel = apt as Model;

				// Track ownership at the apartment level
				const currentOwner = new Instance("ObjectValue");
				currentOwner.Name = "Owner";
				currentOwner.Parent = aptModel;
				currentOwner.Value = undefined!;

				const price = APARTMENT_PRICE;

				this.setupApartmentBoundary(aptModel, currentOwner);
				this.setupApartmentBed(aptModel, currentOwner);
				this.setupApartmentBuyButton(aptModel, currentOwner, village.Name, price, villageShopTax);
				this.setupApartmentFbbButton(aptModel, currentOwner);
				this.setupApartmentKitchen(aptModel, currentOwner);
			}
		}
	}

	// -------------------------------------------------------------------------
	// Apartment sub-systems
	// -------------------------------------------------------------------------

	/** Ejects non-owners that touch interior areas. */
	private setupApartmentBoundary(apt: Model, currentOwner: ObjectValue) {
		const areas = apt.FindFirstChild("Areas") as Folder | undefined;
		if (!areas) return;

		const outside = areas.FindFirstChild("Outside") as BasePart | undefined;
		if (!outside) return;

		for (const v of areas.GetChildren()) {
			if (!v.IsA("BasePart")) continue;
			if (v.Name === "Outside") continue;

			v.Touched.Connect((hit) => {
				const char = hit.Parent as Model | undefined;
				if (!char?.FindFirstChild("HumanoidRootPart")) return;

				const player = Players.GetPlayerFromCharacter(char);
				let canEnter = false;
				if (player) canEnter = player === currentOwner.Value;

				if (!canEnter) {
					// TODO: replace with the Flamework-equivalent of Create:Create("TPSafe", ...) once Create is ported
					const hrt = char.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
					if (hrt) hrt.CFrame = new CFrame(outside.Position);
				}
			});
		}
	}

	/** Sleeping mechanic on the apartment bed. */
	private setupApartmentBed(apt: Model, currentOwner: ObjectValue) {
		const bed = apt.FindFirstChild("Bed") as Model | undefined;
		if (!bed) return;

		let clickDetector = bed.FindFirstChildOfClass("ClickDetector");
		if (!clickDetector) {
			clickDetector = new Instance("ClickDetector");
			clickDetector.Parent = bed;
		}

		const sleepingEffectsTemplate = ReplicatedStorage.FindFirstChild("SleepingEffects") as Part | undefined;

		clickDetector.MouseClick.Connect((player) => {
			if (!player.Character) return;
			if (player !== currentOwner.Value) return;

			const character = player.Character;
			const effects = character.FindFirstChild("Effects") as Folder | undefined;
			if (!effects || effects.FindFirstChild("Combat")) return;

			// Toggle off if already sleeping
			if (effects.FindFirstChild("Sleeping")) {
				effects.FindFirstChild("Sleeping")!.Destroy();
				return;
			}

			const sleepStuff: Instance[] = [];

			// Load and play sleeping animation
			const humanoid = character.FindFirstChildOfClass("Humanoid")!;
			const anims = character.FindFirstChild("Anims") as Folder | undefined;
			const sleepingAnim = anims?.FindFirstChild("Sleeping") as Animation | undefined;
			let sleepAnim: AnimationTrack | undefined;
			if (sleepingAnim) {
				sleepAnim = humanoid.LoadAnimation(sleepingAnim);
				sleepAnim.Play();
			}

			// State values
			const sleepingVal = new Instance("Folder");
			sleepingVal.Name = "Sleeping";
			sleepingVal.Parent = effects;
			sleepStuff.push(sleepingVal);

			const stunned = new Instance("Folder");
			stunned.Name = "Stunned";
			stunned.Parent = effects;
			sleepStuff.push(stunned);

			const speed = new Instance("IntValue");
			speed.Value = -999999999;
			speed.Name = "Speed";
			speed.Parent = effects;
			sleepStuff.push(speed);

			const jump = new Instance("IntValue");
			jump.Value = -999999999;
			jump.Name = "Jump";
			jump.Parent = effects;
			sleepStuff.push(jump);

			const iframeVal = new Instance("Folder");
			iframeVal.Name = "IFrame";
			iframeVal.Parent = effects;
			sleepStuff.push(iframeVal);

			// Position character on bed
			const hrt = character.FindFirstChild("HumanoidRootPart") as BasePart;
			const bedPrimary = bed.PrimaryPart!;
			const cfSet = bedPrimary.CFrame.mul(
				new CFrame(0, bedPrimary.Size.Y / 2 + hrt.Size.Y / 2, 0),
			);
			hrt.CFrame = cfSet;
			hrt.Anchored = true;
			humanoid.AutoRotate = false;

			// Floating sleeping-effects part (music + particles)
			let effPart: Part | undefined;
			let heartbeatConn: RBXScriptConnection | undefined;

			if (sleepingEffectsTemplate) {
				effPart = sleepingEffectsTemplate.Clone() as Part;
				effPart.Parent = character.FindFirstChild("Head") as BasePart;
				(effPart.FindFirstChild("music") as Sound | undefined)?.Play();

				heartbeatConn = RunService.Heartbeat.Connect(() => {
					if (effPart && effPart.Parent) {
						const head = character.FindFirstChild("Head") as BasePart | undefined;
						if (head) {
							effPart.CFrame = new CFrame(head.CFrame.Position.add(new Vector3(0, 0.5, 0)));
						}
					}
				});
				sleepStuff.push(effPart);
			} else {
			}

			// Wait until the Sleeping folder is removed (woken up externally or by re-click)
			while (sleepingVal.Parent !== undefined) {
				task.wait();
			}

			// Cleanup
			for (const v of sleepStuff) {
				print(v);
				v.Destroy();
			}
			heartbeatConn?.Disconnect();
			sleepAnim?.Stop();
			hrt.Anchored = false;
			humanoid.AutoRotate = true;
		});
	}

	/** Purchase terminal NPC on the apartment. */
	private setupApartmentBuyButton(
		apt: Model,
		currentOwner: ObjectValue,
		villageName: string,
		price: number,
		villageShopTax: IntValue,
	) {
		const buyButton = apt.FindFirstChild("BuyButton") as Model | undefined;
		if (!buyButton) return;

		let clickDetector = buyButton.FindFirstChildOfClass("ClickDetector");
		if (!clickDetector) {
			clickDetector = new Instance("ClickDetector");
			clickDetector.Parent = buyButton;
		}

		const soundsFolder = ReplicatedStorage.FindFirstChild("ApartmentSounds") as Folder | undefined;
		if (soundsFolder) {
			const head = buyButton.FindFirstChild("Head") as BasePart | undefined;
			if (head) {
				for (const sound of soundsFolder.GetChildren()) {
					sound.Clone().Parent = head;
				}
			}
		}

		const head = buyButton.FindFirstChild("Head") as BasePart | undefined;
		const humanoidDisplay = (buyButton.FindFirstChildOfClass("Humanoid") as Humanoid | undefined);

		const updateName = () => {
			if (!currentOwner.Value) {
				if (head) head.Color = Color3.fromRGB(31, 128, 29);
				if (humanoidDisplay) {
					humanoidDisplay.DisplayName =
						`Apartment | $${price} (+$${math.floor(price * (villageShopTax.Value / 100))})`;
				}
			} else {
				if (humanoidDisplay) humanoidDisplay.DisplayName = "[OUT OF STOCK]";
				if (head) head.Color = Color3.fromRGB(252, 38, 27);
			}
		};

		const checkCanBuy = (player: Player): boolean => {
			const profile = this.dataService.getProfile(player);
			if (!profile) return false;

			const realPrice = math.floor(price + price * (villageShopTax.Value / 100));

			if (profile.Data.Village !== villageName && villageName !== "Rogue") {
				if (humanoidDisplay) humanoidDisplay.DisplayName = "This village does not sell to you.";
				if (head) {
					(head.FindFirstChild("Error") as Sound | undefined)?.Play();
					head.BrickColor = new BrickColor("Really red");
				}
				return false;
			} else if (profile.Data.Currency < realPrice) {
				if (humanoidDisplay) humanoidDisplay.DisplayName = "Not enough cash!";
				if (head) {
					(head.FindFirstChild("Error") as Sound | undefined)?.Play();
					head.BrickColor = new BrickColor("Really red");
				}
				return false;
			} else if (currentOwner.Value) {
				return false;
			} else {
				if (humanoidDisplay) humanoidDisplay.DisplayName = "Bought!";
				if (head) {
					head.BrickColor = new BrickColor("Really red");
					(head.FindFirstChild("Bought") as Sound | undefined)?.Play();
				}
				return true;
			}
		};

		villageShopTax.GetPropertyChangedSignal("Value").Connect(() => updateName());

		let clickable = true;
		clickDetector.MouseClick.Connect((player) => {
			if (!clickable) return;
			clickable = false;

			const profile = this.dataService.getProfile(player);
			const realPrice = math.floor(price + price * (villageShopTax.Value / 100));

			if (checkCanBuy(player) && profile) {
				profile.Data.Currency -= realPrice;
				currentOwner.Value = player;
			}

			task.wait(1);
			clickable = true;
			updateName();
		});

		updateName();
	}

	/** Debug free-buy button (fbb) — sets owner without payment check. */
	private setupApartmentFbbButton(apt: Model, currentOwner: ObjectValue) {
		const fbb = apt.FindFirstChild("fbb") as Model | undefined;
		if (!fbb) return;

		let clickDetector = fbb.FindFirstChildOfClass("ClickDetector");
		if (!clickDetector) {
			clickDetector = new Instance("ClickDetector");
			clickDetector.Parent = fbb;
		}

		clickDetector.MouseClick.Connect((player) => {
			if (currentOwner.Value) return;
			currentOwner.Value = player;
		});
	}

	/** Kitchen inside the apartment (owner-locked). */
	private setupApartmentKitchen(apt: Model, currentOwner: ObjectValue) {
		const kitchen = apt.FindFirstChild("Kitchen") as Model | undefined;
		if (!kitchen) return;
		this.setupKitchen(kitchen, currentOwner);
	}
}
