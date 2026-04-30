/**
 * ModGuiService
 *
 * Flamework Service that clones the appropriate mod/owner GUI into a
 * privileged player's PlayerGui and wires up all of the server-side
 * RemoteFunction / RemoteEvent handlers.
 *
 * Mirrors the logic of:
 *   src/ServerScriptService/DevStuff/ModGuiHandler/init.server.luau
 *
 * Key rules applied:
 *   - wait(x)                      → task.wait(x)
 *   - spawn(fn)                    → task.spawn(() => fn())
 *   - delay(x, fn)                 → task.delay(x, fn)
 *   - game.Workspace               → workspace
 *   - script.OwnerModGui / NormalModGui → ReplicatedStorage.OwnerModGui / ReplicatedStorage.NormalModGui
 *   - WebhookService               → // TODO: WebhookService
 *   - Create / WipeModule          → // TODO: inject CreateService / WipeService
 *   - game.ServerStorage.PlayerData → ServerStorage.PlayerData (DataService owns profiles)
 */

import { Service, OnStart } from "@flamework/core";
import {
    Players,
    CollectionService,
    HttpService,
    ReplicatedStorage,
    ServerStorage,
    Workspace,
} from "@rbxts/services";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// Whitelist
// ---------------------------------------------------------------------------

const MOD_MENU_WHITELIST = {
    Owners: new Set<string>([
        "xshadowmarkerx",
        "IzukoOneForAll",
    ]),
    Mods: new Set<string>([
        "IzukoOneForAll",
    ]),
};

// ---------------------------------------------------------------------------
// Rank stat helper (mirrors the SetStat "Rank" branch)
// ---------------------------------------------------------------------------

function computeExperienceForRank(rank: number): number {
    const clamped = math.min(rank, 24);
    return (clamped * 30) + ((40 + (clamped * 1.2)) * clamped);
}

