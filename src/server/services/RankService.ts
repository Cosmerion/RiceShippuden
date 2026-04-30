import { Service, OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";
import { DataService } from "./DataService";

@Service()
export class RankService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		Players.PlayerAdded.Connect((player) => {
			task.spawn(() => {
				const profile = this.dataService.waitForProfile(player);
				if (!profile) return;
				const data = profile.Data;

				// Ensure HandsignExperience is correct for rank
				if (data.HandsignExperience !== 4000) {
					data.HandsignExperience = 4000;
				}

				// Ensure Jounin rank minimum
				if (data.Rank < 24) {
					data.Rank = 24;
					data.Title = "Jounin";
					data.LastRankUp = os.time();
					data.Experience = 3000;
					data.HandsignExperience = 4000;

					const needed = 24 - data.SpentSkillPoints;
					data.SkillPoints += needed;
					data.SpentSkillPoints = data.Rank;

					if (!data.Skills.includes("Clone")) data.Skills.push("Clone");
					if (!data.Skills.includes("Transformation")) data.Skills.push("Transformation");
				}

				// Cap EXP for high-rank players
				if (data.Rank >= 24 && data.Experience < 3100) {
					data.Experience = 3100;
				}

				// Reveal elements
				if (!data.Element1Known) data.Element1Known = true;
				if (!data.Element2Known) data.Element2Known = true;
			});
		});
	}
}
