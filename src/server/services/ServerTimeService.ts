import { Service, OnStart } from "@flamework/core";
import { ReplicatedStorage, RunService } from "@rbxts/services";

const SERVER_TIME_RATE = 60;

@Service()
export class ServerTimeService implements OnStart {
	private serverTime = ReplicatedStorage.WaitForChild("ServerTime") as IntValue;
	private accumulated = 0;

	onStart() {
		RunService.Heartbeat.Connect((dt) => {
			this.accumulated += dt;
			if (this.accumulated > SERVER_TIME_RATE) {
				this.accumulated -= SERVER_TIME_RATE;
				this.serverTime.Value += SERVER_TIME_RATE;
			}
		});
	}
}
