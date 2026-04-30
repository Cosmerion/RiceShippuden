/**
 * Hitbox utility — returns all character models touching a part,
 * excluding the specified character.
 */
export function getTouchingParts(part: BasePart, char: Model): Model[] {
	// Briefly connect a dummy Touched event so GetTouchingParts returns results
	const connected = part.Touched.Connect(() => {});
	const touching = part.GetTouchingParts();
	connected.Disconnect();

	const targets: Model[] = [];
	const blacklisted = new Set<Model>();

	for (const v of touching) {
		let target: Model | undefined;
		if ((v.Parent as Model).FindFirstChildOfClass("Humanoid")) {
			target = v.Parent as Model;
		} else if ((v.Parent?.Parent as Model | undefined)?.FindFirstChildOfClass("Humanoid")) {
			target = v.Parent!.Parent as Model;
		}

		if (target && target !== char && !blacklisted.has(target)) {
			blacklisted.add(target);
			targets.push(target);
		}
	}

	return targets;
}
