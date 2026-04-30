import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, Workspace } from "@rbxts/services";

@Service()
export class PingService implements OnStart {
	private parties = (ReplicatedStorage.WaitForChild("PartySystem") as Folder)
		.WaitForChild("Parties") as Folder;
	private pingRemote = ReplicatedStorage.WaitForChild("pingremote") as RemoteEvent;

	private getPlayerDisplayName(player: Player): string {
		// TODO: replace with shared.GetName equivalent
		return player.DisplayName;
	}

	private findParty(player: Player): Folder | undefined {
		for (const party of this.parties.GetChildren()) {
			if ((party.FindFirstChild("Members") as Folder | undefined)?.FindFirstChild(player.Name)) {
				return party as Folder;
			}
		}
		return undefined;
	}

	onStart() {
		this.pingRemote.OnServerEvent.Connect((player, mousePosition, pingValue) => {
			const party = this.findParty(player);
			if (!party) return;

			const part = new Instance("Part");
			part.Name = `${player.Name}pingpart`;
			part.Transparency = 1;
			part.CanCollide = false;
			part.CanTouch = false;
			part.Anchored = true;
			part.Position = mousePosition as Vector3;
			part.Parent = Workspace;
			task.delay(1, () => part.IsDescendantOf(game) && part.Destroy());

			const members = (party.FindFirstChild("Members") as Folder).GetChildren();
			for (const member of members) {
				const plr = Players.FindFirstChild(member.Name) as Player | undefined;
				if (!plr || !plr.Character) continue;
				plr.RequestStreamAroundAsync(part.Position);
				this.pingRemote.FireClient(
					plr,
					[part.Position, pingValue, player.Name, this.getPlayerDisplayName(player)]
				);
				task.wait();
			}
		});
	}
}
