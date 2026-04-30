import { Controller, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage } from "@rbxts/services";

/**
 * Handles party pings fired from PingService.
 * Server fires: pingremote.FireClient(player, [position, pingValue, senderName, senderDisplayName])
 * Client fires: pingremote.FireServer(mousePosition, pingValue)
 *
 * TODO: build the ping indicator UI once StarterPlayerScripts.rbxm is extracted.
 */
@Controller()
export class PingController implements OnStart {
	private pingRemote = ReplicatedStorage.WaitForChild("pingremote") as RemoteEvent;

	onStart() {
		this.pingRemote.OnClientEvent.Connect((data) => {
			const [position, pingValue, senderName, displayName] = data as [
				Vector3,
				unknown,
				string,
				string,
			];
			this.showPing(position, pingValue, senderName, displayName);
		});
	}

	private showPing(position: Vector3, pingValue: unknown, senderName: string, displayName: string) {
		// TODO: show a world-space ping indicator at `position`
		// pingValue may encode the ping type (e.g. danger, move-here)
		print(`[PingController] Ping from ${displayName} at`, position);
	}

	/** Fire a ping to the server at the given world position */
	sendPing(worldPosition: Vector3, pingValue?: unknown) {
		this.pingRemote.FireServer(worldPosition, pingValue);
	}
}
