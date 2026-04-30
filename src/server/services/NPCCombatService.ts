import { Service, OnStart } from "@flamework/core";
import { RunService, ServerStorage, Workspace } from "@rbxts/services";
import { DamageService } from "./DamageService";
import { NPCHandlerService } from "./NPCHandlerService";
import { AttackService } from "./AttackService";
import { DamagePacket } from "shared/types/DamagePacket";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface NPCDamageTable {
	physical?: boolean;
	damage: number;
	push?: boolean;
	combo?: boolean;
	knockback?: boolean;
}

// ---------------------------------------------------------------------------
// Module-level helper — mirrors `create()` in NPCCombat.luau
// Creates a named Folder on `parent` and auto-destroys it after `lifetime`
// seconds. Equivalent to game.Debris:AddItem → task.delay.
// ---------------------------------------------------------------------------

function createFolder(name: string, lifetime: number, parent: Instance): Folder {
	const folder = new Instance("Folder");
	folder.Name = name;
	folder.Parent = parent;
	task.delay(lifetime, () => {
		if (folder?.IsDescendantOf(game)) folder.Destroy();
	});
	return folder;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

@Service()
export class NPCCombatService implements OnStart {
	constructor(
		private damageService: DamageService,
		private npcHandlerService: NPCHandlerService,
		private attackService: AttackService,
	) {}

	onStart() {
		// Service ready; combat methods are invoked externally (e.g. by AI loops).
	}

	// -------------------------------------------------------------------------
	// Private helpers
	// -------------------------------------------------------------------------

	/**
	 * Ensures a Combo NumberValue exists on the character and returns it.
	 * Mirrors the `if not combo then ... end` block present in both attack fns.
	 */
	private ensureCombo(character: Model): NumberValue {
		let combo = character.FindFirstChild("Combo") as NumberValue | undefined;
		if (!combo) {
			combo = new Instance("NumberValue");
			combo.Value = 1;
			combo.Name = "Combo";
			combo.Parent = character;
		}
		return combo;
	}

	/**
	 * Waits for the "swing" keyframe on `anim`, then resolves.
	 * Mirrors the `while task.wait() do ... end` + KeyframeReached loop.
	 */
	private waitForSwing(anim: AnimationTrack, root: BasePart, comboValue: number): void {
		let swung = false;
		const conn = anim.KeyframeReached.Connect((frame: string) => {
			if (frame === "swing") {
				swung = true;
				if (comboValue === 5) {
					(root.FindFirstChild("SwingHeavy") as Sound | undefined)?.Play();
				} else {
					(root.FindFirstChild("Swing") as Sound | undefined)?.Play();
				}
			}
		});

		while (task.wait()) {
			if (swung) break;
			RunService.Heartbeat.Wait();
		}

		conn.Disconnect();
	}

	/**
	 * Translates the legacy `hitDetection.magnitudeCheck(character, pos, radius, damageTable)`
	 * call into the modern pipeline:
	 *   1. AttackService.hitBox — sphere overlap around `position` with `radius`
	 *   2. DamageService.damage  — applies the packet to each hit character
	 */
	private magnitudeCheck(character: Model, position: Vector3, radius: number, damageTable: NPCDamageTable): void {
		// Build a CFrame centred on the attack origin for the hitbox query.
		const cf = new CFrame(position);
		const hitChars = this.attackService.hitBox(character, cf, radius);

		const packet: DamagePacket = {
			element: "Physical",
			typee: "Physical",
			damage: damageTable.damage,
			stun: 0,
			blockable: true,
			...(damageTable.knockback ? { ragdoll: true } : {}),
		};

		for (const hitChar of hitChars) {
			this.damageService.damage(character, hitChar, packet);
		}
	}

	// -------------------------------------------------------------------------
	// Public API — mirrors module.light() in NPCCombat.luau
	// -------------------------------------------------------------------------

	/**
	 * Performs a standard NPC light-attack combo step.
	 *
	 * @param character  The NPC's character Model.
	 * @param anims      Animation array indexed by combo value (1-5).
	 *                   // TODO: move NPCFists.Light animations to ReplicatedStorage
	 * @param damageTable  Optional override for damage / flags.
	 * @returns `true` on success, `undefined` if interrupted or invalid.
	 */
	light(
		character: Model | undefined,
		anims?: Animation[],
		damageTable?: NPCDamageTable,
	): boolean | undefined {
		if (!character) return undefined;

		createFolder("LightAttack", 0.7, character);
		createFolder("NoJump", 1, character);

		// TODO: move NPCFists.Light animations to ReplicatedStorage
		const animSource = anims ??
			(ServerStorage
				.FindFirstChild("Animations")
				?.FindFirstChild("NPCFists")
				?.FindFirstChild("Light") as Folder | undefined)
			?.GetChildren() as Animation[] | undefined;

		if (!animSource) return undefined;

		const combo = this.ensureCombo(character);
		const humanoid = character.FindFirstChildWhichIsA("Humanoid");
		const root = character.FindFirstChild("HumanoidRootPart") as BasePart | undefined;

		if (!humanoid || !root) return undefined;

		// Apply AttackSpeedBoost reduction (kept for parity; not used in anim speed here
		// because Luau's `reduction` variable was computed but never forwarded to Play).
		let reduction = 1;
		for (const v of character.GetChildren()) {
			if (v.Name === "AttackSpeedBoost" && v.IsA("NumberValue")) {
				reduction = reduction + ((v as NumberValue).Value / 5);
			}
		}
		void reduction; // acknowledged — matches original dead-variable behaviour

		const speed = 1.05;
		const anim = humanoid.LoadAnimation(animSource[combo.Value - 1]); // 0-indexed array

		anim.Play(0.1, 1, speed);
		this.waitForSwing(anim, root, combo.Value);

		if (character.FindFirstChild("Stunned")) return undefined;

		combo.Value = combo.Value + 1;

		let lastHit = false;
		if (combo.Value >= 6) {
			combo.Value = 1;
			lastHit = true;
			const action = createFolder("Action", 0.8, character);
			createFolder("ActionAvoid", 0.8, action);
		}

		const resolvedDamageTable: NPCDamageTable = damageTable ?? {
			physical: true,
			damage: 12,
			push: true,
			combo: true,
		};

		if (lastHit) {
			resolvedDamageTable.knockback = true;
			resolvedDamageTable.push = false;
			resolvedDamageTable.damage = resolvedDamageTable.damage * 1.5;
		}

		this.magnitudeCheck(character, root.Position, 8, resolvedDamageTable);

		if (lastHit) {
			task.wait(1);
		}

		return true;
	}

	// -------------------------------------------------------------------------
	// Public API — mirrors module.bosslight() in NPCCombat.luau
	// -------------------------------------------------------------------------

	/**
	 * Performs a boss-tier NPC light-attack combo step.
	 * Identical flow to `light()` but defaults to 16 base damage instead of 12.
	 *
	 * @param character   The boss NPC's character Model.
	 * @param anims       Animation array indexed by combo value (1-5).
	 *                    // TODO: move NPCFists.Light animations to ReplicatedStorage
	 * @param damageTable Optional override for damage / flags.
	 * @returns `true` on success, `undefined` if interrupted or invalid.
	 */
	bossLight(
		character: Model | undefined,
		anims?: Animation[],
		damageTable?: NPCDamageTable,
	): boolean | undefined {
		if (!character) return undefined;

		createFolder("LightAttack", 0.7, character);
		createFolder("NoJump", 1, character);

		// TODO: move NPCFists.Light animations to ReplicatedStorage
		const animSource = anims ??
			(ServerStorage
				.FindFirstChild("Animations")
				?.FindFirstChild("NPCFists")
				?.FindFirstChild("Light") as Folder | undefined)
			?.GetChildren() as Animation[] | undefined;

		if (!animSource) return undefined;

		const combo = this.ensureCombo(character);
		const humanoid = character.FindFirstChildWhichIsA("Humanoid");
		const root = character.FindFirstChild("HumanoidRootPart") as BasePart | undefined;

		if (!humanoid || !root) return undefined;

		let reduction = 1;
		for (const v of character.GetChildren()) {
			if (v.Name === "AttackSpeedBoost" && v.IsA("NumberValue")) {
				reduction = reduction + ((v as NumberValue).Value / 5);
			}
		}
		void reduction; // acknowledged — matches original dead-variable behaviour

		const speed = 1.05;
		const anim = humanoid.LoadAnimation(animSource[combo.Value - 1]); // 0-indexed array

		anim.Play(0.1, 1, speed);
		this.waitForSwing(anim, root, combo.Value);

		if (character.FindFirstChild("Stunned")) return undefined;

		combo.Value = combo.Value + 1;

		let lastHit = false;
		if (combo.Value >= 6) {
			combo.Value = 1;
			lastHit = true;
			const action = createFolder("Action", 0.8, character);
			createFolder("ActionAvoid", 0.8, action);
		}

		const resolvedDamageTable: NPCDamageTable = damageTable ?? {
			physical: true,
			damage: 16, // boss: higher base damage than standard light()
			push: true,
			combo: true,
		};

		if (lastHit) {
			resolvedDamageTable.knockback = true;
			resolvedDamageTable.push = false;
			resolvedDamageTable.damage = resolvedDamageTable.damage * 1.5;
		}

		this.magnitudeCheck(character, root.Position, 8, resolvedDamageTable);

		if (lastHit) {
			task.wait(1);
		}

		return true;
	}
}
