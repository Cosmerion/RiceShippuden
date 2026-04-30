import { Service, OnInit } from "@flamework/core";
import { ServerStorage } from "@rbxts/services";

/**
 * Flattens Jutsus and Tools folder hierarchies on startup,
 * then wires up FireSkill and DoFunction BindableEvents.
 */
@Service()
export class CleanUpService implements OnInit {
	onInit() {
		const jutsus = ServerStorage.WaitForChild("Jutsus") as Folder;
		const tools = ServerStorage.WaitForChild("Tools") as Folder;

		// Flatten Jutsus: pull ModuleScripts out of sub-folders, destroy empty folders
		for (const v of jutsus.GetDescendants()) {
			if (v.IsA("ModuleScript") && v.Parent?.IsA("Folder")) {
				v.Parent = jutsus;
			}
		}
		for (const v of jutsus.GetChildren()) {
			if (!v.IsA("ModuleScript")) v.Destroy();
		}

		// Flatten Tools: pull Tools out of sub-folders, destroy non-Tools
		for (const v of tools.GetDescendants()) {
			if (v.IsA("Tool") && v.Parent?.IsA("Folder")) {
				v.Parent = tools;
			}
		}
		for (const v of tools.GetChildren()) {
			if (!v.IsA("Tool")) v.Destroy();
		}

		// FireSkill BindableEvent — spawn jutsu module and call Jutsu(player)
		const fireSkill = ServerStorage.WaitForChild("FireSkill") as BindableEvent;
		fireSkill.Event.Connect((player: Player, skill: string) => {
			task.spawn(() => {
				const module = jutsus.FindFirstChild(skill) as ModuleScript | undefined;
				if (!module) return;
				const m = require(module) as { Jutsu: (player: Player) => void };
				m.Jutsu(player);
			});
		});

		// DoFunction BindableEvent — call func with args
		const doFunction = ServerStorage.WaitForChild("DoFunction") as BindableEvent;
		doFunction.Event.Connect((func: (...args: unknown[]) => void, args: unknown[]) => {
			func(...args);
		});
	}
}
