import { Service, OnStart } from "@flamework/core";
import { ReplicatedStorage } from "@rbxts/services";

// TODO: inject WebhookService when converted
const WEBHOOK_URL = "";

/**
 * Listens for exploit detection events and logs them.
 * The client fires "Death" when it detects a Synapse injection attempt.
 */
@Service()
export class CollectorService implements OnStart {
	onStart() {
		const deathRemote = ReplicatedStorage.WaitForChild("Death") as RemoteEvent;

		deathRemote.OnServerEvent.Connect((player) => {
			warn(`[CollectorService] Exploit detected: ${player.Name} [${player.UserId}]`);
			// TODO: webHook:Send — `${player.Name} [${player.UserId}] has been caught injecting Synapse.`
		});
	}
}
