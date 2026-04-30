import { Service } from "@flamework/core";
import { Players, Workspace } from "@rbxts/services";

interface HitBoxInfo {
	HitSelf?: boolean;
	NoSquad?: boolean;
	IgnoreHydro?: boolean;
}

@Service()
export class AttackService {
	hitBox(character: Model, cf: CFrame, size: number, info: HitBoxInfo = {}): Model[] {
		const hitChars: Model[] = [];
		const blacklist = new Set<Model>();

		if (character.Name === "PuppetModel") {
			const parent = character.Parent;
			if (parent && parent.IsA("Model") && parent.FindFirstChild("Humanoid") && parent !== Workspace.FindFirstChild("Alive")) {
				blacklist.add(parent as Model);
			}
		}

		if (!info.HitSelf) blacklist.add(character);

		const owner = character.FindFirstChild("Owner") as ObjectValue | undefined;
		if (owner?.Value) {
			const ownerPlayer = Players.FindFirstChild((owner.Value as unknown as Instance)?.Name ?? "") as Player | undefined;
			if (ownerPlayer?.Character) blacklist.add(ownerPlayer.Character);
		}

		const tool = character.FindFirstChildOfClass("Tool");
		const puppetObj = tool?.FindFirstChild("PuppetObject") as ObjectValue | undefined;
		if (puppetObj?.Value) blacklist.add(puppetObj.Value as Model);

		const alive = Workspace.FindFirstChild("Alive") as Folder | undefined;
		if (!alive) return hitChars;

		for (const v of alive.GetChildren()) {
			if (!v.IsA("Model")) continue;

			let canHit = true;

			if (!v.FindFirstChild("Effects")) {
				const folder = new Instance("Folder");
				folder.Name = "Effects";
				folder.Parent = v;
			}

			const effects = v.FindFirstChild("Effects") as Folder | undefined;

			const onlyAttackableBy = effects?.FindFirstChild("OnlyAttackableBy") as ObjectValue | undefined;
			if (onlyAttackableBy && onlyAttackableBy.Value !== character) canHit = false;

			if (info.NoSquad) {
				const partySystem = game
					.GetService("ReplicatedStorage")
					.FindFirstChild("PartySystem")
					?.FindFirstChild("Parties") as Folder | undefined;

				if (partySystem) {
					for (const party of partySystem.GetChildren()) {
						const members = party.FindFirstChild("Members") as Folder | undefined;
						if (members?.FindFirstChild(v.Name) && members.FindFirstChild(character.Name)) {
							canHit = false;
						}
					}
				}
			}

			const charEffects = character.FindFirstChild("Effects") as Folder | undefined;
			const canOnlyAttack = charEffects?.FindFirstChild("CanOnlyAttack") as ObjectValue | undefined;
			if (canOnlyAttack && canOnlyAttack.Value !== v) canHit = false;

			const hasIFrameE = effects?.FindFirstChild("iFrameE");
			const isElectric = charEffects?.FindFirstChild("Electric");

			if (
				canHit &&
				!blacklist.has(v) &&
				v.FindFirstChild("HumanoidRootPart") &&
				!effects?.FindFirstChild("Carried") &&
				!effects?.FindFirstChild("Invis") &&
				!effects?.FindFirstChild("iFrame") &&
				(!hasIFrameE || info.IgnoreHydro || isElectric)
			) {
				const isPlayer = Players.GetPlayerFromCharacter(character) !== undefined;
				if (v.Name !== character.Name || isPlayer) {
					const parts = v.FindFirstChild("Effects")?.FindFirstChild("TransformedintoYeti")
						? (v.FindFirstChild("Yeti") as Model | undefined)?.GetChildren() ?? []
						: v.GetChildren();

					for (const part of parts) {
						if (part.IsA("BasePart") && part.Name !== "Back" && part.Name !== "Fox") {
							if (cf.Position.sub(part.Position).Magnitude < size) {
								hitChars.push(v);
								break;
							}
						}
					}
				}
			}
		}

		return hitChars;
	}

	stopBlock(char: Model): void {
		const effects = char.FindFirstChild("Effects") as Folder | undefined;
		if (!effects) return;
		for (const v of effects.GetChildren()) {
			if (v.FindFirstChild("Block")) v.Destroy();
		}
		const humanoid = char.FindFirstChildOfClass("Humanoid");
		if (humanoid) {
			for (const track of humanoid.GetPlayingAnimationTracks()) {
				if (track.Name === "Block") track.Stop();
			}
		}
	}

	getBehind(character: Model, target: Model): boolean {
		const hrp = character.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
		const targetHrp = target.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
		if (!hrp || !targetHrp) return false;
		return hrp.Position.sub(targetHrp.CFrame.mul(new CFrame(0, 0, 4.75)).Position).Magnitude < 5.5;
	}

	canTouch(character: Model, creator?: Model, ignoreHydro?: boolean): boolean {
		if (creator) {
			const creatorEffects = creator.FindFirstChild("Effects") as Folder | undefined;
			if (creatorEffects?.FindFirstChild("Invis")) return false;
		}

		const effects = character.FindFirstChild("Effects") as Folder | undefined;
		if (!effects) return false;

		if (effects.FindFirstChild("Invis") || effects.FindFirstChild("iFrame")) return false;

		const iFrameE = effects.FindFirstChild("iFrameE");
		if (iFrameE) {
			return ignoreHydro === true && !effects.FindFirstChild("Invis") && !effects.FindFirstChild("iFrame");
		}

		return true;
	}
}
