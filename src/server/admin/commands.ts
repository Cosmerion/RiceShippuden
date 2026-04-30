/**
 * Admin Commands — converted from Luau ModuleScripts.
 *
 * Rank / group constants (sourced from script attributes in the originals):
 *   GROUP_ID       = 32748868   (script.Parent:GetAttribute("GroupID"))
 *   RANK_REQUIRED  = 245        (script:GetAttribute("RankRequired") — default used across commands)
 *
 * Special cases hard-coded from their original attribute values:
 *   Addcurrency uses GroupID 16507691 with rank "Co-Owner" (kept as comment, defaulting to 245)
 *
 * TODOs are marked wherever the original Luau required external services that
 * have no direct TypeScript equivalent yet (WebhookService, DamageService, WipeService, etc.).
 */

import { Players, TweenService, Lighting, SoundService, ReplicatedStorage, ServerStorage } from "@rbxts/services";

// ---------------------------------------------------------------------------
// Shared constants
// ---------------------------------------------------------------------------

export const GROUP_ID = 32748868;
export const RANK_REQUIRED = 245;

/** Convenience: check whether the issuing player has at least the required rank. */
function hasRank(plr: Player, rank = RANK_REQUIRED): boolean {
    return plr.GetRankInGroup(GROUP_ID) >= rank;
}

// ---------------------------------------------------------------------------
// Type helpers
// ---------------------------------------------------------------------------

/**
 * Targets can be a Player array (most commands) or a string array (village
 * commands like Setcurrency / Addcurrency / Removecurrency).
 */
export type Targets = Player[] | string[];
export type CommandFn = (plr: Player, targets: Targets | string, value?: unknown) => boolean | undefined;

// ---------------------------------------------------------------------------
// Places list (from Commands/Place/Places.luau)
// ---------------------------------------------------------------------------

export const PLACES: Record<string, number> = {
    FOD: 9686764766,
    Main: 15061321098,
    Lair: 9668745911,
    Plains1: 15357881658,
    Desert2: 9803053974,
    Desert1: 15230095987,
    Eternal: 9840278767,
    Assassins: 9864481310,
    Zealot: 9976559043,
    Sand: 9251867629,
    Mist: 9974057694,
    Desert3: 9995748451,
    Springs: 10004934590,
    StoneLayer2: 10059510588,
    Tundra1: 15297582299,
    Virtue: 10182561609,
    InnateSoul: 10188029153,
    Upper: 10194444846,
    Temple: 10323240963,
    ScorpionBurrow: 10503842283,
    Kuraokami: 10506993228,
    StarVillage: 10551804633,
    NULL: 15137697007,
};

// ---------------------------------------------------------------------------
// Individual command implementations
// ---------------------------------------------------------------------------

/**
 * heal [targets] [value?]
 * Heals targets to full HP, or adds `value` HP if provided.
 * If no targets given, heals the issuer.
 */
export function cmdHeal(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets || (targets as Player[]).size() === 0) {
        const hum = plr.Character?.FindFirstChild("Humanoid") as Humanoid | undefined;
        if (hum) hum.Health = hum.MaxHealth;
    } else {
        for (const v of targets as Player[]) {
            const hum = v.Character?.FindFirstChild("Humanoid") as Humanoid | undefined;
            if (!hum) continue;
            if (value !== undefined) {
                hum.Health = hum.Health + (tonumber(value) ?? 0);
            } else {
                hum.Health = hum.MaxHealth;
            }
        }
    }
    return true;
}

/**
 * ungag [targets]
 * Removes the "Gagged" BoolValue from each target's Character.Effects.
 */
export function cmdUngag(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const effects = v.Character?.FindFirstChild("Effects");
        effects?.FindFirstChild("Gagged")?.Destroy();
    }
    return true;
}

/**
 * respawn [targets]
 * Clears combat state then calls LoadCharacter on each target.
 * Falls back to respawning the issuer if no targets given.
 */
export function cmdRespawn(plr: Player, targets: Targets | undefined, _dataService?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets || (targets as Player[]).size() === 0) {
        plr.LoadCharacter();
    } else {
        for (const v of targets as Player[]) {
            const effects = v.Character?.FindFirstChild("Effects");
            effects?.FindFirstChild("Combat")?.Destroy();
            // TODO: DataService — clear CombatLog for v
            task.wait(0);
            v.LoadCharacter();
        }
    }
    return true;
}

/**
 * setcurrency [villageName] [value]
 * Sets a village's bank value in ReplicatedStorage.EconomyInfo.Villages.
 */
export function cmdSetcurrency(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (value === undefined) return undefined;
    const villages = (ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder | undefined)
        ?.FindFirstChild("Villages") as Folder | undefined;
    if (!villages) return undefined;
    for (const v of targets as string[]) {
        const village = villages.FindFirstChild(v);
        if (village) {
            const bank = village.FindFirstChild("Bank") as NumberValue | undefined;
            if (bank) bank.Value = tonumber(value) ?? 0;
        }
    }
    return true;
}

/**
 * m [text]
 * Sends an admin server message attributed to the issuing player.
 */
export function cmdM(plr: Player, text: string | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (text === undefined) return undefined;
    const textService = game.GetService("TextService");
    const textObj = textService.FilterStringAsync(text, plr.UserId);
    const filtered = textObj.GetChatForUserAsync(plr.UserId) ?? "API EXPERIENCING PROBLEMS";
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    (remotes?.FindFirstChild("ServerMessageEvent") as RemoteEvent | undefined)?.FireAllClients(filtered, plr);
    return true;
}

/**
 * sm [text]
 * Sends an admin server message (no sender attribution shown to clients).
 */
export function cmdSm(plr: Player, text: string | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (text === undefined) return undefined;
    const textService = game.GetService("TextService");
    const textObj = textService.FilterStringAsync(text, plr.UserId);
    const filtered = textObj.GetChatForUserAsync(plr.UserId) ?? "API EXPERIENCING PROBLEMS";
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    (remotes?.FindFirstChild("ServerMessageEvent") as RemoteEvent | undefined)?.FireAllClients(filtered);
    return true;
}

