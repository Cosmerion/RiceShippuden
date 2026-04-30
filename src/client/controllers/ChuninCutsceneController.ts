import { Controller, OnStart } from "@flamework/core";
import { ReplicatedStorage } from "@rbxts/services";

/**
 * ChuninCutsceneClient — was a LocalScript in StarterPlayerScripts.rbxm.
 * Plays cutscene sequences for the Chunin Exam stages.
 *
 * Server side: ChuninCutsceneCommandHandler.server.luau fires commands via remote.
 *
 * TODO: full implementation requires ChuninCutsceneClient source from rbxm.
 *       Known: the server fires cutscene commands through a RemoteEvent.
 */
@Controller()
export class ChuninCutsceneController implements OnStart {
	// TODO: verify the exact remote name from the server script
	private cutsceneRemote: RemoteEvent | undefined;

	onStart() {
		const remotes = ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined;
		this.cutsceneRemote = remotes?.FindFirstChild("ChuninCutscene") as RemoteEvent | undefined;

		if (this.cutsceneRemote) {
			this.cutsceneRemote.OnClientEvent.Connect((command, ...args) => {
				this.handleCutsceneCommand(command as string, args);
			});
		}
	}

	private handleCutsceneCommand(command: string, args: unknown[]) {
		// TODO: implement cutscene camera movements, text, fades, etc.
		print(`[ChuninCutsceneController] Command: ${command}`, args);
	}
}
