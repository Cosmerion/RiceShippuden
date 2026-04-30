import { Service, OnStart } from "@flamework/core";
import { Players, ReplicatedStorage, HttpService } from "@rbxts/services";

// TODO: ServerFunctions — replace stubs below once the module is ported
const serverFunctions = {
	GetStat: (_player: Player, _stat: string): { Value: string } => {
		return { Value: "" };
	},
};

// TODO: shared — replace stubs below once the module is ported
const shared = {
	GetName: (player: Player): string => player.DisplayName,
};

@Service()
export class PartyService implements OnStart {
	private readonly colorTable: ReadonlyMap<number, Color3> = new Map([
		[1, Color3.fromRGB(103, 58, 183)],
		[2, Color3.fromRGB(52, 168, 83)],
		[3, Color3.fromRGB(251, 188, 5)],
		[4, Color3.fromRGB(234, 67, 53)],
		[5, Color3.fromRGB(66, 133, 244)],
		[6, Color3.fromRGB(104, 69, 52)],
		[7, Color3.fromRGB(255, 170, 255)],
		[8, Color3.fromRGB(131, 187, 255)],
	]);

	private outgoingRequests = new Map<string, Instance>();

	// Remote instances resolved in onStart
	private parties!: Instance;
	private remotes!: Instance;

