import { Service, OnInit } from "@flamework/core";
import { Lighting, ServerStorage, Workspace } from "@rbxts/services";

/**
 * Clones map geometry from ServerStorage into Workspace at server startup,
 * then signals clients via a Lighting marker folder.
 */
@Service()
export class AddMapService implements OnInit {
	onInit() {
		const areas = ServerStorage.WaitForChild("Areas") as Folder;
		const water = ServerStorage.WaitForChild("Water") as Folder;
		const lod = ServerStorage.WaitForChild("LOD") as Instance;
		const map = ServerStorage.WaitForChild("Map") as Instance;

		// Clone Areas into workspace.Areas
		const wsAreas = Workspace.WaitForChild("Areas") as Folder;
		for (const v of areas.GetChildren()) {
			v.Clone().Parent = wsAreas;
		}

		// Clone Water into workspace.Water
		const wsWater = Workspace.WaitForChild("Water") as Folder;
		for (const v of water.GetChildren()) {
			v.Clone().Parent = wsWater;
		}

		// Clone LOD and Map into workspace.Map
		const wsMap = Workspace.WaitForChild("Map") as Folder;
		lod.Clone().Parent = wsMap;
		map.Clone().Parent = wsMap;

		// Signal that the map has finished loading
		const marker = new Instance("Folder");
		marker.Name = "MAP_LOAD_DONE";
		marker.Parent = Lighting;
	}
}