/**
 * joinserver [targetName]
 * Teleports the issuer into the same server as the named player.
 * Blocked if the issuer is in combat.
 */
export function cmdJoinserver(plr: Player, targetString: Targets | string | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (plr.Character?.FindFirstChild("Effects")?.FindFirstChild("Combat")) return undefined;
    const name = (targetString as string[])?.[0] ?? (targetString as string);
    if (!name) return undefined;
    const teleportService = game.GetService("TeleportService");
    const targetId = Players.GetUserIdFromNameAsync(name);
    const [_currentInstance, , placeId, jobId] = teleportService.GetPlayerPlaceInstanceAsync(targetId);
    teleportService.TeleportToPlaceInstance(placeId, jobId, plr);
    return true;
}

/**
 * fly [targets]
 * Toggles fly mode for each target. Fires FlyRemote client-side to sync.
 */
export function cmdFly(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    const flyRemote = remotes?.FindFirstChild("FlyRemote") as RemoteEvent | undefined;
    const adminStuff = ServerStorage.FindFirstChild("AdminStuff") as Folder | undefined;
    for (const v of targets as Player[]) {
        const char = v.Character;
        if (!char) continue;
        if (char.FindFirstChild("NoclipAdmin")) continue;
        if (char.FindFirstChild("FlyAdmin")) {
            flyRemote?.FireClient(plr);
            task.wait(0.1);
            char.FindFirstChild("FlyAdmin")?.Destroy();
            char.FindFirstChild("Effects")?.FindFirstChild("NoFall")?.Destroy();
        } else {
            const flyScript = adminStuff?.FindFirstChild("FlyAdmin") as LocalScript | undefined;
            if (flyScript) {
                const clone = flyScript.Clone();
                clone.Parent = char;
                (clone as Script).Disabled = false;
            }
            const noFall = new Instance("BoolValue");
            noFall.Name = "NoFall";
            noFall.Parent = char.FindFirstChild("Effects");
        }
    }
    return true;
}

/**
 * pitch [value?]
 * Sets or removes the PitchShiftSoundEffect on the AdminSound in SoundService.
 */
export function cmdPitch(plr: Player, value: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    const adminSound = SoundService.FindFirstChild("AdminSound") as Sound | undefined;
    if (!value) {
        adminSound?.FindFirstChild("AdminPitch")?.Destroy();
        return true;
    }
    if (adminSound) {
        const pitch = new Instance("PitchShiftSoundEffect");
        pitch.Name = "AdminPitch";
        pitch.Octave = tonumber(value) ?? 1;
        pitch.Parent = adminSound;
    }
    return true;
}

/**
 * chakra [targets] [value]
 * Adds a ChakraBoost NumberValue to each target's Effects folder.
 */
export function cmdChakra(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    const statsEvent = remotes?.FindFirstChild("StatsUpdateEvent") as BindableEvent | undefined;
    for (const v of targets as Player[]) {
        const effects = v.Character?.FindFirstChild("Effects");
        if (!effects) continue;
        const boost = new Instance("NumberValue");
        boost.Value = tonumber(value) ?? 0;
        boost.Name = "ChakraBoost";
        boost.Parent = effects;
        statsEvent?.Fire(v);
    }
    return true;
}

/**
 * visible [targets]
 * Tweens all character parts back to fully opaque (Transparency = 0).
 */
export function cmdVisible(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const char = v.Character;
        if (!char) continue;
        for (const p of char.GetDescendants()) {
            if (
                p.IsA("BasePart") &&
                p.Name !== "HumanoidRootPart" &&
                p.Name !== "Grip" &&
                p.Name !== "LeftGrip" &&
                (p.Parent?.Parent as Instance | undefined)?.Name !== "FamilyTitle"
            ) {
                TweenService.Create(p, new TweenInfo(0.5), { Transparency: 0 }).Play();
            } else if (p.IsA("Decal")) {
                TweenService.Create(p, new TweenInfo(0.5), { Transparency: 0 }).Play();
            }
        }
    }
    return true;
}

/**
 * give [targets] [toolName]
 * Clones a tool from ServerStorage.Tools into each target's Backpack.
 */
export function cmdGive(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets || (targets as Player[]).size() === 0) return undefined;
    if (value === undefined) return undefined;
    const tools = ServerStorage.FindFirstChild("Tools") as Folder | undefined;
    const toolName = tostring(value);
    if (!tools?.FindFirstChild(toolName)) return undefined;
    for (const v of targets as Player[]) {
        const item = (tools.FindFirstChild(toolName) as Tool).Clone();
        item.Parent = v.FindFirstChild("Backpack") as Backpack;
    }
    return true;
}

/**
 * shutdown [message?]
 * Clears combat flags then kicks all players with a shutdown message.
 */
export function cmdShutdown(plr: Player, message?: string): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    const shutdownMessage = message
        ? `Server shutting down! Reason: ${message}`
        : "Server shutting down!";
    for (const v of Players.GetPlayers()) {
        const effects = v.Character?.FindFirstChild("Effects");
        if (effects?.FindFirstChild("Combat")) {
            effects.FindFirstChild("Combat")?.Destroy();
            // TODO: DataService — clear CombatLog for v
        } else {
            // TODO: DataService — clear CombatLog for v
        }
        task.wait(0.2);
        v.Kick(shutdownMessage);
    }
    return true;
}

/**
 * csm [loreCharacterName] [text]
 * Sends a custom server message attributed to a lore character name.
 */
export function cmdCsm(plr: Player, loreCharacterName: string | undefined, text?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (text === undefined) return undefined;
    const textService = game.GetService("TextService");
    const textObj = textService.FilterStringAsync(tostring(text), plr.UserId);
    const filtered = textObj.GetChatForUserAsync(plr.UserId) ?? "API EXPERIENCING PROBLEMS";
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    (remotes?.FindFirstChild("CustomMessageEvent") as RemoteEvent | undefined)
        ?.FireAllClients(filtered, loreCharacterName);
    return true;
}

