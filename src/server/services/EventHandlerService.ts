import { Service, OnStart } from "@flamework/core";
import { Players, Workspace } from "@rbxts/services";

const EVENT_WAIT_TIME = 1800; // seconds between auto events
const EVENT_TYPES = ["CTF"] as const;

@Service()
export class EventHandlerService implements OnStart {
	onStart() {
		const automatedEvents = Workspace.WaitForChild("Automated Events") as BindableFunction;

		task.spawn(() => {
			while (true) {
				task.wait(EVENT_WAIT_TIME);
				const eventChosen = EVENT_TYPES[math.random(0, EVENT_TYPES.size() - 1)];
				const currentPlayers = Players.GetPlayers();
				automatedEvents.Invoke(eventChosen, currentPlayers);
			}
		});
	}
}
