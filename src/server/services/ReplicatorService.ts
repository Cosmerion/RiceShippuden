import { Service, OnStart } from "@flamework/core";
import { ReplicatedStorage } from "@rbxts/services";

interface VFXData {
	VFXName: string;
	ReplicateTo: unknown;
	Extra: unknown;
	SpawnType: "All" | "Single";
}

interface ReplicateData {
	AnimationTweenTime?: number;
	[key: string]: unknown;
}

@Service()
export class ReplicatorService implements OnStart {
	private remotes = ReplicatedStorage.WaitForChild("Remotes") as Folder;
	private replicateEvent = this.remotes.WaitForChild("Replicate") as RemoteEvent;
	private vfxEvent = this.remotes.WaitForChild("VFXEvent") as RemoteEvent;

	onStart() {
		this.replicateEvent.OnServerEvent.Connect((player, requestType, data) => {
			const character = player.Character;
			if (!character) return;

			if (requestType === "VFX") {
				const vfx = data as VFXData;
				if (vfx.SpawnType === "All") {
					this.vfxEvent.FireAllClients(vfx.VFXName, vfx.ReplicateTo, vfx.Extra);
				} else if (vfx.SpawnType === "Single") {
					this.vfxEvent.FireClient(player, vfx.VFXName, vfx.ReplicateTo, vfx.Extra);
				}
			}

			if (requestType === "StopSprint") {
				const d = data as ReplicateData;
				this.replicateEvent.FireClient(player, "StopSprinting", {
					AnimationTweenTime: d.AnimationTweenTime,
				});
			}
		});

		this.vfxEvent.OnServerEvent.Connect((player, vfxName, spawnType, character, extra) => {
			if (spawnType === "All") {
				this.vfxEvent.FireAllClients(vfxName, character, extra);
			} else if (spawnType === "Single") {
				this.vfxEvent.FireClient(player, vfxName, character, extra);
			}
		});
	}
}
