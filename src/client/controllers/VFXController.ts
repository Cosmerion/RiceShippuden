import { Controller, OnStart } from "@flamework/core";
import { ReplicatedStorage } from "@rbxts/services";

/**
 * Handles VFXEvent remote fired from ReplicatorService.
 * Server fires: VFXEvent.FireAllClients(vfxName, replicateTo, extra)
 *              or VFXEvent.FireClient(player, vfxName, replicateTo, extra)
 *
 * TODO: implement actual VFX spawning logic once the VFX module scripts
 * are extracted from StarterPlayerScripts.rbxm (LocalEffects folder).
 */
@Controller()
export class VFXController implements OnStart {
	private vfxEvent = (
		ReplicatedStorage.WaitForChild("Remotes") as Folder
	).WaitForChild("VFXEvent") as RemoteEvent;

	onStart() {
		this.vfxEvent.OnClientEvent.Connect((vfxName, replicateTo, extra) => {
			this.spawnVFX(vfxName as string, replicateTo as Instance | CFrame, extra);
		});
	}

	private spawnVFX(vfxName: string, replicateTo: Instance | CFrame, extra: unknown) {
		// TODO: look up vfxName in LocalEffects folder and spawn accordingly
		// Matches original LocalEffects.Remotes pattern from old Aero client
		const localEffects = ReplicatedStorage.FindFirstChild("LocalEffects") as Folder | undefined;
		if (!localEffects) return;

		const vfxModule = localEffects.FindFirstChild(vfxName, true) as ModuleScript | undefined;
		if (!vfxModule) {
			warn(`[VFXController] VFX not found: ${vfxName}`);
			return;
		}

		// TODO: call the vfx module's spawn function
		// const vfx = require(vfxModule) as { Spawn: (to: unknown, extra: unknown) => void };
		// vfx.Spawn(replicateTo, extra);
	}
}
