import { Service, OnStart } from "@flamework/core";
import { ReplicatedStorage, ServerStorage } from "@rbxts/services";
import { DebrisService } from "./DebrisService";

// SabreDrain logic summary (originally SabreDrain.server.luau, a LocalScript child of the
// server script): while the character has a "SamuraiSabre" IntValue, drain 1 chakra per
// second. When chakra hits 0, destroy "SamuraiSabre" and clean up visual state, then destroy
// itself.  In TypeScript we run this directly on the server inside a task.spawn loop.

@Service()
export class SamuraiHandlerService implements OnStart {
    constructor(private debrisService: DebrisService) {}

    onStart() {
        // ── SamuraiSabre toggle ────────────────────────────────────────────────
        (ReplicatedStorage.WaitForChild("SamuraiSabre") as RemoteEvent).OnServerEvent.Connect(
            (plr: Player) => {
                const char = plr.Character;
                if (!char || !char.Parent) return;
                if (!(plr.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild("Samurai Sabre")) return;

                if (char.FindFirstChild("SamuraiSabre")) {
                    // ── Turn OFF ───────────────────────────────────────────────
                    char.FindFirstChild("SamuraiSabre")!.Destroy();
                    const drainScript = char.FindFirstChild("SabreDrain");
                    if (drainScript) drainScript.Destroy();

                    const katanaChar = char.FindFirstChild("Katana") as Model | undefined;
                    if (katanaChar) {
                        const union = katanaChar.FindFirstChild("Union") as BasePart | undefined;
                        if (union) {
                            (union.FindFirstChild("TurnOff") as Sound | undefined)?.Play();
                            const hum = union.FindFirstChild("Hum") as Sound | undefined;
                            if (hum?.IsPlaying) hum.Stop();
                            const sabre = union.FindFirstChild("Sabre") as ParticleEmitter | undefined;
                            const chakraParticle = sabre?.FindFirstChild("Chakra") as ParticleEmitter | undefined;
                            if (chakraParticle) chakraParticle.Enabled = false;
                            const trail = union.FindFirstChild("Trail") as Trail | undefined;
                            if (trail) trail.Color = new ColorSequence(Color3.fromRGB(255, 255, 255));
                        }
                    }

                    const katanaBP = (plr.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild("Katana") as Model | undefined;
                    if (katanaBP) {
                        const union = katanaBP.FindFirstChild("Union") as BasePart | undefined;
                        if (union) {
                            const sabre = union.FindFirstChild("Sabre") as BasePart | undefined;
                            const chakraParticle = sabre?.FindFirstChild("Chakra") as ParticleEmitter | undefined;
                            if (chakraParticle) chakraParticle.Enabled = false;
                            const trail = union.FindFirstChild("Trail") as Trail | undefined;
                            if (trail) trail.Color = new ColorSequence(Color3.fromRGB(255, 255, 255));
                        }
                    }
                } else {
                    // ── Turn ON ────────────────────────────────────────────────
                    const flag = new Instance("IntValue");
                    flag.Name = "SamuraiSabre";
                    flag.Parent = char;

                    // TODO: SabreDrain was originally a LocalScript child of the server script.
                    // Replace with: ServerStorage.WaitForChild("SabreDrainScript") as LocalScript
                    // For now we run the drain logic inline via task.spawn.
                    this.runSabreDrain(plr);

                    const katanaChar = char.FindFirstChild("Katana") as Model | undefined;
                    if (katanaChar) {
                        const union = katanaChar.FindFirstChild("Union") as BasePart | undefined;
                        if (union) {
                            (union.FindFirstChild("TurnOn") as Sound | undefined)?.Play();
                            (union.FindFirstChild("Hum") as Sound | undefined)?.Play();
                            const sabre = union.FindFirstChild("Sabre") as BasePart | undefined;
                            const chakraParticle = sabre?.FindFirstChild("Chakra") as ParticleEmitter | undefined;
                            if (chakraParticle) chakraParticle.Enabled = true;
                            const trail = union.FindFirstChild("Trail") as Trail | undefined;
                            if (trail) trail.Color = new ColorSequence(Color3.fromRGB(61, 194, 255));
                        }
                    }

                    const katanaBP = (plr.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild("Katana") as Model | undefined;
                    if (katanaBP) {
                        const union = katanaBP.FindFirstChild("Union") as BasePart | undefined;
                        if (union) {
                            const sabre = union.FindFirstChild("Sabre") as BasePart | undefined;
                            const chakraParticle = sabre?.FindFirstChild("Chakra") as ParticleEmitter | undefined;
                            if (chakraParticle) chakraParticle.Enabled = true;
                            const trail = union.FindFirstChild("Trail") as Trail | undefined;
                            if (trail) trail.Color = new ColorSequence(Color3.fromRGB(61, 194, 255));
                        }
                    }
                }
            },
        );

        // ── Flash ──────────────────────────────────────────────────────────────
        (ReplicatedStorage.WaitForChild("Flash") as RemoteEvent).OnServerEvent.Connect(
            (plr: Player, cf: unknown) => {
                const chakraCost = 20;
                const char = plr.Character;
                if (!char) return;
                if (!char.FindFirstChild("SamuraiSabre")) return;

                const chakra = plr.FindFirstChild("Chakra") as IntValue | undefined;
                if (!chakra || chakra.Value <= chakraCost) return;

                const casting = (plr.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild("Casting") as BoolValue | undefined;
                if (!casting || casting.Value) return;

                const blocking = char.FindFirstChild("Blocking") as BoolValue | undefined;
                if (!blocking || blocking.Value) return;

                if (char.FindFirstChild("Disabled") || char.FindFirstChild("TrueDisable")) return;
                if (!char.FindFirstChild("Katana")) return;
                if (char.FindFirstChild("FlashCD")) return;
                if (!(plr.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild("Flash")) return;

                const cdFlag = new Instance("IntValue");
                cdFlag.Name = "FlashCD";
                cdFlag.Parent = char;
                this.debrisService.addItem(cdFlag, 8);

                chakra.Value -= chakraCost;

                casting.Value = true;
                task.wait(0.5);
                if (!casting.Value) return;
                casting.Value = false;

                const module = require(
                    ServerStorage.WaitForChild("Jutsus").WaitForChild("Flash") as ModuleScript,
                ) as { fire: (plr: Player, name: string, cf: unknown, cf2: unknown) => void };
                module.fire(plr, "SamuraiHandler", cf, cf);
            },
        );

        // ── HaloDance ──────────────────────────────────────────────────────────
        (ReplicatedStorage.WaitForChild("HaloDance") as RemoteEvent).OnServerEvent.Connect(
            (plr: Player) => {
                const chakraCost = 40;
                const char = plr.Character;
                if (!char) return;

                const chakra = plr.FindFirstChild("Chakra") as IntValue | undefined;
                if (!chakra || chakra.Value <= chakraCost) return;

                const blocking = char.FindFirstChild("Blocking") as BoolValue | undefined;
                if (!blocking || blocking.Value) return;
                if (char.FindFirstChild("Disabled") || char.FindFirstChild("TrueDisable")) return;

                const katana = char.FindFirstChild("Katana") as Model | undefined;
                if (!katana) return;
                if (char.FindFirstChild("HaloDanceCD")) return;
                if (!(plr.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild("Halo Dance")) return;

                const cdFlag = new Instance("IntValue");
                cdFlag.Name = "HaloDanceCD";
                cdFlag.Parent = char;
                this.debrisService.addItem(cdFlag, 10);

                const haloVal = new Instance("IntValue");
                haloVal.Name = "Halo";
                haloVal.Parent = katana;
                haloVal.Value = 3;
                this.debrisService.addItem(haloVal, 4);

                const union = katana.FindFirstChild("Union") as BasePart | undefined;
                if (union) {
                    const attach2 = union.FindFirstChild("Attachment2") as Attachment | undefined;
                    const fire = attach2?.FindFirstChild("Fire") as ParticleEmitter | undefined;
                    if (fire) fire.Enabled = true;
                    (union.FindFirstChild("Burn") as Sound | undefined)?.Play();
                    const pointLight = union.FindFirstChild("PointLight") as PointLight | undefined;
                    if (pointLight) pointLight.Enabled = true;

                    const dab = haloVal.Changed.Connect(() => {
                        task.wait();
                        if (haloVal.Value === 0) {
                            if (fire) fire.Enabled = false;
                            if (pointLight) pointLight.Enabled = false;
                            (union.FindFirstChild("Burn") as Sound | undefined)?.Stop();
                        }
                    });

                    chakra.Value -= chakraCost;

                    task.spawn(() => {
                        task.wait(4);
                        if (fire) fire.Enabled = false;
                        (union.FindFirstChild("Burn") as Sound | undefined)?.Stop();
                        if (pointLight) pointLight.Enabled = false;
                        dab.Disconnect();
                    });
                }
            },
        );

        // ── Rupture ────────────────────────────────────────────────────────────
        (ReplicatedStorage.WaitForChild("Rupture") as RemoteEvent).OnServerEvent.Connect(
            (plr: Player) => {
                const char = plr.Character;
                if (!char) return;

                const casting = (plr.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild("Casting") as BoolValue | undefined;
                if (!casting || casting.Value) return;

                const blocking = char.FindFirstChild("Blocking") as BoolValue | undefined;
                if (!blocking || blocking.Value) return;

                if (!char.FindFirstChild("Katana")) return;
                if (!(plr.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild("Rupture")) return;

                // TODO: Rupture logic body was empty in the original script.
            },
        );
    }

    // ── SabreDrain inline replacement ─────────────────────────────────────────
    // Originally a LocalScript child (SabreDrain.server.luau) cloned into the character.
    // Drains 1 chakra/second while "SamuraiSabre" IntValue exists; turns off sabre at 0.
    private runSabreDrain(plr: Player) {
        task.spawn(() => {
            task.wait();
            const char = plr.Character;
            if (!char) return;
            const chakra = plr.FindFirstChild("Chakra") as IntValue | undefined;
            if (!chakra) return;

            const turnOff = () => {
                if (!char.FindFirstChild("SamuraiSabre")) return;
                task.spawn(() => {
                    task.wait(0.25);
                    char.FindFirstChild("SamuraiSabre")?.Destroy();
                    const katanaChar = char.FindFirstChild("Katana") as Model | undefined;
                    if (katanaChar) {
                        const union = katanaChar.FindFirstChild("Union") as BasePart | undefined;
                        if (union) {
                            (union.FindFirstChild("TurnOff") as Sound | undefined)?.Play();
                            const hum = union.FindFirstChild("Hum") as Sound | undefined;
                            if (hum?.IsPlaying) hum.Stop();
                            const sabre = union.FindFirstChild("Sabre") as BasePart | undefined;
                            const chakraParticle = sabre?.FindFirstChild("Chakra") as ParticleEmitter | undefined;
                            if (chakraParticle) chakraParticle.Enabled = false;
                            const trail = union.FindFirstChild("Trail") as Trail | undefined;
                            if (trail) trail.Color = new ColorSequence(Color3.fromRGB(255, 255, 255));
                        }
                    }
                    const katanaBP = (plr.FindFirstChildOfClass("Backpack") as Backpack).FindFirstChild("Katana") as Model | undefined;
                    if (katanaBP) {
                        const union = katanaBP.FindFirstChild("Union") as BasePart | undefined;
                        if (union) {
                            const sabre = union.FindFirstChild("Sabre") as BasePart | undefined;
                            const chakraParticle = sabre?.FindFirstChild("Chakra") as ParticleEmitter | undefined;
                            if (chakraParticle) chakraParticle.Enabled = false;
                            const trail = union.FindFirstChild("Trail") as Trail | undefined;
                            if (trail) trail.Color = new ColorSequence(Color3.fromRGB(255, 255, 255));
                        }
                    }
                    task.wait(1);
                });
            };

            while (true) {
                task.wait(1);
                if (char.FindFirstChild("SamuraiSabre")) {
                    chakra.Value -= 1;
                }
                if (chakra.Value <= 0) {
                    turnOff();
                    break;
                }
                // Stop draining if the sabre was manually toggled off
                if (!char.FindFirstChild("SamuraiSabre")) break;
            }
        });
    }
}
