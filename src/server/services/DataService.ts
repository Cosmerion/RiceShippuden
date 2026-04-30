import { Service, OnInit, OnStart } from "@flamework/core";
import ProfileService from "@rbxts/profileservice";
import { Players } from "@rbxts/services";
import { DefaultPlayerData, PlayerData } from "shared/types/PlayerData";

type Profile = ReturnType<typeof ProfileStore.LoadProfileAsync>;

const PROFILE_STORE_KEY = "PlayerData_v1";

const ProfileStore = ProfileService.GetProfileStore(PROFILE_STORE_KEY, DefaultPlayerData);

@Service()
export class DataService implements OnInit, OnStart {
	private profiles = new Map<Player, Profile>();

	onInit() {
		Players.PlayerAdded.Connect((player) => this.onPlayerAdded(player));
		Players.PlayerRemoving.Connect((player) => this.onPlayerRemoving(player));
	}

	onStart() {
		// Handle any players who joined before the service started
		for (const player of Players.GetPlayers()) {
			task.spawn(() => this.onPlayerAdded(player));
		}
	}

	private onPlayerAdded(player: Player) {
		const profile = ProfileStore.LoadProfileAsync(`Player_${player.UserId}`);

		if (!profile) {
			// ProfileService failed to load — kick the player to avoid data loss
			player.Kick("Failed to load your data. Please rejoin.");
			return;
		}

		profile.AddUserId(player.UserId);
		profile.Reconcile(); // fills in any missing keys from DefaultPlayerData

		profile.ListenToRelease(() => {
			this.profiles.delete(player);
			player.Kick("Your session was released. Please rejoin.");
		});

		if (!player.IsDescendantOf(Players)) {
			// Player left while loading
			profile.Release();
			return;
		}

		this.profiles.set(player, profile);
	}

	private onPlayerRemoving(player: Player) {
		const profile = this.profiles.get(player);
		if (profile) {
			profile.Release();
			this.profiles.delete(player);
		}
	}

	/** Get a player's profile data. Returns undefined if not loaded yet. */
	getProfile(player: Player): Profile | undefined {
		return this.profiles.get(player);
	}

	/** Get a specific stat from a player's data. */
	getStat<K extends keyof PlayerData>(player: Player, key: K): PlayerData[K] | undefined {
		return this.profiles.get(player)?.Data[key];
	}

	/** Set a specific stat on a player's data. */
	setStat<K extends keyof PlayerData>(player: Player, key: K, value: PlayerData[K]): void {
		const profile = this.profiles.get(player);
		if (!profile) return;
		profile.Data[key] = value;
	}

	/** Update a stat with a function (safe read-modify-write). */
	updateStat<K extends keyof PlayerData>(
		player: Player,
		key: K,
		updater: (current: PlayerData[K]) => PlayerData[K],
	): void {
		const profile = this.profiles.get(player);
		if (!profile) return;
		profile.Data[key] = updater(profile.Data[key]);
	}

	/** Wait until a player's profile is loaded. Yields. */
	waitForProfile(player: Player): Profile {
		while (!this.profiles.has(player)) {
			task.wait(0.1);
		}
		return this.profiles.get(player)!;
	}

	/** Check if a player's data is loaded. */
	isLoaded(player: Player): boolean {
		return this.profiles.has(player);
	}
}
