/**
 * AdminCommandService
 *
 * Flamework Service that listens for the AdminChatted RemoteEvent and dispatches
 * to the admin command functions defined in server/admin/Commands.ts.
 *
 * Mirrors the logic of:
 *   src/ServerScriptService/DevStuff/AdminCommands/init.server.luau
 *
 * Key rules applied:
 *   - wait(x)                  → task.wait(x)
 *   - spawn(fn)                → task.spawn(() => fn())
 *   - script.Parent:GetAttribute("GroupID")  → GROUP_ID (32748868)
 *   - webHookModule.fireWebhook(...)         → // TODO: WebhookService
 */

import { Service, OnStart } from "@flamework/core";
import { Players, Teams, ReplicatedStorage } from "@rbxts/services";
import { DataService } from "./DataService";
import {
    GROUP_ID,
    RANK_REQUIRED,
    PLACES,
    Targets,
    CommandFn,
    cmdHeal,
    cmdUngag,
    cmdRespawn,
    cmdSetcurrency,
    cmdM,
    cmdSm,
    cmdJoinserver,
    cmdFly,
    cmdPitch,
    cmdChakra,
    cmdVisible,
    cmdGive,
    cmdShutdown,
    cmdCsm,
    cmdEsp,
    cmdRagdoll,
    cmdUnfreeze,
    cmdUnshirt,
    cmdShirt,
    cmdWipe,
    cmdStoptime,
    cmdTime,
    cmdPants,
    cmdRain,
    cmdMm,
    cmdUnban,
    cmdSetryo,
    cmdBeserk,
    cmdRemoveryo,
    cmdAddrank,
    cmdDamage,
    cmdChecktrainings,
    cmdPlace,
    cmdUngod,
    cmdPm,
    cmdInvisible,
    cmdFreeze,
    cmdUnblind,
    cmdDisable,
    cmdHealth,
    cmdAddcurrency,
    cmdDropmoney,
    cmdSize,
    cmdBurn,
    cmdBan,
    cmdAddsp,
    cmdTo,
    cmdBlind,
    cmdVibe,
    cmdNoclip,
    cmdGod,
    cmdLobby,
    cmdUnpants,
    cmdWatch,
    cmdAddryo,
    cmdKick,
    cmdGag,
    cmdScreenshake,
    cmdHat,
    cmdSetmorph,
    cmdUnwatch,
    cmdVolume,
    cmdSpeed,
    cmdBring,
    cmdRemovecurrency,
    cmdTp,
} from "../admin/commands";

// Re-export constants so consumers can import from the service file too.
export { GROUP_ID, RANK_REQUIRED, PLACES };

/** Village names used when the target argument selects a village rather than a player. */
const VILLAGE_TABLE = ["Leaf", "Mist"];

// ---------------------------------------------------------------------------
// Helper: first letter uppercased
// ---------------------------------------------------------------------------
function firstToUpper(str: string): string {
    return str.sub(1, 1).upper() + str.sub(2);
}

// ---------------------------------------------------------------------------
// Helper: resolve a partial player name → Player | undefined
// ---------------------------------------------------------------------------
function getPlayerFromString(inputString: string): Player | undefined {
    const lower = inputString.lower();
    for (const v of Players.GetPlayers()) {
        if (lower === v.Name.lower().sub(1, lower.size())) return v;
    }
    return undefined;
}

// ---------------------------------------------------------------------------
// Helper: resolve a partial team name → Team | undefined
// ---------------------------------------------------------------------------
function getTeamFromString(inputString: string): Team | undefined {
    const lower = inputString.lower();
    for (const v of Teams.GetTeams()) {
        if (lower === v.Name.lower().sub(1, lower.size())) return v;
    }
    return undefined;
}

