import { Players, ReplicatedStorage, ServerStorage, Workspace } from "@rbxts/services";

// ─── weightedRandom ────────────────────────────────────────────────────────────
// Given a map of { weight: value } pairs and the pre-computed total of all
// weights, picks one value proportionally at random.
export function weightedRandom<T>(weights: Map<number, T>, total: number): T {
	let r = math.random() * total;
	for (const [weight, value] of (weights as unknown as Array<[unknown, unknown]>)) {
		r -= weight;
		if (r < 0) {
			return value;
		}
	}
	error("Table is empty");
}

// ─── chooseRarity ─────────────────────────────────────────────────────────────
// Sums the numeric keys of `times` as the total, then delegates to
// weightedRandom.
export function chooseRarity<T>(times: Map<number, T>): T {
	let total = 0;
	for (const [weight] of (times as unknown as Array<[unknown, unknown]>)) {
		total += weight;
	}
	return weightedRandom(times, total);
}

// ─── processValue ─────────────────────────────────────────────────────────────
// Recursively resolves special descriptor tables into concrete values.
//   { Type: "RaritySet",   Values: Map<weight, value> }  → chooseRarity pick
//   { Type: "ColorRange",  Values: [c1, c2], Range: [min, max] } → lerped Color3
// The sentinel strings "nil" and "false" are coerced to their typed counterparts.
export type RaritySetDescriptor<T> = {
	Type: "RaritySet";
	Values: Map<number, T>;
};

export type ColorRangeDescriptor = {
	Type: "ColorRange";
	Values: [Color3, Color3];
	Range: [number, number];
};

export type ProcessableValue = RaritySetDescriptor<unknown> | ColorRangeDescriptor | unknown;

export function processValue(value: ProcessableValue): unknown {
	let valueToReturn: unknown = value;

	if (typeIs(value, "table")) {
		const tbl = value as Record<string, unknown>;
		const dataType = tbl["Type"];

		if (dataType === "RaritySet") {
			const desc = value as RaritySetDescriptor<unknown>;
			const chosen = chooseRarity(desc.Values);
			valueToReturn = processValue(chosen);
		} else if (dataType === "ColorRange") {
			const desc = value as ColorRangeDescriptor;
			const [color1, color2] = desc.Values;
			const [min, max] = desc.Range;
			const chosenNumber = math.random(min * 100, max * 100) / 100;
			const chosenColor = color1.Lerp(color2, chosenNumber);
			valueToReturn = processValue(chosenColor);
		}
	}

	if (valueToReturn === "nil") {
		valueToReturn = undefined;
	} else if (valueToReturn === "false") {
		valueToReturn = false;
	}

	return valueToReturn;
}

// ─── getStat ──────────────────────────────────────────────────────────────────
// Waits up to 60 seconds for the player's data folder inside ServerStorage,
// then waits for the named stat child and returns it (or undefined).
export function getStat(player: Player, statName: string): ValueBase | undefined {
	const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
	if (!playerData) return undefined;

	const statFolder = playerData.WaitForChild(player.Name, 60) as Folder | undefined;
	if (!statFolder) return undefined;

	const statValue = statFolder.WaitForChild(statName) as ValueBase | undefined;
	return statValue;
}

// ─── getProportions ───────────────────────────────────────────────────────────
// Returns a Vector3 scale that maps a character's age / height / gender stats
// to body proportions.  Falls back to (1, 1, 1) when the Age stat is absent.
export function getProportions(player: Player): Vector3 {
	const ageValue = getStat(player, "Age") as NumberValue | undefined;
	const heightValue = getStat(player, "Height") as NumberValue | undefined;
	const genderValue = getStat(player, "Gender") as StringValue | undefined;

	if (ageValue && heightValue) {
		const thickness = genderValue && genderValue.Value === "Female" ? 0.95 : 1;
		const age = ageValue.Value;
		const minHeight = 0.9;
		const maxHeight = 1.05;
		const minAge = 8;
		const maxAge = 20;
		const increment = (maxHeight - minHeight) / (maxAge - minAge);
		const yHeight = minHeight + (math.clamp(age, minAge, maxAge) - minAge) * increment;
		return new Vector3(thickness, yHeight * heightValue.Value * 0.1, 1);
	}

	return new Vector3(1, 1, 1);
}