/**
 * esp [targets]
 * Toggles the AdminESP script/value on each target.
 */
export function cmdEsp(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const adminStuff = ServerStorage.FindFirstChild("AdminStuff") as Folder | undefined;
    for (const v of targets as Player[]) {
        const char = v.Character;
        if (!char) continue;
        const effects = char.FindFirstChild("Effects");
        if (effects?.FindFirstChild("AdminESP") || char.FindFirstChild("AdminESP")) {
            effects?.FindFirstChild("AdminESP")?.Destroy();
        } else {
            const espVal = new Instance("BoolValue");
            espVal.Name = "AdminESP";
            espVal.Parent = effects;
            const espScript = adminStuff?.FindFirstChild("AdminESP") as LocalScript | undefined;
            if (espScript) {
                const clone = espScript.Clone();
                clone.Parent = char;
                (clone as Script).Disabled = false;
            }
        }
    }
    return true;
}

/**
 * ragdoll [targets] [duration?]
 * Applies a Chakra ragdoll damage packet to each target via DamageService.
 * Duration defaults to 5 seconds.
 */
export function cmdRagdoll(plr: Player, targets: Targets | undefined, duration?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const stunDuration = tonumber(duration) ?? 5;
    const packet = {
        element: "Chakra",
        typee: "Chakra",
        damage: 1,
        stun: stunDuration,
        speed: 0,
        knockback: undefined,
        knockbackduration: 0,
        blockable: false,
        blockbreak: true,
        ragdoll: true,
        subbable: false,
    };
    // TODO: DamageService — call DamageService.damage(plr, v.Character, packet) for each target
    for (const _v of targets as Player[]) {
        print("[AdminCommands] ragdoll packet (TODO: DamageService):", packet);
    }
    return true;
}

/**
 * unfreeze [targets]
 * Removes all AdminSpeed values from each target's Effects (used as freeze mechanism).
 */
export function cmdUnfreeze(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const effects = v.Character?.FindFirstChild("Effects");
        if (!effects) continue;
        for (const child of effects.GetChildren()) {
            if (child.Name === "AdminSpeed") child.Destroy();
        }
    }
    return true;
}

/**
 * unshirt [targets]
 * Clears the Shirt data value in PlayerData for each target.
 * TODO: DataService — update persistent data through DataService instead of ServerStorage.PlayerData.
 */
export function cmdUnshirt(plr: Player, targets: Targets | undefined, _value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (_value === undefined) return undefined;
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    for (const v of targets as Player[]) {
        const stats = playerData?.FindFirstChild(v.Name);
        const shirt = stats?.FindFirstChild("Shirt") as StringValue | undefined;
        if (shirt) shirt.Value = "";
    }
    return true;
}

/**
 * shirt [targets] [assetId]
 * Loads the shirt asset and stores its template ID in PlayerData.
 * TODO: DataService — persist through DataService.
 */
export function cmdShirt(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (value === undefined) return undefined;
    const insertService = game.GetService("InsertService");
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    for (const v of targets as Player[]) {
        const shirtModel = insertService.LoadAsset(tonumber(value) ?? 0);
        const shirtInst = shirtModel.FindFirstChildOfClass("Shirt");
        if (!shirtInst) continue;
        const shirtTemplate = shirtInst.ShirtTemplate;
        const stats = playerData?.FindFirstChild(v.Name);
        const shirtVal = stats?.FindFirstChild("Shirt") as StringValue | undefined;
        if (shirtVal) shirtVal.Value = shirtTemplate;
    }
    return true;
}

/**
 * wipe [targets]
 * Wipes each target's data via WipeService.
 * TODO: WipeService — call WipeService.Wipe(v).
 */
export function cmdWipe(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        // TODO: WipeService.Wipe(v)
        print("[AdminCommands] wipe called for", v.Name, "(TODO: WipeService)");
    }
    return true;
}

/**
 * stoptime
 * Toggles the "StopTime" BoolValue in ReplicatedStorage.
 */
export function cmdStoptime(plr: Player): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (ReplicatedStorage.FindFirstChild("StopTime")) {
        ReplicatedStorage.FindFirstChild("StopTime")?.Destroy();
    } else {
        const timeStop = new Instance("BoolValue");
        timeStop.Name = "StopTime";
        timeStop.Parent = ReplicatedStorage;
    }
    return true;
}

/**
 * time [value]
 * Sets Lighting.ClockTime to the given value.
 */
export function cmdTime(plr: Player, value: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (value === undefined) return undefined;
    Lighting.ClockTime = tonumber(value) ?? 12;
    return true;
}

/**
 * pants [targets] [assetId]
 * Loads the pants asset and stores its template ID in PlayerData.
 * TODO: DataService — persist through DataService.
 */
export function cmdPants(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (value === undefined) return undefined;
    const insertService = game.GetService("InsertService");
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    for (const v of targets as Player[]) {
        const pantsModel = insertService.LoadAsset(tonumber(value) ?? 0);
        const pantsInst = pantsModel.FindFirstChildOfClass("Pants");
        if (!pantsInst) continue;
        const pantsTemplate = pantsInst.PantsTemplate;
        const stats = playerData?.FindFirstChild(v.Name);
        const pantsVal = stats?.FindFirstChild("Pants") as StringValue | undefined;
        if (pantsVal) pantsVal.Value = pantsTemplate;
    }
    return true;
}

/**
 * rain [on|off]
 * Toggles the Raining value in Lighting.
 */
export function cmdRain(plr: Player, setting: string | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!setting) return undefined;
    const raining = Lighting.FindFirstChild("Raining") as BoolValue | undefined;
    if (!raining) return undefined;
    const lower = setting.lower();
    if (lower === "on") {
        raining.Value = true;
    } else if (lower === "off") {
        raining.Value = false;
    }
    return true;
}