	onStart() {
		const partySystemFolder = ReplicatedStorage.WaitForChild("PartySystem");
		this.parties = partySystemFolder.WaitForChild("Parties");
		this.remotes = partySystemFolder.WaitForChild("Remotes");

		const clientRemotes = this.remotes.WaitForChild("Client");

		// -----------------------------------------------------------------------
		// CreateParty
		// -----------------------------------------------------------------------
		const createParty = this.remotes.WaitForChild("CreateParty") as RemoteFunction;
		createParty.OnServerInvoke = (player: Player): Instance | string => {
			for (const v of this.parties.GetChildren()) {
				const members = v.FindFirstChild("Members");
				if (members && members.FindFirstChild(player.Name)) {
					return "Already In Squad";
				}
			}

			const partyFolder = this.buildPartyFolder(player);
			partyFolder.Parent = this.parties;

			return partyFolder;
		};

		// -----------------------------------------------------------------------
		// LeaveParty
		// -----------------------------------------------------------------------
		const leaveParty = this.remotes.WaitForChild("LeaveParty") as RemoteFunction;
		leaveParty.OnServerInvoke = (player: Player): string => {
			for (const v of this.parties.GetChildren()) {
				const members = v.FindFirstChild("Members");
				if (!members) continue;

				const leavingMember = members.FindFirstChild(player.Name);
				if (!leavingMember) continue;

				this.removeMemberAndShift(members, player.Name);

				if (members.GetChildren().size() === 0) {
					v.Destroy();
				}

				return "Success";
			}

			return "Not In Squad";
		};

		// -----------------------------------------------------------------------
		// SendRequest (invite)
		// -----------------------------------------------------------------------
		const sendRequest = this.remotes.WaitForChild("SendRequest") as RemoteFunction;
		const responseGui = clientRemotes.WaitForChild("ResponseGui") as RemoteFunction;

		sendRequest.OnServerInvoke = (player: Player, sendToName: unknown): string => {
			const sendTo = Players.FindFirstChild(tostring(sendToName)) as Player | undefined;
			if (!sendTo) return "Invalid Name";

			let playerParty: Instance | undefined;
			let isLeader = false;

			for (const v of this.parties.GetChildren()) {
				const members = v.FindFirstChild("Members");
				if (!members) continue;
				const memberObj = members.FindFirstChild(player.Name);
				if (memberObj) {
					playerParty = v;
					const leaderFlag = memberObj.FindFirstChild("IsLeader");
					isLeader = leaderFlag !== undefined && leaderFlag.IsA("BoolValue") && (leaderFlag as BoolValue).Value;
				}
			}

			if (!playerParty) {
				return "You aren't in a Squad!";
			} else if (playerParty.FindFirstChild("Disabled")) {
				return "You are currently in a mission.";
			} else if (!isLeader) {
				return "You aren't the leader!";
			} else {
				const members = playerParty.FindFirstChild("Members");
				if (members && members.GetChildren().size() >= 8) {
					return "Squad Is Full!";
				}
			}

			if (this.outgoingRequests.has(sendTo.Name)) {
				return "Player already has a Pending Request";
			}

			if (sendTo !== player) {
				const fromVillage = serverFunctions.GetStat(player, "Village");
				const sentVillage = serverFunctions.GetStat(sendTo, "Village");

				const economyInfo = ReplicatedStorage.FindFirstChild("EconomyInfo");
				const villagesFolder = economyInfo?.FindFirstChild("Villages");
				const villageFolder = villagesFolder?.FindFirstChild(fromVillage.Value);
				const alliesValue = villageFolder?.FindFirstChild("Allies") as StringValue | undefined;
				const allies = alliesValue ? alliesValue.Value : "";

				if (fromVillage && sentVillage) {
					if (
						fromVillage.Value === sentVillage.Value ||
						string.find(allies, sentVillage.Value)[0] !== undefined
					) {
						this.outgoingRequests.set(sendTo.Name, playerParty!);
						responseGui.InvokeClient(sendTo, player.Name);
						return "Sent!";
					} else {
						return "Player not in your village, nor allied!";
					}
				} else {
					return "Player not fully loaded yet!";
				}
			} else {
				return "You can't Invite yourself :)"; // epic easter egg
			}
		};

		// -----------------------------------------------------------------------
		// RequestResponse (accept / decline invite)
		// -----------------------------------------------------------------------
		const requestResponse = this.remotes.WaitForChild("RequestResponse") as RemoteFunction;
		const clientUpdate = clientRemotes.WaitForChild("Update") as RemoteFunction;

		requestResponse.OnServerInvoke = (player: Player, response: unknown): string => {
			if (!this.outgoingRequests.has(player.Name)) {
				return "too lazy to put reason";
			}

			const partyToJoin = this.outgoingRequests.get(player.Name)!;

			if (response === true) {
				const partyMembers = partyToJoin.FindFirstChild("Members");
				if (partyMembers && partyMembers.GetChildren().size() < 8) {
					// Leave any existing party first
					for (const v of this.parties.GetChildren()) {
						const members = v.FindFirstChild("Members");
						if (!members) continue;
						if (!members.FindFirstChild(player.Name)) continue;

						this.removeMemberAndShift(members, player.Name);

						if (members.GetChildren().size() === 0) {
							v.Destroy();
							this.outgoingRequests.delete(player.Name);
						}
					}

					// Build and attach the new member entry
					const memberFolder = this.buildMemberFolder(
						player,
						partyMembers.GetChildren().size() + 1,
					);
					memberFolder.Parent = partyMembers;

					clientUpdate.InvokeClient(player, partyToJoin.Name);
					this.outgoingRequests.delete(player.Name);

					return "Success";
				} else {
					this.outgoingRequests.delete(player.Name);
					return "Squad Full!";
				}
			} else if (response === false) {
				this.outgoingRequests.delete(player.Name);
				return "Success";
			}

			return "Unknown response";
		};

		// -----------------------------------------------------------------------
		// KickRequest
		// -----------------------------------------------------------------------
		const kickRequest = this.remotes.WaitForChild("KickRequest") as RemoteFunction;

		kickRequest.OnServerInvoke = (player: Player, sendToName: unknown): string => {
			const sendTo = Players.FindFirstChild(tostring(sendToName)) as Player | undefined;
			if (!sendTo) return "Invalid Name";

			let playerParty: Instance | undefined;
			let isLeader = false;

			for (const v of this.parties.GetChildren()) {
				const members = v.FindFirstChild("Members");
				if (!members) continue;
				const memberObj = members.FindFirstChild(player.Name);
				if (memberObj) {
					playerParty = v;
					const leaderFlag = memberObj.FindFirstChild("IsLeader");
					isLeader = leaderFlag !== undefined && leaderFlag.IsA("BoolValue") && (leaderFlag as BoolValue).Value;
				}
			}

			if (!playerParty) {
				return "You aren't in a Squad!";
			} else if (!isLeader) {
				return "You aren't the leader!";
			}

			if (sendTo === player) {
				return "You can't kick yourself :)"; // epic easter egg v2
			}

			const partyMembers = playerParty.FindFirstChild("Members");
			if (partyMembers) {
				const targetMember = partyMembers.FindFirstChild(sendTo.Name);
				if (targetMember) {
					targetMember.Destroy();
					clientUpdate.InvokeClient(sendTo, "None");
					return "Kicked!";
				} else {
					return "That Player isn't in your Squad!";
				}
			}

			return "Invalid Player";
		};

		// -----------------------------------------------------------------------
		// PlayerRemoving — clean up the departing player from any party
		// -----------------------------------------------------------------------
		Players.PlayerRemoving.Connect((player: Player) => {
			for (const v of this.parties.GetChildren()) {
				const members = v.FindFirstChild("Members");
				if (!members) continue;
				if (!members.FindFirstChild(player.Name)) continue;

				this.removeMemberAndShift(members, player.Name);

				if (members.GetChildren().size() === 0) {
					v.Destroy();
				}
			}
		});
	}

