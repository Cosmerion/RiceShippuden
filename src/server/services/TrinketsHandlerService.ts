import { Service, OnStart } from "@flamework/core";
import { ServerStorage, Workspace } from "@rbxts/services";
import { DebrisService } from "./DebrisService";

const TRINKET_SPAWN_TIME = 10;    // seconds between spawn ticks
const RARE_CHANCE = 175;          // 1-in-N chance for a rare trinket on a HighTierSpawn
const ARTIFACT_CHANCE = 4000;     // 1-in-N chance for an artifact on an Artifact spawn

@Service()
export class TrinketsHandlerService implements OnStart {
    constructor(private debrisService: DebrisService) {}

    onStart() {
        const ss = ServerStorage;
        const trinketSpawns = (Workspace.WaitForChild("Trinkets") as Folder).GetChildren() as BasePart[];
        const modelsFolder = ss.WaitForChild("Models") as Folder;

        const trinkets = (modelsFolder.WaitForChild("Trinkets") as Folder).GetChildren() as Model[];
        const rareTrinkets = (modelsFolder.WaitForChild("RareTrinket") as Folder).GetChildren() as Model[];
        const artifacts = (modelsFolder.WaitForChild("Artifact") as Folder).GetChildren() as Model[];

        task.spawn(() => {
            // TODO: "script['Script']" was a Script child of the original server script cloned
            // into each spawned trinket's ClickDetector. Replace the line below with a
            // ServerStorage lookup, e.g.:
            //   ServerStorage.WaitForChild("TrinketScript") as Script
            // The inline spawn loop below omits that per-trinket script; add it back once
            // the script asset is available in ServerStorage.

            while (true) {
                const chosenSpawn = trinketSpawns[math.random(0, trinketSpawns.size() - 1)];

                // Only spawn on empty slots (no existing Part or UnionOperation children)
                const hasUnion = chosenSpawn.FindFirstChildOfClass("UnionOperation") !== undefined;
                const hasPart = chosenSpawn.FindFirstChildOfClass("Part") !== undefined;

                if (!hasUnion && !hasPart) {
                    let trinket: Model | undefined;

                    if (
                        chosenSpawn.Name === "HighTierSpawn" &&
                        math.random(1, RARE_CHANCE) === 1
                    ) {
                        trinket = rareTrinkets[math.random(0, rareTrinkets.size() - 1)].Clone();
                    } else if (
                        chosenSpawn.Name === "Artifact" &&
                        math.random(1, ARTIFACT_CHANCE) === 1
                    ) {
                        trinket = artifacts[math.random(0, artifacts.size() - 1)].Clone();
                    } else if (
                        chosenSpawn.Name !== "HighTierSpawn" &&
                        chosenSpawn.Name !== "Artifact"
                    ) {
                        trinket = trinkets[math.random(0, trinkets.size() - 1)].Clone();
                    }

                    if (trinket) {
                        trinket.Parent = chosenSpawn;
                        const primaryPart = trinket.PrimaryPart as BasePart | undefined;
                        if (primaryPart) primaryPart.Position = chosenSpawn.Position;
                        this.debrisService.addItem(trinket, 100);
                    }
                }

                task.wait(TRINKET_SPAWN_TIME);
            }
        });
    }
}
