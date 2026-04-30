/**
 * RankDummiesService
 *
 * Flamework Service that spawns, configures, animates, and respawns rank
 * training dummies in the dev/testing place.  Consolidates the three original
 * scripts into a single service:
 *
 *   src/ServerScriptService/DevStuff/RankDummies/init.server.luau   (spawn + respawn)
 *   src/ServerScriptService/DevStuff/RankDummies/AI.server.luau     (physics + AI setup)
 *   src/ServerScriptService/DevStuff/RankDummies/Animate/init.server.luau (animation loop)
 *
 * Also folds in the two lightweight dev helpers:
 *   src/ServerScriptService/DevStuff/AntiESP.server.luau            (antiEsp)
 *   src/ServerScriptService/DevStuff/GiveCoolGui/init.server.luau   (giveCoolGui)
 *
 * Key rules applied:
 *   - wait(x)                      → task.wait(x)
 *   - spawn(fn)                    → task.spawn(() => fn())
 *   - game.Workspace               → workspace (Workspace service import)
 *   - script:GetChildren()         → child scripts placed in ServerStorage.RankDummyAssets
 *   - game.StarterPlayer.StarterCharacter → StarterPlayer.StarterCharacter
 *   - game.StarterPlayer.StarterCharacterScripts → StarterPlayer.StarterCharacterScripts
 *   - game.ServerScriptService.DataStore.Handler.DefaultStats → ServerScriptService path
 *   - game.Debris:AddItem          → task.delay(lifetime, () => instance.Destroy())
 *   - AntiESP RemoteEvent          → ReplicatedStorage.RemoteEvent (kept as-is)
 *   - GiveCoolGui template         → ReplicatedStorage["givejutsu:D"]
 */

import { Service, OnStart } from "@flamework/core";
import {
    Players,
    ReplicatedStorage,
    ServerScriptService,
    StarterPlayer,
    RunService,
    PhysicsService,
    Workspace,
} from "@rbxts/services";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** The place ID where rank dummies are active (matches original guard). */
const RANK_DUMMY_PLACE_ID = 82832585844838;

/** Whitelist for GiveCoolGui (mirrors original). */
const COOL_GUI_WHITELIST = new Set<string>(["xshadowmarkerx"]);

/** Per-rank clothing overrides. Keys match the loop step (1, 4, 7, …, 22). */
const CLOTHING: Record<
    number,
    { Shirt: string; Pants: string; Hair?: string; HairColor?: Color3 }
> = {
    1: {
        Shirt: "http://www.roblox.com/asset/?id=838756074",
        Pants: "http://www.roblox.com/asset/?id=838754837",
        Hair: "4997322761",
        HairColor: new Color3(15 / 255, 15 / 255, 15 / 255),
    },
    4: {
        Shirt: "http://www.roblox.com/asset/?id=249260880",
        Pants: "http://www.roblox.com/asset/?id=344020777",
        Hair: "4995915554",
        HairColor: new Color3(15 / 255, 15 / 255, 15 / 255),
    },
    7: {
        Shirt: "http://www.roblox.com/asset/?id=1944247808",
        Pants: "http://www.roblox.com/asset/?id=1944247031",
        Hair: "4585193630",
        HairColor: new Color3(255 / 255, 150 / 255, 171 / 255),
    },
    10: {
        Shirt: "http://www.roblox.com/asset/?id=4964799218",
        Pants: "http://www.roblox.com/asset/?id=4964801059",
        Hair: "4625390951",
        HairColor: new Color3(129 / 255, 145 / 255, 235 / 255),
    },
    13: {
        Shirt: "http://www.roblox.com/asset/?id=4952895465",
        Pants: "http://www.roblox.com/asset/?id=4952896269",
        Hair: "4685015239",
        HairColor: new Color3(177 / 255, 197 / 255, 158 / 255),
    },
    16: {
        Shirt: "http://www.roblox.com/asset/?id=4891530706",
        Pants: "http://www.roblox.com/asset/?id=4914206952",
        Hair: "4708398781",
        HairColor: new Color3(178 / 255, 203 / 255, 255 / 255),
    },
    19: {
        Shirt: "http://www.roblox.com/asset/?id=4758625872",
        Pants: "http://www.roblox.com/asset/?id=4758626530",
        Hair: "4685015239",
        HairColor: new Color3(15 / 255, 15 / 255, 15 / 255),
    },
    22: {
        Shirt: "http://www.roblox.com/asset/?id=4756827660",
        Pants: "http://www.roblox.com/asset/?id=4756828325",
        Hair: "4997322761",
        HairColor: new Color3(1, 1, 1),
    },
};

