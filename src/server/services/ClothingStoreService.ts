import { Service, OnStart } from "@flamework/core";
import { ReplicatedStorage, ServerStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

interface ClothingSet {
	Shirts: Record<number, string>;
	Pants: Record<number, string>;
}

const VILLAGE_CLOTHING: Record<string, ClothingSet> = {
	Sand: {
		Shirts: { 1: "http://www.roblox.com/asset/?id=10540191378", 2: "http://www.roblox.com/asset/?id=8209099725", 3: "http://www.roblox.com/asset/?id=8230220963" },
		Pants:  { 1: "http://www.roblox.com/asset/?id=10540197260", 2: "http://www.roblox.com/asset/?id=8209108370", 3: "http://www.roblox.com/asset/?id=8209106138" },
	},
	Leaf: {
		Shirts: { 1: "http://www.roblox.com/asset/?id=15790589407", 2: "http://www.roblox.com/asset/?id=18805757892", 3: "http://www.roblox.com/asset/?id=8811281078" },
		Pants:  { 1: "http://www.roblox.com/asset/?id=15790569779", 2: "http://www.roblox.com/asset/?id=18805761897", 3: "http://www.roblox.com/asset/?id=8811264933" },
	},
	Whirlpool: {
		Shirts: { 1: "http://www.roblox.com/asset/?id=7525813988", 2: "http://www.roblox.com/asset/?id=7525806483", 3: "http://www.roblox.com/asset/?id=10524548200" },
		Pants:  { 1: "http://www.roblox.com/asset/?id=7525807472", 2: "http://www.roblox.com/asset/?id=7525807472", 3: "http://www.roblox.com/asset/?id=10524551227" },
	},
	Stone: {
		Shirts: { 1: "http://www.roblox.com/asset/?id=10782606991", 2: "http://www.roblox.com/asset/?id=7509242061", 3: "http://www.roblox.com/asset/?id=8120965547" },
		Pants:  { 1: "http://www.roblox.com/asset/?id=10782575767", 2: "http://www.roblox.com/asset/?id=7526171776", 3: "http://www.roblox.com/asset/?id=8120966486" },
	},
	Mist: {
		Shirts: { 1: "http://www.roblox.com/asset/?id=6682876165", 2: "http://www.roblox.com/asset/?id=8152278770", 3: "http://www.roblox.com/asset/?id=8152283854" },
		Pants:  { 1: "http://www.roblox.com/asset/?id=6682939824", 2: "http://www.roblox.com/asset/?id=8152282043", 3: "http://www.roblox.com/asset/?id=8152287246" },
	},
	Cloud: {
		Shirts: { 1: "http://www.roblox.com/asset/?id=10238985464", 2: "http://www.roblox.com/asset/?id=8169016157", 3: "http://www.roblox.com/asset/?id=8168598041" },
		Pants:  { 1: "http://www.roblox.com/asset/?id=10238993190", 2: "http://www.roblox.com/asset/?id=8169018861", 3: "http://www.roblox.com/asset/?id=8169035356" },
	},
	Snow: {
		Shirts: { 1: "http://www.roblox.com/asset/?id=9666430182", 2: "http://www.roblox.com/asset/?id=9666417782", 3: "http://www.roblox.com/asset/?id=10204570733" },
		Pants:  { 1: "http://www.roblox.com/asset/?id=9666435801", 2: "http://www.roblox.com/asset/?id=9666419496", 3: "http://www.roblox.com/asset/?id=10204574360" },
	},
	Waterfall: {
		Shirts: { 1: "http://www.roblox.com/asset/?id=10229937968", 2: "http://www.roblox.com/asset/?id=9996003415", 3: "http://www.roblox.com/asset/?id=10229935853" },
		Pants:  { 1: "http://www.roblox.com/asset/?id=10229947142", 2: "http://www.roblox.com/asset/?id=9996007123", 3: "http://www.roblox.com/asset/?id=10229945823" },
	},
};

@Service()
export class ClothingStoreService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		const clothingStore = Workspace.WaitForChild("ClothingStore") as Folder;
		// TODO: ClothingGUI needs to live in ReplicatedStorage — currently sourced from script children
		const clothingGuiTemplate = ReplicatedStorage.FindFirstChild("ClothingGUI") as ScreenGui | undefined;

		for (const shop of clothingStore.GetChildren()) {
			const shopOwner = shop.Name;
			const clothing = VILLAGE_CLOTHING[shopOwner];
			if (!clothing) continue;

			for (const stand of shop.GetChildren()) {
				if (!stand.Name.match("Stand")) continue;

				let isPaired = false;
				let clanSpecific: string | undefined;
				let cd = 600;

				const shirt = stand.FindFirstChild("Shirt") as Shirt | undefined;
				const pants = stand.FindFirstChild("Pants") as Pants | undefined;

				const randomizeOutfits = () => {
					isPaired = false;
					clanSpecific = undefined;
					if (!shirt || !pants) return;

					const x = math.random(1, 3);
					const unpaired1 = math.random(1, 3);
					const unpaired2 = math.random(1, 3);

					if (shopOwner === "Sand") {
						if (x >= 3) { isPaired = true; shirt.ShirtTemplate = clothing.Shirts[x]; pants.PantsTemplate = clothing.Pants[x]; }
						else { shirt.ShirtTemplate = clothing.Shirts[math.random(1, 3)]; pants.PantsTemplate = clothing.Pants[math.random(1, 3)]; }
					} else if (shopOwner === "Leaf") {
						shirt.ShirtTemplate = clothing.Shirts[math.random(1, 3)];
						pants.PantsTemplate = clothing.Pants[math.random(1, 3)];
					} else if (shopOwner === "Whirlpool") {
						if (x <= 2) { isPaired = true; shirt.ShirtTemplate = clothing.Shirts[x]; pants.PantsTemplate = clothing.Pants[x]; }
						else { shirt.ShirtTemplate = clothing.Shirts[x]; pants.PantsTemplate = clothing.Pants[3]; }
					} else if (shopOwner === "Stone" || shopOwner === "Mist") {
						isPaired = true; shirt.ShirtTemplate = clothing.Shirts[x]; pants.PantsTemplate = clothing.Pants[x];
					} else if (shopOwner === "Cloud") {
						isPaired = true; shirt.ShirtTemplate = clothing.Shirts[x]; pants.PantsTemplate = clothing.Pants[x];
					} else if (shopOwner === "Snow") {
						isPaired = true;
						if (x >= 3) clanSpecific = "Tenro";
						shirt.ShirtTemplate = clothing.Shirts[x]; pants.PantsTemplate = clothing.Pants[x];
					} else if (shopOwner === "Waterfall") {
						isPaired = true; shirt.ShirtTemplate = clothing.Shirts[x]; pants.PantsTemplate = clothing.Pants[x];
					}
				};

				const countdown = () => {
					task.spawn(() => {
						while (cd > 0) { task.wait(1); cd -= 1; }
						cd = 600;
						randomizeOutfits();
						countdown();
					});
				};
				countdown();
				randomizeOutfits();

				// Add click detectors to each part in the stand
				for (const part of stand.GetChildren()) {
					if (!part.IsA("BasePart")) continue;

					const click = new Instance("ClickDetector");
					click.MaxActivationDistance = 5;
					click.Parent = part;

					click.MouseClick.Connect((player) => {
						const profile = this.dataService.getProfile(player);
						if (!profile) return;

						const character = player.Character;
						if (!character) return;

						// Close existing GUI first
						player.FindFirstChildOfClass("PlayerGui")?.FindFirstChild("ClothingGUI")?.Destroy();

						if (!clothingGuiTemplate) return;
						const gui = clothingGuiTemplate.Clone();
						gui.Parent = player.FindFirstChildOfClass("PlayerGui");
						const frame = gui.FindFirstChild("Frame") as Frame;

						// Timer update loop
						task.spawn(() => {
							while (gui.IsDescendantOf(game)) {
								task.wait(0.1);
								const timer = frame?.FindFirstChild("Timer") as TextLabel | undefined;
								if (timer) timer.Text = `NEW DISPLAYS IN: ${cd}s`;
							}
						});

						let toBuy: "Shirt" | "Pants" | undefined;

						const economyInfo = (ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder | undefined)
							?.FindFirstChild("Villages")
							?.FindFirstChild(shopOwner) as Folder | undefined;
						const missionTax = (economyInfo?.FindFirstChild("MissionTax") as IntValue | undefined)?.Value ?? 0;
						const cost500Tax = 500 * (missionTax / 100);
						const cost1000Tax = 1000 * (missionTax / 100);

						const showError = (text: string) => {
							const err = frame?.FindFirstChild("ErrorText") as TextLabel | undefined;
							if (err) { err.Text = text; err.Visible = true; }
							// TODO: play error SFX from ServerStorage
							task.delay(1, () => { if (err) err.Visible = false; });
						};

						const showSuccess = () => {
							gui.Destroy();
							// TODO: play success SFX
						};

						(frame?.FindFirstChild("SelectShirt") as TextButton | undefined)?.MouseButton1Down.Connect(() => {
							toBuy = "Shirt";
							if (isPaired) {
								(frame?.FindFirstChild("Buy") as TextButton | undefined)!.Text = "Purchase Full Outfit - $1000";
							}
						});
						(frame?.FindFirstChild("SelectPants") as TextButton | undefined)?.MouseButton1Down.Connect(() => {
							toBuy = "Pants";
						});
						(frame?.FindFirstChild("Close") as TextButton | undefined)?.MouseButton1Down.Connect(() => gui.Destroy());

						(frame?.FindFirstChild("Buy") as TextButton | undefined)?.MouseButton1Down.Connect(() => {
							if (profile.Data.Currency < 500) { showError("ERROR: Not enough Ryo!"); return; }
							if (profile.Data.Village !== shopOwner) { showError("ERROR: Not your village!"); return; }
							if (clanSpecific && profile.Data.Clan !== clanSpecific) { showError(`ERROR: Have to be ${clanSpecific}`); return; }

							if (isPaired) {
								if (profile.Data.Currency < 1000) { showError("ERROR: Not enough Ryo!"); return; }
								profile.Data.Shirt = shirt?.ShirtTemplate ?? "";
								profile.Data.Pants = pants?.PantsTemplate ?? "";
								profile.Data.Currency -= 1000;
								if (economyInfo) {
									const bank = economyInfo.FindFirstChild("Bank") as IntValue | undefined;
									if (bank) bank.Value += cost1000Tax;
								}
								showSuccess();
							} else if (!toBuy) {
								showError("ERROR: Nothing selected!");
							} else {
								profile.Data.Currency -= 500;
								if (toBuy === "Shirt") profile.Data.Shirt = shirt?.ShirtTemplate ?? "";
								else profile.Data.Pants = pants?.PantsTemplate ?? "";
								if (economyInfo) {
									const bank = economyInfo.FindFirstChild("Bank") as IntValue | undefined;
									if (bank) bank.Value += cost500Tax;
								}
								showSuccess();
							}
						});
					});
				}
			}
		}
	}
}