// ─── globalCooldown ───────────────────────────────────────────────────────────
// Manages per-move cooldown tracking stored inside ServerStorage PlayerData.
//   action "Get" → returns true if the cooldown is still active, false otherwise.
//   action "Set" → stamps the current time for the given move name.
export function globalCooldown(
	player: Player,
	action: "Get" | "Set",
	moveName: string,
	cooldown: number,
): boolean | void {
	const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
	if (!playerData) return;

	const statFolder = playerData.FindFirstChild(player.Name) as Folder | undefined;
	if (!statFolder) return;

	const cooldowns = statFolder.FindFirstChild("Cooldowns") as Folder | undefined;
	if (!cooldowns) return;

	const hasCooldown = cooldowns.FindFirstChild(moveName) as NumberValue | undefined;

	if (action === "Get") {
		if (!hasCooldown) {
			return false;
		}
		const timePassed = tick() - hasCooldown.Value;
		print(cooldown - timePassed); // debug
		if (timePassed > cooldown) {
			hasCooldown.Destroy();
			return false;
		} else {
			return true;
		}
	} else if (action === "Set") {
		if (hasCooldown) {
			hasCooldown.Value = tick();
		} else {
			const newCooldownValue = new Instance("NumberValue");
			newCooldownValue.Name = moveName;
			newCooldownValue.Value = tick();
			newCooldownValue.Parent = cooldowns;
		}
	}
}

// ─── isGenjutsuImmune ─────────────────────────────────────────────────────────
// Returns true when the given enemy player is immune to genjutsu based on
// eye type, skills, village, active effects, or buff overlays.
export interface GenjutsuImmuneInfo {
	IgnoreSharingan?: boolean;
}

export function isGenjutsuImmune(
	enemyPlayer: Player | undefined,
	_from: unknown,
	info?: GenjutsuImmuneInfo,
): boolean {
	if (!enemyPlayer || !enemyPlayer.Character) return false;

	const resolvedInfo = info ?? {};
	const eeffects = enemyPlayer.Character.FindFirstChild("Effects") as Folder | undefined;
	const playerData = ServerStorage.FindFirstChild("PlayerData") as Folder | undefined;
	if (!playerData) return false;

	const data = playerData.FindFirstChild(enemyPlayer.Name) as Folder | undefined;
	if (!data) return false;

	const rightEyeType = (data.FindFirstChild("RightEyeType") as StringValue | undefined)?.Value ?? "";
	const leftEyeType = (data.FindFirstChild("LeftEyeType") as StringValue | undefined)?.Value ?? "";
	const morph = (data.FindFirstChild("Morph") as StringValue | undefined)?.Value ?? "";
	const village = (data.FindFirstChild("Village") as StringValue | undefined)?.Value ?? "";
	const skills = data.FindFirstChild("Skills") as Folder | undefined;

	if (rightEyeType === "Rinnegan" || leftEyeType === "Rinnegan") return true;
	if (skills?.FindFirstChild("ImmuneToGenjutsu") || morph === "Itachi") return true;
	if (village === "Akatsuki") return true;

	if (
		eeffects?.FindFirstChild("KetsuryuganOn") &&
		(rightEyeType.match("Ross")[0] !== undefined || leftEyeType.match("Ross")[0] !== undefined)
	) {
		return true;
	}

	if (resolvedInfo.IgnoreSharingan !== true && eeffects?.FindFirstChild("SharinganOn")) {
		const hasSharingan =
			rightEyeType === "3TomoeSharingan" ||
			leftEyeType === "3TomoeSharingan" ||
			leftEyeType.match("MS")[0] !== undefined ||
			rightEyeType.match("MS")[0] !== undefined;

		if (hasSharingan) {
			const lastRelease = eeffects.FindFirstChild("LastSharinganRelease") as NumberValue | undefined;
			if (lastRelease && tick() - lastRelease.Value > 30) {
				lastRelease.Value = tick();
				return true;
			}
		}
	}

	if (resolvedInfo.IgnoreSharingan !== true && eeffects?.FindFirstChild("JinCloak")) {
		return true;
	}

	return false;
}

// ─── BlindnessResult ──────────────────────────────────────────────────────────
export type BlindnessResult =
	| { blindType: "None" }
	| { blindType: "Right"; blindAmount: number }
	| { blindType: "Left"; blindAmount: number }
	| { blindType: "Total"; blindAmount: number; leftAmount: number; rightAmount: number };

