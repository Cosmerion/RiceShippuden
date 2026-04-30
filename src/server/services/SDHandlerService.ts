import { Service, OnStart } from "@flamework/core";
import { Players, TeleportService, Workspace } from "@rbxts/services";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Seconds to wait after service start before triggering a shutdown. */
const SHUTDOWN_WAIT_TIME = 14400; // 4 hours

/** Place ID players are teleported to before being kicked. */
const LOBBY_PLACE_ID = 96873682022320;

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class SDHandlerService implements OnStart {
    /** Set to true once the automated shutdown sequence has started.
     *  Any player who joins after this point is kicked immediately. */
    private shutdown = false;

    onStart(): void {
        Players.PlayerAdded.Connect(() => this.onPlayerAdded());

        task.spawn(() => {
            task.wait(SHUTDOWN_WAIT_TIME);
            this.toggleSD();
        });
    }

    // -------------------------------------------------------------------------
    // Player join – kick immediately if shutdown is already in progress
    // -------------------------------------------------------------------------

    private onPlayerAdded(): void {
        if (!this.shutdown) return;

        task.spawn(() => {
            for (const player of Players.GetPlayers()) {
                task.spawn(() => {
                    this.prepareAndKick(player);
                });
            }
        });
    }

    // -------------------------------------------------------------------------
    // Automated shutdown trigger
    // -------------------------------------------------------------------------

    private toggleSD(): void {
        task.wait(10);
        print("Pre teleportservice");
        this.pdRetry();
    }

    // -------------------------------------------------------------------------
    // Teleport-and-kick loop (runs forever once started)
    // ---------------------------------------------------------------------------
    // The original Luau used `repeat ... until nil` to loop indefinitely.
    // We replicate that with a `while true` loop inside task.spawn.
    // -------------------------------------------------------------------------

    private pdRetry(): void {
        while (true) {
            task.spawn(() => {
                for (const player of Players.GetPlayers()) {
                    task.spawn(() => this.prepareAndKick(player));

                    TeleportService.Teleport(LOBBY_PLACE_ID, player);
                    task.delay(1, () => {
                        player.Kick("AUTOMATED SHUTDOWN");
                    });
                }
            });

            task.wait(1);
            this.shutdown = true;
        }
    }

    // -------------------------------------------------------------------------
    // Prepare a player's character before teleport / kick
    // -------------------------------------------------------------------------

    private prepareAndKick(player: Player): void {
        const inCombat = player.WaitForChild("InCombat") as BoolValue;
        inCombat.Value = false;

        player.LoadCharacter();
        task.wait(0.1);
        player.LoadCharacter();
        task.wait(5);

        inCombat.Value = false;

        const aliveFolder = Workspace.WaitForChild("Alive");
        const charFolder = aliveFolder.WaitForChild(player.Name, 10);
        if (charFolder) new Instance("ForceField").Parent = charFolder;
    }
}
