import { Service, OnStart } from "@flamework/core";
import { Players, TweenService, Workspace } from "@rbxts/services";

// NOTE: The original script also had a WebhookService call (Discord webhook) that was
// commented out; it is omitted here entirely.

const SPAWN_TIME = 1500;       // seconds between scroll spawn attempts
const REQUIRED_PLAYERS = 1;   // minimum players online for the event to start

@Service()
export class ScrollEventService implements OnStart {
    onStart() {
        const spawnFolder = Workspace.WaitForChild("ScrollEvent") as Folder;
        const spawnsFolder = Workspace.WaitForChild("ScrollEventSpawns") as Folder;

        const spawns = spawnsFolder.GetChildren() as BasePart[];

        const startEvent = () => {
            const spawnPoint = spawns[math.random(0, spawns.size() - 1)] as BasePart;

            // Stream around the spawn point for every player
            task.spawn(() => {
                for (const player of Players.GetPlayers()) {
                    player.RequestStreamAroundAsync(spawnPoint.Position);
                }
            });

            // Clone the EventScroll model from the script's child
            // TODO: In the original this was `script.EventScroll:Clone()` — a model child of
            // the server script. Replace the line below with the correct ServerStorage lookup
            // if the model has been moved there, e.g.:
            //   const template = ServerStorage.WaitForChild("EventScroll") as Model;
            const template = spawnFolder.WaitForChild("EventScroll") as BasePart;
            const scroll = template.Clone() as BasePart;
            scroll.Parent = spawnFolder;
            scroll.CFrame = spawnPoint.CFrame.mul(new CFrame(0, 300, 0));

            TweenService.Create(scroll, new TweenInfo(5), { CFrame: spawnPoint.CFrame }).Play();
            task.wait(5);

            // Play the ambient scroll sound placed directly in Workspace
            (Workspace.FindFirstChild("EventScroll") as Sound | undefined)?.Play();
        };

        task.spawn(() => {
            while (true) {
                task.wait(SPAWN_TIME);

                // Wait until any previous EventScroll has been removed
                while (spawnFolder.FindFirstChild("EventScroll") !== undefined) {
                    task.wait(0.1);
                }

                const playerCount = Players.GetPlayers().size();
                if (playerCount >= REQUIRED_PLAYERS) {
                    startEvent();
                }

                task.wait(0.1);
            }
        });
    }
}
