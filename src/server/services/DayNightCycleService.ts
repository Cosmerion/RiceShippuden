import { Service, OnStart } from "@flamework/core";
import { Lighting, ReplicatedStorage } from "@rbxts/services";

const MINUTES_IN_DAY = 24 * 60;
const DAY_LENGTH_NIGHT = 20;  // minutes (faster nights)
const DAY_LENGTH_DAY = 30;    // minutes (slower days)

@Service()
export class DayNightCycleService implements OnStart {
	onStart() {
		// Skip during Chunin Exams
		if (ReplicatedStorage.FindFirstChild("IsChuninExams")) return;

		let dayLength = 45;
		let cycleTime = dayLength * 60;
		let timeRatio = MINUTES_IN_DAY / cycleTime;
		let startTime = tick() - (Lighting.GetMinutesAfterMidnight() / MINUTES_IN_DAY) * cycleTime;
		let endTime = startTime + cycleTime;

		while (true) {
			const currentTime = tick();
			const clockTime = Lighting.ClockTime;
			const isNight = (clockTime < 6 && clockTime > 0) || (clockTime > 18 && clockTime < 24);

			const targetLength = isNight ? DAY_LENGTH_NIGHT : DAY_LENGTH_DAY;
			if (dayLength !== targetLength) {
				dayLength = targetLength;
				cycleTime = dayLength * 60;
				timeRatio = MINUTES_IN_DAY / cycleTime;
				startTime = tick() - (Lighting.GetMinutesAfterMidnight() / MINUTES_IN_DAY) * cycleTime;
				endTime = startTime + cycleTime;
			}

			if (currentTime > endTime) {
				startTime = endTime;
				endTime = startTime + cycleTime;
			}

			Lighting.SetMinutesAfterMidnight((currentTime - startTime) * timeRatio);
			task.wait(1 / 15);
		}
	}
}