// ---------------------------------------------------------------------------
// Animation data (from Animate/init.server.luau)
// ---------------------------------------------------------------------------

interface AnimEntry {
    id: string;
    weight: number;
}

const ANIM_NAMES: Record<string, AnimEntry[]> = {
    idle:      [{ id: "http://www.roblox.com/asset/?id=180435571", weight: 9 },
                { id: "http://www.roblox.com/asset/?id=180435792", weight: 1 }],
    walk:      [{ id: "http://www.roblox.com/asset/?id=180426354", weight: 10 }],
    run:       [{ id: "run.xml",                                    weight: 10 }],
    jump:      [{ id: "http://www.roblox.com/asset/?id=125750702", weight: 10 }],
    fall:      [{ id: "http://www.roblox.com/asset/?id=180436148", weight: 10 }],
    climb:     [{ id: "http://www.roblox.com/asset/?id=180436334", weight: 10 }],
    sit:       [{ id: "http://www.roblox.com/asset/?id=178130996", weight: 10 }],
    toolnone:  [{ id: "http://www.roblox.com/asset/?id=182393478", weight: 10 }],
    toolslash: [{ id: "http://www.roblox.com/asset/?id=129967390", weight: 10 }],
    toollunge: [{ id: "http://www.roblox.com/asset/?id=129967478", weight: 10 }],
    wave:      [{ id: "http://www.roblox.com/asset/?id=128777973", weight: 10 }],
    point:     [{ id: "http://www.roblox.com/asset/?id=128853357", weight: 10 }],
    dance1:    [{ id: "http://www.roblox.com/asset/?id=182435998", weight: 10 },
                { id: "http://www.roblox.com/asset/?id=182491037", weight: 10 },
                { id: "http://www.roblox.com/asset/?id=182491065", weight: 10 }],
    dance2:    [{ id: "http://www.roblox.com/asset/?id=182436842", weight: 10 },
                { id: "http://www.roblox.com/asset/?id=182491248", weight: 10 },
                { id: "http://www.roblox.com/asset/?id=182491277", weight: 10 }],
    dance3:    [{ id: "http://www.roblox.com/asset/?id=182436935", weight: 10 },
                { id: "http://www.roblox.com/asset/?id=182491368", weight: 10 },
                { id: "http://www.roblox.com/asset/?id=182491423", weight: 10 }],
    laugh:     [{ id: "http://www.roblox.com/asset/?id=129423131", weight: 10 }],
    cheer:     [{ id: "http://www.roblox.com/asset/?id=129423030", weight: 10 }],
};

/** Emote names and whether they loop. */
const EMOTE_NAMES: Record<string, boolean> = {
    wave: false, point: false,
    dance1: true, dance2: true, dance3: true,
    laugh: false, cheer: false,
};

// ---------------------------------------------------------------------------
// AnimationTable entry
// ---------------------------------------------------------------------------

interface AnimTableEntry {
    anim: Animation;
    weight: number;
}

interface AnimTableSet {
    count: number;
    totalWeight: number;
    entries: AnimTableEntry[];
}

// ---------------------------------------------------------------------------
// Per-dummy animation state
// ---------------------------------------------------------------------------

class DummyAnimator {
    private animTable = new Map<string, AnimTableSet>();

    private pose = "Standing";

    private currentAnim = "";
    private currentAnimInstance: Animation | undefined;
    private currentAnimTrack: AnimationTrack | undefined;
    private currentAnimKeyframeHandler: RBXScriptConnection | undefined;
    private currentAnimSpeed = 1.0;

    private toolAnimName = "";
    private toolAnimTrack: AnimationTrack | undefined;
    private toolAnimInstance: Animation | undefined;
    private currentToolAnimKeyframeHandler: RBXScriptConnection | undefined;

    private toolAnim = "None";
    private toolAnimTime = 0;

    private jumpAnimTime = 0;
    private readonly jumpAnimDuration = 0.3;
    private readonly toolTransitionTime = 0.1;
    private readonly fallTransitionTime = 0.3;

    constructor(
        private figure: Model,
        private humanoid: Humanoid,
    ) {
        this.buildAnimTable();
        this.connectHumanoidEvents();
        this.playAnimation("idle", 0.1);
        this.pose = "Standing";
        this.startMoveLoop();
    }

