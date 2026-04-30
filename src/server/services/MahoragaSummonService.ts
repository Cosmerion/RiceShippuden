import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, Workspace } from "@rbxts/services";

// Hardcoded player names for this mechanic (Megumi = summoner, Mahoraga = vessel)
const MEGUMI_NAME = "xshadowmarkerx";
const MAHORAGA_NAME = "c";

@Service()
export class MahoragaSummonService implements OnStart {
	private isPossessed = false;
	private connections = new Map<string, RBXScriptConnection>();

	onStart() {
		const spawnsFolder = (Workspace.WaitForChild("ShikigamiSpawn") as Folder)
			.WaitForChild("Spawns") as Folder;
		const remote = ReplicatedStorage.WaitForChild("MahoragaSummon") as RemoteEvent;

		const getRandomSpawn = () => {
			const spawns = spawnsFolder.GetChildren();
			return spawns[math.random(0, spawns.size() - 1)] as BasePart;
		};

		let selectedSpawn = getRandomSpawn();

		// Teleport Mahoraga vessel to a random spawn on character load
		Players.PlayerAdded.Connect((player) => {
			player.CharacterAdded.Connect((character) => {
				if (player.Name !== MAHORAGA_NAME) return;
				selectedSpawn = getRandomSpawn();
				if (!this.isPossessed) {
					character.PivotTo(selectedSpawn.CFrame);
				}
			});
		});

		// Handle Megumi triggering the possession toggle
		remote.OnServerEvent.Connect((player) => {
			if (Players.FindFirstChild(MEGUMI_NAME) === undefined) return;
			if (player.Name !== MEGUMI_NAME) return;

			const vesselPlayer = Players.FindFirstChild(MAHORAGA_NAME) as Player | undefined;
			if (!vesselPlayer) return;

			const sukunaPlayer = player;
			const vesselCharacter = vesselPlayer.Character ?? vesselPlayer.CharacterAdded.Wait()[0] as Model;
			const sukunaCharacter = sukunaPlayer.Character ?? sukunaPlayer.CharacterAdded.Wait()[0] as Model;

			if (this.isPossessed) {
				// End possession — disconnect all tracked connections
				for (const [, conn] of (this.connections as unknown as Array<[unknown, unknown]>)) conn.Disconnect();
				this.connections.clear();
				this.isPossessed = false;
			} else {
				// Start possession — teleport Sukuna into Vessel's position
				sukunaCharacter.PivotTo(vesselCharacter.GetPivot());

				this.connections.set("VesselReloaded", vesselPlayer.CharacterAdded.Connect(() => {
					remote.FireClient(vesselPlayer, sukunaPlayer);
				}));

				this.connections.set("SukunaDied", sukunaPlayer.CharacterRemoving.Connect((_char) => {
					// Last known position stored implicitly; client handles visuals
				}));

				this.connections.set("SukunaReloaded", sukunaPlayer.CharacterAdded.Connect(() => {
					remote.FireClient(vesselPlayer, sukunaPlayer);
				}));

				remote.FireClient(vesselPlayer, sukunaPlayer);
				this.isPossessed = true;
			}
		});
	}
}