/**
 * mm [name] [text]
 * Fires a MMEvent to all clients with the filtered message and a lore name.
 */
export function cmdMm(plr: Player, name: string | undefined, text?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (text === undefined) return undefined;
    const textService = game.GetService("TextService");
    const textObj = textService.FilterStringAsync(tostring(text), plr.UserId);
    const filtered = textObj.GetChatForUserAsync(plr.UserId) ?? "API EXPERIENCING PROBLEMS";
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    (remotes?.FindFirstChild("MMEvent") as RemoteEvent | undefined)?.FireAllClients(name, filtered);
    return true;
}

/**
 * unban [targetName]
 * Creates a StringValue in ServerStorage.BansData with attribute "UNBAN".
 * Self-destructs after 6 seconds (the BanHandler reads it).
 */
export function cmdUnban(plr: Player, target: string | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!target) return undefined;
    const bansData = ServerStorage.FindFirstChild("BansData") as Folder | undefined;
    if (!bansData) return undefined;
    const userId = Players.GetUserIdFromNameAsync(tostring(target));
    const banVal = new Instance("StringValue");
    banVal.Value = tostring(userId);
    banVal.Name = plr.Name;
    banVal.SetAttribute("Which", "UNBAN");
    banVal.Parent = bansData;
    task.delay(6, () => {
        if (banVal.IsDescendantOf(game)) banVal.Destroy();
    });
    return true;
}

/**
 * setryo [targets] [amount]
 * Sets each target's Currency value in PlayerData.
 * TODO: DataService — persist through DataService.
 */
export function cmdSetryo(plr: Player, targets: Targets | undefined, amount?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    for (const v of targets as Player[]) {
        const stats = playerData?.FindFirstChild(v.Name);
        const currency = stats?.FindFirstChild("Currency") as NumberValue | undefined;
        if (currency) currency.Value = tonumber(amount) ?? 0;
    }
    return true;
}

/**
 * beserk [targets]
 * Briefly adds ForceBeserk to effects then damages target for 500 HP.
 * ForceBeserk is auto-destroyed after 1 second.
 */
export function cmdBeserk(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const effects = v.Character?.FindFirstChild("Effects");
        if (!effects) continue;
        const forceBeserk = new Instance("BoolValue");
        forceBeserk.Name = "ForceBeserk";
        forceBeserk.Parent = effects;
        task.delay(1, () => {
            if (forceBeserk.IsDescendantOf(game)) forceBeserk.Destroy();
        });
        const hum = v.Character?.FindFirstChild("Humanoid") as Humanoid | undefined;
        hum?.TakeDamage(500);
    }
    return true;
}

/**
 * removeryo [targets] [amount]
 * Decrements each target's Currency value by the given amount.
 * TODO: DataService — persist through DataService.
 */
export function cmdRemoveryo(plr: Player, targets: Targets | undefined, amount?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    for (const v of targets as Player[]) {
        const stats = playerData?.FindFirstChild(v.Name);
        const currency = stats?.FindFirstChild("Currency") as NumberValue | undefined;
        if (currency) currency.Value = currency.Value - (tonumber(amount) ?? 0);
    }
    return true;
}

/**
 * addrank [targets]
 * Increments each target's Rank value by 1 and fires a webhook.
 * TODO: DataService — persist through DataService.
 * TODO: WebhookService — replace fireWebhook call.
 */
export function cmdAddrank(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    for (const v of targets as Player[]) {
        const stats = playerData?.FindFirstChild(v.Name);
        const rank = stats?.FindFirstChild("Rank") as NumberValue | undefined;
        if (rank) {
            rank.Value += 1;
            // TODO: WebhookService.fireWebhook(plr, "addrank", v, rank.Value)
        }
    }
    return true;
}

/**
 * damage [targets] [value?]
 * Deals `value` damage to each target, or reduces HP to 1 if no value given.
 */
export function cmdDamage(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const hum = v.Character?.FindFirstChild("Humanoid") as Humanoid | undefined;
        if (!hum) continue;
        if (value !== undefined) {
            hum.Health = hum.Health - (tonumber(value) ?? 0);
        } else {
            hum.Health = hum.Health - (hum.Health - 1);
        }
    }
    return true;
}

/**
 * checktrainings
 * Clones the CheckUI from AdminStuff into the issuer's PlayerGui, auto-removes after 4s.
 */
export function cmdChecktrainings(plr: Player): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    const adminStuff = ServerStorage.FindFirstChild("AdminStuff") as Folder | undefined;
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    const plrStats = playerData?.FindFirstChild(plr.Name);
    const checkUI = adminStuff?.FindFirstChild("CheckUI") as ScreenGui | undefined;
    if (!checkUI || !plrStats) return undefined;
    const uiClone = checkUI.Clone();
    const frame = uiClone.FindFirstChild("Frame") as Frame | undefined;
    if (frame) {
        const kunai = frame.FindFirstChild("Kunai") as TextLabel | undefined;
        const parkour = frame.FindFirstChild("Parkour") as TextLabel | undefined;
        const rock = frame.FindFirstChild("Rock") as TextLabel | undefined;
        const kunaiDone = plrStats.FindFirstChild("KunaiDone") as BoolValue | undefined;
        const parkourDone = plrStats.FindFirstChild("ParkourDone") as BoolValue | undefined;
        const rockDone = plrStats.FindFirstChild("RockDone") as BoolValue | undefined;
        if (kunai && kunaiDone) kunai.Text += tostring(kunaiDone.Value);
        if (parkour && parkourDone) parkour.Text += tostring(parkourDone.Value);
        if (rock && rockDone) rock.Text += tostring(rockDone.Value);
    }
    uiClone.Parent = plr.FindFirstChild("PlayerGui") as PlayerGui;
    task.delay(4, () => {
        if (uiClone.IsDescendantOf(game)) uiClone.Destroy();
    });
    return true;
}

