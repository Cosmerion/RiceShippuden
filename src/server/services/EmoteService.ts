import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, TweenService } from "@rbxts/services";

interface SongData {
	SoundId: string;
	Volume: number;
	PlaybackSpeed: number;
	Looped: boolean;
}

@Service()
export class EmoteService implements OnStart {
	private emoteStuff = ReplicatedStorage.WaitForChild("emotestuff") as Folder;
	private debounce = new Map<Player, boolean>();

	onStart() {
		const remoteEvent = this.emoteStuff.FindFirstChild("emoteEvent") as RemoteEvent;
		const emoteSong = this.emoteStuff.FindFirstChild("emotesong") as Sound;

		remoteEvent.OnServerEvent.Connect((player, command, song) => {
			const character = player.Character;
			if (!character) return;
			const hrp = character.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
			if (!hrp) return;

			if (command === "start") {
				if (this.debounce.get(player)) return;
				this.debounce.set(player, true);

				hrp.FindFirstChild("emotesong")?.Destroy();

				const clone = emoteSong.Clone() as Sound;
				const data = song as SongData;
				clone.Name = "emotesong";
				clone.SoundId = data.SoundId;
				clone.Volume = data.Volume;
				clone.PlaybackSpeed = data.PlaybackSpeed;
				clone.Looped = data.Looped;
				clone.Parent = hrp;
				clone.Play();

				task.delay(1, () => this.debounce.set(player, false));
			} else if (command === "stop") {
				const existing = hrp.FindFirstChild("emotesong") as Sound | undefined;
				if (existing) {
					TweenService.Create(existing, new TweenInfo(0.5), { Volume: 0 }).Play();
					task.delay(0.5, () => existing.IsDescendantOf(game) && existing.Destroy());
				}
			}
		});

		Players.PlayerRemoving.Connect((player) => this.debounce.delete(player));
	}
}
