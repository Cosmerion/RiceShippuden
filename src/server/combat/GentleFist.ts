import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
// src/server/combat/GentleFist.ts
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import {
    debrisAddItem,
    getCharacter,
} from "server/combat/CombatUtil";

// ---------------------------------------------------------------------------
// Parry sub-module (from GentleFist/Parry/init.luau)
// ---------------------------------------------------------------------------
export function parry(Attacker: Model, Victim: Model, damageService: DamageService): void {
    warn(Attacker.Name + " Has parried" + Victim.Name);

    const anim2 = (script as Script).FindFirstChild("Victim") as Animation | undefined;
    const hum2 = Victim.FindFirstChildOfClass("Humanoid");
    if (hum2 && anim2) {
        const animationTrack2 = hum2.LoadAnimation(anim2 as Animation);
        animationTrack2.Looped = false;
        animationTrack2.Play();
    }

    const Sfx = new Instance("Sound");
    Sfx.SoundId = "rbxassetid://4954186776";
    Sfx.Parent = Attacker.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    Sfx.Play();
    Sfx.Ended.Connect(() => { Sfx.Destroy(); });

    const fx = (script as Script).FindFirstChild("Parry")!.Clone() as unknown as BasePart;
    const arm = (Victim.FindFirstChild("Right Arm") ?? Victim.FindFirstChild("RightArm")) as unknown as BasePart | undefined;

    if (arm) {
        fx.Parent = arm;
        fx.Anchored = false;
        fx.CanCollide = false;
        fx.CFrame = arm.CFrame;

        const weld = new Instance("Weld");
        weld.Part0 = arm;
        weld.Part1 = fx;
        weld.C0 = new CFrame(0, 0, 0);
        weld.C1 = new CFrame(0, 0, 0);
        weld.Parent = fx;
    } else {
        warn("No arm found on Victim");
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

    task.delay(5, () => { if (fx?.IsDescendantOf(game)) fx.Destroy(); });

    const hb = (script as Script).FindFirstChild("HB")!.Clone() as unknown as BasePart;
    hb.Parent = Workspace;
    hb.CFrame = (Victim.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame.mul(new CFrame(0, 0, -2));
    hb.Anchored = true;
    hb.CanCollide = false;
    hb.Transparency = 1;

    task.delay(0.5, () => { if (hb?.IsDescendantOf(game)) hb.Destroy(); });

    const tagged = new Map<Model, boolean>();
    hb.Touched.Connect((hit) => {
        const hitParent = hit.Parent as unknown as Model;
        if (
            hitParent !== Victim &&
            hitParent.FindFirstChild("HumanoidRootPart") &&
            hitParent.FindFirstChildOfClass("Humanoid") &&
            !tagged.get(hitParent)
        ) {
            tagged.set(hitParent, true);

            const packet = {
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
                behind: undefined as boolean | undefined,
                customanim: "Parried",
                cancoatingdamage: true,
            };
            damageService.damage(Victim, hitParent as Model, packet as unknown as DamagePacket);
            task.delay(0.5, () => { if (hb?.IsDescendantOf(game)) hb.Destroy(); });
        }
    });
}

// ---------------------------------------------------------------------------
// Light attack (from GentleFist/Light/init.luau)
// ---------------------------------------------------------------------------
export function light(
    playerOrCharacter: Player | Model,
    damageService: DamageService,
    attackService: AttackService,
): void {
    const character = getCharacter(playerOrCharacter);
    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;
    const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

    // TODO: shared.CanAttack
    const canAttack = true;
    if (!canAttack) return;

    const inAir =
        humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
        humanoid.GetState() === Enum.HumanoidStateType.Jumping ||
        effects.FindFirstChild("ForceAir") !== undefined;

    // -- Air counter (no AirCombo active yet) ------------------------------
    if (
        inAir &&
        !effects.FindFirstChild("AirCDL") &&
        !effects.FindFirstChild("AirCombo") &&
        !effects.FindFirstChild("NoAir")
    ) {
        const airCDVal = new Instance("Folder");
        airCDVal.Name = "AirCDL";
        airCDVal.Parent = effects;
        debrisAddItem(airCDVal, 2);

        humanoid.LoadAnimation(
            (character.FindFirstChild("Anims") as Folder).FindFirstChild("Aircounter") as Animation,
        ).Play();

        const bvel = new Instance("BodyVelocity");
        bvel.MaxForce = new Vector3(10000, 10000, 10000);
        bvel.Velocity = new Vector3(0, 0, 0);
        bvel.Parent = charRoot;
        debrisAddItem(bvel, 0.3);

        const attackingBool = new Instance("BoolValue");
        attackingBool.Name = "Attacking";
        attackingBool.Parent = effects;
        debrisAddItem(attackingBool, 0.8);

        task.wait(0.1);

        const s = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
        s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(s, 5);
        s.PlaybackSpeed = math.random(10, 12) / 10;
        s.Playing = true;

        const speedVal = new Instance("IntValue");
        speedVal.Name = "Speed";
        speedVal.Value = -99999;
        speedVal.Parent = effects;
        debrisAddItem(speedVal, 0.2);

        const jumpVal = new Instance("IntValue");
        jumpVal.Name = "Jump";
        jumpVal.Value = -9999999;
        jumpVal.Parent = effects;
        debrisAddItem(jumpVal, 0.2);

        let hitted = false;
        var attackingConn: RBXScriptConnection;

        task.spawn(() => {
            task.wait(0.2);
            attackingConn.Disconnect();
        });

        attackingConn = RunService.Heartbeat.Connect(() => {
            if (effects.FindFirstChild("Stunned")) return;

            for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
                const vModel = v as unknown as Model;
                if (vModel.FindFirstChildOfClass("Humanoid") && vModel !== character) {
                    const vRoot = vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const vHum = vModel.FindFirstChildOfClass("Humanoid")!;
                    const vEffects = vModel.FindFirstChild("Effects") as Folder;
                    const mag = vRoot.Position.sub(charRoot.Position).Magnitude;

                    if (
                        mag < 18 &&
                        !hitted &&
                        (vHum.GetState() === Enum.HumanoidStateType.Freefall ||
                            vHum.GetState() === Enum.HumanoidStateType.Jumping)
                    ) {
                        if (vEffects.FindFirstChild("KnockedUp")) return;
                        if (vRoot.Position.Y < charRoot.Position.Y) return;

                        hitted = true;

                        const ray = new Ray(
                            charRoot.Position,
                            new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(25),
                        );
                        const [hitPart, position] = Workspace.FindPartOnRay(ray, character);
                        if (!hitPart) return;

                        const ifram = new Instance("BoolValue");
                        ifram.Name = "SuperArmor";
                        ifram.Parent = character.FindFirstChild("Effects") as Folder;
                        debrisAddItem(ifram, 0.1);

                        const tweenInfo = new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);
                        charRoot.Anchored = true;
                        const tween = TweenService.Create(charRoot as any, tweenInfo as unknown as TweenInfo, { CFrame: new CFrame(position as any) });
                        tween.Play();
                        tween.Completed.Connect(() => { charRoot.Anchored = false; });

                        const knockBvel = new Instance("BodyVelocity");
                        knockBvel.MaxForce = new Vector3(100000, 100000, 100000);
                        knockBvel.Velocity = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(50);

                        let stunn = 1;
                        if (vEffects.FindFirstChild("KnockedUp")) stunn = 0.4;

                        const packet = {
                            element: "Tai",
                            typee: "Blunt",
                            damage: 10,
                            stun: stunn,
                            speed: -9999,
                            knockback: knockBvel,
                            knockbackduration: 0.1,
                            blockable: false,
                            blockbreak: false,
                            ragdoll: false,
                            behind: false,
                            customanim: "Fling",
                            boosttai: true,
                            speedset: 0,
                        };

                        let vfx = (script as Script).FindFirstChild("HITVFX")!.Clone() as unknown as BasePart;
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
                        task.delay(2, () => { vfx.Destroy(); });

                        damageService.damage(character, vModel as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    let hit = effects.FindFirstChild("Hit") as IntValue;

    // -- Air combo ---------------------------------------------------------
    if (inAir && effects.FindFirstChild("AirCombo")) {
        const NODASH = new Instance("BoolValue");
        NODASH.Name = "NoDash";
        NODASH.Parent = effects;
        debrisAddItem(NODASH, 0.2);

        const airComboVal = new Instance("BoolValue");
        airComboVal.Name = "AirCombo";
        airComboVal.Parent = effects;
        debrisAddItem(airComboVal, 1.5);

        const NO = new Instance("BoolValue");
        NO.Name = "NoAir";
        NO.Parent = character.FindFirstChild("Effects") as Folder;
        debrisAddItem(NO, 1.5);

        const anim = humanoid.LoadAnimation(
            (character.FindFirstChild("Anims") as Folder).FindFirstChild("GentleAir" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
        );
        anim.Play();

        let last = false;
        const first = (effects.FindFirstChild("Hit") as IntValue).Value === 0;

        let gentlee: number;
        if ((effects.FindFirstChild("Hit") as IntValue).Value === 0 || (effects.FindFirstChild("Hit") as IntValue).Value === 2) {
            gentlee = 1;
        } else if ((effects.FindFirstChild("Hit") as IntValue).Value === 1 || (effects.FindFirstChild("Hit") as IntValue).Value === 3) {
            gentlee = 2;
        } else {
            gentlee = 3;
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
            if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit) (effects.FindFirstChild("Hit") as IntValue).Value = 0;
        });

        const attackingInst = new Instance("BoolValue");
        attackingInst.Name = "Attacking";
        attackingInst.Parent = effects;

        const speedVal = new Instance("IntValue");
        speedVal.Name = "Speed";
        speedVal.Value = -6;
        speedVal.Parent = effects;

        const jumpVal = new Instance("IntValue");
        jumpVal.Name = "Jump";
        jumpVal.Value = -9999999;
        jumpVal.Parent = effects;

        if (!last) {
            let defaultDur = 0.4;
            for (const v of effects.GetChildren()) {
                if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
            }
            debrisAddItem(attackingInst, defaultDur);
            debrisAddItem(speedVal, defaultDur + 0.15);
            debrisAddItem(jumpVal, defaultDur + 0.15);
        } else {
            speedVal.Value = -600000;
            debrisAddItem(attackingInst, 1);
            debrisAddItem(speedVal, 1);
            debrisAddItem(jumpVal, 1);
        }

        var airAttackingConn: RBXScriptConnection;
        let range = 5.5;
        let locked = false;
        let hitsomeone = false;

        task.wait(0.15);

        const sAir = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
        sAir.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(sAir, 5);
        sAir.PlaybackSpeed = math.random(10, 12) / 10;
        sAir.Playing = true;

        task.spawn(() => {
            task.wait(0.1);
            airAttackingConn.Disconnect();
            if (!hitsomeone) {
                const stunVal = new Instance("BoolValue");
                stunVal.Name = "Stunned";
                stunVal.Parent = effects;
                debrisAddItem(stunVal, 0.65);
            }
        });

        airAttackingConn = RunService.Heartbeat.Connect(() => {
            for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
                const vModel = v as unknown as Model;
                if (
                    vModel.FindFirstChildOfClass("Humanoid") &&
                    vModel !== character &&
                    vModel.FindFirstChild("HumanoidRootPart")
                ) {
                    const vRoot = vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const vEffects = vModel.FindFirstChild("Effects") as Folder;
                    const mag = charRoot.Position
                        .add(charRoot.CFrame.LookVector.mul(range / 2))
                        .sub(vRoot.Position).Magnitude;

                    if (mag <= range && !locked) {
                        if (!vEffects.FindFirstChild("KnockedUp")) return;

                        locked = true;
                        hitsomeone = true;

                        const bug = new Instance("BoolValue");
                        bug.Name = "ForceAir";
                        bug.Parent = character.FindFirstChild("Effects") as Folder;
                        debrisAddItem(bug, 0.75);

                        const ku = new Instance("BoolValue");
                        ku.Name = "KnockedUp";
                        ku.Parent = vEffects;
                        debrisAddItem(ku, 1.5);

                        const noAirEnemy = new Instance("BoolValue");
                        noAirEnemy.Name = "NoAir";
                        noAirEnemy.Parent = vEffects;
                        debrisAddItem(noAirEnemy, 1.5);

                        const behindd = attackService.getBehind(character, vModel);
                        const cust = last ? "Fling" : undefined;

                        task.spawn(() => {
                            if (!first) return;
                            vRoot.CFrame = charRoot.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
                            task.wait(0.1);
                            if (!last) {
                                vRoot.CFrame = charRoot.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
                            }
                        });

                        for (const bvChild of charRoot.GetChildren()) {
                            if (bvChild.IsA("BodyVelocity") && bvChild.Name !== "AirComboVel") bvChild.Destroy();
                        }
                        for (const bvChild of vRoot.GetChildren()) {
                            if (bvChild.IsA("BodyVelocity") && bvChild.Name !== "AirComboVel") bvChild.Destroy();
                        }

                        let bv1: any = charRoot.FindFirstChild("AirComboVel") as BodyVelocity & { Time: IntValue } | undefined;
                        if (!bv1) {
                            const cloned = (script as Script).FindFirstChild("AirComboVel")!.Clone() as BodyVelocity & {
                                Time: IntValue;
                                Script: Script;
                            };
                            (cloned.FindFirstChild("Time") as IntValue).Value = 0.8;
                            (cloned.FindFirstChild("Script") as Script).Disabled = false;
                            cloned.Parent = charRoot;
                            bv1 = cloned as unknown as BodyVelocity & { Time: IntValue };
                        } else {
                            (bv1.FindFirstChild("Time") as IntValue).Value = 0.8;
                        }

                        let bv2: any = vRoot.FindFirstChild("AirComboVel") as BodyVelocity & { Time: IntValue } | undefined;
                        if (!bv2) {
                            const cloned = (script as Script).FindFirstChild("AirComboVel")!.Clone() as BodyVelocity & {
                                Time: IntValue;
                                Script: Script;
                            };
                            (cloned.FindFirstChild("Time") as IntValue).Value = 0.8;
                            (cloned.FindFirstChild("Script") as Script).Disabled = false;
                            cloned.Parent = vRoot;
                            if (last) {
                                const check = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(15);
                                debrisAddItem(cloned, 0.1);
                                cloned.Velocity = check.mul(5);
                            }
                            bv2 = cloned as unknown as BodyVelocity & { Time: IntValue };
                        } else {
                            (bv2.FindFirstChild("Time") as IntValue).Value = 0.8;
                        }

                        const check = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(15);

                        if (bv1) {
                            (bv1 as unknown as BodyVelocity).Velocity = check;
                            task.spawn(() => {
                                task.wait(0.1);
                                if (!last) {
                                    (bv1 as unknown as BodyVelocity).Velocity = new Vector3(0, 2, 0);
                                } else {
                                    task.wait(0.5);
                                    (bv1 as unknown as Instance).Destroy();
                                }
                            });
                        }

                        if (bv2) {
                            (bv2 as unknown as BodyVelocity).Velocity = last ? check.mul(5) : check;
                            task.spawn(() => {
                                task.wait(0.1);
                                if (!last) {
                                    (bv2 as unknown as BodyVelocity).Velocity = new Vector3(0, 2, 0);
                                } else {
                                    (bv2 as unknown as Instance).Destroy();
                                }
                            });
                        }

                        if (effects.FindFirstChild("Stunned")) return;

                        const cs = effects.FindFirstChild("ByakuganOn") ? "GentleHit" : undefined;

                        const packet = {
                            element: "Tai",
                            typee: "Blunt",
                            damage: 4,
                            stun: 0.6,
                            speed: -7,
                            knockback: undefined as BodyVelocity | undefined,
                            knockbackduration: 0.1,
                            blockable: true,
                            blockbreak: false,
                            ragdoll: false,
                            behind: behindd,
                            customanim: cust,
                            customsound: cs,
                            gentle: gentlee,
                            boosttai: true,
                            speedset: 6,
                        };

                        let vfx = (script as Script).FindFirstChild("HITVFX")!.Clone() as unknown as BasePart;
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
                        task.delay(2, () => { vfx.Destroy(); });

                        damageService.damage(character, vModel as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    // -- Normal ground combo -----------------------------------------------
    const noair = new Instance("BoolValue");
    noair.Name = "NoAir";
    noair.Parent = effects;
    debrisAddItem(noair, 0.55);

    const anim = humanoid.LoadAnimation(
        (character.FindFirstChild("Anims") as Folder).FindFirstChild("Gentle" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
    );
    anim.Play();

    let last = false;

    let gentlee: number;
    if ((effects.FindFirstChild("Hit") as IntValue).Value === 0 || (effects.FindFirstChild("Hit") as IntValue).Value === 2) {
        gentlee = 1;
    } else if ((effects.FindFirstChild("Hit") as IntValue).Value === 1 || (effects.FindFirstChild("Hit") as IntValue).Value === 3) {
        gentlee = 2;
    } else {
        gentlee = 3;
    }

    if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
        (effects.FindFirstChild("Hit") as IntValue).Value = (effects.FindFirstChild("Hit") as IntValue).Value + 1;
    } else {
        (effects.FindFirstChild("Hit") as IntValue).Value = 0;
        last = true;
    }

    const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value;
    task.spawn(() => {
        task.wait(1);
        if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit) (effects.FindFirstChild("Hit") as IntValue).Value = 0;
    });

    const attackingInst = new Instance("BoolValue");
    attackingInst.Name = "Attacking";
    attackingInst.Parent = effects;

    const speedVal = new Instance("IntValue");
    speedVal.Name = "Speed";
    speedVal.Value = -6;
    speedVal.Parent = effects;

    const jumpVal = new Instance("IntValue");
    jumpVal.Name = "Jump";
    jumpVal.Value = -9999999;
    jumpVal.Parent = effects;

    if (!last) {
        let defaultDur = 0.4;
        for (const v of effects.GetChildren()) {
            if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
        }
        debrisAddItem(attackingInst, defaultDur);
        debrisAddItem(speedVal, defaultDur + 0.15);
        debrisAddItem(jumpVal, defaultDur + 0.15);
    } else {
        speedVal.Value = -600000;
        debrisAddItem(attackingInst, 1);
        debrisAddItem(speedVal, 1);
        debrisAddItem(jumpVal, 1);
    }

    task.wait(0.2);
    if (effects.FindFirstChild("Stunned")) return;

    const s = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
    s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
    debrisAddItem(s, 5);
    s.PlaybackSpeed = math.random(10, 12) / 10;
    s.Playing = true;

    let groundAttackingConn: RBXScriptConnection;
    const TaggedChars = new Map<Model, boolean>();

    task.spawn(() => {
        task.wait(0.2);
        groundAttackingConn.Disconnect();
    });

    groundAttackingConn = RunService.Heartbeat.Connect(() => {
        let range = 3.25;
        if (effects.FindFirstChild("CES3")) range = 5.7;

        if (effects.FindFirstChild("Stunned")) return;

        const HitChars = attackService.hitBox(
            character,
            charRoot.CFrame.mul(new CFrame(0, 0, -3)),
            range,
        ) as unknown as Model[];
        if (HitChars.size() <= 0) return;

        let Cancel = false;

        for (const v of HitChars) {
            if (Cancel) return;

            // Parry check
            if (v.GetAttribute("CanParry") && !v.GetAttribute("ParryEffectSpawned")) {
                v.SetAttribute("ParryEffectSpawned", true);
                parry(character, v, damageService);
                task.delay(1, () => {
                    if (v) v.SetAttribute("ParryEffectSpawned", false);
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
                if (last) {
                    bvel.Velocity = charRoot.CFrame.LookVector.mul(85);
                    cust = "Fling";
                } else {
                    bvel.Velocity = charRoot.CFrame.LookVector.mul(15);
                }

                if (!last) {
                    const c = bvel.Clone() as BodyVelocity;
                    c.Parent = charRoot;
                    debrisAddItem(c, 0.1);
                }

                const cs = effects.FindFirstChild("ByakuganOn") ? "GentleHit" : undefined;

                const packet = {
                    element: "Tai",
                    typee: "Blunt",
                    damage: 10,
                    stun: 0.6,
                    speed: -7,
                    knockback: bvel,
                    knockbackduration: 0.1,
                    blockable: true,
                    blockbreak: false,
                    ragdoll: false,
                    behind: behindd,
                    customanim: cust,
                    customsound: cs,
                    gentle: gentlee,
                    boosttai: true,
                    speedset: 6,
                };

                let vfx = (script as Script).FindFirstChild("HITVFX")!.Clone() as unknown as BasePart;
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
                task.delay(2, () => { vfx.Destroy(); });

                damageService.damage(character, v as Model, packet as unknown as DamagePacket);

                const blocktime = effects.FindFirstChild("UchihaReflex") ? 0.4 : 0.2;
                if (!last) {
                    task.spawn(() => {
                        task.wait(0.2);
                        const vEff = v.FindFirstChild("Effects") as Folder | undefined;
                        if (!vEff) return;
                        const trueblock = new Instance("BoolValue");
                        trueblock.Name = "TrueBlock";
                        trueblock.Parent = vEff;
                        debrisAddItem(trueblock, blocktime);
                        let e: RBXScriptConnection;
                        e = vEff.ChildAdded.Connect((c) => {
                            if (c.Name === "Stunned") {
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

// ---------------------------------------------------------------------------
// Block (from GentleFist/Block.luau)
// ---------------------------------------------------------------------------
export function block(playerOrCharacter: Player | Model, state: boolean): void {
    const character = getCharacter(playerOrCharacter);
    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;
    const blocking = effects.FindFirstChild("Block");
    let parrycd = false;

    if (state === true && !blocking) {
        // TODO: shared.CanAttack
        const canAttack = true;
        if (!canAttack && !effects.FindFirstChild("TrueBlock") && !effects.FindFirstChild("CanBlock")) return;
        if (effects.FindFirstChild("KnockedUp")) return;

        if (!character.FindFirstChild("Susanoo") && !character.FindFirstChild("ItachiSusanoo")) {
            const animTrack = humanoid.LoadAnimation(
                (character.FindFirstChild("Anims") as Folder).FindFirstChild("Block") as Animation,
            );
            (animTrack as unknown as { Name: string }).Name = "Block";
            animTrack.Play();
        }

        const speed = new Instance("IntValue");
        speed.Name = "Speed";
        speed.Value = -8;
        speed.Parent = effects;

        const jump = new Instance("IntValue");
        jump.Name = "Jump";
        jump.Value = -99999999;
        jump.Parent = effects;

        const blockVal = new Instance("StringValue");
        blockVal.Name = "Block";
        blockVal.Value = "Blunt";
        blockVal.Parent = effects;

        const b1 = new Instance("Folder");
        b1.Name = "Block";
        b1.Parent = speed;

        const b2 = new Instance("Folder");
        b2.Name = "Block";
        b2.Parent = jump;

        const b3 = new Instance("Folder");
        b3.Name = "Block";
        b3.Parent = blockVal;

        // Ribcage bonus block
        const ribcage = character.FindFirstChild("Ribcage");
        if (ribcage) {
            const ribAnimTrack = (ribcage.FindFirstChild("AnimationController") as AnimationController)
                .FindFirstChildOfClass("Animator")!
                .LoadAnimation((character.FindFirstChild("Anims") as Folder).FindFirstChild("RibBlock") as Animation);
            (ribAnimTrack as unknown as { Name: string }).Name = "Block";
            ribAnimTrack.Play();

            const boost = new Instance("NumberValue");
            boost.Name = "DefenseBoost";
            boost.Parent = effects;
            boost.Value = 0.7;

            const b4 = new Instance("Folder");
            b4.Name = "Block";
            b4.Parent = boost;
        } else if (character.FindFirstChild("ItachiSusanoo")) {
            const boost = new Instance("NumberValue");
            boost.Name = "DefenseBoost";
            boost.Parent = effects;
            boost.Value = 0;

            const b4 = new Instance("Folder");
            b4.Name = "Block";
            b4.Parent = boost;

            const itachiSusanoo = character.FindFirstChild("ItachiSusanoo") as unknown as Model;
            const itachiAnimTrack = itachiSusanoo.FindFirstChildOfClass("Humanoid")!.LoadAnimation(
                (character.FindFirstChild("Anims") as Folder).FindFirstChild("ItachiSusanooBlock") as Animation,
            );
            (itachiAnimTrack as unknown as { Name: string }).Name = "Block";
            itachiAnimTrack.Play();
        }

        if (character.FindFirstChild("RightSand")) {
            const rightSand = character.FindFirstChild("RightSand") as unknown as Model;
            const boost = new Instance("NumberValue");
            boost.Name = "DefenseBoost";
            boost.Parent = effects;
            boost.Value = 0.8;

            const b4 = new Instance("Folder");
            b4.Name = "Block";
            b4.Parent = boost;

            const sandAnimTrack = (rightSand.FindFirstChild("AnimationController") as AnimationController).LoadAnimation(
                (character.FindFirstChild("Anims") as Folder).FindFirstChild("SandHandsBlock") as Animation,
            );
            (sandAnimTrack as unknown as { Name: string }).Name = "Block";
            sandAnimTrack.Play();
        }

        if (!parrycd) {
            parrycd = true;
            character.SetAttribute("CanParry", true);
            warn("parry?");
            task.delay(0.4, () => {
                character.SetAttribute("CanParry", false);
                task.wait(0.5);
                parrycd = false;
            });
        }
    } else if (state === false) {
        if (!blocking) return;

        for (const v of humanoid.GetPlayingAnimationTracks()) {
            if ((v as unknown as { Name: string }).Name === "Block") v.Stop();
        }

        for (const v of effects.GetChildren()) {
            if (v.FindFirstChild("Block")) v.Destroy();
        }

        const ribcage = character.FindFirstChild("Ribcage");
        if (ribcage) {
            const animator = (ribcage.FindFirstChild("AnimationController") as AnimationController)
                .FindFirstChildOfClass("Animator")!;
            for (const v of animator.GetPlayingAnimationTracks()) {
                if ((v as unknown as { Name: string }).Name === "Block") v.Stop();
            }
        }

        if (character.FindFirstChild("ItachiSusanoo")) {
            const itachiSusanoo = character.FindFirstChild("ItachiSusanoo") as unknown as Model;
            for (const v of itachiSusanoo.FindFirstChildOfClass("Humanoid")!.GetPlayingAnimationTracks()) {
                if ((v as unknown as { Name: string }).Name === "Block") v.Stop();
            }
        }

        if (character.FindFirstChild("RightSand")) {
            const rightSand = character.FindFirstChild("RightSand") as unknown as Model;
            for (const v of (rightSand.FindFirstChild("AnimationController") as AnimationController).GetPlayingAnimationTracks()) {
                if ((v as unknown as { Name: string }).Name === "Block") v.Stop();
            }
        }
    }
}

// ---------------------------------------------------------------------------
// Sub (substitution) � from GentleFist/Sub.luau
// ---------------------------------------------------------------------------
export function sub(playerOrCharacter: Player | Model): void {
    const character = getCharacter(playerOrCharacter);
    const effects = character.FindFirstChild("Effects") as Folder;

    if (
        (playerOrCharacter as Player).Name === "iElek" &&
        playerOrCharacter.IsA("Player")
    ) {
        const Remote = game
            .GetService("ReplicatedStorage")
            .WaitForChild("Remotes")
            .FindFirstChild("JutsuFX") as RemoteEvent;
        Remote.FireAllClients(character, "SpideySense");
    }

    if (
        effects.FindFirstChild("SubCD") ||
        effects.FindFirstChild("Gripping") ||
        effects.FindFirstChild("ChakraSealed") ||
        effects.FindFirstChild("Executable")
    ) {
        return;
    }

    const dodgetime = effects.FindFirstChild("UchihaReflex") ? 0.5 : 0.25;
    const jutsudodge = effects.FindFirstChild("UchihaReflex") ? 1 : 0.5;

    const subVal = new Instance("BoolValue");
    subVal.Name = "Sub";
    subVal.Parent = effects;
    debrisAddItem(subVal, 0.5);

    const subCDVal = new Instance("BoolValue");
    subCDVal.Name = "SubCD";
    subCDVal.Parent = effects;
    debrisAddItem(subCDVal, 6);

    const d = new Instance("BoolValue");
    d.Name = "Dodge";
    d.Parent = effects;
    debrisAddItem(d, dodgetime);

    const de = new Instance("BoolValue");
    de.Name = "JutsuDodge";
    de.Parent = effects;
    debrisAddItem(de, jutsudodge);
}
