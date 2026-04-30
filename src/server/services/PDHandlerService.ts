import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, TeleportService, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Default time (seconds) between automated PD checks on a normal server. */
const DEFAULT_WAIT_TIME = 3000;

/** Duration (seconds) of a PD event when running on a dedicated PD server. */
const DEFAULT_LENGTH = 600;

/** Place ID that players are sent to when a non-PD server ends the event. */
const LOBBY_PLACE_ID = 139659725668044;

/** Minimum total skill points (SkillPoints + SpentSkillPoints) required to
 *  qualify for a PD teleport. */
const MIN_RANK_FOR_PD = 10;

/** Seconds to wait after giving rewards before reloading characters. */
const POST_REWARD_WAIT = 20;

/** Seconds to wait after spawning participant-collection before teleporting. */
const COLLECTION_WAIT = 25;

/** Whitelist of usernames that can remotely toggle the PD value. */
const ADMIN_WHITELIST: ReadonlyArray<string> = [
    "divineglorybound",
    "Wetroxx2002",
    "akjfgha",
    "louispoo",
    "adam10825f",
    "joketry3",
];

// ---------------------------------------------------------------------------
// Instance helpers (resolved lazily inside onStart to avoid race conditions)
// ---------------------------------------------------------------------------

function getPlayerData(playerName: string): Instance | undefined {
    return ServerStorage.FindFirstChild("PlayerData")
        ?.FindFirstChild(playerName) as Instance | undefined;
}

function getPdValue(): BoolValue {
    return game
        .GetService("ServerScriptService")
        .WaitForChild("PDStuff")
        .WaitForChild("PD") as BoolValue;
}