// ---------------------------------------------------------------------------
// Helper: check whether a message starts with any entry in a table
// ---------------------------------------------------------------------------
function checkTableForMessage(message: string, tablee: string[]): boolean {
    for (const entry of tablee) {
        if (message.match("^" + entry)[0] !== undefined) return true;
    }
    return false;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class AdminCommandService implements OnStart {
    /** Map from capitalised command name → bound command function. */
    private commands = new Map<string, CommandFn>();

    constructor(private dataService: DataService) {}

    onStart(): void {
        this.registerCommands();

        Players.PlayerAdded.Connect((player) => {
            const adminRemotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
            const adminChatted = adminRemotes?.FindFirstChild("AdminChatted") as RemoteEvent | undefined;
            if (!adminChatted) return;

            adminChatted.OnServerEvent.Connect((plr: Player, msg: unknown) => {
                // Scope: only process events for the player who just joined.
                if (plr !== player) return;
                if (typeIs(msg, "string") === false) return;

                const rawMsg = msg as string;

                // Must start with "/e "
                if (rawMsg.sub(1, 2) !== "/e") return;
                const trimmed = rawMsg.sub(4); // strip "/e "

                // Split into tokens
                const splitString = trimmed.split(" ");
                const args: (string | Player[] | Player | string[] | undefined)[] = [];
                for (let i = 0; i < splitString.size(); i++) {
                    args[i] = splitString[i];
                }
                if (args[1] === undefined) args[1] = "";

                const cmd = (args[0] as string).lower();
                args[0] = cmd;

                // ---------------------------------------------------------------------------
                // Build target list (args[1])
                // ---------------------------------------------------------------------------
                const rawTargetArg = args[1] as string;
                const tempTable: (Player | string)[] = [];

                if (rawTargetArg === "me") {
                    tempTable.push(player);
                } else if (rawTargetArg === "all") {
                    for (const p of Players.GetPlayers()) tempTable.push(p);
                } else if (rawTargetArg.sub(1, 1) === "%") {
                    // Team selector — e.g. %Leaf,%Mist
                    const splitter = rawTargetArg.split(",");
                    for (const segment of splitter) {
                        const teamName = segment.sub(2); // strip leading %
                        const team = getTeamFromString(teamName);
                        if (team) {
                            for (const p of team.GetPlayers()) tempTable.push(p);
                        }
                    }
                } else if (rawTargetArg.size() > 0 && checkTableForMessage(rawTargetArg, VILLAGE_TABLE)) {
                    // Village selector — e.g. Leaf,Mist
                    const splitter = rawTargetArg.split(",");
                    for (const segment of splitter) {
                        if (VILLAGE_TABLE.includes(segment)) tempTable.push(segment);
                    }
                } else if (rawTargetArg.size() > 0) {
                    // Player name selector — e.g. Ramon,Kira
                    const splitter = rawTargetArg.split(",");
                    for (const segment of splitter) {
                        const found = getPlayerFromString(segment);
                        if (found !== undefined) tempTable.push(found);
                    }
                }

                // Replace the raw string in args[1] with the resolved target array.
                args[1] = undefined;
                args[1] = tempTable as Player[];

                // ---------------------------------------------------------------------------
                // Special-case argument handling (mirrors the Luau init.server.luau logic)
                // ---------------------------------------------------------------------------
                if (
                    cmd === "sm" ||
                    cmd === "m" ||
                    cmd === "shutdown" ||
                    cmd === "joinserver"
                ) {
                    // args[1] = rest of message after command name
                    args[1] = trimmed.sub(cmd.size() + 2) as unknown as Player[];
                } else if (cmd === "pm") {
                    const rest = trimmed.sub(4);
                    const nameParts = rest.split(" ");
                    args[1] = ([getPlayerFromString(nameParts[0])].filter(
                        (p): p is Player => p !== undefined
                    )) as unknown as Player[];
                    args[2] = rest.sub(nameParts[0].size() + 2);
                } else if (cmd === "mm") {
                    const rest = trimmed.sub(4);
                    const nameParts = rest.split(" ");
                    args[1] = nameParts[0] as unknown as Player[];
                    args[2] = rest.sub(nameParts[0].size() + 2);
                } else if (cmd === "csm") {
                    const rest = trimmed.sub(5);
                    const nameParts = rest.split(" ");
                    args[1] = nameParts[0] as unknown as Player[];
                    args[2] = rest.sub(nameParts[0].size() + 2);
                } else if (cmd === "play") {
                    const rest = trimmed.sub(cmd.size() + 2);
                    const idLoop = rest.split(" ");
                    args[1] = idLoop[0] as unknown as Player[];
                    args[2] = (idLoop[1] === "loop" ? true : false) as unknown as string;
                } else if (cmd === "volume" || cmd === "serverlock" || cmd === "unserverlock") {
                    args[1] = trimmed.sub(cmd.size() + 2) as unknown as Player[];
                } else if (cmd === "tp") {
                    args[2] = getPlayerFromString(args[2] as string);
                } else if (cmd === "dropmoney" || cmd === "rain") {
                    args[1] = trimmed.sub(cmd.size() + 2) as unknown as Player[];
                } else if (cmd === "ban" || cmd === "unban") {
                    args[1] = trimmed.sub(cmd.size() + 2) as unknown as Player[];
                } else if (cmd === "time" || cmd === "pitch") {
                    args[1] = trimmed.sub(cmd.size() + 2) as unknown as Player[];
                } else if (cmd === "screenshake") {
                    const rest = trimmed.sub(cmd.size() + 2);
                    const timeParts = rest.split(" ");
                    args[1] = timeParts[0] as unknown as Player[];
                } else if (cmd === "give") {
                    if (args[3] !== undefined) {
                        args[2] = (args[2] as string) + " " + (args[3] as string);
                    }
                }

                // Capitalise the command name for the map lookup.
                const commandKey = firstToUpper(cmd);

                const fn = this.commands.get(commandKey);
                if (fn) {
                    const result = fn(
                        player,
                        args[1] as Targets,
                        args[2] as unknown,
                    );
                    if (result === true) {
                        // TODO: WebhookService — fireWebhook(player, "command", commandKey, args[1], args[2])
                    }
                }
            });
        });
    }

    // ---------------------------------------------------------------------------
    // Register all commands into the map
    // ---------------------------------------------------------------------------
    private registerCommands(): void {
        // The map key is the PascalCase command name (firstToUpper of the chat token).
        // The value is a wrapper that adapts the strongly-typed cmd* functions to the
        // generic (plr, targets, value?) → boolean | undefined signature.

        this.commands.set("Heal",            (p, t, v) => cmdHeal(p, t as Targets, v));
        this.commands.set("Ungag",           (p, t)    => cmdUngag(p, t as Targets));
        this.commands.set("Respawn",         (p, t)    => cmdRespawn(p, t as Targets));
        this.commands.set("Setcurrency",     (p, t, v) => cmdSetcurrency(p, t as Targets, v));
        this.commands.set("M",               (p, t)    => cmdM(p, t as string));
        this.commands.set("Sm",              (p, t)    => cmdSm(p, t as string));
        this.commands.set("Joinserver",      (p, t)    => cmdJoinserver(p, t as Targets | string));
        this.commands.set("Fly",             (p, t)    => cmdFly(p, t as Targets));
        this.commands.set("Pitch",           (p, t)    => cmdPitch(p, t));
        this.commands.set("Chakra",          (p, t, v) => cmdChakra(p, t as Targets, v));
        this.commands.set("Visible",         (p, t)    => cmdVisible(p, t as Targets));
        this.commands.set("Give",            (p, t, v) => cmdGive(p, t as Targets, v));
        this.commands.set("Shutdown",        (p, t)    => cmdShutdown(p, t as string));
        this.commands.set("Csm",             (p, t, v) => cmdCsm(p, t as string, v));
        this.commands.set("Esp",             (p, t)    => cmdEsp(p, t as Targets));
        this.commands.set("Ragdoll",         (p, t, v) => cmdRagdoll(p, t as Targets, v));
        this.commands.set("Unfreeze",        (p, t)    => cmdUnfreeze(p, t as Targets));
        this.commands.set("Unshirt",         (p, t, v) => cmdUnshirt(p, t as Targets, v));
        this.commands.set("Shirt",           (p, t, v) => cmdShirt(p, t as Targets, v));
        this.commands.set("Wipe",            (p, t)    => cmdWipe(p, t as Targets));
        this.commands.set("Stoptime",        (p)       => cmdStoptime(p));
        this.commands.set("Time",            (p, t)    => cmdTime(p, t));
        this.commands.set("Pants",           (p, t, v) => cmdPants(p, t as Targets, v));
        this.commands.set("Rain",            (p, t)    => cmdRain(p, t as string));
        this.commands.set("Mm",              (p, t, v) => cmdMm(p, t as string, v));
        this.commands.set("Unban",           (p, t)    => cmdUnban(p, t as string));
        this.commands.set("Setryo",          (p, t, v) => cmdSetryo(p, t as Targets, v));
        this.commands.set("Beserk",          (p, t)    => cmdBeserk(p, t as Targets));
        this.commands.set("Removeryo",       (p, t, v) => cmdRemoveryo(p, t as Targets, v));
        this.commands.set("Addrank",         (p, t)    => cmdAddrank(p, t as Targets));
        this.commands.set("Damage",          (p, t, v) => cmdDamage(p, t as Targets, v));
        this.commands.set("Checktrainings",  (p)       => cmdChecktrainings(p));
        this.commands.set("Place",           (p, t, v) => cmdPlace(p, t as Targets, v));
        this.commands.set("Ungod",           (p, t)    => cmdUngod(p, t as Targets));
        this.commands.set("Pm",              (p, t, v) => cmdPm(p, t as Targets, v));
        this.commands.set("Invisible",       (p, t)    => cmdInvisible(p, t as Targets));
        this.commands.set("Freeze",          (p, t)    => cmdFreeze(p, t as Targets));
        this.commands.set("Unblind",         (p, t)    => cmdUnblind(p, t as Targets));
        this.commands.set("Disable",         (p, t)    => cmdDisable(p, t as Targets));
        this.commands.set("Health",          (p, t, v) => cmdHealth(p, t as Targets, v));
        this.commands.set("Addcurrency",     (p, t, v) => cmdAddcurrency(p, t as Targets, v));
        this.commands.set("Dropmoney",       (p, t)    => cmdDropmoney(p, t));
        this.commands.set("Size",            (p, t, v) => cmdSize(p, t as Targets, v));
        this.commands.set("Burn",            (p, t, v) => cmdBurn(p, t as Targets, v));
        this.commands.set("Ban",             (p, t)    => cmdBan(p, t as string));
        this.commands.set("Addsp",           (p, t, v) => cmdAddsp(p, t as Targets, v));
        this.commands.set("To",              (p, t)    => cmdTo(p, t as Targets));
        this.commands.set("Blind",           (p, t)    => cmdBlind(p, t as Targets));
        this.commands.set("Vibe",            (p, t)    => cmdVibe(p, t as Targets));
        this.commands.set("Noclip",          (p, t)    => cmdNoclip(p, t as Targets));
        this.commands.set("God",             (p, t)    => cmdGod(p, t as Targets));
        this.commands.set("Lobby",           (p)       => cmdLobby(p));
        this.commands.set("Unpants",         (p, t, v) => cmdUnpants(p, t as Targets, v));
        this.commands.set("Watch",           (p, t, v) => cmdWatch(p, t as Targets, v));
        this.commands.set("Addryo",          (p, t, v) => cmdAddryo(p, t as Targets, v));
        this.commands.set("Kick",            (p, t, v) => cmdKick(p, t as Targets, v));
        this.commands.set("Gag",             (p, t)    => cmdGag(p, t as Targets));
        this.commands.set("Screenshake",     (p, t, v) => cmdScreenshake(p, t, v));
        this.commands.set("Hat",             (p, t, v) => cmdHat(p, t as Targets, v));
        this.commands.set("Setmorph",        (p, t, v) => cmdSetmorph(p, t as Targets, v));
        this.commands.set("Unwatch",         (p, t)    => cmdUnwatch(p, t as Targets));
        this.commands.set("Volume",          (p, t)    => cmdVolume(p, t));
        this.commands.set("Speed",           (p, t, v) => cmdSpeed(p, t as Targets, v));
        this.commands.set("Bring",           (p, t)    => cmdBring(p, t as Targets));
        this.commands.set("Removecurrency",  (p, t, v) => cmdRemovecurrency(p, t as Targets, v));
        this.commands.set("Tp",              (p, t, v) => cmdTp(p, t as Targets, v));
    }
}
