import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, ServerStorage } from "@rbxts/services";

const FX_LEAD_TIME = 0.75;

interface ActiveContractEntry {
	module: MissionModule;
	ownerParty: Instance;
	interceptorParty: Instance | undefined;
}

interface MissionModule {
	Mission: (party: Instance, intercepted?: boolean, interceptorParty?: Instance, contract?: Instance) => void;
	JoinInterceptor?: (ownerParty: Instance, interceptorParty: Instance, contract: Instance) => void;
}

interface ChatData {
	Sender: string;
	SenderColor: string;
	MessageColor: string;
	Time: string;
	Channel: string;
	Order: number;
	Message: string;
}

@Service()
export class MissionQueueService implements OnStart {
	// --- Remote instances (resolved in onStart after WaitForChild) ---
	private parties!: Instance;
	private contractsFolder!: Instance;
	private missionsFolder!: Instance;
	private playCoolEffect: RemoteEvent | undefined;
	private incomingChat!: RemoteEvent;
	private contractFunction!: RemoteFunction;

	// ContractInfo sub-folders
	private globalInfo!: Folder;
	// VillageInfo is created/ensured but not directly used in current logic
	private villageInfo!: Folder;

	// Runtime state
	private activeContracts = new Map<Instance, ActiveContractEntry>();

	// ---------------------------------------------------------------------------
	// Lifecycle
	// ---------------------------------------------------------------------------

	onStart() {
		// --- Wait for party system ---
		const partySystem = ReplicatedStorage.WaitForChild("PartySystem");
		this.parties = partySystem.WaitForChild("Parties");

		// --- Server storage folders ---
		this.contractsFolder = ServerStorage.WaitForChild("Contracts");
		this.missionsFolder = ServerStorage.WaitForChild("Missions");

		// --- Optional FX remote ---
		this.playCoolEffect = ReplicatedStorage.FindFirstChild("PlaysCoolEffect") as RemoteEvent | undefined;

		// --- Chat remote ---
		this.incomingChat = ReplicatedStorage.WaitForChild("IncomingChat") as RemoteEvent;

		// --- ContractInfo folder tree ---
		const contractInfo = this.ensureFolder(ReplicatedStorage, "ContractInfo");
		this.globalInfo = this.ensureFolder(contractInfo, "Global") as Folder;
		this.villageInfo = this.ensureFolder(contractInfo, "Village") as Folder;

		// --- ContractFunction remote ---
		let contractFunction = contractInfo.FindFirstChild("ContractFunction") as RemoteFunction | undefined;
		if (!contractFunction) {
			contractFunction = new Instance("RemoteFunction");
			contractFunction.Name = "ContractFunction";
			contractFunction.Parent = contractInfo;
		}
		this.contractFunction = contractFunction;

		// --- Bind remote ---
		this.contractFunction.OnServerInvoke = (player: Player, action: unknown, payload: unknown) =>
			this.onContractFunction(player, action, payload);
	}

	// ---------------------------------------------------------------------------
	// RemoteFunction handler
	// ---------------------------------------------------------------------------

	private onContractFunction(player: Player, action: unknown, payload: unknown): string | undefined {
		if (action === "Check") {
			const [contractFolder, err] = this.createGlobalContract(player, payload);
			if (err !== undefined) return err;
			return this.startOrJoinGlobal(player, contractFolder!, false);
		}

		if (action === "Start") {
			if (!typeIs(payload, "Instance")) return "Invalid contract";
			return this.startOrJoinGlobal(player, payload, false);
		}

		if (action === "InterceptCheck") {
			if (!typeIs(payload, "Instance")) return "Invalid contract";
			return this.startOrJoinGlobal(player, payload, true);
		}

		if (action === "JobCheck") {
			if (!typeIs(payload, "Instance")) return "Invalid mission";
			return this.startVillageMission(player, (payload as Instance).Name);
		}

		return "Unknown action";
	}

	// ---------------------------------------------------------------------------
	// Party helpers
	// ---------------------------------------------------------------------------

	private getParty(player: Player): Instance | undefined {
		for (const party of this.parties.GetChildren()) {
			const members = party.FindFirstChild("Members");
			if (members && members.FindFirstChild(player.Name)) {
				return party;
			}
		}
		return undefined;
	}

	private isLeader(player: Player, party: Instance): boolean {
		const members = party.FindFirstChild("Members");
		if (!members) return false;
		const member = members.FindFirstChild(player.Name);
		if (!member) return false;
		const leaderFlag = member.FindFirstChild("IsLeader");
		return (
			leaderFlag !== undefined &&
			leaderFlag.IsA("BoolValue") &&
			(leaderFlag as BoolValue).Value === true
		);
	}

