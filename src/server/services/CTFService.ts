import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

const EVENT_NAME = "CTF";
const ARTIFACT_CHANCE = 20000;
const RARE_CHANCE = 1000;

@Service()
export class CTFService implements OnStart {
    private playerCount = 0;
    private playersEntered: Player[] = [];
    private finished = false;
    private cancelCount = 0;

    constructor(private dataService: DataService) {}

    onStart() {
        const automatedEvents = Workspace.WaitForChild("Automated Events") as BindableFunction;

        automatedEvents.OnInvoke = (type: unknown, players: unknown) => {
            if (type !== EVENT_NAME) return;

            this.playersEntered = [];
            this.playerCount = 0;
            this.finished = false;

            const ctfFolder = (Workspace.WaitForChild("Automated Events") as Folder)
                .WaitForChild("CTF") as Folder;

            const active = ctfFolder.FindFirstChild("Active");
            if (active) active.Destroy();

            this.setup(players as Player[]);
        };
    }

    private setup(players: Player[]): void {
        for (const player of players) {
            task.spawn(() => {
                const profile = this.dataService.getProfile(player);
                if (!profile || !player) return;

                const village = profile.Data.Village;
                if (!village || !player.Character) return;

                const ctfFolder = (Workspace.WaitForChild("Automated Events") as Folder)
                    .WaitForChild("CTF") as Folder;

                if (!ctfFolder.FindFirstChild(village)) return;

                const returned = (
                    ReplicatedStorage.WaitForChild("Remotes")
                        .WaitForChild("AutomatedEvent") as RemoteFunction
                ).InvokeClient(player);

                if (!returned) return;

                this.playersEntered.push(player);
                this.playerCount += 1;
            });
        }

        task.wait(11);
        if (this.playerCount < 2) return;

        // Verify at least two different villages are represented
        let villageA: string | false = false;
        let villageB: string | false = false;

        for (const player of players) {
            const profile = this.dataService.getProfile(player);
            if (!profile) continue;

            const vil = profile.Data.Village;
            if (!villageA) {
                villageA = vil;
            } else if (villageA && !villageB && vil !== villageA) {
                villageB = vil;
            }
        }

        if (villageA && villageB && villageA !== villageB) {
            // Place a CTF marker folder on each participating player's character
            for (const player of players) {
                if (player.Character) {
                    const marker = new Instance("Folder");
                    marker.Name = EVENT_NAME;
                    marker.Parent = player.Character;
                }
            }

            // Reset all village point counters
            const ctfFolder = (Workspace.WaitForChild("Automated Events") as Folder)
                .WaitForChild("CTF") as Folder;
            for (const points of (ctfFolder.WaitForChild("Points") as Folder).GetChildren()) {
                (points as IntValue).Value = 0;
            }

            this.begin();
        }
    }

