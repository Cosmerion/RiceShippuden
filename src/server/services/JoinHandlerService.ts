import { Service, OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";

interface TeleportInfo {
	Type: string;
	[key: string]: unknown;
}

interface TeleportData {
	NoPds?: boolean;
	TeleportInfo?: TeleportInfo;
}

@Service()
export class JoinHandlerService implements OnStart {
	private noPds = false;

	// TODO: inject PDService when converted
	private readonly teleportHandlers: Record<string, (player: Player, info: TeleportInfo) => void> = {
		PD: (player, info) => {
			// TODO: PDHandler.StartPD()
		},
	};

	onStart() {
		const isReserved =
			game.PrivateServerId !== "" && game.PrivateServerOwnerId === 0;

		Players.PlayerAdded.Connect((player) => {
			if (player.UserId < 0) return;

			const joinData = player.GetJoinData();
			const teleportData = joinData.TeleportData as TeleportData | undefined;

			if (!isReserved && teleportData) {
				if (teleportData.NoPds) this.noPds = true;

				if (teleportData.TeleportInfo) {
					const handler = this.teleportHandlers[teleportData.TeleportInfo.Type];
					if (handler) {
						handler(player, teleportData.TeleportInfo);
					}
				}
			}
		});
	}

	isNoPds(): boolean {
		return this.noPds;
	}
}
