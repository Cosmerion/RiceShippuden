import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, Workspace } from "@rbxts/services";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// Instance references (resolved once at startup)
// ---------------------------------------------------------------------------

const unlockJutsuRemote = ReplicatedStorage.WaitForChild("UnlockJutsu") as RemoteEvent;
const keksFolder = ReplicatedStorage.WaitForChild("keks") as Folder;
const jutsuToolsFolder = ServerStorage.WaitForChild("JutsuTools") as Folder;
const skilltreeFolder = ServerStorage.WaitForChild(".skilltree") as Folder;
const skillTreeWorkspace = Workspace.WaitForChild("SkillTree") as Folder;

// ---------------------------------------------------------------------------
// Exclusive jutsu sets – learning one group blocks the other
// ---------------------------------------------------------------------------

const EIGHT_GATES_EXCLUSIONS = new Set([
    "Clone Jutsu",
    "Medical Ninjutsu",
    "Wind Slash",
    "Lightning Shock",
    "Water Bullet",
    "Fireball",
    "Earth Pillar",
    "Robot Modification",
    "Sealing 1",
]);

const SEALING_1_EXCLUSIONS = new Set([
    "Clone Jutsu",
    "Medical Ninjutsu",
    "Wind Slash",
    "Lightning Shock",
    "Water Bullet",
    "Fireball",
    "Earth Pillar",
    "Robot Modification",
    "Eight Gates",
]);

// If a player has Eight Gates, they may only learn these non-kekkei jutsu.
const EIGHT_GATES_ALLOWED = new Set([
    "Reverse Lotus",
    "Gate of Limit",
    "Eight Gates",
    "Gate of View",
    "Primary Lotus",
    "Gate of Wonder",
    "Gate of Death",
    "Gates Mastery",
    "Dosaku",
    "Demon Flip",
    "Dynamic Entry",
]);

// If a player has Sealing 1, they may only learn these non-kekkei jutsu.
const SEALING_1_ALLOWED = new Set([
    "Barrier Seal",
    "Sealing Rune",
    "Sensing Barrier",
    "Sealing 2",
    "Reaper Death Seal",
    "Sealing 3",
    "Chakra Draining Seal",
    "Four Violet Flames Formation",
    "Four Red Yang Formation",
]);

// ---------------------------------------------------------------------------
// Helper – equip any learned jutsu tools from ServerStorage.JutsuTools
// ---------------------------------------------------------------------------

function giveJutsuTools(player: Player): void {
    const skillList = skilltreeFolder.FindFirstChild(player.Name);
    if (!skillList) return;

    const char = player.Character;
    if (!char) return;

    const backpack = player.FindFirstChildOfClass("Backpack");
    if (!backpack) return;

    for (const entry of skillList.GetChildren()) {
        const tool = jutsuToolsFolder.FindFirstChild(entry.Name) as Tool | undefined;
        if (!tool) continue;
        if (backpack.FindFirstChild(tool.Name)) continue; // already equipped
        const clone = tool.Clone();
        clone.Parent = backpack;
    }
}

// ---------------------------------------------------------------------------
// Helper – resolve a Jutsu instance from the world or from the keks folder
// ---------------------------------------------------------------------------

function findJutsu(jutsuName: string, kekValue: string): Instance | undefined {
    const fromWorld = skillTreeWorkspace.FindFirstChild(jutsuName);
    if (fromWorld) return fromWorld;

    const kekFolder = keksFolder.FindFirstChild(kekValue);
    if (kekFolder) {
        const fromKek = kekFolder.FindFirstChild(jutsuName);
        if (fromKek) return fromKek;
    }

    return undefined;
}

// ---------------------------------------------------------------------------
// Helper – check if a jutsu is found anywhere inside keks (kekkei-specific)
// ---------------------------------------------------------------------------