    private begin(): void {
        const ctfFolder = (Workspace.WaitForChild("Automated Events") as Folder)
            .WaitForChild("CTF") as Folder;

        const indi = new Instance("Folder");
        indi.Name = "Active";
        indi.Parent = ctfFolder;

        // Teleport all entered players to their village spawns and restore health/chakra
        for (const player of this.playersEntered) {
            task.spawn(() => {
                const character = player.Character;
                if (!character) return;

                const humanoid = character.FindFirstChildOfClass("Humanoid");
                if (humanoid) humanoid.Health = humanoid.MaxHealth;

                const chakra = character
                    .FindFirstChild("Effects")
                    ?.FindFirstChild("Chakra") as NumberValue | undefined;
                if (chakra) chakra.Value = 9999999999999;

                const profile = this.dataService.getProfile(player);
                if (!profile) return;

                const village = profile.Data.Village;
                const villageSpawnFolder = ctfFolder.FindFirstChild(village) as Folder | undefined;
                if (!villageSpawnFolder) return;

                const spawns = villageSpawnFolder.GetChildren();
                if (spawns.size() === 0) return;

                const spawnPart = spawns[math.random(0, spawns.size() - 1)] as BasePart;

                task.spawn(() => {
                    player.RequestStreamAroundAsync(spawnPart.Position);
                    task.wait(0.5);
                    const rootPart = character.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
                    if (rootPart) rootPart.CFrame = spawnPart.CFrame;
                });

                const notify = ReplicatedStorage.WaitForChild("Events")
                    .WaitForChild("Notify") as RemoteEvent;
                notify.FireAllClients(player, "CAPTURE THE FLAG", "Title");
                notify.FireClient(
                    player,
                    "You and your team must capture the flag and bring it back to your village point 3 times in total",
                    "Description",
                );
            });
        }

        const flagSpawn = ctfFolder.WaitForChild("Flag_Spawn") as BasePart;
        const flagStorage = (
            ReplicatedStorage.WaitForChild("Storage") as Folder
        ).WaitForChild("Flag") as Model;
        const pointsFolder = ctfFolder.WaitForChild("Points") as Folder;
        const notify = ReplicatedStorage.WaitForChild("Events")
            .WaitForChild("Notify") as RemoteEvent;

        let activeFlag: Model | undefined;

        // Main game loop
        while (!this.finished) {
            task.wait(0.5);

            // Flag management: spawn or respawn if missing or too far from origin
            const existingFlag = flagSpawn.FindFirstChild("Flag") as Model | undefined;
            const flagGone =
                !existingFlag ||
                (existingFlag &&
                    (
                        (existingFlag.FindFirstChild("Banner")
                            ?.FindFirstChild("Union") as BasePart | undefined)?.Position ??
                        flagSpawn.Position
                    ).sub(flagSpawn.Position).Magnitude > 1500);

            if (flagGone) {
                if (existingFlag) existingFlag.Destroy();

                task.wait(25);

                const flag = flagStorage.Clone();
                // Replicate workspace.Debris:Fire(Flag, 300) as a timed cleanup
                task.delay(300, () => {
                    if (flag.IsDescendantOf(game)) flag.Destroy();
                });
                flag.Parent = flagSpawn;
                flag.PivotTo(flagSpawn.CFrame);
                activeFlag = flag;
            }

            // Update scoreboard UI and check win/cancel conditions
            for (const pointsValue of pointsFolder.GetChildren()) {
                const pts = pointsValue as IntValue;
                const villageFolder = ctfFolder.FindFirstChild(pts.Name) as Folder | undefined;
                const dropOff = villageFolder
                    ?.FindFirstChild("Drop Off")
                    ?.FindFirstChild("Points") as BillboardGui | undefined;
                const label = dropOff?.FindFirstChild("TextLabel") as TextLabel | undefined;
                if (label) label.Text = `${pts.Value}/3`;

                // Count active participants still alive and in the event
                this.cancelCount = 0;
                for (const player of this.playersEntered) {
                    if (
                        player &&
                        Players.FindFirstChild(player.Name) &&
                        Workspace.FindFirstChild("Alive")
                            ?.FindFirstChild(player.Name)
                            ?.FindFirstChild(EVENT_NAME)
                    ) {
                        this.cancelCount += 1;
                    }
                }

                // No participants remain — cancel the event
                if (this.cancelCount <= 0) {
                    this.finished = true;
                    indi.Destroy();
                    if (activeFlag && activeFlag.IsDescendantOf(game)) activeFlag.Destroy();
                    break;
                }

                // A village has reached 3 captures — they win
                if (pts.Value >= 3) {
                    // Remove CTF marker from all surviving participants
                    for (const player of this.playersEntered) {
                        if (
                            player &&
                            Players.FindFirstChild(player.Name) &&
                            Workspace.FindFirstChild("Alive")
                                ?.FindFirstChild(player.Name)
                                ?.FindFirstChild(EVENT_NAME)
                        ) {
                            Workspace.FindFirstChild("Alive")
                                ?.FindFirstChild(player.Name)
                                ?.FindFirstChild(EVENT_NAME)
                                ?.Destroy();
                        }
                    }

                    this.finished = true;
                    this.rewards(pts.Name);
                    indi.Destroy();
                    break;
                }
            }
        }
    }

    private rewards(winningVillage: string): void {
        const notify = ReplicatedStorage.WaitForChild("Events")
            .WaitForChild("Notify") as RemoteEvent;

        notify.FireAllClients("CAPTURE THE FLAG", "Title");
        notify.FireAllClients(`THE VILLAGE: ${winningVillage} HAS WON`, "Description");

        // TODO: Replace ServerStorage artifact/trinket pool reads with a proper
        // loot registry service when one is available. For now we fall back to
        // ServerStorage models directly because DataService profiles store Skills
        // and Inventory as string[] (item name lists), not Folder hierarchies.
        const artifactLootPool = (
            ServerStorage.WaitForChild("Models")
                .WaitForChild("Artifact") as Folder
        ).GetChildren();
        const rareLootPool = (
            ServerStorage.WaitForChild("Models")
                .WaitForChild("RareTrinket") as Folder
        ).GetChildren();

        for (const player of this.playersEntered) {
            task.spawn(() => {
                const profile = this.dataService.getProfile(player);
                if (!profile) return;

                const village = profile.Data.Village;

                // Reset spawn position and reload character regardless of village
                // TODO: profile.Data.FirstTimeLoading equivalent — set respawn flag if added to PlayerData
                player.LoadCharacter();

                if (village === winningVillage) {
                    // Award experience scaled by rank and participant count
                    profile.Data.Experience +=
                        20 * profile.Data.Rank * (this.cancelCount / 2);

                    // Artifact loot roll
                    if (math.random(1, ARTIFACT_CHANCE) === 1 && artifactLootPool.size() > 0) {
                        const item = artifactLootPool[math.random(0, artifactLootPool.size() - 1)];
                        profile.Data.Skills.push(item.Name);
                    }

                    // Rare trinket loot roll
                    if (math.random(1, RARE_CHANCE) === 1 && rareLootPool.size() > 0) {
                        const item = rareLootPool[math.random(0, rareLootPool.size() - 1)];
                        profile.Data.Inventory.push(item.Name);
                    }
                }
            });
        }
    }
}
