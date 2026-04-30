import { Service, OnStart } from "@flamework/core";
import { ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "./DamageService";
import { DamagePacket } from "shared/types/DamagePacket";

@Service()
export class SelfDamageService implements OnStart {
	constructor(private damageService: DamageService) {}

	onStart() {
		const remote = ReplicatedStorage.WaitForChild("Remotes")
			.WaitForChild("SelfDamage") as RemoteEvent;

		remote.OnServerEvent.Connect((player, rawPacket) => {
			const character = player.Character;
			if (!character) return;

			const packet = rawPacket as DamagePacket;
			packet.damage = math.max(packet.damage, 0);
			this.damageService.damage(character, character, packet);
		});
	}
}
