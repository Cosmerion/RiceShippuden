import { Controller, OnStart } from "@flamework/core";
import { ReplicatedStorage } from "@rbxts/services";

interface TalentChoice {
	Selection: string[];
	Type: string;
}

/**
 * Handles the talent card-choice UI driven by TalentsService.
 * Server fires: TalentChoiceChanged.FireClient(player, choiceData | undefined)
 *   - choiceData.Selection = string[] of talent card names
 *   - choiceData.Type = "Talents"
 *   - undefined = queue empty, dismiss UI
 *
 * Client invokes TalentChoice RemoteFunction with chosen talent name.
 *
 * TODO: build out the card-choice GUI once StarterPlayerScripts.rbxm is extracted.
 */
@Controller()
export class TalentController implements OnStart {
	private remotes = ReplicatedStorage.WaitForChild("Remotes") as Folder;
	private talentChoiceChanged = this.remotes.WaitForChild("TalentChoiceChanged") as RemoteEvent;
	private talentChoiceRemote = this.remotes.WaitForChild("TalentChoice") as RemoteFunction;

	onStart() {
		this.talentChoiceChanged.OnClientEvent.Connect((choiceData) => {
			if (choiceData === undefined) {
				this.dismissUI();
			} else {
				this.showChoiceUI(choiceData as TalentChoice);
			}
		});
	}

	private showChoiceUI(choice: TalentChoice) {
		// TODO: show card-selection GUI with choice.Selection cards
		// For now just auto-pick first card (placeholder behaviour)
		print("[TalentController] Talent choice presented:", choice.Selection);
	}

	private dismissUI() {
		// TODO: hide the talent card GUI
		print("[TalentController] Talent queue empty, dismissing UI");
	}

	/** Call when the player clicks a talent card */
	pickTalent(talentName: string) {
		this.talentChoiceRemote.InvokeServer(talentName);
	}
}
