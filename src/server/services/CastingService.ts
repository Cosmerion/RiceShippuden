import { Service } from "@flamework/core";
import { Workspace, Players, RunService } from "@rbxts/services";

// BotService injected via constructor
// TODO: import and inject BotService properly once converted
// private botService!: BotService;

@Service()
export class CastingService {
	/**
	 * Plays the handsign animation sequence and waits for the required number of
	 * signs to complete before returning.  Returns `true` on success or `undefined`
	 * when the cast was cancelled.
	 */
	Handsigns(
		character: Model,
		tool: Tool,
		signs: number,
		pStats: Instance,
		nohold: boolean,
		CDObject: BoolValue,
		needswater: boolean,
		ism2: boolean,
	): LuaTuple<[boolean, BoolValue, AnimationTrack]> | undefined {
		const effects = character.FindFirstChild("Effects") as Folder;
		const humanoid = character.FindFirstChild("Humanoid") as Humanoid;
		const isPlayer = Players.GetPlayerFromCharacter(character);

		if (signs === 0) {
			// Caller expects a 3-tuple; supply placeholders that signal "no handsigns needed"
			// The caller checks only the first element for truthiness before proceeding.
			return $tuple(true, CDObject, undefined as unknown as AnimationTrack);
		}

		const casting = new Instance("BoolValue");
		casting.Name = "Casting";
		casting.Parent = effects;

		// Load the Signs animation from the script
		const signsAnim = script.FindFirstChild("Signs") as Animation | undefined;
		const anim = humanoid.LoadAnimation(signsAnim!);
		anim.Play();
		anim.AdjustSpeed(0);

		const HoldingValue = (ism2
			? tool.FindFirstChild("Holding2") ?? tool.FindFirstChild("Holding")
			: tool.FindFirstChild("Holding")) as BoolValue;

		let cancel = false;
		let check: RBXScriptConnection;

		const shared = require(game
			.GetService("ReplicatedStorage")
			.FindFirstChild("Shared") as ModuleScript) as {
			CanAttack: (character: Model, arg2: unknown, exceptions: string[]) => boolean;
		};

		const cancelFunc = () => {
			if (cancel) return;
			check.Disconnect();
			cancel = true;
			CDObject.Value = false;
			anim.Stop();
			casting.Destroy();
		};

		check = RunService.Heartbeat.Connect(() => {
			if (!shared.CanAttack(character, undefined, ["Casting", "Stunnedd"])) {
				cancelFunc();
			}
			if (tool.Parent !== character) {
				cancelFunc();
			}
		});

		// Calculate per-sign delay, applying any HandSignBoost modifiers
		let defaultDelay = 0.35;
		for (const v of effects.GetChildren()) {
			if (v.Name === "HandSignBoost" && v.IsA("NumberValue")) {
				defaultDelay -= v.Value;
			}
		}

		const totalSigns = signs;
		let remainingSigns = signs;

		// Sign sequence loop
		while (remainingSigns > 0) {
			task.wait(defaultDelay);
			if (cancel) break;

			remainingSigns -= 1;
			anim.TimePosition = anim.Length * (math.random(10, 99) / 100);

			const signSTemplate = script.FindFirstChild("SignS") as Sound | undefined;
			if (signSTemplate) {
				const s = signSTemplate.Clone() as Sound;
				s.Parent = character.FindFirstChild("Head");
				(s as Sound & { Pitch: number }).Pitch = math.random(100, 200) / 100;
				s.Playing = true;
				game.GetService("Debris").AddItem(s, 2);
			}
		}

		// Water check
		if (needswater) {
			const ignore = [
				Workspace.FindFirstChild("Projectiles") as Instance,
				Workspace.FindFirstChild("Alive") as Instance,
			].filter((v) => v !== undefined) as Instance[];

			const ray = new Ray(
				(character.FindFirstChild("HumanoidRootPart") as BasePart).Position,
				new Vector3(0, -50, 0),
			);
			const [hit] = (Workspace as any).FindPartOnRayWithIgnoreList(ray, ignore) as LuaTuple<[BasePart | undefined, Vector3, Vector3, Enum.Material]>;
			if (!hit || hit.Name !== "Water") {
				cancelFunc();
				return undefined;
			}
		}

		// Hold / chakra drain loop (players only)
		if (isPlayer) {
			let num = 0;
			let tim = tick();

			while (HoldingValue.Value !== false && !nohold) {
				task.wait();
				if (tick() - tim >= 2) {
					num += 1;
					if (num % 2 === 0) {
						const chakra = effects.FindFirstChild("Chakra") as NumberValue;
						chakra.Value -= 0.5;
						num = 0;
					}
				}
				if (tool.Parent !== character) {
					cancelFunc();
					break;
				}
			}
		} else {
			HoldingValue.Value = false;
		}

		check.Disconnect();
		if (cancel) return undefined;

		// Play the jutsu sound
		const jutsuSTemplate = script.FindFirstChild("JutsuS") as Sound | undefined;
		if (jutsuSTemplate) {
			const s = jutsuSTemplate.Clone() as Sound;
			s.Parent = character.FindFirstChild("Head");
			s.Playing = true;
			game.GetService("Debris").AddItem(s, 3);
		}

		casting.Destroy();
		anim.Stop(0.2);

		return $tuple(true, casting, anim);
	}

