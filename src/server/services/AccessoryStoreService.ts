import { Service, OnStart } from "@flamework/core";
import { ReplicatedStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// Village-specific accessory names. Any name NOT in this set is a "Normal" (Test) accessory.
const VILLAGE_ACCESSORIES = new Set<string>([
	"Cloth Sash",
	"Sand Vest",
	"Uzushio Cloak",
	"Strawhat",
	"Taki Cloak",
	"Fishnet",
	"Scarf",
	"Stone Jinbaori",
	"Beanie",
	"Feather Earrings",
	"Prayer Beads",
	"Snow Cape",
	"Full-Face Bandages",
	"Half-Face Bandages",
	"Hide Leg-Warmers",
	"Hide Wrist-Warmers",
	"Mist Strap",
	"Striped Leg-Warmers",
	"Striped Wrist-Warmers",
	"Frog Pouch",
	"Harness",
	"Leather Gloves",
	"Cloud Belt",
	"Cloud Breather",
	"Gauntlets",
]);

@Service()
export class AccessoryStoreService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		// TODO: move "Fail / Error SFX" and "Bought" sounds to ReplicatedStorage
		// TODO: move Accessory models out of script children into ReplicatedStorage if not already

		const assetsFolder = ReplicatedStorage.FindFirstChild("Assets") as Folder;
		const accessoriesFolder = assetsFolder.WaitForChild("Accessories") as Folder;
		const accessoryWeldsFolder = assetsFolder.WaitForChild("AccessoryWelds") as Folder;
		const normalAccessories = (
			accessoriesFolder.WaitForChild("Test") as Folder
		).GetChildren() as BasePart[];

		// One preview model and colour selection are tracked per-player so
		// concurrent shoppers don't clobber each other's state.
		const playerAccessoryModel = new Map<Player, BasePart | undefined>();
		const playerColorSelected = new Map<Player, Color3 | undefined>();

		const accessoryStore = Workspace.WaitForChild("AccessoryStore") as Folder;

		for (const descendant of accessoryStore.GetDescendants()) {
			if (!descendant.IsA("BasePart")) continue;
			if (descendant.Parent === undefined) continue;
			if ((descendant.Parent as Instance).Name !== "Display") continue;

			const displayPart = descendant as BasePart;

			// --- Rotating display countdown ---
			let cd = 600;

			const randomizeAccessories = () => {
				const existing = displayPart.FindFirstChild("AccessoryOnDisplay");
				if (existing) existing.Destroy();

				const newDisplay = new Instance("StringValue");
				newDisplay.Name = "AccessoryOnDisplay";
				newDisplay.Value = normalAccessories[math.random(0, normalAccessories.size() - 1)].Name;
				newDisplay.Parent = displayPart;
			};

			const countdown = () => {
				task.spawn(() => {
					while (cd > 0) {
						task.wait(1);
						cd -= 1;
					}
					cd = 600;
					randomizeAccessories();
					countdown();
				});
			};
			countdown();
			randomizeAccessories();

			// Only add one ClickDetector per display part
			if (displayPart.FindFirstChild("ClickDetector") !== undefined) continue;

			// The shop owner is the grandparent's name  (Display -> [stand] -> [ShopOwner folder])
			const shopOwner = (displayPart.Parent as Instance).Parent
				? ((displayPart.Parent as Instance).Parent as Instance).Name
				: "";

			const clickDetector = new Instance("ClickDetector");
			clickDetector.Name = "removeme";
			clickDetector.Parent = displayPart;

			clickDetector.MouseClick.Connect((player: Player) => {
				const character = player.Character;
				if (!character) return;

				const playerGui = player.FindFirstChildOfClass("PlayerGui");
				if (!playerGui) return;

				const profile = this.dataService.getProfile(player);
				if (!profile) return;

				// Village gate — only the owning village's shinobi may shop here
				if (profile.Data.Village !== shopOwner) return;

				const shopGuiRoot = playerGui.FindFirstChild("Shop") as ScreenGui | undefined;
				if (!shopGuiRoot) return;

				const accessoryShopFrame = shopGuiRoot.FindFirstChild("Accessory") as Frame | undefined;
				if (!accessoryShopFrame) return;

				const accessoryOnDisplay = displayPart.FindFirstChild("AccessoryOnDisplay") as StringValue | undefined;
				if (!accessoryOnDisplay) return;

				// Toggle — clicking again closes the shop
				if (accessoryShopFrame.Visible === true) {
					const currentModel = playerAccessoryModel.get(player);
					if (currentModel !== undefined) {
						currentModel.Destroy();
						playerAccessoryModel.set(player, undefined);
					}
					accessoryShopFrame.Visible = false;
					return;
				}

				// --- SFX helpers ---
				// TODO: move "Fail / Error SFX" and "Bought" sounds to ReplicatedStorage and
				//       load them from there instead of sourcing from script children.
				const playError = (_text: string) => {
					// TODO: clone error SFX from ReplicatedStorage and parent to character.Head
					// const s = ReplicatedStorage.FindFirstChild("FailErrorSFX") as Sound;
					// const clone = s.Clone(); clone.Parent = character.Head; clone.Play();
					// task.delay(1, () => clone.Destroy());
				};

				const playSuccess = () => {
					// TODO: clone "Bought" SFX from ReplicatedStorage and parent to character.Head
					// const s = ReplicatedStorage.FindFirstChild("Bought") as Sound;
					// const clone = s.Clone(); clone.Parent = character.Head; clone.Play();
					// task.delay(1, () => clone.Destroy());
				};

				// --- Success: persist data and close shop ---
				const onSuccess = () => {
					playSuccess();
					accessoryShopFrame.Visible = false;

					const accessories = profile.Data.Accessories as unknown as string[];
					const currentModel = playerAccessoryModel.get(player);
					if (!currentModel) return;

					const accessoryColor = tostring(currentModel.Color);
					const statsFolder = currentModel.WaitForChild("Stats") as Folder;
					const basePos = (statsFolder.WaitForChild("BasePos") as StringValue).Value;

					if (!accessories.includes(accessoryOnDisplay.Value)) {
						accessories.push(accessoryOnDisplay.Value);
					}
					(profile.Data as unknown as { Accessories: string[] }).Accessories = accessories;

					const accessoryColors = profile.Data.AccessoryColors as unknown as string[];
					if (!accessoryColors.includes(accessoryColor)) {
						accessoryColors.push(accessoryColor);
					}
					(profile.Data as unknown as { AccessoryColors: string[] }).AccessoryColors = accessoryColors;

					playerAccessoryModel.set(player, undefined);
				};

				// --- Weld helper for multi-part accessories (Uzushio Cloak) ---
				const weldUzushioCloak = (model: BasePart) => {
					const torsoWeld = (
						accessoryWeldsFolder.WaitForChild(accessoryOnDisplay.Value) as Folder
					).WaitForChild("Torso") as Weld;
					const torsoWeldClone = torsoWeld.Clone();
					torsoWeldClone.Part0 = model;
					torsoWeldClone.Part1 = character.FindFirstChild("Torso") as BasePart;
					torsoWeldClone.Parent = model;

					const raWeld = (
						accessoryWeldsFolder.WaitForChild(accessoryOnDisplay.Value) as Folder
					).WaitForChild("Right Arm") as Weld;
					const raWeldClone = raWeld.Clone();
					raWeldClone.Part0 = model.WaitForChild("Right Arm") as BasePart;
					raWeldClone.Part1 = character.FindFirstChild("Right Arm") as BasePart;
					raWeldClone.Parent = model.WaitForChild("Right Arm") as BasePart;

					const laWeld = (
						accessoryWeldsFolder.WaitForChild(accessoryOnDisplay.Value) as Folder
					).WaitForChild("Left Arm") as Weld;
					const laWeldClone = laWeld.Clone();
					laWeldClone.Part0 = model.WaitForChild("Left Arm") as BasePart;
					laWeldClone.Part1 = character.FindFirstChild("Left Arm") as BasePart;
					laWeldClone.Parent = model.WaitForChild("Left Arm") as BasePart;
				};

				// --- Standard single-part weld ---
				const weldStandard = (model: BasePart) => {
					const statsFolder = model.WaitForChild("Stats") as Folder;
					const basePos = (statsFolder.WaitForChild("BasePos") as StringValue).Value;
					const weldTemplate = (
						accessoryWeldsFolder.WaitForChild(accessoryOnDisplay.Value) as Folder
					).WaitForChild(basePos) as Weld;
					const weldClone = weldTemplate.Clone();
					weldClone.Part0 = model;
					weldClone.Part1 = character.FindFirstChild(basePos) as BasePart;
					weldClone.Parent = model;
				};

				// --- Shared colour / purchase panel wiring ---
				const wirePurchaseButton = (model: BasePart) => {
					const economyInfo = (
						(
							(ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder | undefined)
								?.FindFirstChild("Villages") as Folder | undefined
						)?.FindFirstChild(shopOwner) as Folder | undefined
					);
					const missionTax =
						(economyInfo?.FindFirstChild("MissionTax") as IntValue | undefined)?.Value ?? 0;

					const statsFolder = model.WaitForChild("Stats") as Folder;
					const cost = (statsFolder.WaitForChild("Cost") as IntValue).Value;
					const tax = cost * (missionTax / 100);

					const colorsFrame = accessoryShopFrame.FindFirstChild("Colors") as Frame | undefined;
					const purchaseButton = colorsFrame?.FindFirstChild("Purchase") as TextButton | undefined;
					if (purchaseButton) {
						purchaseButton.Text = `PURCHASE - ${cost}`;
						purchaseButton.MouseButton1Down.Connect(() => {
							const currentModel = playerAccessoryModel.get(player);
							if (currentModel === undefined) return;

							if (profile.Data.Currency < cost) {
								playError("ERROR: Not enough Ryo!");
							} else {
								profile.Data.Currency -= cost;
								if (economyInfo) {
									const bank = economyInfo.FindFirstChild("Bank") as IntValue | undefined;
									if (bank) bank.Value += tax;
								}
								onSuccess();
							}
						});
					}
				};

				// --- Colour picker wiring (only when CanChangeColor is true) ---
				const wireColorPicker = (model: BasePart) => {
					const colorsFrame = accessoryShopFrame.FindFirstChild("Colors") as Frame | undefined;
					const colorFolder = colorsFrame?.FindFirstChild("ColorFolder") as Frame | undefined;
					const previewButton = colorsFrame?.FindFirstChild("Preview") as TextButton | undefined;

					if (colorFolder) {
						for (const button of colorFolder.GetDescendants()) {
							if (button.IsA("TextButton")) {
								button.MouseButton1Down.Connect(() => {
									playerColorSelected.set(player, button.BackgroundColor3);
								});
							}
						}
					}

					if (previewButton) {
						previewButton.MouseButton1Down.Connect(() => {
							const chosenColor = playerColorSelected.get(player);
							if (chosenColor === undefined) return;
							for (const part of model.GetDescendants()) {
								if (
									part.IsA("BasePart") ||
									(part.IsA("MeshPart") && (part as MeshPart).Color === model.Color)
								) {
									(part as BasePart).Color = chosenColor;
								}
							}
							model.Color = chosenColor;
						});
					}
				};

				// --- Spawn the preview model on the character ---
				const spawnPreviewModel = (sourceFolder: Folder): BasePart => {
					const model = (
						sourceFolder.WaitForChild(accessoryOnDisplay.Value) as BasePart
					).Clone();
					model.Anchored = false;
					model.CanCollide = false;
					model.CanTouch = false;
					model.CanQuery = false;
					model.Massless = true;
					model.Parent = character;
					return model;
				};

				// ----------------------------------------------------------------
				// Branch: village-specific accessory vs normal (Test) accessory
				// ----------------------------------------------------------------
				const itemLabel = accessoryShopFrame.FindFirstChild("Item") as TextLabel | undefined;

				if (VILLAGE_ACCESSORIES.has(accessoryOnDisplay.Value)) {
					// Village Accessories — sourced from the village subfolder
					if (itemLabel) itemLabel.Text = string.upper(accessoryOnDisplay.Value);

					const villageFolder = accessoriesFolder.WaitForChild(
						profile.Data.Village,
					) as Folder;
					const model = spawnPreviewModel(villageFolder);
					playerAccessoryModel.set(player, model);

					if (accessoryOnDisplay.Value === "Uzushio Cloak") {
						weldUzushioCloak(model);
					} else {
						weldStandard(model);
					}

					wirePurchaseButton(model);

					const statsFolder = model.WaitForChild("Stats") as Folder;
					const canChangeColor = (
						statsFolder.WaitForChild("CanChangeColor") as BoolValue
					).Value;
					if (canChangeColor) {
						wireColorPicker(model);
					}
				} else {
					// Normal Accessories — sourced from the Test subfolder
					if (itemLabel) itemLabel.Text = string.upper(accessoryOnDisplay.Value);

					const testFolder = accessoriesFolder.WaitForChild("Test") as Folder;
					const model = spawnPreviewModel(testFolder);
					playerAccessoryModel.set(player, model);

					weldStandard(model);
					wirePurchaseButton(model);

					const statsFolder = model.WaitForChild("Stats") as Folder;
					const canChangeColor = (
						statsFolder.WaitForChild("CanChangeColor") as BoolValue
					).Value;
					if (canChangeColor) {
						wireColorPicker(model);
					}
					// Note: purchase button is always wired for normal accessories regardless of
					// CanChangeColor (mirrors the original Luau else-branch that also connected it).
				}

				accessoryShopFrame.Visible = true;
			});
		}
	}
}
