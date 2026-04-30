import { Service, OnStart } from "@flamework/core";
import { Lighting, Workspace } from "@rbxts/services";

function rgbToHSL(r: number, g: number, b: number): [number, number, number] {
	r /= 255; g /= 255; b /= 255;
	const max = math.max(r, g, b);
	const min = math.min(r, g, b);
	const l = (max + min) / 2;
	if (max === min) return [0, 0, l];
	const d = max - min;
	const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
	let h = 0;
	if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
	else if (max === g) h = (b - r) / d + 2;
	else h = (r - g) / d + 4;
	return [h / 6, s, l];
}

function determineColor(r: number, g: number, b: number): string | undefined {
	const [, , l] = rgbToHSL(r, g, b);
	const [h, s] = Color3.toHSV(Color3.fromRGB(r, g, b));

	if (s <= 0.1 && l >= 0.09 && l <= 0.9) return "Gray";
	if (math.clamp(l, 0.93, 1) === l) return "White";
	if (math.clamp(l, 0, 0.09) === l) return "Black";
	if (math.clamp(h, 0.21, 0.4) === h) return "Green";
	return undefined;
}

@Service()
export class SeasonService implements OnStart {
	onStart() {
		// Wait for map to be loaded before applying season
		const lighting = Lighting as Lighting & { Season?: StringValue; MAP_LOAD_DONE?: Instance };
		lighting.WaitForChild("MAP_LOAD_DONE", 30);

		const season = (lighting.FindFirstChild("Season") as StringValue | undefined)?.Value ?? "None";

		if (season === "Autumn") {
			this.applyAutumn();
		} else if (season === "Winter") {
			this.applyWinter();
		}
	}

	private applyAutumn(): void {
		const mapModel = Workspace.FindFirstChild("Map") as Model;
		if (!mapModel) return;

		for (const part of mapModel.GetDescendants()) {
			if (!part.IsA("BasePart")) continue;
			if (part.Material !== Enum.Material.Grass) continue;
			const col = part.Color;
			if (determineColor(col.R * 255, col.G * 255, col.B * 255) !== "Green") continue;

			const [h, s, v] = Color3.toHSV(col);
			const newH = math.random(6, 9) / 100;
			const newV = math.clamp(v + 0.2, 0, 1);
			part.Color = Color3.fromHSV(newH, s, newV);
			if (part.IsA("PartOperation") && !part.UsePartColor) {
				part.UsePartColor = true;
			}
		}

		(Lighting.FindFirstChild("Season") as StringValue | undefined)!.Value = "Autumn";
	}

	private applyWinter(): void {
		const mapModel = Workspace.FindFirstChild("Map") as Model;
		if (!mapModel) return;

		for (const part of mapModel.GetDescendants()) {
			if (part.IsA("BasePart")) {
				if (part.Material === Enum.Material.Grass) {
					const col = part.Color;
					if (determineColor(col.R * 255, col.G * 255, col.B * 255) === "Green") {
						if (!part.CanCollide) {
							part.Destroy();
						} else {
							part.Material = Enum.Material.Sand;
							part.Color = Color3.fromRGB(255, 255, 255);
							part.Name = "Snow";
						}
					}
				}
			} else if (part.IsA("Beam")) {
				if (part.Texture === "rbxassetid://1190623231") part.Enabled = false;
			} else if (part.IsA("ParticleEmitter")) {
				if (part.Texture === "rbxassetid://534953301") part.Enabled = false;
			}
		}

		const water = Workspace.FindFirstChild("Water") as Folder | undefined;
		if (water) {
			for (const part of water.GetChildren()) {
				if (!part.IsA("BasePart")) continue;
				if (part.FindFirstChild("DontChange")) continue;
				for (const v of part.GetChildren()) {
					if (v.IsA("Texture")) v.Destroy();
				}
				part.Color = Color3.fromRGB(175, 221, 255);
				part.Material = Enum.Material.Ice;
				part.Name = "Ice";
			}
		}

		(Lighting.FindFirstChild("Season") as StringValue | undefined)!.Value = "Winter";
	}
}
