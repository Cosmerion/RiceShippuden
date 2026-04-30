import { Service, OnStart } from "@flamework/core";
import { Workspace, ReplicatedStorage } from "@rbxts/services";

@Service()
export class KamuiService implements OnStart {
	onStart() {
		if (!Workspace.FindFirstChild("KamuiDimension")) {
			const template = ReplicatedStorage.FindFirstChild("KamuiDimension");
			if (template) {
				const kd = template.Clone();
				kd.Parent = Workspace;
			}
		}
	}
}