/**
 * place [targets] [placeName]
 * Teleports targets to a named place using TeleportService.TeleportPartyAsync.
 */
export function cmdPlace(plr: Player, targets: Targets | undefined, place?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (place === undefined) return undefined;
    const placeName = tostring(place);
    if (!PLACES[placeName]) return undefined;
    const teleportService = game.GetService("TeleportService");
    teleportService.TeleportPartyAsync(PLACES[placeName], targets as Player[]);
    return true;
}

/**
 * ungod [targets]
 * Intended to remove the AdminFF ForceField. NOTE: The original Luau has a
 * bug — it finds the AdminFF but never destroys it. Preserved faithfully here.
 */
export function cmdUngod(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        // NOTE: Original Luau never calls :Destroy() — preserved as-is (bug in source).
        v.Character?.FindFirstChild("AdminFF");
    }
    return true;
}

/**
 * pm [targets] [text]
 * Fires a private server message to each target's client.
 */
export function cmdPm(plr: Player, targets: Targets | undefined, text?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (text === undefined) return undefined;
    const textService = game.GetService("TextService");
    const textObj = textService.FilterStringAsync(tostring(text), plr.UserId);
    const filtered = textObj.GetChatForUserAsync(plr.UserId) ?? "API EXPERIENCING PROBLEMS";
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    const msgEvent = remotes?.FindFirstChild("ServerMessageEvent") as RemoteEvent | undefined;
    for (const v of targets as Player[]) {
        msgEvent?.FireClient(v, filtered, plr, true);
    }
    return true;
}

/**
 * invisible [targets]
 * Tweens all character parts to fully transparent (Transparency = 1).
 */
export function cmdInvisible(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const char = v.Character;
        if (!char) continue;
        for (const p of char.GetDescendants()) {
            if (
                p.IsA("BasePart") &&
                p.Name !== "HumanoidRootPart" &&
                p.Name !== "Grip" &&
                p.Name !== "LeftGrip" &&
                (p.Parent?.Parent as Instance | undefined)?.Name !== "FamilyTitle"
            ) {
                TweenService.Create(p, new TweenInfo(0.5), { Transparency: 1 }).Play();
            } else if (p.IsA("Decal")) {
                TweenService.Create(p, new TweenInfo(0.5), { Transparency: 1 }).Play();
            }
        }
    }
    return true;
}

/**
 * freeze [targets]
 * Sets AdminSpeed to -99999 on each target, effectively freezing movement.
 */
export function cmdFreeze(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const effects = v.Character?.FindFirstChild("Effects");
        if (!effects) continue;
        const speed = new Instance("IntValue");
        speed.Name = "AdminSpeed";
        speed.Value = -99999;
        speed.Parent = effects;
    }
    return true;
}

/**
 * unblind [targets]
 * Removes the BlindUI ScreenGui from each target's PlayerGui.
 */
export function cmdUnblind(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        v.FindFirstChild("PlayerGui")?.FindFirstChild("BlindUI")?.Destroy();
    }
    return true;
}

/**
 * disable [targets]
 * Toggles the FreezeInput BoolValue in each target's Effects (freezes player input).
 */
export function cmdDisable(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const effects = v.Character?.FindFirstChild("Effects");
        if (!effects) continue;
        if (effects.FindFirstChild("FreezeInput")) {
            effects.FindFirstChild("FreezeInput")?.Destroy();
        } else {
            const disabler = new Instance("BoolValue");
            disabler.Name = "FreezeInput";
            disabler.Parent = effects;
        }
    }
    return true;
}

/**
 * health [targets] [value]
 * Adds a HealthBoost NumberValue to each target's Effects and fires StatsUpdateEvent.
 */
export function cmdHealth(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    const statsEvent = remotes?.FindFirstChild("StatsUpdateEvent") as BindableEvent | undefined;
    for (const v of targets as Player[]) {
        const effects = v.Character?.FindFirstChild("Effects");
        if (!effects) continue;
        const boost = new Instance("NumberValue");
        boost.Value = tonumber(value) ?? 0;
        boost.Name = "HealthBoost";
        boost.Parent = effects;
        statsEvent?.Fire(v);
    }
    return true;
}

/**
 * addcurrency [villageName] [value]
 * Adds to a village's bank in ReplicatedStorage.EconomyInfo.Villages.
 * NOTE: Original uses GroupID 16507691 and rank "Co-Owner". Preserved with
 * the standard RANK_REQUIRED check; update if a separate co-owner rank is needed.
 * TODO: DataService — persist through DataService.
 */
export function cmdAddcurrency(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined; // Original: GroupID 16507691, rank "Co-Owner"
    if (!targets) return undefined;
    if (value === undefined) return undefined;
    const villages = (ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder | undefined)
        ?.FindFirstChild("Villages") as Folder | undefined;
    if (!villages) return undefined;
    for (const v of targets as string[]) {
        const village = villages.FindFirstChild(v);
        const bank = village?.FindFirstChild("Bank") as NumberValue | undefined;
        if (bank) bank.Value = bank.Value + (tonumber(value) ?? 0);
    }
    return true;
}

/**
 * dropmoney [value]
 * Deducts `value` from the issuer's currency and spawns a physical Sack in Workspace.
 * Validates that the amount is a whole number (shows NiceTryUI if fractional).
 */