    // -----------------------------------------------------------------------
    // Build the animation table from ANIM_NAMES
    // -----------------------------------------------------------------------

    private buildAnimTable(): void {
        for (const [name, fileList] of pairs(ANIM_NAMES)) {
            const set: AnimTableSet = { count: 0, totalWeight: 0, entries: [] };
            for (const anim of fileList) {
                const animInstance = new Instance("Animation");
                animInstance.Name = name;
                animInstance.AnimationId = anim.id;
                set.entries.push({ anim: animInstance, weight: anim.weight });
                set.count++;
                set.totalWeight += anim.weight;
            }
            this.animTable.set(name, set);
        }
    }

    // -----------------------------------------------------------------------
    // Humanoid event connections
    // -----------------------------------------------------------------------

    private connectHumanoidEvents(): void {
        this.humanoid.Died.Connect(() => { this.pose = "Dead"; });
        this.humanoid.Running.Connect((speed) => this.onRunning(speed));
        this.humanoid.Jumping.Connect(() => this.onJumping());
        this.humanoid.Climbing.Connect((speed) => this.onClimbing(speed));
        this.humanoid.GettingUp.Connect(() => { this.pose = "GettingUp"; });
        this.humanoid.FreeFalling.Connect(() => this.onFreeFall());
        this.humanoid.FallingDown.Connect(() => { this.pose = "FallingDown"; });
        this.humanoid.Seated.Connect(() => { this.pose = "Seated"; });
        this.humanoid.PlatformStanding.Connect(() => { this.pose = "PlatformStanding"; });
        this.humanoid.Swimming.Connect((speed) => {
            this.pose = speed > 0 ? "Running" : "Standing";
        });
    }

    // -----------------------------------------------------------------------
    // Pose setters
    // -----------------------------------------------------------------------

    private onRunning(speed: number): void {
        if (speed > 0.01) {
            this.playAnimation("walk", 0.1);
            if (
                this.currentAnimInstance &&
                this.currentAnimInstance.AnimationId ===
                    "http://www.roblox.com/asset/?id=180426354"
            ) {
                this.setAnimationSpeed(speed / 14.5);
            }
            this.pose = "Running";
        } else {
            if (EMOTE_NAMES[this.currentAnim] === undefined) {
                this.playAnimation("idle", 0.1);
                this.pose = "Standing";
            }
        }
    }

    private onJumping(): void {
        this.playAnimation("jump", 0.1);
        this.jumpAnimTime = this.jumpAnimDuration;
        this.pose = "Jumping";
    }

    private onClimbing(speed: number): void {
        this.playAnimation("climb", 0.1);
        this.setAnimationSpeed(speed / 12.0);
        this.pose = "Climbing";
    }

    private onFreeFall(): void {
        if (this.jumpAnimTime <= 0) {
            this.playAnimation("fall", this.fallTransitionTime);
        }
        this.pose = "FreeFall";
    }

    // -----------------------------------------------------------------------
    // Animation helpers
    // -----------------------------------------------------------------------

    private stopAllAnimations(): string {
        let oldAnim = this.currentAnim;
        if (EMOTE_NAMES[oldAnim] !== undefined && EMOTE_NAMES[oldAnim] === false) {
            oldAnim = "idle";
        }
        this.currentAnim = "";
        this.currentAnimInstance = undefined;
        if (this.currentAnimKeyframeHandler) {
            this.currentAnimKeyframeHandler.Disconnect();
            this.currentAnimKeyframeHandler = undefined;
        }
        if (this.currentAnimTrack) {
            this.currentAnimTrack.Stop();
            this.currentAnimTrack.Destroy();
            this.currentAnimTrack = undefined;
        }
        return oldAnim;
    }

    private setAnimationSpeed(speed: number): void {
        if (speed !== this.currentAnimSpeed) {
            this.currentAnimSpeed = speed;
            this.currentAnimTrack?.AdjustSpeed(this.currentAnimSpeed);
        }
    }

    private pickEntry(set: AnimTableSet): AnimTableEntry {
        let roll = math.random(1, set.totalWeight);
        for (const entry of set.entries) {
            if (roll <= entry.weight) return entry;
            roll -= entry.weight;
        }
        return set.entries[0];
    }

