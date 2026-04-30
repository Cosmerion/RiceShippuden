import { Service, OnStart } from "@flamework/core";
import { ServerStorage } from "@rbxts/services";

// PlantInfo folder structure created per-plant:
//   PlantInfo/
//     Rotten   (BoolValue)
//     PlantType (StringValue)
//     GrowthStage (IntValue)
//     MaxStages   (IntValue)

const STAGE_TIME = 60; // seconds per growth stage

interface PlantUpdateInfo {
    Name: string;       // plant type name (matches a child of script.PlantModels)
    Player: Player;     // the player who planted it
}

@Service()
export class FarmHandlerService implements OnStart {
    // The BindableFunction "UpdatePlant" is expected in ServerScriptService or wherever the
    // original script was placed.  We wire up the same callback via the Flamework service.
    // TODO: Confirm where the UpdatePlant BindableFunction lives and adjust WaitForChild path.
    onStart() {
        // TODO: Locate "PlantModels" folder — originally accessed via script.PlantModels.
        // Replace the line below with the correct ServerStorage (or ReplicatedStorage) path.
        const plantModelsFolder = ServerStorage.WaitForChild("PlantModels") as Folder;
        const toolsFolder = ServerStorage.WaitForChild("Tools") as Folder;

        // Wire up the BindableFunction so other scripts can call UpdatePlant
        // TODO: Adjust the path to UpdatePlant if it is not in ServerStorage.
        const updatePlantBF = ServerStorage.WaitForChild("UpdatePlant") as BindableFunction;
        updatePlantBF.OnInvoke = (plantInstance: BasePart, addOrRemove: boolean, info: PlantUpdateInfo) => {
            return this.updatePlant(plantInstance, addOrRemove, info, plantModelsFolder, toolsFolder);
        };
    }

    private updatePlant(
        plantInstance: BasePart,
        addOrRemove: boolean,
        info: PlantUpdateInfo,
        plantModelsFolder: Folder,
        toolsFolder: Folder,
    ): boolean | void {
        const existingPlantInfo = plantInstance.FindFirstChild("PlantInfo") as Folder | undefined;

        if (existingPlantInfo) {
            if (!addOrRemove) {
                existingPlantInfo.Destroy();
            }
            return;
        } else {
            if (!addOrRemove) return;
        }

        // ── Create PlantInfo folder ────────────────────────────────────────────
        const plantInfo = new Instance("Folder");
        plantInfo.Name = "PlantInfo";
        plantInfo.Parent = plantInstance;

        const rotten = new Instance("BoolValue");
        rotten.Value = false;
        rotten.Name = "Rotten";
        rotten.Parent = plantInfo;

        const plantType = new Instance("StringValue");
        plantType.Name = "PlantType";
        plantType.Value = info.Name;
        plantType.Parent = plantInfo;

        const serverInfo = plantModelsFolder.FindFirstChild(plantType.Value) as Folder;

        const growthStage = new Instance("IntValue");
        growthStage.Name = "GrowthStage";
        growthStage.Value = 1;
        growthStage.Parent = plantInfo;

        const maxStages = new Instance("IntValue");
        maxStages.Name = "MaxStages";
        maxStages.Value = serverInfo.GetChildren().size() - 1;
        maxStages.Parent = plantInfo;

        let currentModel: Model | undefined;

        const updateModel = (newModelTemplate: Model) => {
            if (currentModel?.Parent) currentModel.Destroy();

            const newModel = newModelTemplate.Clone();
            const primaryPart = newModel.PrimaryPart as BasePart;
            const dirtTopCF = plantInstance.CFrame.mul(
                new CFrame(0, plantInstance.Size.Y / 2, 0),
            );
            newModel.SetPrimaryPartCFrame(
                dirtTopCF.mul(new CFrame(0, primaryPart.Size.Y / 2, 0)),
            );
            currentModel = newModel;

            for (const v of newModel.GetDescendants()) {
                if (v.IsA("BasePart")) {
                    v.CanCollide = false;
                    v.Anchored = true;
                }
            }
            newModel.PrimaryPart!.Transparency = 1;
            newModel.Parent = plantInstance;
        };

        const onNewStage = () => {
            // First call updateModel (mirrors the original which called it then re-did the
            // work manually — we keep a single updateModel call here for clarity).
            const stageModel = serverInfo.FindFirstChild(
                tostring(growthStage.Value),
            ) as Model | undefined;
            if (!stageModel) return;

            updateModel(stageModel);

            // At max stage add a ClickDetector for harvesting
            if (growthStage.Value >= maxStages.Value && currentModel?.Parent) {
                const clickDetector = new Instance("ClickDetector");
                clickDetector.Parent = currentModel;
                clickDetector.MouseClick.Connect((plr: Player) => {
                    if (!rotten.Value) {
                        if (plr !== info.Player) return;
                    }
                    if (!plantInfo.Parent) return;
                    plantInfo.Destroy();
                    if (!rotten.Value) {
                        const tool = toolsFolder.FindFirstChild(plantType.Value) as Tool | undefined;
                        if (tool) tool.Clone().Parent = plr.FindFirstChildOfClass("Backpack") as Backpack;
                    }
                });
            }
        };

        growthStage.GetPropertyChangedSignal("Value").Connect(onNewStage);

        plantInfo.GetPropertyChangedSignal("Parent").Connect(() => {
            if (!plantInfo.Parent) {
                if (currentModel?.Parent) currentModel.Destroy();
            }
        });

        onNewStage();

        // ── Growth timer ───────────────────────────────────────────────────────
        task.spawn(() => {
            while (plantInfo.Parent && growthStage.Value < maxStages.Value) {
                task.wait(STAGE_TIME);
                if (plantInfo.Parent) {
                    growthStage.Value += 1;
                }
            }

            // After reaching max stage, wait before marking rotten
            task.delay(STAGE_TIME * 6, () => {
                if (plantInfo.Parent) {
                    rotten.Value = true;
                    const rottenModel = serverInfo.FindFirstChild("Rotten") as Model | undefined;
                    if (rottenModel) updateModel(rottenModel);
                }
            });
        });

        return true;
    }
}
