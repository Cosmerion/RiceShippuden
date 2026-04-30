import { Service } from "@flamework/core";
import { Workspace } from "@rbxts/services";

@Service()
export class BotService {
	/** Find the nearest character to a bot. */
	findNearest(bot: Model): Model | undefined {
		const botHrp = bot.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
		if (!botHrp) return undefined;

		let lowest = math.huge;
		let nearest: Model | undefined;

		const alive = Workspace.FindFirstChild("Alive") as Folder | undefined;
		if (!alive) return undefined;

		for (const v of alive.GetChildren()) {
			if (!v.IsA("Model") || v === bot) continue;
			const hrp = v.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
			if (!hrp) continue;
			const dist = botHrp.Position.sub(hrp.Position).Magnitude;
			if (dist < lowest) {
				lowest = dist;
				nearest = v;
			}
		}

		return nearest;
	}

	/** Attack the nearest player — returns their HRP CFrame, position, and part. */
	attackPlayer(bot: Model): LuaTuple<[CFrame, Vector3, BasePart] | []> {
		const target = this.findNearest(bot);
		if (!target) return $tuple();
		const hrp = target.FindFirstChild("HumanoidRootPart") as BasePart;
		return $tuple(hrp.CFrame, hrp.Position, hrp);
	}
}