	private partyHasInMission(party: Instance): boolean {
		const members = party.FindFirstChild("Members");
		if (!members) return false;
		for (const m of members.GetChildren()) {
			const plr = Players.FindFirstChild(m.Name) as Player | undefined;
			if (plr && plr.Character) {
				const fx = plr.Character.FindFirstChild("Effects");
				if (fx && fx.FindFirstChild("InMission")) return true;
			}
		}
		return false;
	}

	private partyMissionFlagOn(party: Instance): boolean {
		const m = party.FindFirstChild("Mission");
		return m !== undefined && m.IsA("StringValue") && (m as StringValue).Value === "true";
	}

	private setPartyMissionFlag(party: Instance, on: boolean): void {
		let m = party.FindFirstChild("Mission") as StringValue | undefined;
		if (!m) {
			m = new Instance("StringValue");
			m.Name = "Mission";
			m.Value = "false";
			m.Parent = party;
		}
		m.Value = on ? "true" : "false";
	}

	private playCoolFXForParty(party: Instance): void {
		if (!this.playCoolEffect) return;
		const members = party.FindFirstChild("Members");
		if (!members) return;
		for (const m of members.GetChildren()) {
			const plr = Players.FindFirstChild(m.Name) as Player | undefined;
			if (plr) {
				this.playCoolEffect.FireClient(plr);
			}
		}
	}

	// ---------------------------------------------------------------------------
	// Chat helper
	// ---------------------------------------------------------------------------

	private broadcastSystemChat(text: string, kind?: string): void {
		const data: ChatData = {
			Sender: "System",
			SenderColor: "System",
			MessageColor: "Kage",
			Time: os.date("%H:%M:%S"),
			Channel: kind === "Hint" ? "Hint" : "System",
			Order: tick(),
			Message: text,
		};
		for (const plr of Players.GetPlayers()) {
			this.incomingChat.FireClient(plr, data);
		}
	}

	// ---------------------------------------------------------------------------
	// Rank / village helpers
	// ---------------------------------------------------------------------------

	private mapRankToGrade(rank: number): string {
		const grades: Record<number, string> = {
			1: "F",
			2: "F+",
			3: "E-",
			4: "E",
			5: "E+",
			6: "D-",
			7: "D",
			8: "D+",
			9: "C-",
			10: "C",
			11: "C+",
			12: "B-",
			13: "B",
			14: "B+",
			15: "A-",
			16: "A",
			17: "A+",
			18: "S-",
			19: "S",
			20: "S+",
			21: "SS-",
			22: "SS",
			23: "SS+",
			24: "SS++",
		};
		return grades[rank] ?? "F";
	}

	private getRankStatNumber(player: Player): number {
		const pd = ServerStorage.FindFirstChild("PlayerData");
		const data = pd?.FindFirstChild(player.Name);
		if (!data) return 1;

		const rankObj =
			data.FindFirstChild("Rank") ??
			data.FindFirstChild("NinjaRank") ??
			data.FindFirstChild("RankStat");
		if (rankObj && rankObj.IsA("ValueBase")) {
			return tonumber((rankObj as StringValue).Value) ?? 1;
		}
		return 1;
	}

	private getPlayerVillage(plr: Player): string | undefined {
		const pd = ServerStorage.FindFirstChild("PlayerData");
		const data = pd?.FindFirstChild(plr.Name);
		const v = data?.FindFirstChild("Village") as StringValue | undefined;
		const val = v ? tostring(v.Value) : undefined;
		return val !== "" ? val : undefined;
	}

	private getPartyVillage(party: Instance): string | undefined {
		const members = party.FindFirstChild("Members");
		if (!members) return undefined;
		for (const m of members.GetChildren()) {
			const plr = Players.FindFirstChild(m.Name) as Player | undefined;
			if (plr) {
				const v = this.getPlayerVillage(plr);
				if (v && v !== "") return v;
			}
		}
		return undefined;
	}

	// ---------------------------------------------------------------------------
	// Location helpers
	// ---------------------------------------------------------------------------

	private getLocationFolder(contractType: string, locationName: string): Instance | undefined {
		const root = game.Workspace.FindFirstChild("Contracts");
		const typeFolder = root?.FindFirstChild(contractType);
		return typeFolder?.FindFirstChild(locationName);
	}

	private canUseLocation(contractType: string, locationName: string): [boolean, string | undefined] {
		const locFolder = this.getLocationFolder(contractType, locationName);
		if (!locFolder) return [false, "Location not found"];
		if (locFolder.GetAttribute("Active")) return [false, "Location is already active"];
		return [true, undefined];
	}

