import { Service, OnStart } from "@flamework/core";
import { ReplicatedStorage, ServerStorage, TweenService } from "@rbxts/services";
import { DebrisService } from "./DebrisService";

// Whitelist of player names permitted to use the time-revert ability.
const WHITELIST: ReadonlyArray<string> = ["kidso52", "Player3", "Player1", "Player2", "kidso62"];

// NOTE: The original script had `local event = game.ReplicatedStorage.` with an incomplete
// reference (no remote name given). We wait for a child named "TimeRevert" — rename below
// if the actual RemoteEvent has a different name.
const REMOTE_NAME = "TimeRevert";

@Service()
export class TimeRevertService implements OnStart {
    constructor(private debrisService: DebrisService) {}

    onStart() {
        // TODO: Confirm the RemoteEvent name in ReplicatedStorage matches REMOTE_NAME above.
        const remote = ReplicatedStorage.WaitForChild(REMOTE_NAME) as RemoteEvent;

        remote.OnServerEvent.Connect((plr: Player, t: unknown) => {
            // Whitelist check
            if (!WHITELIST.includes(plr.Name)) return;

            // t is expected to be a tuple-like array: [CFrame, number]
            const args = t as [CFrame, number] | undefined;
            if (!args) return;

            const cf = args[0] as CFrame;
            const hp = args[1] as number;
            const char = plr.Character;
            if (!char) return;

            // Remove KO state if present
            const effects = char.FindFirstChild("Effects") as Folder | undefined;
            if (effects?.FindFirstChild("KO")) {
                effects.FindFirstChild("KO")!.Destroy();
                const blind = plr.FindFirstChildOfClass("PlayerGui")?.FindFirstChild("Blind");
                if (blind) blind.Destroy();
            }

            // Chakra cost = health restored (clamped so it is never positive)
            let chakraCost = char.FindFirstChildOfClass("Humanoid")!.Health - hp;
            if (chakraCost > 0) chakraCost = 0;

            const chakra = plr.FindFirstChild("Chakra") as IntValue | undefined;
            if (!chakra || chakra.Value + chakraCost <= 0) return;

            const root = char.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
            if (!root) return;

            // ── KamuiSpinner visual ────────────────────────────────────────────
            const fabPartTemplate = (
                ServerStorage.WaitForChild("Effects") as Folder
            ).WaitForChild("FabPart") as Model;
            const ball = fabPartTemplate.Clone();
            ball.Parent = char;

            const weld = new Instance("Weld");
            weld.Part0 = char.FindFirstChild("Head") as BasePart;
            weld.Part1 = ball.FindFirstChild("KamuiSpinner") as BasePart;
            weld.Parent = ball;

            for (const v of ball.GetChildren()) {
                if (v.Name === "KamuiPart" && v.FindFirstChild("Beam")) {
                    const beam = v.FindFirstChild("Beam") as Beam;
                    task.spawn(() => {
                        for (let i = 0; i < 10; i++) {
                            task.wait();
                            beam.LightEmission -= 0.1;
                        }
                    });
                    task.spawn(() => {
                        for (let i = 0; i < 2; i++) {
                            task.wait();
                            beam.CurveSize0 += 1;
                        }
                    });
                    task.spawn(() => {
                        for (let i = 0; i < 10; i++) {
                            beam.CurveSize1 += 1;
                        }
                    });
                }
            }

            weld.C0 = weld.C0.mul(CFrame.Angles(0, math.rad(90), 0));
            weld.C0 = weld.C0.mul(new CFrame(0.65, 0.17, 0.23));

            // Destroy ball after 1 second
            this.debrisService.addItem(ball, 1);

            // Reverse beam animation after 0.5 s
            task.spawn(() => {
                task.wait(0.5);
                for (const v of ball.GetChildren()) {
                    if (v.Name === "KamuiPart" && v.FindFirstChild("Beam")) {
                        const beam = v.FindFirstChild("Beam") as Beam;
                        task.spawn(() => {
                            for (let i = 0; i < 10; i++) {
                                task.wait();
                                beam.LightEmission += 0.1;
                            }
                        });
                        task.spawn(() => {
                            for (let i = 0; i < 2; i++) {
                                task.wait();
                                beam.CurveSize0 -= 1;
                            }
                        });
                        task.spawn(() => {
                            for (let i = 0; i < 10; i++) {
                                beam.CurveSize1 -= 1;
                            }
                        });
                    }
                }
            });

            // Spinning weld animation
            task.spawn(() => {
                while (ball && ball.IsDescendantOf(game)) {
                    TweenService.Create(
                        weld,
                        new TweenInfo(0.2, Enum.EasingStyle.Linear, Enum.EasingDirection.Out),
                        { C1: weld.C1.mul(CFrame.Angles(math.rad(35), 0, 0)) },
                    ).Play();
                    task.wait(0.2);
                }
            });

            // ── Vortex portals ─────────────────────────────────────────────────
            task.wait(0.3);

            // TODO: "script.Vortex" was a Part child of the original server script.
            // Replace with a ServerStorage lookup, e.g.:
            //   ServerStorage.WaitForChild("Vortex") as BasePart
            const vortexTemplate = (
                ServerStorage.WaitForChild("Effects") as Folder
            ).WaitForChild("Vortex") as BasePart;

            const torso = char.FindFirstChild("Torso") as BasePart | undefined;

            const bh1 = vortexTemplate.Clone() as BasePart;
            bh1.Parent = game.Workspace;
            if (torso) bh1.CFrame = torso.CFrame;
            const pe1 = bh1.FindFirstChild("VortextPE") as ParticleEmitter | undefined;
            if (pe1) pe1.Enabled = true;

            const bh2 = vortexTemplate.Clone() as BasePart;
            bh2.Parent = game.Workspace;
            bh2.CFrame = cf;
            const pe2 = bh2.FindFirstChild("VortextPE") as ParticleEmitter | undefined;
            if (pe2) pe2.Enabled = true;

            task.spawn(() => {
                task.wait(3);
                if (pe1) pe1.Enabled = false;
                if (pe2) pe2.Enabled = false;
            });

            // ── Apply revert ───────────────────────────────────────────────────
            if (torso) torso.CFrame = cf;
            chakra.Value += chakraCost;
            char.FindFirstChildOfClass("Humanoid")!.Health = hp;
        });
    }
}
