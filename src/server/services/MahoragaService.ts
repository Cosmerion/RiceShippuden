import { Service, OnStart } from "@flamework/core";
import { Lighting, ReplicatedStorage, SoundService, Teams, Workspace } from "@rbxts/services";

/**
 * Handles all server-side Mahoraga ritual, summon, and taming logic.
 * Listens to three remotes: MahoRitual, MahoSummon, MahoTame.
 */
@Service()
export class MahoragaService implements OnStart {
	// Track original teams for tamed players
	private originalTeams = new Map<Player, Team | undefined>();

	onStart() {
		const mahoRitual = ReplicatedStorage.WaitForChild("MahoRitual") as RemoteEvent;
		const mahoSummon = ReplicatedStorage.WaitForChild("MahoSummon") as RemoteEvent;
		const mahoTame = ReplicatedStorage.WaitForChild("MahoTame") as RemoteEvent;
		const mahoragaFolder = Workspace.WaitForChild("MahoragaFolder") as Folder;

		// ── MahoRitual ──────────────────────────────────────────────────────────
		mahoRitual.OnServerEvent.Connect((player) => {
			const character = player.Character;
			const hrp = character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
			if (!hrp) return;

			// Shadow floor — clone ritual part below player
			const ritualFolder = mahoragaFolder.FindFirstChild("mahoritual") as Folder | undefined;
			const floorPart = ritualFolder?.FindFirstChild("Part") as BasePart | undefined;
			if (floorPart) {
				const clone = floorPart.Clone();
				clone.Position = hrp.Position.sub(new Vector3(0, 3, 0));
				clone.Parent = Workspace;
				task.delay(7, () => { if (clone.IsDescendantOf(game)) clone.Destroy(); });
			}

			// Mummified shadow — clone behind player
			const mummified = mahoragaFolder.FindFirstChild("Mummified") as BasePart | undefined;
			if (mummified) {
				const clone = mummified.Clone();
				const offset = new Vector3(0, 0, -5);
				clone.Position = hrp.Position.add(hrp.CFrame.LookVector.mul(offset));
				clone.Parent = Workspace;
				task.delay(6, () => { if (clone.IsDescendantOf(game)) clone.Destroy(); });
			}

			// Black color correction in Lighting
			const blackEffect = Lighting.FindFirstChild("Black") as ColorCorrectionEffect | undefined;
			if (blackEffect) {
				blackEffect.Enabled = true;
				task.delay(7, () => { blackEffect.Enabled = false; });
			}

			// Unequip Mahoraga Summon tool, re-equip after 30s
			if (character) {
				const humanoid = character.FindFirstChildOfClass("Humanoid");
				if (humanoid) {
					humanoid.UnequipTools();
					task.delay(30, () => {
						const tool = (player.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild("Mahoraga Summon") as Tool | undefined;
						if (tool) humanoid.EquipTool(tool);
					});
				}
			}
		});

		// ── MahoSummon ──────────────────────────────────────────────────────────
		mahoSummon.OnServerEvent.Connect((player) => {
			const character = player.Character;
			const hrp = character?.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
			if (!hrp) return;

			// Spawn debris around player
			const debrisPosition = hrp.Position;
			const numDebris = 10;
			const summonRadius = 10;
			for (let i = 0; i < numDebris; i++) {
				const randomOffset = new Vector3(
					math.random(-summonRadius, summonRadius),
					0,
					math.random(-summonRadius, summonRadius),
				);
				const part = new Instance("Part");
				part.Size = new Vector3(2, 2, 2);
				part.Position = debrisPosition.add(randomOffset);
				part.Anchored = true;
				part.CanCollide = true;
				part.Color = Color3.fromRGB(162, 162, 165);
				part.Material = Enum.Material.Concrete;
				part.Parent = Workspace;

				const bv = new Instance("BodyVelocity");
				bv.Velocity = new Vector3(
					math.random(-5, 5),
					math.random(10, 20),
					math.random(-5, 5),
				);
				bv.MaxForce = new Vector3(math.huge, math.huge, math.huge);
				bv.Parent = part;

				task.delay(3, () => { if (part.IsDescendantOf(game)) part.Destroy(); });
			}

			// Play roar sound
			const sound = new Instance("Sound");
			sound.SoundId = "rbxassetid://165969964";
			sound.Parent = SoundService;
			sound.Play();
			sound.Ended.Connect(() => sound.Destroy());

			// Spawn boss NPC clone
			const npcHandler = game.GetService("ServerScriptService")
				.FindFirstChild("NPC Handler") as Folder | undefined;
			const bossModel = npcHandler?.FindFirstChild("NewMaho") as Model | undefined;
			if (bossModel) {
				const clone = bossModel.Clone() as Model;
				clone.SetPrimaryPartCFrame(hrp.CFrame);
				clone.Parent = Workspace;
				clone.Name = "NewMaho";
				task.delay(90, () => { if (clone.IsDescendantOf(game)) clone.Destroy(); });
			}
		});

		// ── MahoTame ────────────────────────────────────────────────────────────
		mahoTame.OnServerEvent.Connect((player) => {
			const character = player.Character;
			if (!character) return;

			// Attach mahoraga wheel accessory
			const mahoWheel = Workspace.FindFirstChild("MAHOWHEEL") as Folder | undefined;
			const accessory = mahoWheel?.FindFirstChild("mahoragawheel") as BasePart | undefined;
			if (accessory) {
				const clone = accessory.Clone();
				clone.Parent = character;
				clone.CFrame = new CFrame(0, 0, 0);
				task.delay(230, () => { if (clone.IsDescendantOf(game)) clone.Destroy(); });
			}

			// Assign TenShadowsUser team, restore after 230s
			const team = Teams.FindFirstChild("TenShadowsUser") as Team | undefined;
			if (team) {
				this.originalTeams.set(player, player.Team);
				player.Team = team;
				task.delay(230, () => {
					const original = this.originalTeams.get(player);
					if (original?.IsDescendantOf(game)) {
						player.Team = original;
					} else {
						player.Team = undefined;
					}
					this.originalTeams.delete(player);
				});
			}
		});
	}
}