	private setLocationActive(contractType: string, locationName: string, on: boolean): void {
		const locFolder = this.getLocationFolder(contractType, locationName);
		if (locFolder) {
			locFolder.SetAttribute("Active", on);
		}
	}

	// ---------------------------------------------------------------------------
	// Instance helpers
	// ---------------------------------------------------------------------------

	private ensureFolder(parent: Instance, name: string): Instance {
		let folder = parent.FindFirstChild(name) as Folder | undefined;
		if (!folder) {
			folder = new Instance("Folder");
			folder.Name = name;
			folder.Parent = parent;
		}
		return folder;
	}

	private ensureValue<T extends StringValue | BoolValue | IntValue | NumberValue>(
		parent: Instance,
		className: string,
		name: string,
		value: unknown,
	): T {
		let obj = parent.FindFirstChild(name) as T | undefined;
		if (!obj) {
			obj = new Instance(className as never) as T;
			obj.Name = name;
			obj.Parent = parent;
		}
		if (obj.IsA("ValueBase")) {
			(obj as StringValue).Value = value as never;
		}
		return obj;
	}

	// ---------------------------------------------------------------------------
	// Contract creation
	// ---------------------------------------------------------------------------

	private createGlobalContract(
		player: Player,
		payload: unknown,
	): [Instance | undefined, string | undefined] {
		if (typeIs(payload, "table") === false) return [undefined, "Invalid payload"];
		const p = payload as Record<string, unknown>;

		const party = this.getParty(player);
		if (!party) return [undefined, "Not in a party"];
		if (!this.isLeader(player, party)) return [undefined, "Not the party leader"];
		if (this.partyMissionFlagOn(party)) return [undefined, "Cooldown"];
		if (this.partyHasInMission(party)) return [undefined, "Someone is already in a mission"];

		const contractType = tostring(p["Type"] ?? "");
		const locationName = tostring(p["Location"] ?? "");
		const conditions = (p["Conditions"] as unknown[]) ?? [];

		if (contractType === "" || locationName === "") return [undefined, "Missing type or location"];
		if (!typeIs(conditions, "table") || (conditions as defined[]).size() < 2) {
			return [undefined, "Pick 2 conditions"];
		}

		const mod = this.contractsFolder.FindFirstChild(contractType);
		if (!mod || !mod.IsA("ModuleScript")) {
			return [undefined, `Missing ServerStorage.Contracts module: ${contractType}`];
		}

		const [okLoc, errLoc] = this.canUseLocation(contractType, locationName);
		if (!okLoc) return [undefined, errLoc];

		const contractName = `${contractType} - ${locationName}`;
		if (this.globalInfo.FindFirstChild(contractName)) return [undefined, "Contract already exists"];

		const gradeStr = this.mapRankToGrade(this.getRankStatNumber(player));

		const folder = new Instance("Folder");
		folder.Name = contractName;
		folder.Parent = this.globalInfo;

		this.ensureValue(folder, "StringValue", "Type", contractType);
		this.ensureValue(folder, "StringValue", "Location", locationName);
		this.ensureValue(folder, "StringValue", "Grade", gradeStr);
		this.ensureValue(folder, "StringValue", "Party", party.Name);
		this.ensureValue(folder, "StringValue", "Contractor", player.Name);
		this.ensureValue(folder, "StringValue", "Description", "A contract is available.");
		this.ensureValue(folder, "StringValue", "Objective", "Complete the objective.");

		const condFolder = new Instance("Folder");
		condFolder.Name = "Conditions";
		condFolder.Parent = folder;
		for (let i = 0; i < (conditions as defined[]).size(); i++) {
			this.ensureValue(condFolder, "StringValue", `C${i + 1}`, tostring((conditions as defined[])[i]));
		}

		this.setLocationActive(contractType, locationName, true);
		folder.SetAttribute("Start", os.time() + 500);
		folder.SetAttribute("Running", false);

		return [folder, undefined];
	}

	// ---------------------------------------------------------------------------
	// Contract module loader
	// ---------------------------------------------------------------------------

	private getContractModule(
		contractFolder: Instance,
	): [MissionModule | undefined, string | undefined] {
		const typeVal = contractFolder.FindFirstChild("Type") as StringValue | undefined;
		if (!typeVal) return [undefined, "Contract missing Type"];

		const mod = this.contractsFolder.FindFirstChild(typeVal.Value);
		if (!mod || !mod.IsA("ModuleScript")) {
			return [undefined, `Contract module not found: ${typeVal.Value}`];
		}

		const [ok, missionModule] = pcall(() => require(mod as ModuleScript));
		if (!ok) {
			warn("Require failed:", typeVal.Value, missionModule);
			return [undefined, "Contract failed to load"];
		}
		return [missionModule as MissionModule, undefined];
	}

