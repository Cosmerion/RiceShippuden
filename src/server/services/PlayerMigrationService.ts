import { Service, OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";
import { DataService } from "./DataService";

/**
 * One-time migration fixes applied on player join.
 * - GiveEXP: sets Experience to 3100 for rank >= 24 players who haven't had it set yet
 * - GiveRanks: ensures all players are at least Rank 24 (Jounin) with correct skill points
 */
@Service()
export class PlayerMigrationService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		Players.PlayerAdded.Connect((player) => {
			const profile = this.dataService.getProfile(player);
			if (!profile) return;

			const data = profile.Data;

			// GiveEXP migration: set experience floor for high-rank players
			if (data.Rank >= 24 && !data.HasSetExpThingy) {
				data.HasSetExpThingy = true;
				data.Experience = 3100;
			}

			// GiveRanks migration: ensure minimum Jounin rank
			if (data.HandsignExperience !== 4000) {
				data.HandsignExperience = 4000;
			}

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

			if (!data.Element1Known) data.Element1Known = true;
			if (!data.Element2Known) data.Element2Known = true;
		});
	}
}