    private playAnimation(animName: string, transitionTime: number): void {
        const set = this.animTable.get(animName);
        if (!set) return;

        const entry = this.pickEntry(set);
        const anim = entry.anim;

        if (anim !== this.currentAnimInstance) {
            if (this.currentAnimTrack) {
                this.currentAnimTrack.Stop(transitionTime);
                this.currentAnimTrack.Destroy();
            }
            this.currentAnimSpeed = 1.0;
            this.currentAnimTrack = this.humanoid.LoadAnimation(anim);
            this.currentAnimTrack.Priority = Enum.AnimationPriority.Core;
            this.currentAnimTrack.Play(transitionTime);
            this.currentAnim = animName;
            this.currentAnimInstance = anim;

            if (this.currentAnimKeyframeHandler) {
                this.currentAnimKeyframeHandler.Disconnect();
            }
            this.currentAnimKeyframeHandler = this.currentAnimTrack.KeyframeReached.Connect(
                (frameName) => {
                    if (frameName === "End") {
                        let repeatAnim = this.currentAnim;
                        if (EMOTE_NAMES[repeatAnim] !== undefined && EMOTE_NAMES[repeatAnim] === false) {
                            repeatAnim = "idle";
                        }
                        const savedSpeed = this.currentAnimSpeed;
                        this.playAnimation(repeatAnim, 0.0);
                        this.setAnimationSpeed(savedSpeed);
                    }
                },
            );
        }
    }

    private playToolAnimation(
        animName: string,
        transitionTime: number,
        priority?: Enum.AnimationPriority,
    ): void {
        const set = this.animTable.get(animName);
        if (!set) return;

        const entry = this.pickEntry(set);
        const anim = entry.anim;

        if (anim !== this.toolAnimInstance) {
            if (this.toolAnimTrack) {
                this.toolAnimTrack.Stop();
                this.toolAnimTrack.Destroy();
                transitionTime = 0;
            }
            this.toolAnimTrack = this.humanoid.LoadAnimation(anim);
            if (priority) this.toolAnimTrack.Priority = priority;
            this.toolAnimTrack.Play(transitionTime);
            this.toolAnimName = animName;
            this.toolAnimInstance = anim;

            this.currentToolAnimKeyframeHandler = this.toolAnimTrack.KeyframeReached.Connect(
                (frameName) => {
                    if (frameName === "End") {
                        this.playToolAnimation(this.toolAnimName, 0.0);
                    }
                },
            );
        }
    }

    private stopToolAnimations(): void {
        if (this.currentToolAnimKeyframeHandler) {
            this.currentToolAnimKeyframeHandler.Disconnect();
            this.currentToolAnimKeyframeHandler = undefined;
        }
        this.toolAnimName = "";
        this.toolAnimInstance = undefined;
        if (this.toolAnimTrack) {
            this.toolAnimTrack.Stop();
            this.toolAnimTrack.Destroy();
            this.toolAnimTrack = undefined;
        }
    }

    private animateTool(): void {
        if (this.toolAnim === "None") {
            this.playToolAnimation("toolnone", this.toolTransitionTime, Enum.AnimationPriority.Idle);
        } else if (this.toolAnim === "Slash") {
            this.playToolAnimation("toolslash", 0, Enum.AnimationPriority.Action);
        } else if (this.toolAnim === "Lunge") {
            this.playToolAnimation("toollunge", 0, Enum.AnimationPriority.Action);
        }
    }

    // -----------------------------------------------------------------------
    // Move tick (called every 0.1 s)
    // -----------------------------------------------------------------------

    private move(time: number, deltaTime: number): void {
        if (this.jumpAnimTime > 0) this.jumpAnimTime -= deltaTime;

        if (this.pose === "FreeFall" && this.jumpAnimTime <= 0) {
            this.playAnimation("fall", this.fallTransitionTime);
        } else if (this.pose === "Seated") {
            this.playAnimation("sit", 0.5);
            return;
        } else if (this.pose === "Running") {
            this.playAnimation("walk", 0.1);
        } else if (
            this.pose === "Dead" ||
            this.pose === "GettingUp" ||
            this.pose === "FallingDown" ||
            this.pose === "PlatformStanding"
        ) {
            this.stopAllAnimations();
        }

        // Tool animation handling
        const tool = this.getTool();
        if (tool && tool.FindFirstChild("Handle")) {
            const animStringValue = this.getToolAnimStringValue(tool);
            if (animStringValue) {
                this.toolAnim = animStringValue.Value;
                animStringValue.Parent = undefined; // consume the message
                this.toolAnimTime = time + 0.3;
            }
            if (time > this.toolAnimTime) {
                this.toolAnimTime = 0;
                this.toolAnim = "None";
            }
            this.animateTool();
        } else {
            this.stopToolAnimations();
            this.toolAnim = "None";
            this.toolAnimInstance = undefined;
            this.toolAnimTime = 0;
        }
    }

