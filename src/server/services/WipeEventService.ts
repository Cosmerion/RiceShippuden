import { Service, OnStart } from "@flamework/core";

const CHECK_INTERVAL = 1800;  // seconds between wipe checks
const WIPE_DURATION = 900;    // seconds the wipe event lasts

/**
 * Randomly triggers a server wipe event every 30 minutes (1 in 3 chance).
 * Sets WipeEvent IntValue in ServerScriptService to true for the duration.
 */
@Service()
export class WipeEventService implements OnStart {
	onStart() {
		const wipeEvent = game.GetService("ServerScriptService")
			.WaitForChild("WipeEvent") as IntValue;

		task.spawn(() => {
			while (true) {
				task.wait(CHECK_INTERVAL);
				if (math.random(1, 3) === 1) {
					wipeEvent.Value = 1;
					task.wait(WIPE_DURATION);
					wipeEvent.Value = 0;
				}
			}
		});
	}
}