export function cmdDropmoney(plr: Player, value: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    const amount = tonumber(value);
    if (amount === undefined) return undefined;
    const adminStuff = ServerStorage.FindFirstChild("AdminStuff") as Folder | undefined;
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    if (amount % 1 !== 0) {
        const niceTryTemplate = adminStuff?.FindFirstChild("NiceTryUI") as ScreenGui | undefined;
        if (niceTryTemplate) {
            const ui = niceTryTemplate.Clone();
            ui.Parent = plr.FindFirstChild("PlayerGui") as PlayerGui;
            task.spawn(() => {
                for (let i = 0; i < 100; i++) {
                    task.wait(0.05);
                    const niceTry = ui.FindFirstChild("NiceTry")?.Clone() as TextLabel | undefined;
                    if (niceTry) {
                        niceTry.Position = new UDim2(
                            math.random(0, 1000) * 0.001, 0,
                            math.random(0, 1000) * 0.001, 0,
                        );
                        niceTry.Parent = ui;
                    }
                }
            });
            task.delay(3, () => {
                if (ui.IsDescendantOf(game)) ui.Destroy();
            });
        }
        return undefined;
    }
    if (amount <= 0) return undefined;
    const stats = playerData?.FindFirstChild(plr.Name);
    const currency = stats?.FindFirstChild("Currency") as NumberValue | undefined;
    if (!currency || currency.Value < amount) return undefined;
    const sackTemplate = adminStuff?.FindFirstChild("Sack") as Model | undefined;
    if (!sackTemplate) return undefined;
    currency.Value -= amount;
    const sack = sackTemplate.Clone();
    (sack.FindFirstChild("Amount") as NumberValue).Value = amount;
    task.wait(0.25);
    sack.Parent = game.Workspace;
    (sack.FindFirstChild("Handler") as Script).Disabled = false;
    const hrp = plr.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
    if (hrp) {
        (sack.FindFirstChild("HumanoidRootPart") as BasePart | undefined ??
            sack.PrimaryPart)!;
        sack.SetPrimaryPartCFrame(hrp.CFrame.add(new Vector3(0, 0, -4)));
    }
    return true;
}

/**
 * size [targets] [scale]
 * Scales character motors and parts by the given percentage.
 */
function setCharacterScale(player: Player, size: number): void {
    const char = player.Character;
    if (!char) return;
    const percent = size;
    const motors: Motor6D[] = [];
    const hrp = char.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
    const rootJoint = hrp?.FindFirstChild("RootJoint") as Motor6D | undefined;
    if (rootJoint) motors.push(rootJoint);
    const torso = char.FindFirstChild("Torso");
    if (torso) {
        for (const m of torso.GetChildren()) {
            if (m.IsA("Motor6D")) motors.push(m);
        }
    }
    for (const m of motors) {
        m.C0 = new CFrame(m.C0.Position.mul(percent)).mul(m.C0.sub(m.C0.Position));
        m.C1 = new CFrame(m.C1.Position.mul(percent)).mul(m.C1.sub(m.C1.Position));
    }
    for (const part of char.GetChildren()) {
        if (part.IsA("BasePart")) {
            part.Size = part.Size.mul(percent);
        }
    }
}

export function cmdSize(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (value === undefined) return undefined;
    for (const v of targets as Player[]) {
        setCharacterScale(v, tonumber(value) ?? 1);
    }
    return true;
}

/**
 * burn [targets] [duration]
 * Applies a Burn damage packet to each target via DamageService.
 * TODO: DamageService — call DamageService.damage(plr, v.Character, packet).
 */
export function cmdBurn(plr: Player, targets: Targets | undefined, duration?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (duration === undefined) return undefined;
    const packet = {
        element: "Burn",
        typee: "Burn",
        damage: 1,
        stun: 0,
        speed: 0,
        knockback: undefined,
        knockbackduration: 0,
        blockable: false,
        blockbreak: true,
        ragdoll: true,
        subbable: false,
        burntime: tonumber(duration),
    };
    // TODO: DamageService — call DamageService.damage(plr, v.Character, packet) for each target
    for (const _v of targets as Player[]) {
        print("[AdminCommands] burn packet (TODO: DamageService):", packet);
    }
    return undefined; // Original did not return true
}

/**
 * ban [targetName]
 * Creates a StringValue in ServerStorage.BansData with attribute "BAN".
 * Self-destructs after 6 seconds (the BanHandler reads it).
 */
export function cmdBan(plr: Player, target: string | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!target) return undefined;
    const bansData = ServerStorage.FindFirstChild("BansData") as Folder | undefined;
    if (!bansData) return undefined;
    const userId = Players.GetUserIdFromNameAsync(tostring(target));
    const banVal = new Instance("StringValue");
    banVal.Value = tostring(userId);
    banVal.Name = plr.Name;
    banVal.SetAttribute("Which", "BAN");
    banVal.Parent = bansData;
    task.delay(6, () => {
        if (banVal.IsDescendantOf(game)) banVal.Destroy();
    });
    return true;
}

/**
 * addsp [targets] [value]
 * Adds SkillPoints to each target and fires a webhook.
 * TODO: DataService — persist through DataService.
 * TODO: WebhookService — replace fireWebhook call.
 */
export function cmdAddsp(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (value === undefined) return undefined;
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    for (const v of targets as Player[]) {
        const stats = playerData?.FindFirstChild(v.Name);
        const sp = stats?.FindFirstChild("SkillPoints") as NumberValue | undefined;
        if (sp) {
            sp.Value += tonumber(value) ?? 0;
            // TODO: WebhookService.fireWebhook(plr, "addsp", v, value)
        }
    }
    return true;
}

/**
 * to [targets]
 * Teleports the issuer to the first target's position.
 * Requires exactly one target.
 */
export function cmdTo(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets || (targets as Player[]).size() === 0) return undefined;
    if ((targets as Player[]).size() > 1) return undefined;
    const target = (targets as Player[])[0];
    const plrHRP = plr.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
    const tgtHRP = target.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
    if (plrHRP && tgtHRP) plrHRP.CFrame = tgtHRP.CFrame;
    return true;
}

/**
 * blind [targets]
 * Clones the BlindUI ScreenGui from AdminStuff into each target's PlayerGui.
 */
export function cmdBlind(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const adminStuff = ServerStorage.FindFirstChild("AdminStuff") as Folder | undefined;
    const blindTemplate = adminStuff?.FindFirstChild("BlindUI") as ScreenGui | undefined;
    if (!blindTemplate) return undefined;
    for (const v of targets as Player[]) {
        const clone = blindTemplate.Clone();
        clone.Parent = v.FindFirstChild("PlayerGui") as PlayerGui;
    }
    return true;
}