	/**
	 * Main entry point. Validates the cast conditions, deducts chakra, plays
	 * hand-signs where required, and invokes the appropriate jutsu function.
	 */
	Cast(
		player: Player | Model,
		packet: {
			chakracost: number;
			element: string;
			jutsutype: string;
			signs: number;
			cooldown: number;
			maxrange?: number;
			minrange?: number;
			rangemaxy?: number;
			nohold?: boolean;
			noequip?: boolean;
			canuseinair?: boolean;
			altmove?: boolean;
			canUseWhenStunned?: boolean;
			needswater?: boolean;
			requiredvalues?: string[];
			holdnochakra?: boolean;
			usewhilecarrying?: boolean;
			chakradrain?: number;
			useglobalcooldown?: boolean;
		},
		tool: Tool,
		_customFunc?: unknown,
	): void {
		let character: Model;
		let pStats: Instance;
		let isPlayer = false;

		const ServerFunctions = require(game
			.GetService("ServerScriptService")
			.FindFirstChild("Functions") as ModuleScript) as {
			GlobalCooldown: (player: Player, action: string, toolName: string, cooldown: number) => boolean;
			GetMouseInfo: (player: Player) => LuaTuple<[CFrame, Vector3, BasePart | undefined]>;
		};

		const shared = require(game
			.GetService("ReplicatedStorage")
			.FindFirstChild("Shared") as ModuleScript) as {
			CanAttack: (character: Model, arg2?: unknown, exceptions?: string[]) => boolean;
		};

		// BotService: injected via constructor (TODO)
		const BotService = require(game
			.GetService("ServerScriptService")
			.FindFirstChild("Services")
			?.FindFirstChild("BotService") as ModuleScript) as {
			AttackPlayer: (character: Model) => LuaTuple<[CFrame, Vector3, BasePart | undefined]>;
			GetStats: () => Instance;
		};

		if ((player as Player).IsA !== undefined && (player as Instance).IsA("Player")) {
			isPlayer = true;
			character = (player as Player).Character!;
			pStats = game
				.GetService("ServerStorage")
				.FindFirstChild("PlayerData")!
				.FindFirstChild((player as Player).Name)!;
		} else {
			character = player as Model;
			pStats = BotService.GetStats();
		}

		const humanoid = character.FindFirstChild("Humanoid") as Humanoid;
		const effects = character.FindFirstChild("Effects") as Folder;
		const chakra = effects.FindFirstChild("Chakra") as NumberValue;

		const element1 = (pStats.FindFirstChild("Element1") as StringValue).Value;
		const element2 = (pStats.FindFirstChild("Element2") as StringValue).Value;

		const JutsuService = require(game
			.GetService("ServerStorage")
			.FindFirstChild("Jutsus")!
			.FindFirstChild(tool.Name) as ModuleScript) as {
			Jutsu: (player: Player | Model, ...args: unknown[]) => void;
			Jutsu2?: (player: Player | Model, ...args: unknown[]) => void;
		};

		let chakraCost = packet.chakracost;
		const element = packet.element;
		const typee = packet.jutsutype;
		let signs = packet.signs;
		const cooldown = packet.cooldown;
		const maxrange = packet.maxrange;
		const minrange = packet.minrange;
		const rangeMaxY = packet.rangemaxy;
		const nohold = packet.nohold ?? false;
		const noequip = packet.noequip ?? false;
		const canuseinair = packet.canuseinair;
		const ism2 = packet.altmove ?? false;
		const canUseWhenStunned = packet.canUseWhenStunned ?? false;
		const needswater = packet.needswater ?? false;
		const requiredvalues = packet.requiredvalues;
		const holdnochakra = packet.holdnochakra ?? false;
		const chakradrain = packet.chakradrain;
		const useglobalcooldown = packet.useglobalcooldown ?? cooldown > 30;

		// Water element chakra reduction when it isn't raining
		if (element === "Water" && game.GetService("Lighting").GetAttribute("Rain") === false) {
			chakraCost = chakraCost * 0.9;
		}

		// Shadow clone check
		const holdingVal = (ism2
			? tool.FindFirstChild("Holding2") ?? tool.FindFirstChild("Holding")
			: tool.FindFirstChild("Holding")) as BoolValue;

		const isclone =
			character.FindFirstChild("Stats") !== undefined &&
			character.FindFirstChild("Stats")!.FindFirstChild("Shadow Clone") !== undefined;

		// ── Pre-cast validation ──────────────────────────────────────────────────
		if (effects.FindFirstChild("Casting")) return;
		if (!shared.CanAttack(character) && !canUseWhenStunned && !isclone) return;
		if (
			canuseinair === false &&
			(humanoid.FloorMaterial === Enum.Material.Air ||
				humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
				humanoid.GetState() === Enum.HumanoidStateType.Jumping)
		)
			return;

		if (requiredvalues) {
			for (const v of requiredvalues) {
				if (!effects.FindFirstChild(v)) return;
			}
		}

		const CDObject = (ism2 ? tool.FindFirstChild("CD2") ?? tool.FindFirstChild("CD") : tool.FindFirstChild("CD")) as BoolValue;
		if (CDObject.Value === true) return;
		if (chakra.Value < chakraCost) return;

		if (useglobalcooldown && isPlayer) {
			const onCD = ServerFunctions.GlobalCooldown(player as Player, "Get", tool.Name, cooldown);
			if (onCD) return;
		}

		CDObject.Value = true;

		// ── Element chakra cost multiplier ───────────────────────────────────────
		if (
			element !== "Tai" &&
			element !== "Ken" &&
			element !== "Gen" &&
			element !== "None"
		) {
			if (element1 === element || element1 === "All") {
				chakraCost = chakraCost * 0.85;
			} else if (element2 === element || element2 === "All") {
				// cost unchanged
			} else {
				chakraCost = chakraCost * 1.5;
			}
		}

		// ── Cooldown helper ──────────────────────────────────────────────────────
		const doCooldown = () => {
			if (isPlayer) {
				game
					.GetService("ReplicatedStorage")
					.FindFirstChild("Remotes")!
					.FindFirstChild("LocalCooldown")!
					.FindFirstChild("LocalCooldown"); // fire handled below via RemoteEvent
				(
					game
						.GetService("ReplicatedStorage")
						.FindFirstChild("Remotes")
						?.FindFirstChild("LocalCooldown") as RemoteEvent
				).FireClient(player as Player, tool, cooldown, ism2);

				if (useglobalcooldown) {
					ServerFunctions.GlobalCooldown(player as Player, "Set", tool.Name, cooldown);
				}
			}
			task.wait(cooldown);
			CDObject.Value = false;
		};

		// ── Choose the cast function ─────────────────────────────────────────────
		let CastFunction = (ism2 && JutsuService.Jutsu2) ? JutsuService.Jutsu2! : JutsuService.Jutsu;

		if (ism2) {
			const m2Module = game
				.GetService("ServerStorage")
				.FindFirstChild("Jutsus")
				?.FindFirstChild(tool.Name + " M2") as ModuleScript | undefined;
			if (m2Module) {
				CastFunction = (require(m2Module) as { Jutsu: typeof CastFunction }).Jutsu;
			} else {
				const m2RequiresSkill = tool
					.FindFirstChild("Stats")
					?.FindFirstChild("M2RequiresSkill") as StringValue | undefined;
				if (m2RequiresSkill) {
					const skillModule = game
						.GetService("ServerStorage")
						.FindFirstChild("Jutsus")
						?.FindFirstChild(m2RequiresSkill.Value) as ModuleScript | undefined;
					if (skillModule) {
						CastFunction = (require(skillModule) as { Jutsu: typeof CastFunction }).Jutsu;
					}
				}
			}
		}

		// ── Jutsu type dispatch ──────────────────────────────────────────────────
		if (typee === "Projectile") {
			const result = this.Handsigns(character, tool, signs, pStats, nohold, CDObject, needswater, ism2);
			if (!result) {
				CDObject.Value = false;
				return;
			}
			const [mousehit, mousehitp, mousetarget] = ServerFunctions.GetMouseInfo(player as Player);
			const mag = (
				character.FindFirstChild("HumanoidRootPart") as BasePart
			).Position.sub(mousehitp).Magnitude;
			if (maxrange !== undefined && mag > maxrange) {
				CDObject.Value = false;
				return;
			}
			chakra.Value -= chakraCost;
			if (!noequip && isPlayer) {
				tool.Parent = (player as Player).FindFirstChild("Backpack") as Backpack;
			}
			task.spawn(() => doCooldown());
			task.spawn(() => CastFunction(player));
		} else if (typee === "Instant") {
			const [mousehit, mousehitp, mousetarget] = ServerFunctions.GetMouseInfo(player as Player);
			const mag = (
				character.FindFirstChild("HumanoidRootPart") as BasePart
			).Position.sub(mousehitp).Magnitude;
			if (maxrange !== undefined && mag > maxrange) { CDObject.Value = false; return; }
			if (minrange !== undefined && mag < minrange) { CDObject.Value = false; return; }
			if (rangeMaxY !== undefined && mousehitp.Y > rangeMaxY) { CDObject.Value = false; return; }
			if (
				tool.Name === "Dynamic Entry" &&
				(character.FindFirstChild("HumanoidRootPart") as BasePart).FindFirstChild("AirComboVel")
			) {
				CDObject.Value = false;
				return;
			}
			chakra.Value -= chakraCost;
			if (!noequip && isPlayer) {
				if (!ism2 && !tool.FindFirstChild("KeepToolEquippedM1")) {
					tool.Parent = (player as Player).FindFirstChild("Backpack") as Backpack;
				}
			}
			task.spawn(() => doCooldown());
			task.spawn(() => CastFunction(player));
		} else if (typee === "Charges") {
			const [mousehit, mousehitp, mousetarget] = ServerFunctions.GetMouseInfo(player as Player);
			const mag = (
				character.FindFirstChild("HumanoidRootPart") as BasePart
			).Position.sub(mousehitp).Magnitude;
			if (maxrange !== undefined && mag > maxrange) { CDObject.Value = false; return; }
			if (minrange !== undefined && mag < minrange) { CDObject.Value = false; return; }
			if (rangeMaxY !== undefined && mousehitp.Y > rangeMaxY) { CDObject.Value = false; return; }
			const amountVal = tool.FindFirstChild("Amount") as IntValue | undefined;
			if (!amountVal || amountVal.Value < 1) { CDObject.Value = false; return; }

			amountVal.Value -= 1;
			chakra.Value -= chakraCost;
			if (!noequip && isPlayer) {
				if (!ism2 && !tool.FindFirstChild("KeepToolEquippedM1")) {
					tool.Parent = (player as Player).FindFirstChild("Backpack") as Backpack;
					print("Yes2");
				}
			}
			task.spawn(() => {
				task.wait(cooldown);
				CDObject.Value = false;
			});
			task.spawn(() => CastFunction(player));
		} else if (typee === "Aim") {
			const [mousehit, mousehitp, mousetarget] = ServerFunctions.GetMouseInfo(player as Player);
			let target = mousetarget;
			if (!target) { CDObject.Value = false; return; }
			if (!target.Parent?.FindFirstChild("Humanoid")) {
				for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
					if (v !== character && v.IsA("Model")) {
						const hrp = v.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
						if (hrp) {
							const mag = mousehitp.sub(hrp.Position).Magnitude;
							if (mag < 5 && !(v.FindFirstChild("Effects") as Folder | undefined)?.FindFirstChild("Invis")) {
								target = hrp;
							}
						}
					}
				}
			}
			if (!target.Parent?.FindFirstChild("Humanoid")) { CDObject.Value = false; return; }
			const targetEffects = target.Parent?.FindFirstChild("Effects") as Folder | undefined;
			if (targetEffects?.FindFirstChild("Invisible")) { CDObject.Value = false; return; }
			const targetHRP = target.Parent?.FindFirstChild("HumanoidRootPart") as BasePart;
			const charHRP = character.FindFirstChild("HumanoidRootPart") as BasePart;
			const mag = charHRP.Position.sub(targetHRP.Position).Magnitude;
			if (maxrange !== undefined && mag > maxrange) { CDObject.Value = false; return; }
			if (minrange !== undefined && mag < minrange) { CDObject.Value = false; return; }
			chakra.Value -= chakraCost;
			if (!noequip && isPlayer) {
				tool.Parent = (player as Player).FindFirstChild("Backpack") as Backpack;
			}
			task.spawn(() => doCooldown());
			task.spawn(() => CastFunction(player));
		} else if (typee === "Hold") {
			if (signs > 0) {
				const result = this.Handsigns(character, tool, signs, pStats, nohold, CDObject, needswater, ism2);
				if (!result) {
					CDObject.Value = false;
					return;
				}
			}
			task.spawn(() => CastFunction(player, true));

			if (holdnochakra) {
				chakra.Value -= chakraCost;
				chakraCost = 0;
			} else {
				chakra.Value -= chakraCost;
			}

			let holdrain = chakraCost;
			if (chakradrain !== undefined) {
				holdrain = chakradrain;
			}

			while (holdingVal.Value !== false && chakra.Value > 0) {
				task.wait(0.1);
				chakra.Value -= holdrain;
			}

			task.spawn(() => CastFunction(player, false));
			if (!noequip && isPlayer) {
				tool.Parent = (player as Player).FindFirstChild("Backpack") as Backpack;
			}
			task.spawn(() => doCooldown());
		}
	}
}
