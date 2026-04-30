import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, Workspace } from "@rbxts/services";

const SPAWN_TIME = 600;       // seconds between scroll spawn attempts
const REQUIRED_PLAYERS = 1;  // minimum players for scroll to spawn

@Service()
export class ScrollSpawnService implements OnStart {
	onStart() {
		const spawnsFolder = Workspace.WaitForChild("Random_Scrollspawns") as Folder;
		const jutsuTools = ServerStorage.WaitForChild("JutsuTools") as Folder;
		const notifyRemote = (ReplicatedStorage.WaitForChild("Events") as Folder)
			.WaitForChild("Notify") as RemoteEvent;

		const s1 = jutsuTools.WaitForChild("Common Scrolll") as Tool;
		const s2 = jutsuTools.WaitForChild("Uncommon Scrolll") as Tool;
		const s3 = jutsuTools.WaitForChild("Rare Scrolll") as Tool;

		const spawns = spawnsFolder.GetChildren() as BasePart[];

		const startEvent = () => {
			const spawnPoint = spawns[math.random(0, spawns.size() - 1)];

			// Stream around spawn for all players
			task.spawn(() => {
				for (const player of Players.GetPlayers()) {
					player.RequestStreamAroundAsync(spawnPoint.Position);
				}
			});

			// Pick rarity: 1/3 common, 1/25 uncommon, 1/50 rare, else nothing
			let scroll: Tool | undefined;
			const r = math.random(1, 50);
			if (r <= 1) {
				scroll = s3.Clone();
			} else if (r <= 2) {
				scroll = s2.Clone();
			} else if (r <= 17) {
				scroll = s1.Clone();
			}
			if (!scroll) return;

			task.delay(400, () => { if (scroll!.IsDescendantOf(game)) scroll!.Destroy(); });

			notifyRemote.FireAllClients(`${scroll.Name} HAS SPAWNED`, "Title");
			scroll.Parent = spawnPoint;

			const handle = scroll.FindFirstChild("Handle") as BasePart | undefined;
			if (handle) handle.CFrame = spawnPoint.CFrame.mul(new CFrame(0, 1, 0));
		};

		task.spawn(() => {
			while (true) {
				task.wait(SPAWN_TIME);
				if (Players.GetPlayers().size() >= REQUIRED_PLAYERS) {
					startEvent();
				}
				task.wait(0.1);
			}
		});
	}
}
