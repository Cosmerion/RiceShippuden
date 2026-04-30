import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, RunService, TextService } from "@rbxts/services";
import { DataService } from "./DataService";

@Service()
export class ChooseNameService implements OnStart {
	constructor(private dataService: DataService) {}

	onStart() {
		// Wire the ReturnFiltered RemoteFunction used by the client name picker GUI
		const returnFilteredRemote = ReplicatedStorage.FindFirstChild("ReturnFiltered") as
			| RemoteFunction
			| undefined;
		if (returnFilteredRemote) {
			returnFilteredRemote.OnServerInvoke = (player: Player, text: unknown) => {
				return this.returnFiltered(player, tostring(text));
			};
		}

		Players.PlayerAdded.Connect((player) => {
			this.handlePlayer(player);
		});
	}

	private returnFiltered(player: Player, text: string): string {
		if (text.size() > 10) return "no";
		const [success, result] = pcall(() =>
			TextService.FilterStringAsync(text, player.UserId),
		);
		if (!success) return "no";
		const [ok, filtered] = pcall(() =>
			(result as TextFilterResult).GetNonChatStringForBroadcastAsync(),
		);
		return ok ? (filtered as string) : "no";
	}

	private handlePlayer(player: Player): void {
		this.beforeLoadingCharacter(player);

		player.CharacterAdded.Connect((character) => {
			const humanoid = character.WaitForChild("Humanoid") as Humanoid;
			humanoid.Died.Connect(() => {
				task.wait(3);
				character.Destroy();
				this.beforeLoadingCharacter(player);
			});
		});
	}

	private beforeLoadingCharacter(player: Player): void {
		const profile = this.dataService.getProfile(player);
		if (!profile) return;

		const name = profile.Data.Name;
		const gender = profile.Data.Gender;
		const needsPicker =
			(name === "Not Chosen" || name === "") || gender === "Not Chosen";

		if (needsPicker && !RunService.IsStudio()) {
			const guiTemplate = ReplicatedStorage.FindFirstChild("NamePicker") as
				| ScreenGui
				| undefined;
			if (!guiTemplate) {
				player.LoadCharacter();
				return;
			}

			const guiClone = guiTemplate.Clone();
			const changeNameRemote = guiClone.WaitForChild("ChangeName") as RemoteEvent;

			changeNameRemote.OnServerEvent.Connect(
				(firingPlayer: Player, nameChosen: unknown, genderChosen: unknown) => {
					const chosenName = tostring(nameChosen);
					const chosenGender = tostring(genderChosen);
					const filteredName = this.returnFiltered(firingPlayer, chosenName);

					if (
						profile.Data.Name === "Not Chosen" &&
						filteredName === chosenName &&
						(chosenGender === "Male" || chosenGender === "Female")
					) {
						guiClone.Destroy();
						profile.Data.Name = filteredName;
						profile.Data.Gender = chosenGender;
						player.LoadCharacter();
					}
				},
			);

			guiClone.Parent = player.WaitForChild("PlayerGui") as PlayerGui;
		} else {
			// Verify player is still in game before loading character
			if (!player.Parent) {
				const p = Players.WaitForChild(player.Name, 10) as Player | undefined;
				if (!p) {
					warn(`${player.Name} not loaded in world`);
					return;
				}
			}
			player.LoadCharacter();
		}
	}
}