function getNotifyEvent(eventName: string): RemoteEvent | undefined {
    return ReplicatedStorage
        .FindFirstChild("Events")
        ?.FindFirstChild(eventName) as RemoteEvent | undefined;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class PDHandlerService implements OnStart {
    private playersIngame = 0;
    private waitTime = DEFAULT_WAIT_TIME;
    private isPdServer = false;
    private readonly participants: Player[] = [];

    constructor(private readonly dataService: DataService) {}

    onStart(): void {
        // Player count tracking
        Players.PlayerAdded.Connect((player) => this.onPlayerAdded(player));
        Players.PlayerRemoving.Connect(() => this.updatePlayerCount());

        // Admin remote to manually toggle PD
        const pdHandlerRemote = ReplicatedStorage.WaitForChild(
            "PDHANDLEREMOTE",
        ) as RemoteEvent;
        pdHandlerRemote.OnServerEvent.Connect((player, val) => {
            if (ADMIN_WHITELIST.includes(player.Name) && typeIs(val, "boolean")) {
                getPdValue().Value = val;
            }
        });

        // Automated PD loop
        task.spawn(() => this.runAutomatedLoop());
    }

    // -------------------------------------------------------------------------
    // Player join – data validation, PD-server detection, player count
    // -------------------------------------------------------------------------

    private onPlayerAdded(player: Player): void {
        // PD server detection via TeleportData
        const teleportData = player.GetJoinData().TeleportData as
            | { TeleportInfo?: { Type: string } }
            | undefined;

        if (teleportData?.TeleportInfo?.Type === "PD") {
            this.isPdServer = true;
            if (!getPdValue().Value) {
                this.togglePD(true);
                task.delay(DEFAULT_LENGTH, () => this.togglePD(false));
            }
        }

        // Validate player data loaded; kick if missing
        const data = ServerStorage
            .FindFirstChild("PlayerData")
            ?.WaitForChild(player.Name, 30) as Instance | undefined;

        if (!data) {
            this.updatePlayerCount();
            player.Kick("Your data had an issue loading please rejoin");
            return;
        }

        this.updatePlayerCount();
    }

    // -------------------------------------------------------------------------
    // Player count helper
    // -------------------------------------------------------------------------

    private updatePlayerCount(): void {
        this.playersIngame = Players.GetPlayers().size();
    }

    // -------------------------------------------------------------------------
    // Automated PD cycle
    // -------------------------------------------------------------------------

    private runAutomatedLoop(): void {
        while (true) {
            if (!this.isPdServer) {
                this.updatePD();
                task.wait(15);
                task.wait(this.waitTime);
            }
            task.wait(3);
        }
    }

    private updatePD(): void {
        const pdValue = getPdValue();

        if (pdValue.Value === true) {
            pdValue.Value = false;
            this.waitTime = DEFAULT_WAIT_TIME;
            return;
        }

        if (this.playersIngame >= 1 && !pdValue.Value) {
            this.waitTime = DEFAULT_LENGTH;

            const notify = getNotifyEvent("Notify");
            notify?.FireAllClients("PERMANENT DEATH EVENT", "Title");
            notify?.FireAllClients(
                "A PERMANENT DEATH EVENT WILL BEGIN IN 30 SECONDS " +
                    "(DYING DURING THIS EVENT WILL RESULT IN ALL OF YOUR DATA BEING DELETED)",
                "Description",
            );

            task.wait(20);

            notify?.FireAllClients("PERMANENT DEATH EVENT", "Title");
            notify?.FireAllClients(
                "A PERMANENT DEATH EVENT WILL BEGIN IN 10 SECONDS " +
                    "(DYING DURING THIS EVENT WILL RESULT IN ALL OF YOUR DATA BEING DELETED)",
                "Description",
            );

            task.wait(10);
            this.togglePD(true);
        }
    }

    // -------------------------------------------------------------------------
    // Toggle PD on / off
    // -------------------------------------------------------------------------

    private togglePD(val: boolean): void {
        if (val) {
            warn("PD ON");

            if (this.isPdServer) {
                // Already a PD server – just set the length and flag the value
                this.waitTime = DEFAULT_LENGTH;
            } else {
                // Normal server – collect eligible participants and teleport them
                this.waitTime = 2400;

                for (const player of Players.GetPlayers()) {
                    task.spawn(() => {
                        if (!player) return;

                        const profileData = this.dataService.getProfile(player)?.Data;
                        if (!profileData) return;

                        const rank = profileData.SkillPoints + profileData.SpentSkillPoints;
                        if (rank < MIN_RANK_FOR_PD) return;

                        const automatedPdRemote = ReplicatedStorage
                            .FindFirstChild("Remotes")
                            ?.FindFirstChild("AutomatedPD") as RemoteFunction | undefined;

                        const returned = automatedPdRemote?.InvokeClient(player);
                        if (!returned) return;

                        player.LoadCharacter();
                        task.wait(0.1);
                        player.LoadCharacter();
                        task.wait(5);

                        const inCombat = player.WaitForChild("InCombat") as BoolValue;
                        inCombat.Value = false;

                        const aliveFolder = Workspace.WaitForChild("Alive");
                        const charFolder = aliveFolder.WaitForChild(player.Name, 10);
                        if (charFolder) new Instance("ForceField").Parent = charFolder;

                        this.participants.push(player);
                    });
                }

                this.waitTime = 2400;
                task.wait(COLLECTION_WAIT);
                this.waitTime = 2400;

                const [teleportCode] = TeleportService.ReserveServer(game.PlaceId);
                print(teleportCode);

                const teleportData = {
                    ReservedCode: teleportCode,
                    TeleportInfo: { Type: "PD" },
                    FromMainMenu: true,
                };

                print("Pre teleportservice");
                this.pdRetry(game.PlaceId, teleportCode, teleportData as unknown as TeleportData, 5);
                return;
            }
        } else {
            // PD ending – grant rewards then reload characters
            task.spawn(() => {
                for (const player of Players.GetPlayers()) {
                    task.spawn(() => {
                        if (!player) return;
                        const profile = this.dataService.getProfile(player);
                        if (!profile) return;
                        profile.Data.Currency += 10;  // Tokens mapped to Currency
                        // TODO: Data.Wipes += 4 – add Wipes field to PlayerData if needed
                    });
                }
            });

            task.wait(POST_REWARD_WAIT);

            for (const player of Players.GetPlayers()) {
                getPdValue().Value = false;
                task.spawn(() => {
                    player.LoadCharacter();
                    task.wait(0.1);
                    player.LoadCharacter();
                    task.wait(5);

                    const inCombat = player.WaitForChild("InCombat") as BoolValue;
                    inCombat.Value = false;

                    const aliveFolder = Workspace.WaitForChild("Alive");
                    const charFolder = aliveFolder.WaitForChild(player.Name, 10);
                    if (charFolder) new Instance("ForceField").Parent = charFolder;

                    TeleportService.Teleport(LOBBY_PLACE_ID, player);
                });
            }
        }

        if (this.isPdServer) {
            this.waitTime = DEFAULT_LENGTH;
            const pdValue = getPdValue();
            pdValue.Value = val;

            task.delay(1, () => {
                const notify = getNotifyEvent("Notify");
                notify?.FireAllClients("PERMANENT DEATH EVENT", "Title");
                notify?.FireAllClients(
                    "A PERMANENT DEATH EVENT WILL BEGIN " +
                        "(DYING DURING THIS EVENT WILL RESULT IN ALL OF YOUR DATA BEING DELETED)",
                    "Description",
                );
            });
        }
    }

    // -------------------------------------------------------------------------
    // Teleport with retry on failure
    // -------------------------------------------------------------------------

    private pdRetry(
        _placeId: number,
        teleportCode: string,
        teleportData: TeleportData,
        retryTime: number,
    ): void {
        let initFailed: RBXScriptConnection;
        initFailed = TeleportService.TeleportInitFailed.Connect(
            (player, teleportResult, errorMessage) => {
                print(`Teleport Failed: ${teleportResult.Name} – ${errorMessage}`);
                if (
                    teleportResult === Enum.TeleportResult.Failure ||
                    teleportResult === Enum.TeleportResult.Flooded
                ) {
                    initFailed.Disconnect();
                    task.delay(retryTime, () => {
                        TeleportService.TeleportToPrivateServer(
                            game.PlaceId,
                            teleportCode,
                            this.participants,
                            undefined,
                            teleportData,
                        );
                    });
                }
            },
        );

        TeleportService.TeleportToPrivateServer(
            game.PlaceId,
            teleportCode,
            this.participants,
            undefined,
            teleportData,
        );
    }
}
