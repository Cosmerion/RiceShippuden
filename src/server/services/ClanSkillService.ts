import { Service, OnStart } from "@flamework/core";
import { Players, ServerStorage } from "@rbxts/services";
import { DataService } from "./DataService";

const UNLOCK_RANKS = [2, 4, 8, 10, 12, 13, 14, 15];

@Service()
export class ClanSkillService implements OnStart {
	constructor(private dataService: DataService) {}

	private getClanSkillRoot(): Folder {
		return (ServerStorage.WaitForChild("JutsusScolls") as Folder)
			.WaitForChild("SkillTree") as Folder;
	}

	private getOrderedClanSkills(clanFolder: Folder): Instance[] {
		const items = clanFolder.GetChildren();
		items.sort((a, b) => {
			const ao = (a.FindFirstChild("Order") as IntValue | undefined)?.Value;
			const bo = (b.FindFirstChild("Order") as IntValue | undefined)?.Value;
			if (ao !== undefined && bo !== undefined) return ao < bo;
			if (ao !== undefined) return true;
			if (bo !== undefined) return false;
			return a.Name < b.Name;
		});
		return items;
	}

	private addSkill(skillsFolder: Folder, skillName: string): boolean {
		if (skillsFolder.FindFirstChild(skillName)) return false;

		const skillFolder = new Instance("Folder");
		skillFolder.Name = skillName;

		const bodyLinked = new Instance("BoolValue");
		bodyLinked.Name = "BodyLinked";
		bodyLinked.Value = false;
		bodyLinked.Parent = skillFolder;

		skillFolder.Parent = skillsFolder;
		return true;
	}

	applyClanUnlocks(player: Player): void {
		const profile = this.dataService.getProfile(player);
		if (!profile) return;

		const { Clan, Rank, Skills } = profile.Data;
		if (!Clan || Clan === "") return;

		const clanFolder = this.getClanSkillRoot().FindFirstChild(Clan) as Folder | undefined;
		if (!clanFolder) {
			warn(`[ClanSkillService] Missing clan folder: ${Clan}`);
			return;
		}

		const clanSkills = this.getOrderedClanSkills(clanFolder);

		for (let i = 0; i < UNLOCK_RANKS.size(); i++) {
			if (Rank >= UNLOCK_RANKS[i]) {
				const skillObj = clanSkills[i];
				if (skillObj && !Skills.includes(skillObj.Name)) {
					Skills.push(skillObj.Name);
				}
			}
		}
	}

	onStart() {
		Players.PlayerAdded.Connect((player) => {
			task.spawn(() => {
				this.dataService.waitForProfile(player);
				this.applyClanUnlocks(player);
			});
		});
	}
}
