import { Service, OnStart } from "@flamework/core";
import { Lighting, ReplicatedStorage, ServerStorage } from "@rbxts/services";

/**
 * Handles server-side permadeath and kill multiplier settings
 * updated via the UpdateServer remote (admin tool).
 */
@Service()
export class PDEventHandlerService implements OnStart {
	onStart() {
		const updateServer = ReplicatedStorage.WaitForChild("UpdateServer") as RemoteEvent;
		const killMultiplier = ServerStorage.WaitForChild("KillMultiplier") as IntValue;
		const permadeathChance = ServerStorage.WaitForChild("PermadeathChance") as IntValue;
		const permadeath = Lighting.WaitForChild("Permadeath") as BoolValue;
		const wipeLog = Lighting.WaitForChild("WipeLog") as BoolValue;

		updateServer.OnServerEvent.Connect((_plr, tab) => {
			const args = tab as [number, number, boolean?];
			const [uno, dos, tres] = args;
			if (uno === undefined || dos === undefined) return;

			killMultiplier.Value = uno;
			permadeathChance.Value = dos;
			wipeLog.Value = tres ?? false;
		});

		permadeathChance.Changed.Connect(() => {
			permadeath.Value = permadeathChance.Value > 0;
		});
	}
}
