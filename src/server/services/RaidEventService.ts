import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// ── Constants ────────────────────────────────────────────────────────────────

const CAPTURE_MAX = 100;
const GLOBAL_WIN_TOTAL = 150;
const ROUND_TIME = 1800; // seconds

// ── Loot tables ──────────────────────────────────────────────────────────────

const FALLBACK_TOOLS: ReadonlyArray<string> = ["Katana", "Flak"];

interface ToolDrop {
    toolName: string;
    chance: number; // cumulative roll out of 100
}

const TOOL_DROPS: ReadonlyArray<ToolDrop> = [
    { toolName: "Common Scroll", chance: 5 },
    { toolName: "Rare Scroll", chance: 2 },
];

// ── Service ───────────────────────────────────────────────────────────────────

@Service()
export class RaidEventService implements OnStart {
    // Village name → accumulated global capture progress
    private globalVillageProgress = new Map<string, number>();

    // Village name → whether it has fully captured at least one point
    private capturedVillages = new Map<string, boolean>();

    private eventEnded = false;

    constructor(private dataService: DataService) {}

    onStart() {
        // Listen for remote-triggered starts (e.g. admin commands)
        const remotes = ReplicatedStorage.WaitForChild("Remotes") as Folder;
        (remotes.WaitForChild("StartRaid") as RemoteEvent).OnServerEvent.Connect(() =>
            this.startRaid(),
        );
        (remotes.WaitForChild("StartCapturePoint") as RemoteEvent).OnServerEvent.Connect(() =>
            this.startCapturePoint(),
        );

        // Listen for BoolValue flag changes
        const raidActive = ReplicatedStorage.WaitForChild("RaidEventActive") as BoolValue;
        raidActive.Changed.Connect(() => {
            if (raidActive.Value && !this.eventEnded) this.startRaid();
        });

        const captureActive = ReplicatedStorage.WaitForChild("PointCaptureActive") as BoolValue;
        captureActive.Changed.Connect(() => {
            if (captureActive.Value && !this.eventEnded) this.startCapturePoint();
        });

        // Global round countdown timer
        task.spawn(() => this.runRoundTimer());
    }

    // ── Village helpers ───────────────────────────────────────────────────────

    /** Read the village from the player's DataService profile. */
    private getVillage(player: Player): string | undefined {
        const profile = this.dataService.getProfile(player);
        if (!profile) return undefined;
        const village = profile.Data.Village;
        return village !== "" ? village : undefined;
    }

    // ── Tool helpers ──────────────────────────────────────────────────────────

    private hasTool(player: Player, toolName: string): boolean {
        const containers: Array<Instance | undefined> = [
            player.FindFirstChild("Backpack") as Backpack | undefined,
            player.Character,
            player.FindFirstChild("StarterGear") as StarterGear | undefined,
        ];
        for (const container of containers) {
            if (container?.FindFirstChild(toolName)) return true;
        }
        return false;
    }

    private getTool(name: string): Tool | undefined {
        const tools = ServerStorage.FindFirstChild("Tools") as Folder | undefined;
        if (!tools) return undefined;
        const direct = tools.FindFirstChild(name) as Tool | undefined;
        if (direct) return direct;
        const equippables = tools.FindFirstChild("Equippables") as Folder | undefined;
        return equippables?.FindFirstChild(name) as Tool | undefined;
    }

    private getRandomToolName(): string {
        const roll = math.random(1, 100);
        let cumulative = 0;
        for (const drop of (TOOL_DROPS as unknown as string[])) {
            cumulative += drop.chance;
            if (roll <= cumulative) return drop.toolName;
        }
        return FALLBACK_TOOLS[math.random(0, FALLBACK_TOOLS.size() - 1)];
    }

    // ── Rewards ───────────────────────────────────────────────────────────────

    private rewardVillage(village: string): void {
        for (const player of Players.GetPlayers()) {
            if (this.getVillage(player) !== village) continue;

            // Award experience via DataService profile
            const profile = this.dataService.getProfile(player);
            if (profile) {
                const exp = math.random(150, 300);
                profile.Data.Experience = math.clamp(profile.Data.Experience + exp, 0, 2000);
            }

            // Award a random tool if the player does not already have it
            const toolName = this.getRandomToolName();
            if (!this.hasTool(player, toolName)) {
                const tool = this.getTool(toolName);
                if (tool) {
                    const backpack = player.FindFirstChild("Backpack") as Backpack | undefined;
                    if (backpack) tool.Clone().Parent = backpack;
                }
            }
        }
    }

    // ── UI sync ───────────────────────────────────────────────────────────────

    private updateClients(): void {
        const updateUIRemote = ReplicatedStorage.WaitForChild("UpdateCaptureUI") as RemoteEvent;
        for (const [village, value] of (this.globalVillageProgress as unknown as Array<[unknown, unknown]>)) {
            updateUIRemote.FireAllClients("VILLAGE_PROGRESS", village, math.floor(value));
        }
    }

    // ── Capture-point logic ───────────────────────────────────────────────────

