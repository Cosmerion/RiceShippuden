import { Controller, OnStart } from "@flamework/core";
import { Workspace } from "@rbxts/services";

/**
 * Disables collision on Akatsuki door parts for whitelisted players.
 * This runs on the client for the player who has the Akatsuki GUI.
 */
@Controller()
export class AkatsukiDoorController implements OnStart {
	onStart() {
		task.spawn(() => {
			const mapFolder = Workspace.WaitForChild("Map") as Folder;

			for (const name of ["Akatsuki 1", "Akatsuki 2", "Akatsuki 3"]) {
				const part = mapFolder.WaitForChild(name) as BasePart;
				part.CanCollide = false;
			}
		});
	}
}
