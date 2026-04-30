import { Controller, OnStart } from "@flamework/core";
import { ReplicatedStorage } from "@rbxts/services";

/**
 * Handles client-side skill tree syncing from SkillTreeService.
 * Server fires:
 *   - SkillLearnedClient.FireClient(player, skillName, true)   → mark skill as owned
 *   - StatChanged.FireClient(player, "SkillPoints", newValue)  → update SP display
 *
 * TODO: hook into the SkillTree GUI once StarterPlayerScripts.rbxm is extracted.
 */
@Controller()
export class SkillTreeController implements OnStart {
	private remotes = ReplicatedStorage.WaitForChild("Remotes") as Folder;
	private skillLearnedRemote = this.remotes.WaitForChild("SkillLearnedClient") as RemoteEvent;
	private statChangedRemote = this.remotes.WaitForChild("StatChanged") as RemoteEvent;

	/** All skills owned by the local player this session */
	private ownedSkills = new Set<string>();

	onStart() {
		this.skillLearnedRemote.OnClientEvent.Connect((skillName, owned) => {
			this.onSkillLearned(skillName as string, owned as boolean);
		});

		this.statChangedRemote.OnClientEvent.Connect((statName, value) => {
			this.onStatChanged(statName as string, value);
		});
	}

	private onSkillLearned(skillName: string, owned: boolean) {
		if (owned) {
			this.ownedSkills.add(skillName);
		} else {
			this.ownedSkills.delete(skillName);
		}
		// TODO: update SkillTree GUI node visual to show unlocked state
	}

	private onStatChanged(statName: string, value: unknown) {
		if (statName === "SkillPoints") {
			// TODO: update SkillPoints display in the GUI
		}
		// TODO: handle other stat changes (Ryo, EXP, etc.)
	}

	hasSkill(skillName: string): boolean {
		return this.ownedSkills.has(skillName);
	}
}
