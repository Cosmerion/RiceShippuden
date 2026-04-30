import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage, TextService } from "@rbxts/services";

const HINT_EVERY = 120;

const HINTS = [
	"Press 'P' to switch chat modes.",
	"Use Ally chat to talk to allied villages.",
	"Party chat only goes to your party members.",
	"Press '/' to focus chat quickly.",
];

@Service()
export class SystemChatService implements OnStart {
	private systemChat = ReplicatedStorage.WaitForChild("SystemChat") as RemoteFunction;
	private incomingChat = ReplicatedStorage.WaitForChild("IncomingChat") as RemoteEvent;
	private bubbleChat = ReplicatedStorage.WaitForChild("BubbleChat") as RemoteEvent;
	private economyInfo = ReplicatedStorage.WaitForChild("EconomyInfo") as Folder;

	private getAllies(villageName: string): string[] {
		const village = this.economyInfo
			.WaitForChild("Villages")
			.FindFirstChild(villageName) as Folder | undefined;
		if (!village) return [];
		const alliesVal = village.FindFirstChild("Allies") as StringValue | undefined;
		if (!alliesVal) return [];
		return alliesVal.Value.split(",").filter((s) => s.size() > 0);
	}

	private isAlly(a: string, b: string): boolean {
		if (a === b) return true;
		return this.getAllies(a).includes(b);
	}

	private getPartyId(player: Player): string | undefined {
		const attr = player.GetAttribute("PartyId");
		if (attr !== undefined && tostring(attr) !== "") return tostring(attr);
		return undefined;
	}

	private filterForUser(from: Player, toUserId: number, text: string): string {
		const [ok, result] = pcall(() => {
			const filter = TextService.FilterStringAsync(text, from.UserId);
			return filter.GetNonChatStringForUserAsync(toUserId);
		});
		return ok ? (result as string) : "[Message could not be filtered]";
	}

	private fireIncoming(to: Player, data: object, message: string): void {
		this.incomingChat.FireClient(to, { ...data, Message: message });
	}

	private broadcast(text: string, channel = "System"): void {
		const base = {
			Sender: "System",
			SenderColor: "System",
			Time: os.date("%H:%M:%S"),
			Channel: channel,
			Order: tick(),
			MessageColor: "Kage",
		};
		for (const plr of Players.GetPlayers()) {
			this.fireIncoming(plr, base, text);
		}
	}

	onStart() {
		this.systemChat.OnServerInvoke = (player: Player, ...args: unknown[]) => {
			const text = args[0] as string;
			const channel = (args[1] as string | undefined) ?? "All";
			const playerData = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
				?.FindFirstChild(player.Name) as Folder | undefined;
			if (!playerData) return;

			const rank = (playerData.FindFirstChild("Title") as StringValue | undefined)?.Value ?? "Genin";
			const village = (playerData.FindFirstChild("Village") as StringValue | undefined)?.Value ?? "Leaf";
			const name = (playerData.FindFirstChild("Name") as StringValue | undefined)?.Value ?? player.Name;
			const clan = (playerData.FindFirstChild("Clan") as StringValue | undefined)?.Value ?? "";

			const displayName = clan !== "" ? `${name} ${clan}` : name;
			const base = {
				Sender: displayName,
				SenderColor: village,
				Time: os.date("%H:%M:%S"),
				Channel: channel,
				Order: tick(),
				MessageColor: rank,
			};

			let recipients: Player[];

			if (channel === "Ally") {
				recipients = Players.GetPlayers().filter((plr) => {
					const plrData = (ServerStorage.FindFirstChild("PlayerData") as Folder | undefined)
						?.FindFirstChild(plr.Name) as Folder | undefined;
					const plrVillage = (plrData?.FindFirstChild("Village") as StringValue | undefined)?.Value ?? "";
					return this.isAlly(village, plrVillage);
				});
			} else if (channel === "Party") {
				const partyId = this.getPartyId(player);
				if (!partyId) {
					this.fireIncoming(player, { Sender: "System", SenderColor: "System", Time: os.date("%H:%M:%S"), Channel: "System", Order: tick(), MessageColor: "Kage" }, "You are not in a party.");
					return;
				}
				recipients = Players.GetPlayers().filter((plr) => this.getPartyId(plr) === partyId);
			} else {
				recipients = Players.GetPlayers();
			}

			for (const plr of recipients) {
				const filtered = this.filterForUser(player, plr.UserId, text);
				this.fireIncoming(plr, base, filtered);
				if (player.Character) {
					this.bubbleChat.FireClient(plr, player.Character, filtered);
				}
			}
		};

		task.spawn(() => {
			while (true) {
				task.wait(HINT_EVERY);
				if (HINTS.size() > 0) {
					this.broadcast(`[HINT] ${HINTS[math.random(0, HINTS.size() - 1)]}`, "Hint");
				}
			}
		});
	}
}
