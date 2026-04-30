/**
 * CombatUtil.ts
 * Shared helpers used across all weapon combat modules.
 * Import from this file instead of defining these functions locally.
 */

import { RunService } from "@rbxts/services";

// ─── Instance lifetime ────────────────────────────────────────────────────────

/**
 * Destroy an instance after `lifetime` seconds (mirrors game.Debris:AddItem).
 */
export function debrisAddItem(instance: Instance, lifetime: number) {
	const Debris = game.GetService("Debris");
	Debris.AddItem(instance, lifetime);
}

// ─── Character resolution ─────────────────────────────────────────────────────

/**
 * Resolve a Player or Model reference to the character Model.
 * If the value is already a Model it is returned unchanged.
 */
export function getCharacter(playerOrCharacter: Player | Model): Model {
	if (playerOrCharacter.IsA("Player")) return playerOrCharacter.Character!;
	return playerOrCharacter as unknown as Model;
}

// ─── VFX helpers ──────────────────────────────────────────────────────────────

/**
 * Emit all ParticleEmitters inside `vfx`, using each emitter's "EmitCount"
 * attribute (defaults to 10 if not set). Runs in a task.spawn so it never
 * yields the caller.
 */
export function emitVfx(vfx: BasePart): void {
	task.spawn(() => {
		for (const v of vfx.GetDescendants()) {
			if (v.IsA("ParticleEmitter")) {
				const count = (v.GetAttribute("EmitCount") as number) ?? 10;
				v.Emit(count);
			}
		}
	});
}

/**
 * Spawn a VFX part from a script-child template, position it at `cframe`,
 * emit all its particles, and auto-destroy after `lifetime` seconds.
 *
 * @param template  The Instance to clone (typically a Script child).
 * @param cframe    World CFrame where the VFX will be placed.
 * @param parent    Where to parent the clone (usually `Workspace`).
 * @param lifetime  Seconds until the clone is destroyed (default 2).
 */
export function spawnVfx(
	template: Instance,
	cframe: CFrame,
	parent: Instance,
	lifetime = 2,
): BasePart {
	let vfx = template.Clone() as unknown as BasePart;
	vfx.Parent = parent;
	;(vfx as unknown as unknown as BasePart).CFrame = cframe;
	;(vfx as unknown as unknown as BasePart).CanCollide = false;
	;(vfx as unknown as unknown as BasePart).CanTouch = false;
	;(vfx as unknown as unknown as BasePart).Anchored = true;
	emitVfx(vfx);
	debrisAddItem(vfx, lifetime);
	return vfx;
}

// ─── Swing sound ──────────────────────────────────────────────────────────────

/**
 * Clone a "Swing" sound child from `sourceScript`, play it on the character's
 * Torso with a random pitch, and auto-destroy after 5 s.
 *
 * @param sourceScript  The Script instance that owns the "Swing" Sound child.
 * @param character     The attacker character model.
 */
export function playSwingSound(sourceScript: Script, character: Model): void {
	const template = sourceScript.FindFirstChild("Swing");
	if (!template) return;
	const s = template.Clone() as Sound;
	s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
	s.PlaybackSpeed = math.random(10, 12) / 10;
	s.Playing = true;
	debrisAddItem(s, 5);
}

// ─── Combo state helpers ──────────────────────────────────────────────────────

/**
 * Create the standard Attacking / Speed / Jump effect values that gate
 * how long an attack window lasts. Returns the created instances so the
 * caller can further adjust them (e.g. set Speed = -600000 on last hit).
 *
 * @param effects   The character's Effects Folder.
 * @param duration  How long the Attacking window lasts.
 * Returns { attacking, speedVal, jumpVal }.
 */
export function createComboLock(
	effects: Folder,
	duration: number,
): { attacking: BoolValue; speedVal: IntValue; jumpVal: IntValue } {
	const attacking = new Instance("BoolValue");
	attacking.Name = "Attacking";
	attacking.Parent = effects;
	debrisAddItem(attacking, duration);

	const speedVal = new Instance("IntValue");
	speedVal.Name = "Speed";
	speedVal.Value = -6;
	speedVal.Parent = effects;
	debrisAddItem(speedVal, duration + 0.15);

	const jumpVal = new Instance("IntValue");
	jumpVal.Name = "Jump";
	jumpVal.Value = -9999999;
	jumpVal.Parent = effects;
	debrisAddItem(jumpVal, duration + 0.15);

	return { attacking, speedVal, jumpVal };
}