function computeHandsignExpForRank(rank: number): number {
    return (4000 / 24) * math.min(rank, 24);
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class ModGuiService implements OnStart {
    constructor(private dataService: DataService) {}

    onStart(): void {
        Players.PlayerAdded.Connect((player) => this.onPlayerAdded(player));

        // Handle players who joined before the service started
        for (const player of Players.GetPlayers()) {
            task.spawn(() => this.onPlayerAdded(player));
        }
    }

    // -----------------------------------------------------------------------
    // Private: player added
    // -----------------------------------------------------------------------

    private onPlayerAdded(player: Player): void {
        if (
            MOD_MENU_WHITELIST.Owners.has(player.Name) ||
            MOD_MENU_WHITELIST.Mods.has(player.Name)
        ) {
            // cmWhitelist was always empty in the original script
            this.giveGui(player, false);
        }
    }

    // -----------------------------------------------------------------------
    // Private: clone the correct GUI and wire up all handlers
    // -----------------------------------------------------------------------

    private giveGui(player: Player, isCM: boolean): void {
        // isCM was hardcoded to false in the original — preserved here.
        isCM = false;

        let guiClone: ScreenGui | undefined;

        if (MOD_MENU_WHITELIST.Owners.has(player.Name)) {
            const template = ReplicatedStorage.FindFirstChild("OwnerModGui") as ScreenGui | undefined;
            if (!template) {
                warn("[ModGuiService] OwnerModGui not found in ReplicatedStorage");
                return;
            }
            guiClone = template.Clone();
        } else if (MOD_MENU_WHITELIST.Mods.has(player.Name)) {
            const template = ReplicatedStorage.FindFirstChild("NormalModGui") as ScreenGui | undefined;
            if (!template) {
                warn("[ModGuiService] NormalModGui not found in ReplicatedStorage");
                return;
            }
            guiClone = template.Clone();
        } else {
            return;
        }

        // Set the IsCM flag inside the GUI
        const handler = guiClone.FindFirstChild("Handler") as Folder | undefined;
        const isCMValue = handler?.FindFirstChild("IsCM") as BoolValue | undefined;
        if (isCMValue) isCMValue.Value = isCM;

        // -------------------------------------------------------------------
        // Security helper: kicks an impersonating client
        // -------------------------------------------------------------------
        const assertCaller = (firingPlayer: Player): boolean => {
            if (firingPlayer !== player) {
                firingPlayer.Kick("Yeah, no");
                return false;
            }
            return true;
        };

        // -------------------------------------------------------------------
        // GetUptime — returns the distributed game time
        // -------------------------------------------------------------------
        const getUptime = guiClone.FindFirstChild("GetUptime") as RemoteFunction | undefined;
        if (getUptime) {
            getUptime.OnServerInvoke = (firingPlayer: Player) => {
                if (!assertCaller(firingPlayer)) return;
                return Workspace.DistributedGameTime;
            };
        }

        // -------------------------------------------------------------------
        // GetHeartbeat — always returns 0 (matches original)
        // -------------------------------------------------------------------
        const getHeartbeat = guiClone.FindFirstChild("GetHeartbeat") as RemoteFunction | undefined;
        if (getHeartbeat) {
            getHeartbeat.OnServerInvoke = (firingPlayer: Player) => {
                if (!assertCaller(firingPlayer)) return;
                return 0;
            };
        }

        // -------------------------------------------------------------------
        // GetStats — serialises the player's stat folder to JSON
        // -------------------------------------------------------------------
        const getStats = guiClone.FindFirstChild("GetStats") as RemoteFunction | undefined;
        if (getStats) {
            getStats.OnServerInvoke = (firingPlayer: Player, ...args: unknown[]) => {
                const requestedPlayer = args[0] as Player;
                if (!assertCaller(firingPlayer)) return;

                const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
                const statFolder = playerData?.FindFirstChild(requestedPlayer.Name) as Folder | undefined;
                if (!statFolder) return "Stats not loaded";

                const tbl: Record<string, unknown> = {};
                for (const v of statFolder.GetChildren()) {
                    if (!v.IsA("Folder")) {
                        tbl[v.Name] = (v as ValueBase).Value;
                    } else {
                        const newTbl: Array<{ ValName: string; ValValue?: unknown }> = [];
                        for (const child of v.GetChildren()) {
                            const entry: { ValName: string; ValValue?: unknown } = { ValName: child.Name };
                            pcall(() => {
                                entry.ValValue = (child as ValueBase).Value;
                            });
                            newTbl.push(entry);
                        }
                        tbl[v.Name] = newTbl;
                    }
                }
                return HttpService.JSONEncode(tbl);
            };
        }

        // -------------------------------------------------------------------
        // LoadCharacter — respawns a selected player
        // -------------------------------------------------------------------
        const loadCharacter = guiClone.FindFirstChild("LoadCharacter") as RemoteEvent | undefined;
        if (loadCharacter) {
            loadCharacter.OnServerEvent.Connect((firingPlayer: Player, selectedPlayer: unknown) => {
                if (!assertCaller(firingPlayer)) return;
                if (selectedPlayer && typeIs(selectedPlayer, "Instance") && selectedPlayer.IsA("Player")) {
                    selectedPlayer.LoadCharacter();
                    if (CollectionService.HasTag(selectedPlayer, "BeingHunted")) {
                        CollectionService.RemoveTag(selectedPlayer, "BeingHunted");
                    }
                }
            });
        }

        // -------------------------------------------------------------------
        // Teleport — moves selectedPlayer to selectedPlayer2's position
        // -------------------------------------------------------------------
        const teleport = guiClone.FindFirstChild("Teleport") as RemoteEvent | undefined;
        if (teleport) {
            teleport.OnServerEvent.Connect(
                (firingPlayer: Player, selectedPlayer: unknown, selectedPlayer2: unknown) => {
                    if (!assertCaller(firingPlayer)) return;
                    if (
                        selectedPlayer && typeIs(selectedPlayer, "Instance") && selectedPlayer.IsA("Player") &&
                        selectedPlayer2 && typeIs(selectedPlayer2, "Instance") && selectedPlayer2.IsA("Player")
                    ) {
                        const teleportChar = selectedPlayer.Character;
                        const destinationChar = selectedPlayer2.Character;
                        if (teleportChar && destinationChar) {
                            const destinationRoot = destinationChar.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
                            if (!destinationRoot) return;
                            // TODO: inject CreateService and call createService.create("TPSafe", 2, teleportChar)
                            //       and createService.create("TPSafe", 2, destinationChar)
                            (teleportChar.FindFirstChild("HumanoidRootPart") as BasePart).CFrame = destinationRoot.CFrame;
                        }
                    }
                },
            );
        }

        // -------------------------------------------------------------------
        // SetStat — writes a stat value, with special-case logic for "Rank"
        // -------------------------------------------------------------------
        const setStat = guiClone.FindFirstChild("SetStat") as RemoteEvent | undefined;
        if (setStat) {
            setStat.OnServerEvent.Connect(
                (firingPlayer: Player, selectedPlayer: unknown, selectedStat: unknown, statValue: unknown) => {
                    if (!assertCaller(firingPlayer)) return;
                    if (!selectedPlayer || !typeIs(selectedPlayer, "Instance") || !selectedPlayer.IsA("Player")) return;
                    if (!typeIs(selectedStat, "string") || !typeIs(statValue, "string")) return;

                    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
                    const statFolder = playerData?.FindFirstChild(selectedPlayer.Name) as Folder | undefined;
                    if (!statFolder) return;

                    const selectedStatValue = statFolder.FindFirstChild(selectedStat) as ValueBase | undefined;
                    if (!selectedStatValue) return;

                    if (selectedStatValue.ClassName === "NumberValue") {
                        const num = tonumber(statValue);
                        if (num !== undefined) (selectedStatValue as NumberValue).Value = num;

                    } else if (
                        selectedStatValue.ClassName === "IntValue" ||
                        selectedStatValue.ClassName === "IntConstrainedValue"
                    ) {
                        const num = tonumber(statValue);
                        if (num !== undefined) {
                            let intVal = math.floor(num);

                            if (selectedStat === "Rank") {
                                intVal = math.min(intVal, 24);
                                const rankSet = intVal;
                                const lastCDValue = statFolder.FindFirstChild("LastRankUp") as NumberValue | undefined;
                                const expValue = statFolder.FindFirstChild("Experience") as NumberValue | undefined;
                                const hsExpValue = statFolder.FindFirstChild("HandsignExperience") as NumberValue | undefined;
                                const spentSPValue = statFolder.FindFirstChild("SpentSkillPoints") as NumberValue | undefined;
                                const skillPointsValue = statFolder.FindFirstChild("SkillPoints") as NumberValue | undefined;

                                const lastCD = lastCDValue?.Value ?? 0;
                                if (lastCDValue) lastCDValue.Value = os.time();
                                if (expValue) expValue.Value = computeExperienceForRank(rankSet);
                                if (hsExpValue) hsExpValue.Value = computeHandsignExpForRank(rankSet);

                                if (spentSPValue && skillPointsValue && spentSPValue.Value < rankSet) {
                                    const needed = rankSet - spentSPValue.Value;
                                    spentSPValue.Value = rankSet;
                                    skillPointsValue.Value = skillPointsValue.Value + needed;
                                }

                                task.delay(0.1, () => {
                                    if (lastCDValue) lastCDValue.Value = lastCD;
                                });
                            }

                            (selectedStatValue as IntValue).Value = intVal;
                        }

                    } else if (selectedStatValue.ClassName === "BoolValue") {
                        if (statValue === "true") (selectedStatValue as BoolValue).Value = true;
                        else if (statValue === "false") (selectedStatValue as BoolValue).Value = false;

                    } else if (selectedStatValue.ClassName === "StringValue") {
                        const len = statValue.size();
                        let isTable = false;
                        if (len >= 2) {
                            const startChar = statValue.sub(1, 1);
                            const endChar = statValue.sub(len, len);
                            if (startChar === "[" && endChar === "]") isTable = true;
                        }
                        if (!isTable) (selectedStatValue as StringValue).Value = statValue;
                    }

                    // TODO: WebhookService — send audit log
                    // webhookService.send(url,
                    //   `${firingPlayer.Name} has set ${selectedPlayer.Name}'s ${selectedStat} value to ${statValue}.`,
                    //   "I-Spy");
                },
            );
        }

        // -------------------------------------------------------------------
        // RemoveStat — destroys a child of a stat folder
        // -------------------------------------------------------------------
        const removeStat = guiClone.FindFirstChild("RemoveStat") as RemoteEvent | undefined;
        if (removeStat) {
            removeStat.OnServerEvent.Connect(
                (firingPlayer: Player, selectedPlayer: unknown, selectedStat: unknown, removeName: unknown) => {
                    if (!assertCaller(firingPlayer)) return;
                    if (!selectedPlayer || !typeIs(selectedPlayer, "Instance") || !selectedPlayer.IsA("Player")) return;
                    if (!typeIs(selectedStat, "string") || !typeIs(removeName, "string")) return;

                    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
                    const statFolder = playerData?.FindFirstChild(selectedPlayer.Name) as Folder | undefined;
                    if (!statFolder) return;

                    const selectedStatFolder = statFolder.FindFirstChild(selectedStat) as Instance | undefined;
                    if (!selectedStatFolder) return;

                    const valToRemove = selectedStatFolder.FindFirstChild(removeName);
                    if (valToRemove) {
                        valToRemove.Destroy();
                        // Mirror the Gourd special-case from the original
                        if (removeName === "Gourd") {
                            const refillSand = statFolder
                                .FindFirstChild("Skills")
                                ?.FindFirstChild("Refill Sand");
                            if (refillSand) refillSand.Destroy();
                        }
                        // TODO: WebhookService — send audit log
                        // webhookService.send(url,
                        //   `${firingPlayer.Name} has removed ${removeName} from ${selectedPlayer.Name}'s ${selectedStat} value.`,
                        //   "I-Spy");
                    }
                },
            );
        }

        // -------------------------------------------------------------------
        // AddStat — creates a new Folder child inside a stat folder
        // -------------------------------------------------------------------
        const addStat = guiClone.FindFirstChild("AddStat") as RemoteEvent | undefined;
        if (addStat) {
            addStat.OnServerEvent.Connect(
                (firingPlayer: Player, selectedPlayer: unknown, selectedStat: unknown, addName: unknown) => {
                    if (!assertCaller(firingPlayer)) return;
                    if (!selectedPlayer || !typeIs(selectedPlayer, "Instance") || !selectedPlayer.IsA("Player")) return;
                    if (!typeIs(selectedStat, "string") || !typeIs(addName, "string")) return;

                    const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
                    const statFolder = playerData?.FindFirstChild(selectedPlayer.Name) as Folder | undefined;
                    if (!statFolder) return;

                    const selectedStatFolder = statFolder.FindFirstChild(selectedStat);
                    if (!selectedStatFolder) return;

                    const newFolder = new Instance("Folder");
                    newFolder.Name = addName;
                    newFolder.Parent = selectedStatFolder;

                    // TODO: WebhookService — send audit log
                    // webhookService.send(url,
                    //   `${firingPlayer.Name} has added ${addName} to ${selectedPlayer.Name}'s ${selectedStat} value.`,
                    //   "I-Spy");
                },
            );
        }

        // -------------------------------------------------------------------
        // GetStat — returns the Value of a single stat
        // -------------------------------------------------------------------
        const getStat = guiClone.FindFirstChild("GetStat") as RemoteFunction | undefined;
        if (getStat) {
            getStat.OnServerInvoke = (firingPlayer: Player, selectedPlayer: unknown, selectedStat: unknown) => {
                if (!assertCaller(firingPlayer)) return;
                if (!selectedPlayer || !typeIs(selectedPlayer, "Instance") || !selectedPlayer.IsA("Player")) {
                    return "ERROR, invalid player";
                }

                const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
                const statFolder = playerData?.FindFirstChild(selectedPlayer.Name) as Folder | undefined;
                if (!statFolder) return "ERROR, no playerdata found";

                if (!typeIs(selectedStat, "string")) return "ERROR, invalid stat name";
                const selectedStatValue = statFolder.FindFirstChild(selectedStat) as ValueBase | undefined;
                if (!selectedStatValue) return "ERROR, stat not found";
                return selectedStatValue.Value;
            };
        }

        // -------------------------------------------------------------------
        // Clown — applies clown cosmetics to a player's stat folder
        // -------------------------------------------------------------------
        const clown = guiClone.FindFirstChild("Clown") as RemoteEvent | undefined;
        if (clown) {
            clown.OnServerEvent.Connect((firingPlayer: Player, selectedPlayer: unknown) => {
                if (!assertCaller(firingPlayer)) return;
                if (!selectedPlayer || !typeIs(selectedPlayer, "Instance") || !selectedPlayer.IsA("Player")) return;

                const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
                const statFolder = playerData?.FindFirstChild(selectedPlayer.Name) as Folder | undefined;
                if (!statFolder) return;

                (statFolder.FindFirstChild("Hair") as StringValue | undefined)!.Value =
                    "15469944,29959866,398674241";
                (statFolder.FindFirstChild("SkinColor") as Color3Value | undefined)!.Value =
                    new Color3(254 / 255, 255 / 255, 255 / 255);
                (statFolder.FindFirstChild("HairColor") as Color3Value | undefined)!.Value =
                    new Color3(1, 0, 0);
                (statFolder.FindFirstChild("Shirt") as StringValue | undefined)!.Value =
                    "http://www.roblox.com/asset/?id=1067979931";
                (statFolder.FindFirstChild("Pants") as StringValue | undefined)!.Value =
                    "http://www.roblox.com/asset/?id=5290687543";
            });
        }

        // -------------------------------------------------------------------
        // Rejuvenate — restores health, chakra, and hunger to maximum
        // -------------------------------------------------------------------
        const rejuvenate = guiClone.FindFirstChild("Rejuvenate") as RemoteEvent | undefined;
        if (rejuvenate) {
            rejuvenate.OnServerEvent.Connect((firingPlayer: Player, selectedPlayer: unknown) => {
                if (!assertCaller(firingPlayer)) return;
                if (!selectedPlayer || !typeIs(selectedPlayer, "Instance") || !selectedPlayer.IsA("Player")) return;

                const echar = selectedPlayer.Character;
                if (!echar) return;
                const humanoid = echar.FindFirstChildOfClass("Humanoid");
                if (humanoid) humanoid.Health = humanoid.MaxHealth;

                const effects = echar.FindFirstChild("Effects") as Folder | undefined;
                if (effects) {
                    const chakra = effects.FindFirstChild("Chakra") as NumberValue & { MaxValue: IntConstrainedValue } | undefined;
                    if (chakra) chakra.Value = (chakra as unknown as { MaxValue: number }).MaxValue;

                    const hunger = effects.FindFirstChild("Hunger") as NumberValue & { MaxValue: IntConstrainedValue } | undefined;
                    if (hunger) hunger.Value = (hunger as unknown as { MaxValue: number }).MaxValue;
                }
            });
        }

        // -------------------------------------------------------------------
        // Wipe — wipes a player's data via WipeModule
        // -------------------------------------------------------------------
        const wipe = guiClone.FindFirstChild("Wipe") as RemoteEvent | undefined;
        if (wipe) {
            wipe.OnServerEvent.Connect((firingPlayer: Player, selectedPlayer: unknown) => {
                if (!assertCaller(firingPlayer)) return;
                if (!selectedPlayer || !typeIs(selectedPlayer, "Instance") || !selectedPlayer.IsA("Player")) return;
                // TODO: inject WipeService and call wipeService.wipe(selectedPlayer)
            });
        }

        // -------------------------------------------------------------------
        // AkatsukiHunt — starts an Akatsuki hunt on a player
        // -------------------------------------------------------------------
        const akatsukiHunt = guiClone.FindFirstChild("AkatsukiHunt") as RemoteEvent | undefined;
        if (akatsukiHunt) {
            akatsukiHunt.OnServerEvent.Connect((firingPlayer: Player, selectedPlayer: unknown) => {
                if (!assertCaller(firingPlayer)) return;
                if (!selectedPlayer || !typeIs(selectedPlayer, "Instance") || !selectedPlayer.IsA("Player")) return;

                const villages = ReplicatedStorage
                    .FindFirstChild("EconomyInfo")
                    ?.FindFirstChild("Villages") as Folder | undefined;
                const economyInfo = villages?.WaitForChild("Akatsuki", 30) as Folder | undefined;
                if (!economyInfo) return;

                const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
                const fStats = playerData?.FindFirstChild(firingPlayer.Name);
                const pStats = playerData?.FindFirstChild(selectedPlayer.Name);
                if (!pStats || !fStats) return;

                const pCharacter = selectedPlayer.Character;
                if (!pCharacter) return;

                const effects = pCharacter.FindFirstChild("Effects") as Folder | undefined;
                if (effects?.FindFirstChild("Carried")) return;
                if (effects?.FindFirstChild("Executable")) return;

                const humanoid = pCharacter.FindFirstChildOfClass("Humanoid");
                if (!humanoid) return;
                if (humanoid.Health <= humanoid.MaxHealth / 2) return;

                const anbuHitStatus = economyInfo.FindFirstChild("AnbuHitStatus") as StringValue | undefined;
                if (anbuHitStatus?.Value === "In Progress") {
                    warn("[ModGuiService] Anbu Hit already in progress");
                    return;
                }

                const cooldownsValue = economyInfo.FindFirstChild("Cooldowns") as StringValue | undefined;
                if (!cooldownsValue) return;

                const cds = HttpService.JSONDecode(cooldownsValue.Value) as Record<string, number>;
                const now = tick();
                const offCD =
                    cds["AkatsukiHit"] === undefined ||
                    (now - cds["AkatsukiHit"]) > 345600;

                if (offCD) {
                    // TODO: WebhookService — send audit log
                    // webhookService.send(url,
                    //   `The Akatsuki has started an hunt on ${selectedPlayer.Name}.`,
                    //   "Anbu Hits Webhook");

                    cds["AkatsukiHit"] = now;
                    cooldownsValue.Value = HttpService.JSONEncode(cds);

                    if (anbuHitStatus) anbuHitStatus.Value = "In Progress";

                    CollectionService.AddTag(selectedPlayer, "BeingHunted");

                    const beingHunted = new Instance("StringValue");
                    beingHunted.Name = "BeingHunted";
                    beingHunted.Value = "Akatsuki";
                    beingHunted.Parent = pCharacter;

                    task.spawn(() => {
                        task.wait(600);
                        beingHunted.Destroy();
                        if (CollectionService.HasTag(selectedPlayer, "BeingHunted")) {
                            CollectionService.RemoveTag(selectedPlayer, "BeingHunted");
                        }
                    });
                }
            });
        }

        // Parent the wired-up GUI to the player
        guiClone.Parent = player.FindFirstChildOfClass("PlayerGui");
    }
}
