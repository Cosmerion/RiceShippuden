import { Service, OnStart } from "@flamework/core";
import { HttpService, Players, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// TODO: inject WebhookService when converted
const WEBHOOK_URL = "";

// In test place (PlaceId 12426780027) time is compressed for testing
const IS_TEST_PLACE = game.PlaceId === 12426780027;
const WEEK_TIME = IS_TEST_PLACE ? 60 : 604800;         // seconds before friendship breaks
const QUARTER_HALF_DAY = IS_TEST_PLACE ? 30 : 43200;  // seconds to become best friends

const MAX_RANGE = 50;

interface AssociationData {
	[key: string]: number | boolean;
}

@Service()
export class FriendshipService implements OnStart {
	constructor(private dataService: DataService) {}

	private createEntry(association: AssociationData, key: string | number) {
		const str1 = `ID1${key}`;
		const str2 = `ID2${key}`;
		association[str1] = (association[str1] as number | undefined ?? 0) + 1;
		association[str2] = tick();
	}

	private resetEntry(association: AssociationData, key: string | number) {
		delete association[`ID1${key}`];
		delete association[`ID2${key}`];
		delete association[`ID3${key}`];
	}

	private getAssociates(playerName: string): AssociationData | undefined {
		// TODO: migrate to profile.Data.Associates once added to PlayerData interface
		// Currently reads from ServerStorage.PlayerData legacy folder
		const dataFolder = game.GetService("ServerStorage")
			.FindFirstChild("PlayerData")
			?.FindFirstChild(playerName) as Folder | undefined;
		const associatesVal = dataFolder?.FindFirstChild("Associates") as StringValue | undefined;
		if (!associatesVal) return undefined;
		try {
			return HttpService.JSONDecode(associatesVal.Value) as AssociationData;
		} catch {
			return {};
		}
	}

	private saveAssociates(playerName: string, association: AssociationData) {
		const dataFolder = game.GetService("ServerStorage")
			.FindFirstChild("PlayerData")
			?.FindFirstChild(playerName) as Folder | undefined;
		const associatesVal = dataFolder?.FindFirstChild("Associates") as StringValue | undefined;
		if (associatesVal) {
			associatesVal.Value = HttpService.JSONEncode(association);
		}
	}

	onStart() {
		const alive = Workspace.WaitForChild("Alive") as Folder;

		while (true) {
			task.wait(1);

			task.spawn(() => {
				for (const single of alive.GetChildren()) {
					const dataFolder = game.GetService("ServerStorage")
						.FindFirstChild("PlayerData")
						?.FindFirstChild(single.Name) as Folder | undefined;

					const root = single.FindFirstChildOfClass("ForceField")
						? undefined
						: (single.FindFirstChild("HumanoidRootPart") as BasePart | undefined);

					const hasNpcTag = game.GetService("CollectionService").HasTag(dataFolder as Instance, "NPC");

					if (!dataFolder || !dataFolder.FindFirstChild("Associates") || !root || hasNpcTag) continue;

					const association = this.getAssociates(single.Name);
					if (!association) continue;

					// Check existing associations for decay / best friends
					for (const [key, stored] of pairs(association)) {
						const prefix = key.sub(1, 3);
						const id = tonumber(key.sub(4));
						if (!id) continue;

						let friendName: string | number = id;
						pcall(() => {
							const name = Players.GetNameFromUserIdAsync(id);
							if (name) friendName = name;
						});

						const plr = Players.FindFirstChild(single.Name) as Player | undefined;
						if (!plr) continue;

						if (plr.UserId === id) {
							association[key] = undefined as unknown as number;
							continue;
						}

						const effects = plr.Character?.FindFirstChild("Effects") as Folder | undefined;
						if (!effects?.FindFirstChild("InMission")) continue;
						if (!effects?.FindFirstChild("Combat")) continue;

						if (prefix === "ID2") {
							const lastMeeting = tick() - (stored as number);
							if (lastMeeting >= WEEK_TIME) {
								// TODO: webHook:Send — `${friendName} hasn't met ${single.Name} for a week...`
								print(`RESET! ${friendName} friendship with ${single.Name} expired`);
								this.resetEntry(association, id);
							}
						} else if (prefix === "ID1") {
							if (
								(stored as number) + 1 >= QUARTER_HALF_DAY &&
								!association[`ID3${id}`]
							) {
								association[`ID3${id}`] = true;
								// TODO: webHook:Send — `${friendName} has become best friends with ${single.Name}.`
								print(`${friendName} is now best friends with ${single.Name}`);
							}
						}
					}

					// Proximity check — accumulate time with nearby same-village players
					for (const other of alive.GetChildren()) {
						if (other.Name === single.Name) continue;

						const dataFolder2 = game.GetService("ServerStorage")
							.FindFirstChild("PlayerData")
							?.FindFirstChild(other.Name) as Folder | undefined;

						const eRoot = other.FindFirstChildOfClass("ForceField")
							? undefined
							: (other.FindFirstChild("HumanoidRootPart") as BasePart | undefined);

						if (!eRoot) continue;
						const inRange = eRoot.Position.sub(root.Position).Magnitude < MAX_RANGE;
						if (!inRange) continue;

						const otherPlr = Players.FindFirstChild(other.Name) as Player | undefined;
						const userId = otherPlr?.UserId;
						if (!userId) continue;

						const vil = dataFolder.FindFirstChild("Village") as StringValue | undefined;
						const vil2 = dataFolder2?.FindFirstChild("Village") as StringValue | undefined;
						if (!vil || !vil2) continue;

						const inVillage = vil2.Value === vil.Value;
						if (!inVillage || !dataFolder2?.FindFirstChild("Associates")) continue;

						this.createEntry(association, userId);
					}

					this.saveAssociates(single.Name, association);
				}
			});
		}
	}
}