/**
 * vibe [targets]
 * Fully restores HP, Chakra, and Hunger for each target (or the issuer if no targets).
 */
export function cmdVibe(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;

    function fullRestore(v: Player): void {
        const char = v.Character;
        if (!char) return;
        const hum = char.FindFirstChild("Humanoid") as Humanoid | undefined;
        if (hum) hum.Health = hum.MaxHealth;
        const effects = char.FindFirstChild("Effects");
        const chakra = effects?.FindFirstChild("Chakra") as (NumberValue & { MaxValue: NumberValue }) | undefined;
        const hunger = effects?.FindFirstChild("Hunger") as (NumberValue & { MaxValue: NumberValue }) | undefined;
        if (chakra) chakra.Value = (chakra.FindFirstChild("MaxValue") as NumberValue)?.Value ?? chakra.Value;
        if (hunger) hunger.Value = (hunger.FindFirstChild("MaxValue") as NumberValue)?.Value ?? hunger.Value;
    }

    if (!targets || (targets as Player[]).size() === 0) {
        fullRestore(plr);
    } else {
        for (const v of targets as Player[]) {
            fullRestore(v);
        }
    }
    return true;
}

/**
 * noclip [targets]
 * Toggles noclip for each target. Fires NoclipRemote and toggles collision groups.
 */
export function cmdNoclip(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    const noclipRemote = remotes?.FindFirstChild("NoclipRemote") as RemoteEvent | undefined;
    const adminStuff = ServerStorage.FindFirstChild("AdminStuff") as Folder | undefined;
    const physicsService = game.GetService("PhysicsService");
    for (const v of targets as Player[]) {
        const char = v.Character;
        if (!char) continue;
        if (char.FindFirstChild("FlyAdmin")) continue;
        if (char.FindFirstChild("NoclipAdmin")) {
            noclipRemote?.FireClient(plr);
            task.wait(0.1);
            char.FindFirstChild("NoclipAdmin")?.Destroy();
            for (const part of char.GetChildren()) {
                if (part.IsA("BasePart")) {
                    physicsService.SetPartCollisionGroup(part, "Default");
                }
            }
        } else {
            const noclipScript = adminStuff?.FindFirstChild("NoclipAdmin") as LocalScript | undefined;
            if (noclipScript) {
                const clone = noclipScript.Clone();
                clone.Parent = char;
                (clone as Script).Disabled = false;
            }
            for (const part of char.GetChildren()) {
                if (part.IsA("BasePart")) {
                    physicsService.SetPartCollisionGroup(part, "Admin");
                }
            }
        }
    }
    return true;
}

/**
 * god [targets]
 * Gives each target an invisible ForceField named "AdminFF".
 */
export function cmdGod(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const ff = new Instance("ForceField");
        ff.Name = "AdminFF";
        ff.Visible = false;
        ff.Parent = v.Character;
    }
    return true;
}

/**
 * lobby
 * Teleports the issuer to the lobby place (ID 6885784521).
 * Blocked if the issuer is in combat.
 */
export function cmdLobby(plr: Player): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (plr.Character?.FindFirstChild("Effects")?.FindFirstChild("Combat")) return undefined;
    game.GetService("TeleportService").TeleportAsync(6885784521, [plr]);
    return true;
}

/**
 * unpants [targets]
 * Clears the Pants value in PlayerData for each target.
 * TODO: DataService — persist through DataService.
 */
export function cmdUnpants(plr: Player, targets: Targets | undefined, _value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (_value === undefined) return undefined;
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    for (const v of targets as Player[]) {
        const stats = playerData?.FindFirstChild(v.Name);
        const pants = stats?.FindFirstChild("Pants") as StringValue | undefined;
        if (pants) pants.Value = "";
    }
    return true;
}

/**
 * watch [targets] [spectateTarget?]
 * Forces issuer (or targets) to spectate a given player via CameraRemote.
 * Installs CameraManip script first if not present.
 */
export function cmdWatch(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    const cameraRemote = remotes?.FindFirstChild("CameraRemote") as RemoteEvent | undefined;
    const adminStuff = ServerStorage.FindFirstChild("AdminStuff") as Folder | undefined;

    function ensureCameraManip(char: Model): void {
        if (!char.FindFirstChild("CameraManip")) {
            const script = adminStuff?.FindFirstChild("CameraManip") as LocalScript | undefined;
            if (script) {
                const clone = script.Clone();
                clone.Parent = char;
                (clone as Script).Disabled = false;
                task.wait(0.05);
            }
        }
    }

    if (value === undefined) {
        if ((targets as Player[]).size() > 1) return undefined;
        const char = plr.Character;
        if (char) ensureCameraManip(char);
        cameraRemote?.FireClient(plr, (targets as Player[])[0]);
    } else {
        // value is a player name string — resolve it
        let spectateTarget: Player | undefined;
        const valueName = tostring(value).lower();
        for (const p of Players.GetPlayers()) {
            if (valueName === p.Name.lower().sub(1, valueName.size())) {
                spectateTarget = p;
                break;
            }
        }
        for (const v of targets as Player[]) {
            const char = v.Character;
            if (!char) continue;
            ensureCameraManip(char);
            cameraRemote?.FireClient(v, spectateTarget);
        }
    }
    return true;
}

/**
 * addryo [targets] [amount]
 * Adds `amount` to each target's Currency value in PlayerData.
 * TODO: DataService — persist through DataService.
 */
export function cmdAddryo(plr: Player, targets: Targets | undefined, amount?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    for (const v of targets as Player[]) {
        const stats = playerData?.FindFirstChild(v.Name);
        const currency = stats?.FindFirstChild("Currency") as NumberValue | undefined;
        if (currency) currency.Value = currency.Value + (tonumber(amount) ?? 0);
    }
    return true;
}

