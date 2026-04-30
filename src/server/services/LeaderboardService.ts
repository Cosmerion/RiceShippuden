import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage } from "@rbxts/services";
import { DataService } from "./DataService";

@Service()
export class LeaderboardService implements OnStart {
	constructor(private dataService: DataService) {}

	private leaderboardRemote = ReplicatedStorage.WaitForChild("Remotes")
		.WaitForChild("LeaderboardHandler") as RemoteEvent;

	private getDisplayName(player: Player): string {
		// TODO: replace with shared.GetName equivalent
		return player.DisplayName;
	}

	onStart() {
		Players.PlayerAdded.Connect((player) => {
			const character = player.Character ?? player.CharacterAdded.Wait()[0];
			task.wait(5); // original wait(1+4)

			const profile = this.dataService.getProfile(player);
			if (!profile) return;

			const data = profile.Data;

			this.leaderboardRemote.FireAllClients(
				"Add",
				player.Name,
				data.Village,
				data.Clan,
				this.getDisplayName(player),
				data.Title,
			);

			const onUpdate = () => {
				const updated = this.dataService.getProfile(player);
				if (!updated) return;
				const d = updated.Data;
				this.leaderboardRemote.FireAllClients(
					"Update",
					player.Name,
					d.Village,
					d.Clan,
					this.getDisplayName(player),
					d.Title,
					player.FindFirstChild("OnDuty"),
				);
			};

			// Re-fire on stat changes — profile data is in-memory so we watch the player attributes
			// TODO: hook into DataService change events when available; for now fire on character respawn
			player.ChildAdded.Connect((ch) => {
				if (ch.Name === "OnDuty") onUpdate();
			});
			player.ChildRemoved.Connect((ch) => {
				if (ch.Name === "OnDuty") onUpdate();
			});

			// Send existing players to the joining player
			for (const other of Players.GetPlayers()) {
				if (other === player) continue;
				const otherProfile = this.dataService.getProfile(other);
				if (!otherProfile) continue;
				const d = otherProfile.Data;
				this.leaderboardRemote.FireClient(
					player,
					"Add",
					other.Name,
					d.Village,
					d.Clan,
					this.getDisplayName(other),
					d.Title,
					other.FindFirstChild("OnDuty"),
				);
			}
		});

		Players.PlayerRemoving.Connect((player) => {
			this.leaderboardRemote.FireAllClients("Delete", player.Name);
		});
	}
}
