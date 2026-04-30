import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage } from "@rbxts/services";
import { DataService } from "./DataService";

// ---------------------------------------------------------------------------
// Remote / SkillTree instance references
// ---------------------------------------------------------------------------

const skillTree = ReplicatedStorage.WaitForChild("SkillTreea") as Folder;
const remotesFolder = ReplicatedStorage.FindFirstChild("Remotes") as Folder | undefined;
const skillLearnedClient =
	remotesFolder?.FindFirstChild("SkillLearnedClient") as RemoteEvent | undefined;
const statChanged =
	remotesFolder?.FindFirstChild("StatChanged") as RemoteEvent | undefined;

// ---------------------------------------------------------------------------
// Pure helpers (no player-data dependency)
// ---------------------------------------------------------------------------

function readRequirements(reqFolder: Instance | undefined): {
	spCost: number;
	subNodesReq: number;
	prereqSkills: string[];
} {
	const result = { spCost: 0, subNodesReq: 0, prereqSkills: [] as string[] };
	if (!reqFolder || !reqFolder.IsA("Folder")) return result;

	const spv = reqFolder.FindFirstChild("SP") as IntValue | undefined;
	if (spv?.IsA("IntValue")) result.spCost = spv.Value;

	const sn = reqFolder.FindFirstChild("Sub Nodes") as IntValue | undefined;
	if (sn?.IsA("IntValue")) result.subNodesReq = sn.Value;

	const unlocks =
		(reqFolder.FindFirstChild("Unlocks") ??
			reqFolder.FindFirstChild("Requires") ??
			reqFolder.FindFirstChild("Unlock")) as Folder | undefined;

	if (unlocks?.IsA("Folder")) {
		for (const c of unlocks.GetChildren()) {
			if (c.IsA("StringValue")) {
				result.prereqSkills.push(c.Value);
			} else {
				result.prereqSkills.push(c.Name);
			}
		}
	}

	return result;
}

function countOwnedInSameNode(
	ownedSkills: ReadonlyArray<string>,
	nodeModel: Instance,
	excludeName: string,
): number {
	let count = 0;
	for (const child of nodeModel.GetChildren()) {
		if (child.IsA("Model") && child.Name !== excludeName) {
			if (ownedSkills.includes(child.Name)) {
				count++;
			}
		}
	}
	return count;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class SkillTreeService implements OnStart {
	constructor(private readonly dataService: DataService) {}

	// -------------------------------------------------------------------------
	// Lifecycle
	// -------------------------------------------------------------------------

	onStart(): void {
		this.bindAllJutsuRemotes();

		Players.PlayerAdded.Connect((player) => this.onPlayerAdded(player));

		// Handle players who joined before the service started
		for (const player of Players.GetPlayers()) {
			task.spawn(() => this.onPlayerAdded(player));
		}
	}

	// -------------------------------------------------------------------------
	// Player join – sync already-owned skills to the client
	// -------------------------------------------------------------------------

	private onPlayerAdded(player: Player): void {
		const profile = this.dataService.waitForProfile(player);
		if (!profile) return;

		task.wait();

		// Fire existing skills to client
		for (const skillName of profile.Data.Skills) {
			skillLearnedClient?.FireClient(player, skillName, true);
		}
	}

	// -------------------------------------------------------------------------
	// Unlock request handler
	// -------------------------------------------------------------------------

	private handleUnlockRequest(player: Player, jutsuModel: Model): void {
		const profile = this.dataService.getProfile(player);
		if (!profile) return;

		const data = profile.Data;
		const jutsuName = jutsuModel.Name;

		// Already owned
		if (data.Skills.includes(jutsuName)) return;

		// Find requirements folder (direct or nested)
		const reqFolder =
			(jutsuModel.FindFirstChild("JutsuRequirements") as Folder | undefined) ??
			(jutsuModel.FindFirstChild("JutsuRequirements", true) as Folder | undefined);

		const { spCost, subNodesReq, prereqSkills } = readRequirements(reqFolder);

		// Skill-point gate
		if (data.SkillPoints < spCost) return;

		// Prerequisite skills gate
		for (const reqName of prereqSkills) {
			if (reqName !== "" && !data.Skills.includes(reqName)) return;
		}

		// Sub-node count gate
		if (subNodesReq > 0) {
			const nodeModel = jutsuModel.Parent;
			if (!nodeModel) return;
			const owned = countOwnedInSameNode(data.Skills, nodeModel, jutsuName);
			if (owned < subNodesReq) return;
		}

		// Deduct SP and grant skill
		data.SkillPoints = math.max(data.SkillPoints - spCost, 0);
		data.Skills.push(jutsuName);

		// Notify client
		skillLearnedClient?.FireClient(player, jutsuName, true);
		statChanged?.FireClient(player, "SkillPoints", data.SkillPoints);
	}

	// -------------------------------------------------------------------------
	// Wire up all jutsu RemoteEvents in the skill-tree hierarchy
	// -------------------------------------------------------------------------

	private bindAllJutsuRemotes(): void {
		const jutsusRoot = skillTree.WaitForChild("Jutsus") as Folder;

		for (const inst of jutsusRoot.GetDescendants()) {
			if (!inst.IsA("Model")) continue;

			const req =
				(inst.FindFirstChild("JutsuRequirements") as Folder | undefined) ??
				(inst.FindFirstChild("JutsuRequirements", true) as Folder | undefined);

			if (!req?.IsA("Folder")) continue;

			const re = inst.FindFirstChildWhichIsA("RemoteEvent", true) as
				| RemoteEvent
				| undefined;
			if (!re) continue;

			const jutsuModel = inst as Model;
			re.OnServerEvent.Connect((player) => {
				this.handleUnlockRequest(player, jutsuModel);
			});
		}
	}
}