/**
 * kick [targets] [reason?]
 * Clears combat flag then kicks each target with an optional reason.
 */
export function cmdKick(plr: Player, targets: Targets | undefined, reason?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
    for (const v of targets as Player[]) {
        const effects = v.Character?.FindFirstChild("Effects");
        if (effects?.FindFirstChild("Combat")) {
            effects.FindFirstChild("Combat")?.Destroy();
            const stats = playerData?.FindFirstChild(v.Name);
            const combatLog = stats?.FindFirstChild("CombatLog") as BoolValue | undefined;
            if (combatLog) combatLog.Value = false;
        }
        task.wait(0.5);
        v.Kick(reason !== undefined ? tostring(reason) : undefined);
    }
    return true;
}

/**
 * gag [targets]
 * Adds a "Gagged" BoolValue to each target's Character.Effects.
 */
export function cmdGag(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const effects = v.Character?.FindFirstChild("Effects");
        if (!effects) continue;
        const gag = new Instance("BoolValue");
        gag.Name = "Gagged";
        gag.Parent = effects;
    }
    return true;
}

/**
 * screenshake [time] [intensity]
 * Fires screenShake RemoteEvent to all players.
 */
export function cmdScreenshake(plr: Player, timee: unknown, intensity?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (timee === undefined) return undefined;
    if (intensity === undefined) return undefined;
    const screenShake = ReplicatedStorage.FindFirstChild("screenShake") as RemoteEvent | undefined;
    for (const p of Players.GetPlayers()) {
        screenShake?.FireClient(p, timee, intensity);
    }
    return true;
}

/**
 * hat [targets] [hatAssetId]
 * Loads a hat accessory and parents it to each target's character.
 */
export function cmdHat(plr: Player, targets: Targets | undefined, hatId?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const insertService = game.GetService("InsertService");
    for (const v of targets as Player[]) {
        const hatModel = insertService.LoadAsset(tonumber(hatId) ?? 0);
        const newHat = hatModel.FindFirstChildOfClass("Accessory");
        if (newHat) newHat.Parent = v.Character;
    }
    return true;
}

/**
 * setmorph [targets] [morphName]
 * Applies a morph config to each target's PlayerData and inventory.
 * Delegates to MorphsConfig + CosmeticWeldService.
 * TODO: MorphsConfig and CosmeticWeldService — wire up when ported to TypeScript.
 */
export function cmdSetmorph(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (value === undefined) return undefined;
    // TODO: MorphsConfig — require(game.ServerScriptService.Config.MorphsConfig)[value]
    // TODO: CosmeticWeldService — WeldService.accessoryWeld(v.Character, morphPart)
    print("[AdminCommands] setmorph (TODO: MorphsConfig + CosmeticWeldService) morph=", value);
    return true;
}

/**
 * unwatch [targets]
 * Fires CameraRemote to each target with no arguments, resetting their camera.
 */
export function cmdUnwatch(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const remotes = ReplicatedStorage.FindFirstChild("AdminRemotes") as Folder | undefined;
    const cameraRemote = remotes?.FindFirstChild("CameraRemote") as RemoteEvent | undefined;
    for (const v of targets as Player[]) {
        cameraRemote?.FireClient(v);
        task.wait(0.05);
    }
    return true;
}

/**
 * volume [level]
 * Sets the volume of the AdminSound in SoundService.
 */
export function cmdVolume(plr: Player, volume: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (volume === undefined) return undefined;
    const adminSound = SoundService.FindFirstChild("AdminSound") as Sound | undefined;
    if (adminSound) adminSound.Volume = tonumber(volume) ?? 1;
    return true;
}

/**
 * speed [targets] [value?]
 * Sets AdminSpeed IntValue on each target's Effects. Removes it if no value given.
 */
export function cmdSpeed(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    for (const v of targets as Player[]) {
        const effects = v.Character?.FindFirstChild("Effects");
        if (!effects) continue;
        if (value === undefined) {
            effects.FindFirstChild("AdminSpeed")?.Destroy();
        } else {
            const speed = new Instance("IntValue");
            speed.Name = "AdminSpeed";
            speed.Value = tonumber(value) ?? 0;
            speed.Parent = effects;
        }
    }
    return true;
}

/**
 * bring [targets]
 * Teleports all targets to the issuer's position.
 */
export function cmdBring(plr: Player, targets: Targets | undefined): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    const plrHRP = plr.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
    if (!plrHRP) return undefined;
    for (const v of targets as Player[]) {
        const hrp = v.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
        if (hrp) hrp.CFrame = plrHRP.CFrame;
    }
    return true;
}

/**
 * removecurrency [villageName] [value]
 * Deducts from a village's bank in ReplicatedStorage.EconomyInfo.Villages.
 */
export function cmdRemovecurrency(plr: Player, targets: Targets | undefined, value?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (value === undefined) return undefined;
    const villages = (ReplicatedStorage.FindFirstChild("EconomyInfo") as Folder | undefined)
        ?.FindFirstChild("Villages") as Folder | undefined;
    if (!villages) return undefined;
    for (const v of targets as string[]) {
        const village = villages.FindFirstChild(v);
        const bank = village?.FindFirstChild("Bank") as NumberValue | undefined;
        if (bank) bank.Value = bank.Value - (tonumber(value) ?? 0);
    }
    return true;
}

/**
 * tp [targets] [destination: Player]
 * Teleports each target to the destination player's position.
 */
export function cmdTp(plr: Player, targets: Targets | undefined, target?: unknown): boolean | undefined {
    if (!hasRank(plr)) return undefined;
    if (!targets) return undefined;
    if (target === undefined) return undefined;
    const destPlayer = target as Player;
    const destHRP = destPlayer.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
    if (!destHRP) return undefined;
    for (const v of targets as Player[]) {
        const hrp = v.Character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
        if (hrp) hrp.CFrame = destHRP.CFrame;
    }
    return true;
}
