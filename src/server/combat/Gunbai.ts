import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import {
    getCharacter,
} from "server/combat/CombatUtil";
// Gunbai Parry logic (from Gunbai/Parry/init.luau)
export function parry(attacker: Model, victim: Model, damageService: DamageService): void {
    warn(attacker.Name + " Has parried" + victim.Name);

    const anim2 = (script as Script).FindFirstChild("Victim");
    const hum2 = victim.FindFirstChildOfClass("Humanoid");
    if (hum2 && anim2) {
        const animationTrack2 = hum2.LoadAnimation(anim2 as Animation) as AnimationTrack;
        animationTrack2.Looped = false;
        animationTrack2.Play();
    }

    const Sfx = new Instance("Sound");
    Sfx.SoundId = "rbxassetid://7850131259";
    Sfx.Parent = attacker.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    Sfx.Play();
    Sfx.Ended.Connect(() => {
        Sfx.Destroy();
    });

    const fx = (script as Script).FindFirstChild("Parry")!.Clone() as unknown as BasePart;
    const arm = victim.FindFirstChild("Right Arm") ?? victim.FindFirstChild("RightArm");

    if (arm) {
        fx.Parent = arm;
        (fx as unknown as BasePart).Anchored = false;
        (fx as unknown as BasePart).CanCollide = false;
        (fx as unknown as BasePart).CFrame = (arm as unknown as BasePart).CFrame;

        const weld = new Instance("Weld");
        weld.Part0 = arm as unknown as BasePart;
        weld.Part1 = fx as unknown as BasePart;
        weld.C0 = new CFrame(0, 0, 0);
        weld.C1 = new CFrame(0, 0, 0);
        weld.Parent = fx;
    } else {
        warn("Nigga");
    }

    task.spawn(() => {
        for (const v2 of fx.GetDescendants()) {
            if (v2.IsA("ParticleEmitter")) {
                const EMC = (v2.GetAttribute("EmitCount") as number) ?? 1;
                v2.Emit(EMC);
                print(EMC, "Emitted");
            }
        }
    });

    warn("Done");

    task.delay(5, () => {
        fx.Destroy();
    });

    const hb = (script as Script).FindFirstChild("HB")!.Clone() as unknown as BasePart;
    hb.Parent = Workspace;
    hb.CFrame = (victim.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame.mul(new CFrame(0, 0, -2));
    hb.Anchored = true;
    hb.CanCollide = false;
    hb.Transparency = 1;

    task.delay(0.5, () => {
        hb.Destroy();
    });

    let touchCon: RBXScriptConnection;
    const tagged: Map<Model, boolean> = new Map();

    touchCon = hb.Touched.Connect((hitPart) => {
        const hitParent = hitPart.Parent as unknown as Model;
        if (
            hitParent !== victim &&
            hitParent.FindFirstChild("HumanoidRootPart") &&
            hitParent.FindFirstChild("Humanoid") &&
            !tagged.get(hitParent)
        ) {
            tagged.set(hitParent, true);

            const packet: Record<string, unknown> = {
                element: "Tai",
                typee: "Blunt",
                damage: 0,
                stun: 0.75,
                speed: -8,
                knockback: 5 as unknown as BodyVelocity,
                knockbackduration: 0.75,
                blockable: true,
                blockbreak: false,
                ragdoll: false,
                behind: undefined,
                customanim: "Parried",
                cancoatingdamage: true,
            };

            damageService.damage(victim, hitParent as Model, packet as unknown as DamagePacket);
            // Note: original had hb.Debris:AddItem(hb, 0.5) which is a bug; hb is already destroyed by task.delay above
        }
    });
}

// Gunbai Light attack logic (from Gunbai/Light/init.luau)
export function light(playerOrCharacter: Player | Model, damageService: DamageService, attackService: AttackService): void {
    const character = getCharacter(playerOrCharacter);
    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;

    if (!true) return; // TODO: shared.CanAttack

    for (const v of character.GetChildren()) {
        if (v.Name === "Fan" && v.FindFirstChild("Trail")) {
            (v.FindFirstChild("Trail") as Trail).Enabled = true;
            task.spawn(() => {
                task.wait(0.3);
                (v.FindFirstChild("Trail") as Trail).Enabled = false;
            });
        }
    }

    let inAir = false;

    if (
        humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
        humanoid.GetState() === Enum.HumanoidStateType.Jumping ||
        effects.FindFirstChild("ForceAir")
    ) {
        inAir = true;
    }

    // counter dat bithc
    if (inAir && !effects.FindFirstChild("AirCDL") && !effects.FindFirstChild("AirCombo") && !effects.FindFirstChild("NoAir")) {

        const airCDVal = new Instance("Folder");
        airCDVal.Name = "AirCDL";
        airCDVal.Parent = effects;

        task.delay(2, () => { if (airCDVal?.IsDescendantOf(game)) airCDVal.Destroy(); });

        (humanoid.LoadAnimation(((character.FindFirstChild("Anims") as Folder).FindFirstChild("KatanaCounter")) as Animation) as AnimationTrack).Play();

        const bvel = new Instance("BodyVelocity");
        bvel.MaxForce = new Vector3(10000, 10000, 10000);
        bvel.Velocity = new Vector3(0, 0, 0);
        bvel.Parent = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

        task.delay(0.3, () => { if (bvel?.IsDescendantOf(game as any)) bvel.Destroy(); });

        const attacking0 = new Instance("BoolValue");
        attacking0.Name = "Attacking";
        attacking0.Parent = effects;
        task.delay(0.8, () => { if (attacking0?.IsDescendantOf(game)) attacking0.Destroy(); });

        task.wait(0.1);

        const s0 = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
        s0.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        task.delay(5, () => { if (s0?.IsDescendantOf(game)) s0.Destroy(); });
        const rand0 = math.random(10, 12) / 10;
        s0.Pitch = rand0;
        s0.Playing = true;

        const speed0 = new Instance("IntValue");
        speed0.Name = "Speed";
        speed0.Value = -99999;
        speed0.Parent = effects;
        task.delay(0.2, () => { if (speed0?.IsDescendantOf(game)) speed0.Destroy(); });

        const jump0 = new Instance("IntValue");
        jump0.Name = "Jump";
        jump0.Value = -9999999;
        jump0.Parent = effects;
        task.delay(0.2, () => { if (jump0?.IsDescendantOf(game)) jump0.Destroy(); });

        let hitted = false;
        var attackingConn: RBXScriptConnection;

        task.spawn(() => {
            task.wait(0.2);
            attackingConn.Disconnect();
        });

        attackingConn = RunService.Heartbeat.Connect(() => {

            if (effects.FindFirstChild("Stunned")) return;

            for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
                if (v.FindFirstChild("Humanoid") && v !== character) {

                    const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const mag = vRoot.Position.sub(charRoot.Position).Magnitude;

                    const vHumanoid = v.FindFirstChildOfClass("Humanoid")!;
                    if (
                        mag < 18 &&
                        !hitted &&
                        (vHumanoid.GetState() === Enum.HumanoidStateType.Freefall || vHumanoid.GetState() === Enum.HumanoidStateType.Jumping)
                    ) {

                        const vEffects = v.FindFirstChild("Effects") as Folder;
                        if (vEffects.FindFirstChild("KnockedUp")) return;
                        if (vRoot.Position.Y < charRoot.Position.Y) return;

                        hitted = true;

                        const ray = new Ray(charRoot.Position, new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(25));
                        const [hitPart, position] = Workspace.FindPartOnRay(ray, character as unknown as BasePart);

                        if (!hitPart) return;

                        const ifram = new Instance("BoolValue");
                        ifram.Name = "SuperArmor";
                        ifram.Parent = character.FindFirstChild("Effects") as Folder;
                        task.delay(0.1, () => { if (ifram?.IsDescendantOf(game)) ifram.Destroy(); });

                        const tweenInfo = new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);

                        charRoot.Anchored = true;

                        const tween = TweenService.Create(charRoot as any, tweenInfo as unknown as TweenInfo, { CFrame: new CFrame(position as any) });
                        tween.Play();

                        tween.Completed.Connect(() => {
                            charRoot.Anchored = false;
                        });

                        const bvel2 = new Instance("BodyVelocity");
                        bvel2.MaxForce = new Vector3(100000, 100000, 100000);
                        bvel2.Velocity = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(50);

                        let stunn = 1;
                        if (vEffects.FindFirstChild("KnockedUp")) {
                            stunn = 0;
                        }

                        const packet: Record<string, unknown> = {
                            element: "Tai",
                            typee: "Sharp",
                            damage: 7,
                            stun: stunn,
                            speed: -9999,
                            knockback: bvel2,
                            knockbackduration: 0.1,
                            blockable: false,
                            blockbreak: false,
                            ragdoll: false,
                            behind: false,
                            customanim: "Fling",
                            speedset: 0,
                        };

                        // VFX: Blooderffect
                        let vfx = (script as Script).FindFirstChild("Blooderffect")!.Clone() as unknown as BasePart;
                        vfx.Parent = Workspace;
                        ;(vfx as unknown as unknown as BasePart).CFrame = charRoot.CFrame.mul(new CFrame(0, 0, -2.5));
                        ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                        ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                        ;(vfx as unknown as unknown as BasePart).Anchored = true;

                        task.spawn(() => {
                            for (const v2 of vfx.GetDescendants()) {
                                if (v2.IsA("ParticleEmitter")) {
                                    const EMC = (v2.GetAttribute("EmitCount") as number) ?? 10;
                                    v2.Emit(EMC);
                                    print(EMC, "Emitted");
                                }
                            }
                        });

                        task.delay(2, () => {
                            vfx.Destroy();
                        });

                        damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    let hit = effects.FindFirstChild("Hit") as IntValue;

    // in the airr yeah
    if (inAir && effects.FindFirstChild("AirCombo")) {

        const NODASH = new Instance("BoolValue");
        NODASH.Name = "NoDash";
        NODASH.Parent = effects;
        task.delay(0.2, () => { if (NODASH?.IsDescendantOf(game)) NODASH.Destroy(); });

        const val = new Instance("BoolValue");
        val.Name = "AirCombo";
        val.Parent = effects;
        task.delay(1.5, () => { if (val?.IsDescendantOf(game)) val.Destroy(); });

        const NO = new Instance("BoolValue");
        NO.Name = "NoAir";
        NO.Parent = character.FindFirstChild("Effects") as Folder;
        task.delay(1.5, () => { if (NO?.IsDescendantOf(game)) NO.Destroy(); });

        const anim = humanoid.LoadAnimation(
            ((character.FindFirstChild("Anims") as Folder).FindFirstChild("KatanaAir" + (effects.FindFirstChild("Hit") as IntValue).Value)) as Animation
        ) as AnimationTrack;
        anim.Play();

        let last = false;
        let first = false;

        if ((effects.FindFirstChild("Hit") as IntValue).Value === 0) {
            first = true;
        }

        if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
            (effects.FindFirstChild("Hit") as IntValue).Value = (effects.FindFirstChild("Hit") as IntValue).Value + 1;
        } else {
            (effects.FindFirstChild("Hit") as IntValue).Value = 0;
            last = true;
        }

        const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value;

        task.spawn(() => {
            task.wait(1.5);
            if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit) {
                (effects.FindFirstChild("Hit") as IntValue).Value = 0;
            }
        });

        const attackingVal = new Instance("BoolValue");
        attackingVal.Name = "Attacking";
        attackingVal.Parent = effects;

        const speedVal = new Instance("IntValue");
        speedVal.Name = "Speed";
        speedVal.Value = -6;
        speedVal.Parent = effects;

        const jumpVal = new Instance("IntValue");
        jumpVal.Name = "Jump";
        jumpVal.Value = -9999999;
        jumpVal.Parent = effects;

        if (!last) {
            let defaultVal = 0.45;
            for (const v of effects.GetChildren()) {
                if (v.Name === "ComboBoost") {
                    defaultVal -= (v as NumberValue).Value;
                }
            }
            task.delay(defaultVal, () => { if (attackingVal?.IsDescendantOf(game as any)) attackingVal.Destroy(); });
            task.delay(defaultVal + 0.15, () => { if (speedVal?.IsDescendantOf(game)) speedVal.Destroy(); });
            task.delay(defaultVal + 0.15, () => { if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy(); });
        } else {
            speedVal.Value = -600000;
            task.delay(1, () => { if (attackingVal?.IsDescendantOf(game)) attackingVal.Destroy(); });
            task.delay(1, () => { if (speedVal?.IsDescendantOf(game)) speedVal.Destroy(); });
            task.delay(1, () => { if (jumpVal?.IsDescendantOf(game)) jumpVal.Destroy(); });
        }

        let enemy: Model | undefined;
        let enemyroot: BasePart | undefined;
        let attackingConn2: RBXScriptConnection;
        let range = 5.5;
        let locked = false;

        task.wait(0.15);

        const s1 = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
        s1.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        task.delay(5, () => { if (s1?.IsDescendantOf(game)) s1.Destroy(); });
        const rand1 = math.random(10, 12) / 10;
        s1.Pitch = rand1;
        s1.Playing = true;

        let hitsomeone = false;
        task.spawn(() => {
            task.wait(0.1);
            attackingConn2.Disconnect();
            // idiot missed put this here so nikka cant spam it
            if (!hitsomeone) {
                const s = new Instance("BoolValue");
                s.Name = "Stunned";
                s.Parent = effects;
                task.delay(0.65, () => { if (s?.IsDescendantOf(game)) s.Destroy(); });
            }
        });

        attackingConn2 = RunService.Heartbeat.Connect(() => {
            for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
                if (v.FindFirstChild("Humanoid") && v !== character && v.FindFirstChild("HumanoidRootPart")) {
                    const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const mag = charRoot.Position.add(charRoot.CFrame.LookVector.mul(range / 2)).sub(vRoot.Position).Magnitude;
                    if (mag <= range) {
                        if (!locked) {
                            const vEffects = v.FindFirstChild("Effects") as Folder;
                            if (!vEffects.FindFirstChild("KnockedUp")) return;
                            locked = true;
                            enemy = v as unknown as Model;
                            enemyroot = vRoot;

                            hitsomeone = true;

                            const bug = new Instance("BoolValue");
                            bug.Name = "ForceAir";
                            bug.Parent = character.FindFirstChild("Effects") as Folder;
                            task.delay(0.75, () => { if (bug?.IsDescendantOf(game)) bug.Destroy(); });

                            const ku = new Instance("BoolValue");
                            ku.Name = "KnockedUp";
                            ku.Parent = vEffects;
                            task.delay(1.5, () => { if (ku?.IsDescendantOf(game)) ku.Destroy(); });

                            const NO2 = new Instance("BoolValue");
                            NO2.Name = "NoAir";
                            NO2.Parent = vEffects;
                            task.delay(1.5, () => { if (NO2?.IsDescendantOf(game)) NO2.Destroy(); });

                            const behindd = attackService.getBehind(character, v as unknown as Model);

                            const cust: string | undefined = last ? "Fling" : undefined;

                            task.spawn(() => {
                                if (!first) return;
                                enemy!.FindFirstChild("HumanoidRootPart")!.CFrame =
                                    charRoot.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
                                task.wait(0.1);
                                if (!last) {
                                    enemy!.FindFirstChild("HumanoidRootPart")!.CFrame =
                                        charRoot.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
                                }
                            });

                            for (const bv of charRoot.GetChildren()) {
                                if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") {
                                    bv.Destroy();
                                }
                            }
                            for (const bv of enemyroot!.GetChildren()) {
                                if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") {
                                    bv.Destroy();
                                }
                            }

                            let bv1: BodyVelocity | undefined;
                            if (!charRoot.FindFirstChild("AirComboVel")) {
                                bv1 = (script as Script).FindFirstChild("AirComboVel")!.Clone() as BodyVelocity;
                                (bv1.FindFirstChild("Time") as NumberValue).Value = 0.8;
                                (bv1.FindFirstChild("Script") as Script).Disabled = false;
                                bv1.Parent = charRoot;
                            } else {
                                bv1 = charRoot.FindFirstChild("AirComboVel") as BodyVelocity;
                                (bv1.FindFirstChild("Time") as NumberValue).Value = 0.8;
                            }

                            let bv2: BodyVelocity | undefined;
                            if (!enemyroot!.FindFirstChild("AirComboVel")) {
                                bv2 = (script as Script).FindFirstChild("AirComboVel")!.Clone() as BodyVelocity;
                                (bv2.FindFirstChild("Time") as NumberValue).Value = 0.8;
                                (bv2.FindFirstChild("Script") as Script).Disabled = false;
                                bv2.Parent = enemyroot;

                                if (last) {
                                    const check = new CFrame(charRoot.Position, enemyroot!.Position).LookVector.mul(15);
                                    task.delay(0.1, () => { if ((bv2 as any)?.IsDescendantOf(game)) bv2!.Destroy(); });
                                    bv2.Velocity = check.mul(5);
                                }
                            } else {
                                bv2 = enemyroot!.FindFirstChild("AirComboVel") as BodyVelocity;
                                (bv2.FindFirstChild("Time") as NumberValue).Value = 0.8;
                            }

                            const check = new CFrame(charRoot.Position, enemyroot!.Position).LookVector.mul(15);

                            if (bv1) {
                                bv1.Velocity = check;
                                task.spawn(() => {
                                    task.wait(0.1);
                                    if (!last) {
                                        bv1!.Velocity = new Vector3(0, 2, 0);
                                    } else {
                                        task.wait(0.5);
                                        bv1!.Destroy();
                                    }
                                });
                            }

                            if (bv2) {
                                if (last) {
                                    bv2.Velocity = check.mul(5);
                                } else {
                                    bv2.Velocity = check;
                                }
                                task.spawn(() => {
                                    task.wait(0.1);
                                    if (!last) {
                                        bv2!.Velocity = new Vector3(0, 2, 0);
                                    } else {
                                        bv2!.Destroy();
                                    }
                                });
                            }

                            if (effects.FindFirstChild("Stunned")) return;

                            const packet: Record<string, unknown> = {
                                element: "Tai",
                                typee: "Sharp",
                                damage: 6,
                                stun: 0.8,
                                speed: -7,
                                knockback: undefined as unknown as BodyVelocity,
                                knockbackduration: 0,
                                blockable: true,
                                blockbreak: false,
                                ragdoll: false,
                                behind: behindd,
                                customanim: cust,
                                speedset: 7,
                            };

                            // VFX: Blooderffect
                            let vfxAir = (script as Script).FindFirstChild("Blooderffect")!.Clone() as unknown as BasePart;
                            vfxAir.Parent = Workspace;
                            vfxAir.CFrame = charRoot.CFrame.mul(new CFrame(0, 0, -2.5));
                            vfxAir.CanCollide = false;
                            vfxAir.CanTouch = false;
                            vfxAir.Anchored = true;

                            task.spawn(() => {
                                for (const v2 of vfxAir.GetDescendants()) {
                                    if (v2.IsA("ParticleEmitter")) {
                                        const EMC = (v2.GetAttribute("EmitCount") as number) ?? 10;
                                        v2.Emit(EMC);
                                        print(EMC, "Emitted");
                                    }
                                }
                            });

                            task.delay(2, () => {
                                vfxAir.Destroy();
                            });

                            damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                        }
                    }
                }
            }
        });

        return;
    }

    // normal combo
    const noair = new Instance("BoolValue");
    noair.Name = "NoAir";
    noair.Parent = effects;
    task.delay(0.55, () => { if (noair?.IsDescendantOf(game)) noair.Destroy(); });

    const anim2 = humanoid.LoadAnimation(
        ((character.FindFirstChild("Anims") as Folder).FindFirstChild("Katana" + (effects.FindFirstChild("Hit") as IntValue).Value)) as Animation
    ) as AnimationTrack;
    anim2.Play();

    let last2 = false;

    if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
        (effects.FindFirstChild("Hit") as IntValue).Value = (effects.FindFirstChild("Hit") as IntValue).Value + 1;
    } else {
        (effects.FindFirstChild("Hit") as IntValue).Value = 0;
        last2 = true;
    }

    const lastHit2 = (effects.FindFirstChild("Hit") as IntValue).Value;

    task.spawn(() => {
        task.wait(1);
        if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit2) {
            (effects.FindFirstChild("Hit") as IntValue).Value = 0;
        }
    });

    const attackingVal2 = new Instance("BoolValue");
    attackingVal2.Name = "Attacking";
    attackingVal2.Parent = effects;

    const speedVal2 = new Instance("IntValue");
    speedVal2.Name = "Speed";
    speedVal2.Value = -6;
    speedVal2.Parent = effects;

    const jumpVal2 = new Instance("IntValue");
    jumpVal2.Name = "Jump";
    jumpVal2.Value = -9999999;
    jumpVal2.Parent = effects;

    if (!last2) {
        let defaultVal2 = 0.45;
        for (const v of effects.GetChildren()) {
            if (v.Name === "ComboBoost") {
                defaultVal2 -= (v as NumberValue).Value;
            }
        }
        task.delay(defaultVal2, () => { if (attackingVal2?.IsDescendantOf(game as any)) attackingVal2.Destroy(); });
        task.delay(defaultVal2 + 0.15, () => { if (speedVal2?.IsDescendantOf(game)) speedVal2.Destroy(); });
        task.delay(defaultVal2 + 0.15, () => { if (jumpVal2?.IsDescendantOf(game)) jumpVal2.Destroy(); });
    } else {
        speedVal2.Value = -600000;
        task.delay(1, () => { if (attackingVal2?.IsDescendantOf(game)) attackingVal2.Destroy(); });
        task.delay(1, () => { if (speedVal2?.IsDescendantOf(game)) speedVal2.Destroy(); });
        task.delay(1, () => { if (jumpVal2?.IsDescendantOf(game)) jumpVal2.Destroy(); });
    }

    task.wait(0.2);

    if (effects.FindFirstChild("Stunned")) return;

    const s2 = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
    s2.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
    task.delay(5, () => { if (s2?.IsDescendantOf(game)) s2.Destroy(); });
    const rand2 = math.random(10, 12) / 10;
    s2.Pitch = rand2;
    s2.Playing = true;

    let attackingConn3: RBXScriptConnection;
    const TaggedChars: Map<Model, boolean> = new Map();

    task.spawn(() => {
        task.wait(0.2);
        attackingConn3.Disconnect();
    });

    attackingConn3 = RunService.Heartbeat.Connect(() => {

        let range2 = 3.25;
        if (effects.FindFirstChild("CES3")) {
            range2 = 5.7;
        }

        if (effects.FindFirstChild("Stunned")) return;

        const charRoot2 = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
        const HitChars = attackService.hitBox(character, charRoot2.CFrame.mul(new CFrame(0, 0, -3)), range2);

        if (HitChars.size() <= 0) return;

        let Cancel = false;

        for (const v of HitChars) {

            if (Cancel) {
                return;
            }

            if (v.GetAttribute("CanParry") && !v.GetAttribute("ParryEffectSpawned")) {
                v.SetAttribute("ParryEffectSpawned", true); // Prevent multiple spawns
                parry(character, v, damageService);

                task.delay(1, () => {
                    if (v) {
                        v.SetAttribute("ParryEffectSpawned", false);
                    }
                });
                Cancel = true;
                return;
            }

            if (!TaggedChars.get(v)) {

                TaggedChars.set(v, true);

                const behindd = attackService.getBehind(character, v);

                const bvel = new Instance("BodyVelocity");
                bvel.MaxForce = new Vector3(100000, 0, 100000);

                let cust: string | undefined;

                if (last2) {
                    bvel.Velocity = charRoot2.CFrame.LookVector.mul(85);
                    cust = "Fling";
                } else {
                    bvel.Velocity = charRoot2.CFrame.LookVector.mul(15);
                }

                if (!last2) {
                    const c = bvel.Clone();
                    c.Parent = charRoot2;
                    task.delay(0.1, () => { if (c?.IsDescendantOf(game)) c.Destroy(); });
                }

                const packet: Record<string, unknown> = {
                    element: "Tai",
                    typee: "Sharp",
                    damage: 6,
                    stun: 0.7,
                    speed: -7,
                    knockback: bvel,
                    knockbackduration: 0.1,
                    blockable: true,
                    blockbreak: false,
                    ragdoll: false,
                    behind: behindd,
                    customanim: cust,
                    speedset: 7,
                };

                // VFX: Blooderffect
                let vfxNormal = (script as Script).FindFirstChild("Blooderffect")!.Clone() as unknown as BasePart;
                vfxNormal.Parent = Workspace;
                vfxNormal.CFrame = charRoot2.CFrame.mul(new CFrame(0, 0, -2.5));
                vfxNormal.CanCollide = false;
                vfxNormal.CanTouch = false;
                vfxNormal.Anchored = true;

                task.spawn(() => {
                    for (const v2 of vfxNormal.GetDescendants()) {
                        if (v2.IsA("ParticleEmitter")) {
                            const EMC = (v2.GetAttribute("EmitCount") as number) ?? 10;
                            v2.Emit(EMC);
                            print(EMC, "Emitted");
                        }
                    }
                });

                task.delay(2, () => {
                    vfxNormal.Destroy();
                });

                damageService.damage(character, v as Model, packet as unknown as DamagePacket);

                let blocktime = 0.2;
                if (effects.FindFirstChild("UchihaReflex")) {
                    blocktime = 0.4;
                }

                if (!last2) {
                    task.spawn(() => {
                        task.wait(0.2);
                        if (!v.FindFirstChild("Effects")) return;
                        const vEffects = v.FindFirstChild("Effects") as Folder;
                        const trueblock = new Instance("BoolValue");
                        trueblock.Name = "TrueBlock";
                        trueblock.Parent = vEffects;
                        task.delay(blocktime, () => { if (trueblock?.IsDescendantOf(game)) trueblock.Destroy(); });
                        let e: RBXScriptConnection;
                        e = vEffects.ChildAdded.Connect((c) => {
                            if (c.Name === "Stunned") {
                                print("Removed trueblock cause new stun :D");
                                trueblock.Destroy();
                                e.Disconnect();
                            }
                        });
                        task.wait(0.2);
                        e.Disconnect();
                    });
                }
            }
        }
    });
}