    private spawnCapturePoint(part: BasePart, index: number): void {
        const eventTemplate = ServerStorage.WaitForChild("Louispoo Event") as Model;
        const updateUIRemote = ReplicatedStorage.WaitForChild("UpdateCaptureUI") as RemoteEvent;

        const event = eventTemplate.Clone() as Model;
        event.Name = `CapturePoint_${index}`;
        event.SetPrimaryPartCFrame(part.CFrame);

        const activeEvents = Workspace.WaitForChild("ActiveEvents") as Folder;
        event.Parent = activeEvents;

        const zone = event.WaitForChild("LouispooZone") as BasePart;
        const eventMarker = zone.WaitForChild("EventMarker") as Model;
        const marker = eventMarker.WaitForChild("Marker") as BillboardGui;
        const playerNameLabel = marker.WaitForChild("Capturing") as TextLabel;

        const playersInZone = new Map<Player, boolean>();
        const playerProgress = new Map<Player, number>();
        // Tracks the last capture-point name each player fully captured
        const lastCapturedPoint = new Map<Player, string>();

        zone.Touched.Connect((hit) => {
            const player = Players.GetPlayerFromCharacter(hit.Parent);
            if (player && this.getVillage(player)) {
                playersInZone.set(player, true);
            }
        });

        zone.TouchEnded.Connect((hit) => {
            const player = Players.GetPlayerFromCharacter(hit.Parent);
            if (player) playersInZone.delete(player);
        });

        task.spawn(() => {
            while (!this.eventEnded) {
                task.wait(0.5);

                // Collect valid players currently in the zone
                const validPlayers: Player[] = [];
                for (const [player] of (playersInZone as unknown as Array<[unknown, unknown]>)) {
                    if (this.getVillage(player)) validPlayers.push(player);
                }

                if (validPlayers.size() === 1) {
                    const player = validPlayers[0];
                    const village = this.getVillage(player)!;

                    // Player already owns this point — skip further capture
                    if (lastCapturedPoint.get(player) === event.Name) {
                        playerNameLabel.Text = `${village} - Already Captured`;
                        continue;
                    }

                    const prevProgress = playerProgress.get(player) ?? 0;
                    const newProgress = math.min(prevProgress + 0.29, CAPTURE_MAX);
                    playerProgress.set(player, newProgress);

                    const prevGlobal = this.globalVillageProgress.get(village) ?? 0;
                    this.globalVillageProgress.set(village, prevGlobal + 0.29);

                    playerNameLabel.Text = `${village} - ${math.floor(newProgress)}%`;
                    this.updateClients();

                    if (newProgress >= CAPTURE_MAX && !this.capturedVillages.get(village)) {
                        playerNameLabel.Text = `[${village}] captured!`;
                        this.capturedVillages.set(village, true);
                        lastCapturedPoint.set(player, event.Name);

                        const globalProgress = this.globalVillageProgress.get(village) ?? 0;
                        if (globalProgress >= GLOBAL_WIN_TOTAL) {
                            this.eventEnded = true;
                            updateUIRemote.FireAllClients("WINNER", village);
                            this.rewardVillage(village);
                        }
                    }
                } else if (validPlayers.size() > 1) {
                    playerNameLabel.Text = "Multiple players - paused";
                } else {
                    playerNameLabel.Text = "Not Capturing - 0%";
                }
            }
        });
    }

    // ── Event starters ────────────────────────────────────────────────────────

    private startRaid(): void {
        const messageRemote = ReplicatedStorage.WaitForChild("MessageText") as RemoteEvent;

        // Give every current player the Raid Event GUI
        for (const player of Players.GetPlayers()) {
            // TODO: Replace ServerStorage.RaidEvent GUI clone with a proper
            // client-side controller or UI service when one is available.
            const gui = (ServerStorage.WaitForChild("RaidEvent") as ScreenGui).Clone();
            gui.Parent = player.FindFirstChild("PlayerGui") as PlayerGui;
            (gui as ScreenGui).Enabled = true;
            messageRemote.FireClient(player, "A Raid has started.", 2, true);
        }

        // Also hand it to players who join mid-raid
        Players.PlayerAdded.Connect((player) => {
            const gui = (ServerStorage.WaitForChild("RaidEvent") as ScreenGui).Clone();
            gui.Parent = player.WaitForChild("PlayerGui") as PlayerGui;
            (gui as ScreenGui).Enabled = true;
            messageRemote.FireClient(player, "A Raid has started.", 2, true);
        });

        const spawnParts: BasePart[] = [
            (Workspace.WaitForChild("Missions") as Folder)
                .WaitForChild("Raid")
                .WaitForChild("LouispooSpawnEvent1") as BasePart,
            (Workspace.WaitForChild("Missions") as Folder)
                .WaitForChild("Raid")
                .WaitForChild("LouispooSpawnEvent2") as BasePart,
            (Workspace.WaitForChild("Missions") as Folder)
                .WaitForChild("Raid")
                .WaitForChild("LouispooSpawnEvent3") as BasePart,
        ];

        for (let i = 0; i < spawnParts.size(); i++) {
            this.spawnCapturePoint(spawnParts[i], i + 1);
        }
    }

    private startCapturePoint(): void {
        const messageRemote = ReplicatedStorage.WaitForChild("MessageText") as RemoteEvent;

        for (const player of Players.GetPlayers()) {
            messageRemote.FireClient(player, "A Point Capture event has started", 2, true);
        }

        const pointSpawn: BasePart[] = [
            (Workspace.WaitForChild("Missions") as Folder)
                .WaitForChild("PointCapture")
                .WaitForChild("Spawn") as BasePart,
        ];

        for (let i = 0; i < pointSpawn.size(); i++) {
            this.spawnCapturePoint(pointSpawn[i], i + 1);
        }
    }

    // ── Round timer ───────────────────────────────────────────────────────────

    private runRoundTimer(): void {
        const updateUIRemote = ReplicatedStorage.WaitForChild("UpdateCaptureUI") as RemoteEvent;

        for (let timeLeft = ROUND_TIME; timeLeft >= 0; timeLeft--) {
            if (this.eventEnded) return;
            updateUIRemote.FireAllClients("TIMER", timeLeft);
            task.wait(1);
        }

        updateUIRemote.FireAllClients("TIMEUP");
    }
}
