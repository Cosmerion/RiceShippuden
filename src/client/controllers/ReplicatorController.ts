import { Controller, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage } from "@rbxts/services";

/**
 * Handles the Replicate remote fired from ReplicatorService.
 * Known events the server fires to this client:
 *   - "StopSprinting" { AnimationTweenTime }  → stop sprint animation
 *
 * TODO: additional replicate types will be found once StarterPlayerScripts.rbxm
 * is extracted — there are likely more request types piggy-backed on this remote.
 */
@Controller()
export class ReplicatorController implements OnStart {
	private replicateEvent = (
		ReplicatedStorage.WaitForChild("Remotes") as Folder
	).WaitForChild("Replicate") as RemoteEvent;

	onStart() {
		this.replicateEvent.OnClientEvent.Connect((requestType, data) => {
			this.handleReplicate(requestType as string, data as Record<string, unknown>);
		});
	}

	private handleReplicate(requestType: string, data: Record<string, unknown>) {
		if (requestType === "StopSprinting") {
			this.onStopSprinting(data.AnimationTweenTime as number | undefined);
		}
		// TODO: add more cases as they are discovered from rbxm extraction
	}

	private onStopSprinting(tweenTime?: number) {
		const character = Players.LocalPlayer.Character;
		if (!character) return;
		const humanoid = character.FindFirstChildOfClass("Humanoid");
		if (!humanoid) return;

		// Stop any sprint animation tracks
		for (const track of humanoid.GetPlayingAnimationTracks()) {
			if (track.Name === "Sprint" || track.Name === "Run") {
				track.Stop(tweenTime ?? 0.1);
			}
		}
		// TODO: also reset sprint state in SprintController
	}

	/** Fire a request to the server via the Replicate remote */
	fireServer(requestType: string, data?: unknown) {
		this.replicateEvent.FireServer(requestType, data);
	}
}
