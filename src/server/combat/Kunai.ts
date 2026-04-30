import { DamagePacket } from "server/services/DamageService";
// src/server/combat/Kunai.ts
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import { KatanaParry } from "server/combat/KatanaParry";
import { Workspace, RunService, TweenService } from "@rbxts/services";
import {
    debrisAddItem,
    emitVfx,
    getCharacter,
} from "server/combat/CombatUtil";

export function light(playerOrCharacter: Player | Model, damageService: DamageService, attackService: AttackService): void {
    const character = getCharacter(playerOrCharacter);
    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;

    // TODO: shared.CanAttack
    const canAttack = true;
    if (!canAttack) return;

    // Enable kunai trails
    for (const v of character.GetChildren()) {
        if (v.Name === "Kunai" && v.FindFirstChild("Trail")) {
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

    const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

    // --- Air counter (no AirCombo active yet) ---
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

        const track = humanoid.LoadAnimation(character.FindFirstChild("Anims")!.FindFirstChild("KunaiCounter") as Animation);
        track.Play();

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
        const rand = math.random(10, 12) / 10;
        (s as unknown as { Pitch: number }).Pitch = rand;
        (s as unknown as { Playing: boolean }).Playing = true;

        const speed = new Instance("IntValue");
        speed.Name = "Speed";
        speed.Value = -99999;
        speed.Parent = effects;
        debrisAddItem(speed, 0.2);

        const jump = new Instance("IntValue");
        jump.Name = "Jump";
        jump.Value = -9999999;
        jump.Parent = effects;
        debrisAddItem(jump, 0.2);

        let hitted = false;
        let attacking: RBXScriptConnection;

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

                        const ray = new Ray(charRoot.Position, new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(25));
                        const [hit, position] = Workspace.FindPartOnRay(ray, character);
                        if (!hit) return;

                        const ifram = new Instance("BoolValue");
                        ifram.Name = "SuperArmor";
                        ifram.Parent = effects;
                        debrisAddItem(ifram, 0.1);

                        const tweenInfo = new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);
                        charRoot.Anchored = true;
                        const tween = TweenService.Create(charRoot as any, tweenInfo as unknown as TweenInfo, { CFrame: new CFrame(position as any) });
                        tween.Play();
                        tween.Completed.Connect(() => { charRoot.Anchored = false; });

                        const knockbackBvel = new Instance("BodyVelocity");
                        knockbackBvel.MaxForce = new Vector3(100000, 100000, 100000);
                        knockbackBvel.Velocity = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(50);

                        let stunn = 1;
                        if (vEffects.FindFirstChild("KnockedUp")) stunn = 0;

                        const packet = {
                            element: "Tai",
                            typee: "Sharp",
                            damage: 6,
                            stun: stunn,
                            speed: -9999,
                            knockback: knockbackBvel,
                            knockbackduration: 0.1,
                            blockable: false,
                            blockbreak: false,
                            ragdoll: false,
                            behind: false,
                            customanim: "Fling",
                            speedset: 0,
                        };

                        let vfx = (script as Script).FindFirstChild("Blooderffect")!.Clone() as unknown as BasePart;
                        vfx.Parent = Workspace;
                        ;(vfx as unknown as unknown as BasePart).CFrame = vRoot.CFrame;
                        ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                        ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                        ;(vfx as unknown as unknown as BasePart).Anchored = true;
                        emitVfx(vfx);
                        task.delay(2, () => { if (vfx?.IsDescendantOf(game as any)) vfx.Destroy(); });

                        damageService.damage(character, vModel as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    const hitVal = (effects.FindFirstChild("Hit") as IntValue);

    // --- Air combo ---
    if (inAir && effects.FindFirstChild("AirCombo")) {
        const NODASH = new Instance("BoolValue");
        NODASH.Name = "NoDash";
        NODASH.Parent = effects;
        debrisAddItem(NODASH, 0.2);

        const val = new Instance("BoolValue");
        val.Name = "AirCombo";
        val.Parent = effects;
        debrisAddItem(val, 1.5);

        const NO = new Instance("BoolValue");
        NO.Name = "NoAir";
        NO.Parent = effects;
        debrisAddItem(NO, 1.5);

        // VacuumBlade air slash
        if (effects.FindFirstChild("VacuumBlade")) {
            const cut = (game.GetService("ServerStorage") as ServerStorage).FindFirstChild("Assets")!.FindFirstChild("VacuumCut")!.Clone() as unknown as BasePart;
            cut.Parent = (Workspace.FindFirstChild("Projectiles") as Folder);
            cut.CFrame = charRoot.CFrame.mul(new CFrame(0, 0, -1)).mul(CFrame.Angles(0, 0, math.rad(math.random(-60, 60))));
            const cutBvel = new Instance("BodyVelocity");
            cutBvel.MaxForce = new Vector3(math.huge, math.huge, math.huge);
            cutBvel.Velocity = charRoot.CFrame.LookVector.mul(75);
            cutBvel.Parent = cut;
            const tweenInfo1 = new TweenInfo(0.2, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);
            const tween1 = TweenService.Create(cut as any, tweenInfo1 as unknown as TweenInfo, { Transparency: 1 } as any);
            tween1.Play();
            const tweenInfo2 = new TweenInfo(0.2, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);
            const tween2 = TweenService.Create(cutBvel as any, tweenInfo2 as unknown as TweenInfo, { Velocity: new Vector3(0, 0, 0 as any) });
            tween2.Play();
            task.spawn(() => {
                task.wait(0.2);
                cut.Destroy();
            });
        }

        const anim = humanoid.LoadAnimation(
            character.FindFirstChild("Anims")!.FindFirstChild("KunaiAir" + hitVal.Value) as Animation
        );
        anim.Play();

        let last = false;
        let first = false;
        if (hitVal.Value === 0) first = true;

        if (hitVal.Value < 4) {
            hitVal.Value = hitVal.Value + 1;
        } else {
            hitVal.Value = 0;
            last = true;
        }

        const lastHit = hitVal.Value;
        task.spawn(() => {
            task.wait(1.5);
            if (hitVal.Value === lastHit) hitVal.Value = 0;
        });

        const attackingBool = new Instance("BoolValue");
        attackingBool.Name = "Attacking";
        attackingBool.Parent = effects;

        const speed = new Instance("IntValue");
        speed.Name = "Speed";
        speed.Value = -6;
        speed.Parent = effects;

        const jump = new Instance("IntValue");
        jump.Name = "Jump";
        jump.Value = -9999999;
        jump.Parent = effects;

        if (!last) {
            let defaultDur = 0.4;
            for (const v of effects.GetChildren()) {
                if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
            }
            debrisAddItem(attackingBool, defaultDur);
            debrisAddItem(speed, defaultDur + 0.15);
            debrisAddItem(jump, defaultDur + 0.15);
        } else {
            speed.Value = -600000;
            debrisAddItem(attackingBool, 1);
            debrisAddItem(speed, 1);
            debrisAddItem(jump, 1);
        }

        var attackingConn: RBXScriptConnection;
        let range = 5.5;
        let locked = false;
        let hitsomeone = false;

        task.wait(0.15);

        const sAir = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
        sAir.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(sAir, 5);
        const randAir = math.random(10, 12) / 10;
        (sAir as unknown as { Pitch: number }).Pitch = randAir;
        (sAir as unknown as { Playing: boolean }).Playing = true;

        task.spawn(() => {
            task.wait(0.1);
            attackingConn.Disconnect();
            if (!hitsomeone) {
                const stun = new Instance("BoolValue");
                stun.Name = "Stunned";
                stun.Parent = effects;
                debrisAddItem(stun, 0.65);
            }
        });

        attackingConn = RunService.Heartbeat.Connect(() => {
            for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
                const vModel = v as unknown as Model;
                if (
                    vModel.FindFirstChildOfClass("Humanoid") &&
                    vModel !== character &&
                    vModel.FindFirstChild("HumanoidRootPart")
                ) {
                    const vRoot = vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const vEffects = vModel.FindFirstChild("Effects") as Folder;
                    const mag = charRoot.Position.add(charRoot.CFrame.LookVector.mul(range / 2)).sub(vRoot.Position).Magnitude;

                    if (mag <= range && !locked) {
                        if (!vEffects.FindFirstChild("KnockedUp")) return;
                        locked = true;
                        hitsomeone = true;

                        const bugForceAir = new Instance("BoolValue");
                        bugForceAir.Name = "ForceAir";
                        bugForceAir.Parent = effects;
                        debrisAddItem(bugForceAir, 0.75);

                        const ku = new Instance("BoolValue");
                        ku.Name = "KnockedUp";
                        ku.Parent = vEffects;
                        debrisAddItem(ku, 1.5);

                        const NO2 = new Instance("BoolValue");
                        NO2.Name = "NoAir";
                        NO2.Parent = vEffects;
                        debrisAddItem(NO2, 1.5);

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

                        let bv1: any = charRoot.FindFirstChild("AirComboVel") as BodyVelocity | undefined;
                        if (!bv1) {
                            bv1 = (script as Script).FindFirstChild("AirComboVel")!.Clone() as BodyVelocity;
                            (bv1.FindFirstChild("Time") as IntValue).Value = 0.8;
                            (bv1.FindFirstChild("Script") as Script).Disabled = false;
                            bv1.Parent = charRoot;
                        } else {
                            (bv1.FindFirstChild("Time") as IntValue).Value = 0.8;
                        }

                        let bv2: any = vRoot.FindFirstChild("AirComboVel") as BodyVelocity | undefined;
                        if (!bv2) {
                            bv2 = (script as Script).FindFirstChild("AirComboVel")!.Clone() as BodyVelocity;
                            (bv2.FindFirstChild("Time") as IntValue).Value = 0.8;
                            (bv2.FindFirstChild("Script") as Script).Disabled = false;
                            bv2.Parent = vRoot;
                            if (last) {
                                const check = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(15);
                                debrisAddItem(bv2, 0.1);
                                bv2.Velocity = check.mul(5);
                            }
                        } else {
                            (bv2.FindFirstChild("Time") as IntValue).Value = 0.8;
                        }

                        const check = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(15);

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
                            bv2.Velocity = last ? check.mul(5) : check;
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

                        const packet = {
                            element: "Tai",
                            typee: "Sharp",
                            damage: 5,
                            stun: 0.8,
                            speed: -7,
                            knockback: undefined as BodyVelocity | undefined,
                            knockbackduration: 0,
                            blockable: true,
                            blockbreak: false,
                            ragdoll: false,
                            behind: behindd,
                            customanim: cust,
                            speedset: 7,
                        };

                        let vfx = (script as Script).FindFirstChild("Blooderffect")!.Clone() as unknown as BasePart;
                        vfx.Parent = Workspace;
                        ;(vfx as unknown as unknown as BasePart).CFrame = vRoot.CFrame;
                        ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                        ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                        ;(vfx as unknown as unknown as BasePart).Anchored = true;
                        emitVfx(vfx);
                        task.delay(2, () => { if (vfx?.IsDescendantOf(game)) vfx.Destroy(); });

                        damageService.damage(character, vModel as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    // --- Normal combo ---
    const noair = new Instance("BoolValue");
    noair.Name = "NoAir";
    noair.Parent = effects;
    debrisAddItem(noair, 0.55);

    const animTrack = humanoid.LoadAnimation(
        character.FindFirstChild("Anims")!.FindFirstChild("Kunai" + hitVal.Value) as Animation
    );
    animTrack.Play();

    // VacuumBlade ground slash
    if (effects.FindFirstChild("VacuumBlade")) {
        const cut = (game.GetService("ServerStorage") as ServerStorage).FindFirstChild("Assets")!.FindFirstChild("VacuumCut")!.Clone() as unknown as BasePart;
        cut.Parent = (Workspace.FindFirstChild("Projectiles") as Folder);
        cut.CFrame = charRoot.CFrame.mul(new CFrame(0, 0, -1)).mul(CFrame.Angles(0, 0, math.rad(math.random(-60, 60))));
        const cutBvel = new Instance("BodyVelocity");
        cutBvel.MaxForce = new Vector3(math.huge, math.huge, math.huge);
        cutBvel.Velocity = charRoot.CFrame.LookVector.mul(75);
        cutBvel.Parent = cut;
        const tweenInfo1 = new TweenInfo(0.2, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);
        const tween1 = TweenService.Create(cut as any, tweenInfo1 as unknown as TweenInfo, { Transparency: 1 } as any);
        tween1.Play();
        const tweenInfo2 = new TweenInfo(0.2, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);
        const tween2 = TweenService.Create(cutBvel as any, tweenInfo2 as unknown as TweenInfo, { Velocity: new Vector3(0, 0, 0 as any) });
        tween2.Play();
        task.spawn(() => {
            task.wait(0.2);
            cut.Destroy();
        });
    }

    let last = false;
    if (hitVal.Value < 4) {
        hitVal.Value = hitVal.Value + 1;
    } else {
        hitVal.Value = 0;
        last = true;
    }

    const lastHit = hitVal.Value;
    task.spawn(() => {
        task.wait(1);
        if (hitVal.Value === lastHit) hitVal.Value = 0;
    });

    const attackingBool = new Instance("BoolValue");
    attackingBool.Name = "Attacking";
    attackingBool.Parent = effects;

    const speed = new Instance("IntValue");
    speed.Name = "Speed";
    speed.Value = -6;
    speed.Parent = effects;

    const jump = new Instance("IntValue");
    jump.Name = "Jump";
    jump.Value = -9999999;
    jump.Parent = effects;

    if (!last) {
        let defaultDur = 0.4;
        for (const v of effects.GetChildren()) {
            if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
        }
        debrisAddItem(attackingBool, defaultDur);
        debrisAddItem(speed, defaultDur + 0.15);
        debrisAddItem(jump, defaultDur + 0.15);
    } else {
        speed.Value = -600000;
        debrisAddItem(attackingBool, 1);
        debrisAddItem(speed, 1);
        debrisAddItem(jump, 1);
    }

    task.wait(0.2);
    if (effects.FindFirstChild("Stunned")) return;

    const s = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
    s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
    debrisAddItem(s, 5);
    const rand = math.random(10, 12) / 10;
    (s as unknown as { Pitch: number }).Pitch = rand;
    (s as unknown as { Playing: boolean }).Playing = true;

    let attacking: RBXScriptConnection;
    const TaggedChars = new Map<Model, boolean>();

    task.spawn(() => {
        task.wait(0.2);
        attackingConn.Disconnect();
    });

    const hitboxOffset = effects.FindFirstChild("VacuumBlade") ? -4 : -3;
    const hitboxRadius = effects.FindFirstChild("VacuumBlade") ? 4.25 : 3.25;

    attackingConn = RunService.Heartbeat.Connect(() => {
        if (effects.FindFirstChild("Stunned")) return;

        const HitChars = attackService.hitBox(character, charRoot.CFrame.mul(new CFrame(0, 0, hitboxOffset)), hitboxRadius) as unknown as Model[];
        if (HitChars.size() <= 0) return;

        let Cancel = false;

        for (const v of HitChars) {
            if (Cancel) return;

            if (v.GetAttribute("CanParry") && !v.GetAttribute("ParryEffectSpawned")) {
                v.SetAttribute("ParryEffectSpawned", true);
                KatanaParry.Parry(character, v);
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

                // bleedd: 10% chance (math.random(1,10) > 9), but packet sets bleed: false per source
                const bleedd = math.random(1, 10) > 9;

                const packet = {
                    element: "Tai",
                    typee: "Sharp",
                    damage: 5,
                    stun: 0.6,
                    speed: -7,
                    knockback: bvel,
                    knockbackduration: 0.1,
                    blockable: true,
                    blockbreak: false,
                    ragdoll: false,
                    behind: behindd,
                    customanim: cust,
                    speedset: 7,
                    bleed: false, // source sets bleed: false explicitly despite bleedd calc
                };

                const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                let vfx = (script as Script).FindFirstChild("Blooderffect")!.Clone() as unknown as BasePart;
                vfx.Parent = Workspace;
                ;(vfx as unknown as unknown as BasePart).CFrame = charRoot.CFrame.mul(new CFrame(0, 0, -2.5));
                ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                ;(vfx as unknown as unknown as BasePart).Anchored = true;
                emitVfx(vfx);
                task.delay(2, () => { if (vfx?.IsDescendantOf(game)) vfx.Destroy(); });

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

export function parry(Attacker: Model, Victim: Model, damageService: DamageService): void {
    warn(Attacker.Name + " Has parried" + Victim.Name);

    const anim2 = (script as Script).FindFirstChild("Victim") as Animation | undefined;
    const hum2 = Victim.FindFirstChildOfClass("Humanoid");
    if (hum2 && anim2) {
        const animationTrack2 = hum2.LoadAnimation(anim2);
        animationTrack2.Looped = false;
        animationTrack2.Play();
    }

    const Sfx = new Instance("Sound");
    Sfx.SoundId = "rbxassetid://7850131259";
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
            }
        }
    });

    warn("Done");

    task.delay(5, () => { if (fx?.IsDescendantOf(game)) fx.Destroy(); });

    const victimRoot = Victim.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    const hb = (script as Script).FindFirstChild("HB")!.Clone() as unknown as BasePart;
    hb.Parent = Workspace;
    hb.CFrame = victimRoot.CFrame.mul(new CFrame(0, 0, -2));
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
                behind: undefined,
                customanim: "Parried",
                cancoatingdamage: true,
            };
            damageService.damage(Victim, hitParent as Model, packet as unknown as DamagePacket);
            task.delay(0.5, () => { if (hb?.IsDescendantOf(game)) hb.Destroy(); });
        }
    });
}