	// ---------------------------------------------------------------------------
	// Start / join global contract
	// ---------------------------------------------------------------------------

	private startOrJoinGlobal(
		player: Player,
		contractFolder: Instance,
		callerIsInterceptor: boolean,
	): string | undefined {
		const callerParty = this.getParty(player);
		if (!callerParty) return "Not in a party";
		if (!this.isLeader(player, callerParty)) return "Not the party leader";
		if (this.partyMissionFlagOn(callerParty)) return "Cooldown";
		if (this.partyHasInMission(callerParty)) return "Someone is already in a mission";

		if (!contractFolder.IsA("Folder")) return "Invalid contract";

		const partyVal = contractFolder.FindFirstChild("Party") as StringValue | undefined;
		if (!partyVal) return "Contract missing Party";

		const ownerParty = this.parties.FindFirstChild(partyVal.Value);
		if (!ownerParty) return "Owner party not found";

		if (callerIsInterceptor) {
			if (callerParty.Name === ownerParty.Name) return "You cannot intercept your own contract";

			const ownerVillage = this.getPartyVillage(ownerParty);
			const callerVillage = this.getPartyVillage(callerParty);
			if (ownerVillage && callerVillage && ownerVillage === callerVillage) {
				return "You cannot intercept contracts from your own village";
			}
		} else {
			if (callerParty.Name !== ownerParty.Name) return "Only the contractor party can start this";
		}

		const running = contractFolder.GetAttribute("Running") === true;
		const entry = this.activeContracts.get(contractFolder);

		// --- Contract is already running: interceptor late-joining ---
		if (running && entry !== undefined) {
			if (!callerIsInterceptor) return "Already started";

			if (entry.interceptorParty !== undefined && entry.interceptorParty !== callerParty) {
				return "An interceptor party is already assigned";
			}
			entry.interceptorParty = callerParty;

			const missionModule = entry.module;

			this.setPartyMissionFlag(callerParty, true);
			this.playCoolFXForParty(callerParty);

			task.spawn(() => {
				task.wait(FX_LEAD_TIME);
				if (missionModule.JoinInterceptor !== undefined) {
					missionModule.JoinInterceptor(entry.ownerParty, callerParty, contractFolder);
				}
			});

			return undefined;
		}

		// --- Pre-flight checks before first start ---
		if (callerIsInterceptor) {
			if (this.partyMissionFlagOn(ownerParty) || this.partyHasInMission(ownerParty)) {
				return "Contractor party is busy";
			}
		}

		const [missionModule, modErr] = this.getContractModule(contractFolder);
		if (modErr !== undefined) return modErr;

		contractFolder.SetAttribute("Running", true);
		const newEntry: ActiveContractEntry = {
			module: missionModule!,
			ownerParty,
			interceptorParty: callerIsInterceptor ? callerParty : undefined,
		};
		this.activeContracts.set(contractFolder, newEntry);

		this.setPartyMissionFlag(ownerParty, true);
		if (callerIsInterceptor) {
			this.setPartyMissionFlag(callerParty, true);
		}

		this.playCoolFXForParty(ownerParty);
		if (callerIsInterceptor) {
			this.playCoolFXForParty(callerParty);
		}

		task.spawn(() => {
			task.wait(FX_LEAD_TIME);

			if (!callerIsInterceptor) {
				this.broadcastSystemChat("A contract has started", "System");
			}

			if (callerIsInterceptor) {
				missionModule!.Mission(ownerParty, true, callerParty, contractFolder);
			} else {
				missionModule!.Mission(ownerParty, false, undefined, contractFolder);
			}

			this.activeContracts.delete(contractFolder);
		});

		return undefined;
	}

	// ---------------------------------------------------------------------------
	// Village mission
	// ---------------------------------------------------------------------------

	private startVillageMission(player: Player, missionName: string): string | undefined {
		const party = this.getParty(player);
		if (!party) return "Not in a party";
		if (!this.isLeader(player, party)) return "Not the party leader";
		if (this.partyMissionFlagOn(party)) return "Cooldown";
		if (this.partyHasInMission(party)) return "Someone is already in a mission";

		const mod = this.missionsFolder.FindFirstChild(missionName);
		if (!mod || !mod.IsA("ModuleScript")) return "Mission not found";

		const [ok, missionModule] = pcall(() => require(mod as ModuleScript));
		if (!ok) {
			warn("Require failed for mission:", missionName, missionModule);
			return "Mission failed to load";
		}

		this.setPartyMissionFlag(party, true);

		task.spawn(() => {
			(missionModule as MissionModule).Mission(party);
		});

		return undefined;
	}
}