/**
 * Calculate the combo window duration, reduced by any ComboBoost effects.
 *
 * @param effects       The character's Effects Folder.
 * @param baseDuration  The default window in seconds (typically 0.4–0.45).
 */
export function comboDuration(effects: Folder, baseDuration: number): number {
	let dur = baseDuration;
	for (const v of effects.GetChildren()) {
		if (v.Name === "ComboBoost" && v.IsA("NumberValue")) {
			dur -= (v as NumberValue).Value;
		}
	}
	return dur;
}

// ─── TrueBlock window ─────────────────────────────────────────────────────────

/**
 * Open a TrueBlock counter-window on the *victim* after a non-final hit.
 * The window is removed early if the victim receives a new Stunned effect.
 *
 * @param vEffects   The victim's Effects Folder.
 * @param blocktime  How long (seconds) the TrueBlock lasts.
 * @param delay      How long to wait before opening the window (default 0.2 s).
 */
export function openTrueBlockWindow(
	vEffects: Folder,
	blocktime: number,
	delay = 0.2,
): void {
	task.spawn(() => {
		task.wait(delay);
		if (!vEffects?.IsDescendantOf(game)) return;

		const trueblock = new Instance("BoolValue");
		trueblock.Name = "TrueBlock";
		trueblock.Parent = vEffects;
		debrisAddItem(trueblock, blocktime);

		let conn: RBXScriptConnection;
		conn = vEffects.ChildAdded.Connect((c) => {
			if (c.Name === "Stunned") {
				trueblock.Destroy();
				conn.Disconnect();
			}
		});
		task.wait(delay);
		conn.Disconnect();
	});
}

// ─── AirComboVel helper ───────────────────────────────────────────────────────

export interface AirComboVelTemplate extends BodyVelocity {
	Time: IntValue;
	Script: Script;
}

/**
 * Get or create an AirComboVel BodyVelocity on `root`.
 * If one already exists its Time is refreshed; otherwise the template is
 * cloned from `sourceScript`.
 *
 * @param root          HumanoidRootPart to attach to.
 * @param sourceScript  Script instance containing the "AirComboVel" child.
 * @param timeValue     Duration value to set on the Time child.
 */
export function getOrCreateAirComboVel(
	root: BasePart,
	sourceScript: Script,
	timeValue = 0.8,
): BodyVelocity {
	let bv = root.FindFirstChild("AirComboVel") as BodyVelocity | undefined;
	if (!bv) {
		const cloned = sourceScript.FindFirstChild("AirComboVel")!.Clone() as AirComboVelTemplate;
		(cloned.FindFirstChild("Time") as IntValue).Value = timeValue;
		(cloned.FindFirstChild("Script") as Script).Disabled = false;
		cloned.Parent = root;
		bv = cloned;
	} else {
		(bv.FindFirstChild("Time") as IntValue).Value = timeValue;
	}
	return bv;
}

// ─── Heartbeat attack loop ────────────────────────────────────────────────────

/**
 * Run a Heartbeat loop for `duration` seconds, calling `tick` each frame.
 * The connection is disconnected automatically when time expires or when
 * `tick` returns `false` (early exit).
 *
 * @param tick     Called every Heartbeat. Return `false` to stop early.
 * @param duration Max seconds to run (use `math.huge` for infinite).
 * @returns A cancel function that disconnects the loop immediately.
 */
export function heartbeatLoop(
	tick: () => boolean | void,
	duration: number,
): () => void {
	let conn: RBXScriptConnection;
	conn = RunService.Heartbeat.Connect(() => {
		const result = tick();
		if (result === false) conn.Disconnect();
	});
	if (duration < math.huge) {
		task.delay(duration, () => conn.Disconnect());
	}
	return () => conn.Disconnect();
}