    private getTool(): Tool | undefined {
        for (const child of this.figure.GetChildren()) {
            if (child.IsA("Tool")) return child;
        }
        return undefined;
    }

    private getToolAnimStringValue(tool: Tool): StringValue | undefined {
        for (const child of tool.GetChildren()) {
            if (child.Name === "toolanim" && child.IsA("StringValue")) return child;
        }
        return undefined;
    }

    // -----------------------------------------------------------------------
    // Main animation loop
    // -----------------------------------------------------------------------

    private startMoveLoop(): void {
        task.spawn(() => {
            let lastTick = tick();
            while (this.figure.Parent !== undefined) {
                const t = task.wait(0.1);
                const now = tick();
                const delta = now - lastTick;
                lastTick = now;
                this.move(t, delta);
            }
        });
    }
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class RankDummiesService implements OnStart {
    constructor(private dataService: DataService) {}

    onStart(): void {
        // Only run in the designated rank-dummy place
        if (game.PlaceId !== RANK_DUMMY_PLACE_ID) return;

        this.startAntiEsp();
        this.startGiveCoolGui();
        this.spawnAllDummies();
    }

    // -----------------------------------------------------------------------
    // AntiESP (from AntiESP.server.luau)
    //
    // Fires all clients whenever any player's character spawns so that
    // client-side ESP detection logic can refresh its state.
    // -----------------------------------------------------------------------

    private startAntiEsp(): void {
        const antiEspEvent = ReplicatedStorage.FindFirstChild("RemoteEvent") as RemoteEvent | undefined;
        if (!antiEspEvent) {
            warn("[RankDummiesService] AntiESP RemoteEvent not found in ReplicatedStorage");
            return;
        }

        Players.PlayerAdded.Connect((player) => {
            player.CharacterAdded.Connect(() => {
                antiEspEvent.FireAllClients(player);
            });
        });
    }

    // -----------------------------------------------------------------------
    // GiveCoolGui (from GiveCoolGui/init.server.luau)
    //
    // Clones a debug jutsu GUI into the PlayerGui of whitelisted players
    // (and all studio testers who aren't named "Ross").
    // -----------------------------------------------------------------------

    private startGiveCoolGui(): void {
        Players.PlayerAdded.Connect((player) => {
            const isStudio = RunService.IsStudio();
            const isWhitelisted = COOL_GUI_WHITELIST.has(player.Name);
            const isStudioTester = isStudio && !player.Name.match("Ross")[0];

            if (isWhitelisted || isStudioTester) {
                const template = ReplicatedStorage.FindFirstChild("givejutsu:D") as ScreenGui | undefined;
                if (template) {
                    template.Clone().Parent = player.FindFirstChildOfClass("PlayerGui");
                } else {
                    warn("[RankDummiesService] givejutsu:D GUI not found in ReplicatedStorage");
                }
            }
        });
    }

    // -----------------------------------------------------------------------
    // Rank dummy spawning (from init.server.luau + AI.server.luau + Animate)
    // -----------------------------------------------------------------------

    private spawnAllDummies(): void {
        task.wait(0.5); // wait for collision groups to register (matches original)

        const startPosModel = Workspace.FindFirstChild("StartPos") as Model | undefined;
        if (!startPosModel) {
            warn("[RankDummiesService] StartPos not found in Workspace");
            return;
        }
        const startRoot = startPosModel.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
        if (!startRoot) {
            warn("[RankDummiesService] StartPos has no HumanoidRootPart");
            return;
        }
        const startPos = startRoot.CFrame;
        startPosModel.Destroy();

        // Steps 1, 4, 7, 10, 13, 16, 19, 22 (for i = 1, 24, 3)
        for (let i = 1; i <= 24; i += 3) {
            const rank = i;
            const spawnDummy = () => this.createDummy(rank, startPos);
            const hookRespawn = (dummy: Model) => {
                const humanoid = dummy.FindFirstChildOfClass("Humanoid");
                if (!humanoid) return;
                humanoid.Died.Connect(() => {
                    task.wait(2);
                    dummy.Destroy();
                    hookRespawn(spawnDummy());
                });
            };
            hookRespawn(spawnDummy());
        }
    }

    /**
     * Clones StarterCharacter, applies clothing + rank stat, positions it,
     * then runs the AI and animation setup that lived in AI.server.luau and
     * Animate/init.server.luau.
     */
    private createDummy(rank: number, startPos: CFrame): Model {
        const starterChar = StarterPlayer.FindFirstChild("StarterCharacter") as Model | undefined;
        if (!starterChar) error("[RankDummiesService] StarterCharacter not found");

        const newDummy = starterChar!.Clone();

        //       and re-require them here instead of cloning from script children.
        //       For now, child scripts from the original init are not cloned
        //       because this service handles their logic directly.

        // Apply clothing overrides
        const outfit = CLOTHING[rank];
        const stats = newDummy.FindFirstChild("Stats") as Folder | undefined;
        if (outfit && stats) {
            (stats.FindFirstChild("Shirt") as StringValue | undefined)!.Value = outfit.Shirt;
            (stats.FindFirstChild("Pants") as StringValue | undefined)!.Value = outfit.Pants;
            if (outfit.Hair) {
                const hairVal = stats.FindFirstChild("Hair") as StringValue | undefined;
                if (hairVal) hairVal.Value = outfit.Hair;
            }
            if (outfit.HairColor) {
                const hairColorVal = stats.FindFirstChild("HairColor") as Color3Value | undefined;
                if (hairColorVal) hairColorVal.Value = outfit.HairColor;
            }
        }

        // Set rank stat
        const rankVal = stats?.FindFirstChild("Rank") as IntValue | undefined;
        if (rankVal) rankVal.Value = rank;

        // Parent and position
        newDummy.Parent = Workspace;
        const dummyRoot = newDummy.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
        if (dummyRoot) {
            dummyRoot.CFrame = startPos.mul(new CFrame(4 * rank, 0, 0));
        }

        // Copy missing default stats from DataStore handler
        // (mirrors AI.server.luau: game.ServerScriptService.DataStore.Handler.DefaultStats)
        const defaultStatsFolder = (ServerScriptService
            .FindFirstChild("DataStore")
            ?.FindFirstChild("Handler")
            ?.FindFirstChild("DefaultStats")) as Folder | undefined;

        if (defaultStatsFolder && stats) {
            for (const v of defaultStatsFolder.GetChildren()) {
                if (!stats.FindFirstChild(v.Name)) {
                    v.Clone().Parent = stats;
                }
            }
        }

        // Copy StarterCharacterScripts into the dummy
        // (mirrors AI.server.luau: StarterPlayer.StarterCharacterScripts:GetChildren())
        const starterScripts = StarterPlayer
            .FindFirstChild("StarterCharacterScripts") as Folder | undefined;
        if (starterScripts) {
            for (const v of starterScripts.GetChildren()) {
                v.Clone().Parent = newDummy;
            }
        }

        // AI setup — mirrors AI.server.luau
        task.spawn(() => this.setupDummyAI(newDummy));

        return newDummy;
    }

    /**
     * Waits for the dummy's shirt to load (R6 readiness check), then applies
     * physics configuration and starts the animation loop.
     * Mirrors AI.server.luau.
     */
    private setupDummyAI(character: Model): void {
        // Wait until the character has a Shirt (proxy for "fully loaded")
        // Original comment: "bad check but whatever... what if he is shirtless... :flushed:"
        while (!character.FindFirstChildOfClass("Shirt")) {
            task.wait();
        }
        task.wait();

        const humanoid = character.FindFirstChildOfClass("Humanoid");
        const root = character.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
        if (!humanoid || !root) return;

        humanoid.AutoRotate = false;
        humanoid.SetStateEnabled(Enum.HumanoidStateType.FallingDown, false);
        humanoid.SetStateEnabled(Enum.HumanoidStateType.Ragdoll, false);

        // Assign "Players" collision group to all BaseParts
        for (const v of character.GetDescendants()) {
            if (v.IsA("BasePart")) {
                v.CollisionGroup = "Players";
            }
        }

        root.SetNetworkOwner(undefined); // server owns physics

        task.wait(1);

        // Show health bar only when damaged
        for (const v of character.GetDescendants()) {
            if (v.IsA("Humanoid")) {
                v.HealthDisplayType = Enum.HumanoidHealthDisplayType.DisplayWhenDamaged;
            }
        }

        // Start the animation loop (Animate/init.server.luau logic)
        new DummyAnimator(character, humanoid);
    }
}
