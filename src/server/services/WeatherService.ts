import { Service, OnStart } from "@flamework/core";
import { Lighting, Workspace } from "@rbxts/services";

interface WeatherEntry {
	Item: string;
	Weight: number;
}

const CHANGE_TIME = 600;

const DEFAULT_WEATHER: WeatherEntry[] = [
	{ Item: "Clear", Weight: 50 },
	{ Item: "Cloudy", Weight: 25 },
	{ Item: "Light Rain", Weight: 12.5 },
	{ Item: "Rain", Weight: 7.5 },
	{ Item: "Thunderstorm", Weight: 5 },
];

const AREA_WEATHER: Record<string, WeatherEntry[]> = {
	Cloud: [
		{ Item: "Clear", Weight: 20 },
		{ Item: "Cloudy", Weight: 25 },
		{ Item: "Light Rain", Weight: 30 },
		{ Item: "Rain", Weight: 35 },
		{ Item: "Thunderstorm", Weight: 25 },
	],
	Mist: [
		{ Item: "Clear", Weight: 25 },
		{ Item: "Cloudy", Weight: 45 },
		{ Item: "Light Rain", Weight: 50 },
		{ Item: "Rain", Weight: 35 },
		{ Item: "Thunderstorm", Weight: 15 },
	],
	Sand: [
		{ Item: "Clear", Weight: 45 },
		{ Item: "Cloudy", Weight: 25 },
	],
};

@Service()
export class WeatherService implements OnStart {
	private getRandomItem(table: WeatherEntry[]): string {
		const total = table.reduce((sum, e) => sum + e.Weight, 0);
		let roll = math.random(total);
		for (const entry of table) {
			if (roll <= entry.Weight) return entry.Item;
			roll -= entry.Weight;
		}
		return table[0].Item;
	}

	onStart() {
		const areas = (Workspace.FindFirstChild("Areas") as Folder | undefined)?.GetChildren() ?? [];

		while (true) {
			Lighting.SetAttribute("Weather", this.getRandomItem(DEFAULT_WEATHER));

			for (const area of areas) {
				const areaTable = AREA_WEATHER[area.Name];
				if (areaTable) {
					area.SetAttribute("Weather", this.getRandomItem(areaTable));
				}
			}

			task.wait(CHANGE_TIME);
		}
	}
}
