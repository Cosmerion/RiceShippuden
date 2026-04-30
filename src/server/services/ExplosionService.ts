import { Service } from "@flamework/core";
import { ReplicatedStorage } from "@rbxts/services";

@Service()
export class ExplosionService {
	private remote = ReplicatedStorage.WaitForChild("Remotes")
		.WaitForChild("ExplosionEffect") as RemoteEvent;

	explosion(pos: Vector3, size: number, color?: Color3): void {
		this.remote.FireAllClients(pos, size, color);
	}
}