function isKekkeiJutsu(jutsuName: string): boolean {
    return keksFolder.FindFirstChild(jutsuName, true) !== undefined;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class UnlockJutsuService implements OnStart {
    constructor(private readonly dataService: DataService) {}

    onStart(): void {
        unlockJutsuRemote.OnServerEvent.Connect((player, jutsuName) => {
            if (typeIs(jutsuName, "string")) {
                this.handleUnlockJutsu(player, jutsuName);
            }
        });
    }

    // -------------------------------------------------------------------------
    // Main unlock handler – faithfully mirrors the original Luau logic
    // -------------------------------------------------------------------------

    private handleUnlockJutsu(player: Player, jutsuName: string): void {
        if (jutsuName === "Locked") return;

        const profile = this.dataService.getProfile(player);
        if (!profile) return;

        const data = profile.Data;

        // Resolve the player's skill list from ServerStorage[".skilltree"]
        const skillList = skilltreeFolder.FindFirstChild(player.Name);
        if (!skillList) return;

        // Already learned?
        if (skillList.FindFirstChild(jutsuName)) return;

        // Locate the jutsu definition
        const jutsu = findJutsu(jutsuName, data.Clan);
        if (!jutsu) return;

        // ---------- Read jutsu metadata ----------

        const requirementsFolder = jutsu.FindFirstChild("Requirements");
        const costValue = jutsu.FindFirstChild("Cost") as IntValue | undefined;
        const cost = costValue?.Value ?? 0;

        // Kekkei gate
        const kekkeiValue = requirementsFolder
            ?.FindFirstChild("Kekkei") as IntValue | undefined;
        const kekkeiReq = kekkeiValue?.Value ?? 0;
        if (kekkeiReq !== 0 && kekkeiReq !== (tonumber(data.Clan) ?? 0)) return;

        // Prerequisite jutsu gate
        let canLearn = true;
        const prereqFolder = requirementsFolder?.FindFirstChild("Jutsu");
        if (prereqFolder) {
            for (const prereq of prereqFolder.GetChildren()) {
                if (!skillList.FindFirstChild(prereq.Name)) {
                    canLearn = false;
                }
            }
        }

        // Skill-point gate  (SkillPoints + SpentSkillPoints - cost must be >= 0)
        const totalPoints = data.SkillPoints + data.SpentSkillPoints;
        if (totalPoints - cost < 0) {
            canLearn = false;
        }

        // ---------- Exclusive path checks ----------

        // Learning Eight Gates while having any base-path jutsu is blocked
        if (jutsuName === "Eight Gates") {
            for (const excluded of (EIGHT_GATES_EXCLUSIONS as unknown as string[])) {
                if (skillList.FindFirstChild(excluded)) {
                    canLearn = false;
                    break;
                }
            }
        }

        // Learning Sealing 1 while having any base-path jutsu is blocked
        if (jutsuName === "Sealing 1") {
            for (const excluded of (SEALING_1_EXCLUSIONS as unknown as string[])) {
                if (skillList.FindFirstChild(excluded)) {
                    canLearn = false;
                    break;
                }
            }
        }

        // If the player already has Eight Gates, only Eight-Gates-tree or
        // kekkei jutsu are allowed
        if (skillList.FindFirstChild("Eight Gates")) {
            if (!EIGHT_GATES_ALLOWED.has(jutsuName)) {
                if (!(isKekkeiJutsu(jutsuName) || kekkeiReq !== 0)) {
                    canLearn = false;
                }
            }
        }

        // If the player already has Sealing 1, only Sealing-tree or
        // kekkei jutsu are allowed
        if (skillList.FindFirstChild("Sealing 1")) {
            if (!SEALING_1_ALLOWED.has(jutsuName)) {
                if (!(isKekkeiJutsu(jutsuName) || kekkeiReq !== 0)) {
                    canLearn = false;
                }
            }
        }

        // ---------- Grant jutsu ----------

        if (!canLearn) return;

        // Record in ServerStorage skill list
        const entry = new Instance("IntValue");
        entry.Name = jutsuName;
        entry.Parent = skillList;

        // Deduct cost from SpentSkillPoints (mirrors original: spentpoints -= cost)
        data.SpentSkillPoints = data.SpentSkillPoints - cost;

        // TODO: LogPlayer – replace _G.LogPlayer(player, jutsuName, "skilltree")

        // Give the player any matching tool from JutsuTools
        giveJutsuTools(player);

        // Fire the client-side unlock effect if the Jutsu GUI is open
        const playerGui = player.FindFirstChildOfClass("PlayerGui");
        const jutsuGui = playerGui?.FindFirstChild("Jutsu");
        if (jutsuGui) {
            const localScript = jutsuGui.FindFirstChild("LocalScript") as
                | LocalScript
                | undefined;
            const unlockEffect = localScript?.FindFirstChild("UnlockEffect") as
                | RemoteEvent
                | undefined;
            unlockEffect?.FireClient(player, jutsu);
        }
    }
}