	// ---------------------------------------------------------------------------
	// Private helpers
	// ---------------------------------------------------------------------------

	/**
	 * Removes `playerName` from `members`, then shifts every remaining member
	 * whose position was higher down by one (and reassigns color / leader flag).
	 */
	private removeMemberAndShift(members: Instance, playerName: string): void {
		const leavingMember = members.FindFirstChild(playerName);
		if (!leavingMember) return;

		const posValue = leavingMember.FindFirstChild("Position") as IntValue | undefined;
		const leavingPos = posValue ? posValue.Value : math.huge;

		for (const m of members.GetChildren()) {
			if (m.Name === playerName) continue;

			const mPos = m.FindFirstChild("Position") as IntValue | undefined;
			if (!mPos || mPos.Value <= leavingPos) continue;

			mPos.Value -= 1;

			const mColor = m.FindFirstChild("Color") as Color3Value | undefined;
			if (mColor) {
				mColor.Value = this.colorTable.get(mPos.Value) ?? new Color3(1, 1, 1);
			}

			if (mPos.Value === 1) {
				const mLeader = m.FindFirstChild("IsLeader") as BoolValue | undefined;
				if (mLeader) mLeader.Value = true;
			}
		}

		leavingMember.Destroy();
	}

	/** Creates a fresh party Folder for `player` (mirrors PartyTemplate). */
	private buildPartyFolder(player: Player): Folder {
		const partyFolder = new Instance("Folder");
		partyFolder.Name = `${player.Name}'s Squad`;

		const membersFolder = new Instance("Folder");
		membersFolder.Name = "Members";
		membersFolder.Parent = partyFolder;

		const memberEntry = this.buildMemberFolder(player, 1, true);
		memberEntry.Parent = membersFolder;

		return partyFolder;
	}

	/** Creates a member Folder at `position`, optionally marking as leader. */
	private buildMemberFolder(player: Player, position: number, isLeader = false): Folder {
		const memberFolder = new Instance("Folder");
		memberFolder.Name = player.Name;

		const leaderVal = new Instance("BoolValue");
		leaderVal.Name = "IsLeader";
		leaderVal.Value = isLeader;
		leaderVal.Parent = memberFolder;

		const posVal = new Instance("IntValue");
		posVal.Name = "Position";
		posVal.Value = position;
		posVal.Parent = memberFolder;

		const colorVal = new Instance("Color3Value");
		colorVal.Name = "Color";
		colorVal.Value = this.colorTable.get(position) ?? new Color3(1, 1, 1);
		colorVal.Parent = memberFolder;

		const displayVal = new Instance("StringValue");
		displayVal.Name = "DisplayName";
		displayVal.Value = shared.GetName(player);
		displayVal.Parent = memberFolder;

		return memberFolder;
	}
}