// ─── getBlindness ─────────────────────────────────────────────────────────────
// Determines which eyes (if any) are blinded for `player`, accounting for
// stolen dojutsu that are closed.  Calls getStat internally.
export function getBlindness(player: Player): BlindnessResult {
	const DOJUTSU: Record<string, boolean> = {
		"1TomoeSharingan": true,
		"2TomoeSharingan": true,
		"3TomoeSharingan": true,
		Byakugan: true,
		Ketsuryugan: true,
		RossLeftEye: true,
		RossRightEye: true,
		NormalMS: true,
		NormalEternal: true,
	};

	const leftBlindness = getStat(player, "LeftEyeBlindness") as NumberValue | undefined;
	const leftType = getStat(player, "LeftEyeType") as StringValue | undefined;
	const leftOwner = getStat(player, "LeftEyeOwner") as NumberValue | undefined;
	const rightBlindness = getStat(player, "RightEyeBlindness") as NumberValue | undefined;
	const rightType = getStat(player, "RightEyeType") as StringValue | undefined;
	const rightOwner = getStat(player, "RightEyeOwner") as NumberValue | undefined;

	if (!leftBlindness || !leftType || !rightBlindness || !rightType) {
		return { blindType: "None" };
	}

	const getEyeBlindness = (blindVal: number | undefined, eyeType: string): number => {
		let blindness = blindVal ?? 0;
		if (eyeType === "None") blindness = 1;
		return blindness;
	};

	let leftEyeBlindness = getEyeBlindness(leftBlindness.Value, leftType.Value);
	let rightEyeBlindness = getEyeBlindness(rightBlindness.Value, rightType.Value);

	// Stolen dojutsu — check if the eye is closed via NoBlink decal
	if (rightOwner && rightOwner.Value !== player.UserId && DOJUTSU[rightType.Value]) {
		const character = player.Character;
		if (character) {
			// Shared helper not ported; replicate inline lookup
			const fakeHead = character.FindFirstChild("FakeHead") as BasePart | undefined;
			const colorDecal = fakeHead?.FindFirstChild("RightColor");
			if (colorDecal?.FindFirstChild("NoBlink")) {
				rightEyeBlindness = 1;
			}
		}
	}

	if (leftOwner && leftOwner.Value !== player.UserId && DOJUTSU[leftType.Value]) {
		const character = player.Character;
		if (character) {
			const fakeHead = character.FindFirstChild("FakeHead") as BasePart | undefined;
			const colorDecal = fakeHead?.FindFirstChild("LeftColor");
			if (colorDecal?.FindFirstChild("NoBlink")) {
				leftEyeBlindness = 1;
			}
		}
	}

	if (leftEyeBlindness === 0 && rightEyeBlindness !== 0) {
		return { blindType: "Right", blindAmount: rightEyeBlindness };
	} else if (rightEyeBlindness === 0 && leftEyeBlindness !== 0) {
		return { blindType: "Left", blindAmount: leftEyeBlindness };
	} else if (leftEyeBlindness !== 0 && rightEyeBlindness !== 0) {
		const blindAmount = (leftEyeBlindness + rightEyeBlindness) / 2;
		return {
			blindType: "Total",
			blindAmount,
			leftAmount: leftEyeBlindness,
			rightAmount: rightEyeBlindness,
		};
	} else {
		return { blindType: "None" };
	}
}

// ─── MouseInfo ────────────────────────────────────────────────────────────────
export interface MouseInfo {
	mousehit: CFrame;
	mousehitp: Vector3;
	mousetarget: Instance | undefined;
	LC: unknown;
}

// ─── getMouseInfo ─────────────────────────────────────────────────────────────
// Server-side: invokes the "getMouse" RemoteFunction on the client, then
// re-casts from the server using the returned unit ray so that server-side
// filtering (projectiles, own character) is applied.
export function getMouseInfo(
	player: Player | Model,
	ignore?: Instance[],
): LuaTuple<[CFrame, Vector3, Instance | undefined, unknown]> {
	const character = (player as Player).IsA !== undefined && (player as Player).IsA("Player")
		? (player as Player).Character
		: (player as Model);

	const projectiles = Workspace.FindFirstChild("Projectiles");
	const defaultIgnore: Instance[] = [
		...(projectiles ? [projectiles] : []),
		...(character ? [character] : []),
	];
	const ignoreList: Instance[] = ignore ? [...ignore, ...defaultIgnore] : defaultIgnore;

	if (!(player as Player).IsA || !(player as Player).IsA("Player")) {
		// Bot: BotService.AttackPlayer is not ported here; throw a clear error.
		error("getMouseInfo: bot players require BotService which is server-only");
	}

	const getMouse = ReplicatedStorage.FindFirstChild("getMouse") as RemoteFunction | undefined;
	if (!getMouse) error("getMouseInfo: getMouse RemoteFunction not found in ReplicatedStorage");

	const [mH, mHP, mT, unitRay, gah] = getMouse.InvokeClient(player as Player) as LuaTuple<
		[CFrame, Vector3, Instance | undefined, Ray, unknown]
	>;

	const raycastParams = new RaycastParams();
	raycastParams.FilterType = Enum.RaycastFilterType.Exclude;
	raycastParams.FilterDescendantsInstances = ignoreList;
	raycastParams.IgnoreWater = true;

	const raycastResult = Workspace.Raycast(unitRay.Origin, unitRay.Direction.mul(1000), raycastParams);

	if (raycastResult) {
		return $tuple(
			new CFrame(raycastResult.Position),
			raycastResult.Position,
			raycastResult.Instance,
			gah,
		);
	} else {
		return $tuple(mH, mHP, mT, gah);
	}
}
