import { Players } from "@rbxts/services";
import { DamagePacket } from "server/services/DamageService";
// src/server/combat/Fist.ts
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import { KatanaParry } from "server/combat/KatanaParry";
import { Workspace, RunService, TweenService } from "@rbxts/services";
import {
    debrisAddItem,
    emitVfx,
} from "server/combat/CombatUtil";

export function light(playerOrCharacter: Player | Model, damageService: DamageService, attackService: AttackService): void {
    let character: Model;
    let puppetMaster: Model | undefined;
    let inAir = false;

    if (playerOrCharacter.IsA("Player")) {
        character = playerOrCharacter.Character!;
        const ownerVal = character.FindFirstChild("Owner") as ObjectValue | undefined;
        if (ownerVal) {
            if (ownerVal.Value !== undefined) {
                puppetMaster = (Players.FindFirstChild(ownerVal.Value as string) as Player | undefined)?.Character ?? undefined;
            } else {
                ownerVal.Destroy();
            }
        }
    } else {
        character = playerOrCharacter as unknown as Model;
        if (character.Name === "PuppetModel") {
            const ownerVal = character.FindFirstChild("Owner") as ObjectValue;
            puppetMaster = (Players.FindFirstChild(ownerVal.Value as string) as Player | undefined)?.Character ?? undefined;
        }
    }

    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;

    // TODO: shared.CanAttack
    const canAttack = true;
    if (!canAttack) return;

    if (
        (!puppetMaster &&
            (humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
             humanoid.GetState() === Enum.HumanoidStateType.Jumping)) ||
        effects.FindFirstChild("ForceAir")
    ) {
        inAir = true;
    }

    if (puppetMaster) {
        const puppetEffects = puppetMaster.FindFirstChild("Effects") as Folder;
        if (puppetEffects.FindFirstChild("AirCombo")) {
            const airCDVal = new Instance("Folder");
            airCDVal.Name = "AirCombo";
            airCDVal.Parent = effects;
            debrisAddItem(airCDVal, 1.5);

            const forceAirVal = new Instance("Folder");
            forceAirVal.Name = "ForceAir";
            forceAirVal.Parent = effects;
            debrisAddItem(forceAirVal, 1.5);
        }
        const puppetHumanoid = puppetMaster.FindFirstChildOfClass("Humanoid")!;
        if (
            puppetHumanoid.GetState() === Enum.HumanoidStateType.Freefall ||
            puppetHumanoid.GetState() === Enum.HumanoidStateType.Jumping ||
            puppetEffects.FindFirstChild("ForceAir")
        ) {
            inAir = true;
        }
    }

    // --- Air counter (no AirCombo active yet) ---
    if (
        (inAir || effects.FindFirstChild("ForceAir")) &&
        !effects.FindFirstChild("AirCDL") &&
        !effects.FindFirstChild("AirCombo") &&
        !effects.FindFirstChild("NoAir")
    ) {
        const airCDVal = new Instance("Folder");
        airCDVal.Name = "AirCDL";
        airCDVal.Parent = effects;
        debrisAddItem(airCDVal, 2);

        const track = humanoid.LoadAnimation(character.FindFirstChild("Anims")!.FindFirstChild("Aircounter") as Animation);
        track.Play();

        const bvel = new Instance("BodyVelocity");
        bvel.MaxForce = new Vector3(10000, 10000, 10000);
        bvel.Velocity = new Vector3(0, 0, 0);
        bvel.Parent = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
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
                const puppetChar = puppetMaster;
                if (
                    vModel.FindFirstChildOfClass("Humanoid") &&
                    vModel !== character &&
                    vModel !== puppetChar &&
                    vModel.FindFirstChild("HumanoidRootPart")
                ) {
                    const vRoot = vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const mag = vRoot.Position.sub(charRoot.Position).Magnitude;
                    const vHum = vModel.FindFirstChildOfClass("Humanoid")!;
                    const vEffects = vModel.FindFirstChild("Effects") as Folder;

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

                        let tweenPart = puppetMaster
                            ? (puppetMaster.FindFirstChild("HumanoidRootPart") as unknown as BasePart)
                            : charRoot;
                        const tween = TweenService.Create(tweenPart as any, tweenInfo as unknown as TweenInfo, { CFrame: new CFrame(position as any) });
                        tween.Play();
                        tween.Completed.Connect(() => {
                            charRoot.Anchored = false;
                        });

                        let doBleed = !!effects.FindFirstChild("UpgradedBoneGuard");

                        const knockbackBvel = new Instance("BodyVelocity");
                        knockbackBvel.MaxForce = new Vector3(100000, 100000, 100000);
                        knockbackBvel.Velocity = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(50);

                        let stunn = 1;
                        if (!puppetMaster && vEffects.FindFirstChild("KnockedUp")) {
                            stunn = 0;
                        }

                        const packet = {
                            element: "Tai",
                            typee: "Blunt",
                            damage: 5,
                            stun: stunn,
                            speed: -9999,
                            knockback: knockbackBvel,
                            knockbackduration: 0.1,
                            blockable: false,
                            blockbreak: false,
                            ragdoll: false,
                            behind: false,
                            customanim: "Fling",
                            boosttai: true,
                            speedset: 0,
                            bleed: doBleed,
                        };

                        if (puppetMaster) {
                            const rankToScaleTo = (character.FindFirstChild("Effects")!.FindFirstChild("Rank") as IntValue).Value;
                            const scale = 6;
                            packet.damage = packet.damage + rankToScaleTo / scale;
                        }

                        let vfx = ((script as Script).FindFirstChild("HITVFX")!.Clone() as unknown as BasePart);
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

    let hitVal = (puppetMaster
        ? (puppetMaster.FindFirstChild("Effects") as Folder)
        : effects
    ).FindFirstChild("Hit") as IntValue;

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

        const anim = humanoid.LoadAnimation(
            character.FindFirstChild("Anims")!.FindFirstChild("Air" + hitVal.Value) as Animation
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
            if (effects.FindFirstChild("RisingWind")) {
                // wait until RisingWind is gone
                while (effects.FindFirstChild("RisingWind")) {
                    effects.ChildRemoved.Wait();
                }
            }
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

        let atclone: BoolValue | undefined;
        let jumpclone: IntValue | undefined;
        if (puppetMaster) {
            atclone = attackingBool.Clone() as BoolValue;
            atclone.Parent = (puppetMaster.FindFirstChild("Effects") as Folder);
            jumpclone = speed.Clone() as IntValue;
            jumpclone.Parent = (puppetMaster.FindFirstChild("Effects") as Folder);
        }

        if (!last) {
            let defaultDur = 0.4;
            for (const v of effects.GetChildren()) {
                if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
            }
            debrisAddItem(attackingBool, defaultDur);
            debrisAddItem(speed, defaultDur + 0.15);
            debrisAddItem(jump, defaultDur + 0.15);
            if (puppetMaster && atclone && jumpclone) {
                debrisAddItem(atclone, defaultDur);
                debrisAddItem(jumpclone, defaultDur);
            }
        } else {
            const normalduration = 1;
            const puppetDuration = 3;
            if (!puppetMaster) {
                speed.Value = -600000;
                debrisAddItem(attackingBool, normalduration);
                debrisAddItem(speed, normalduration);
                debrisAddItem(jump, normalduration);
            } else {
                speed.Value = -600000;
                debrisAddItem(attackingBool, puppetDuration);
                debrisAddItem(speed, normalduration);
                debrisAddItem(jump, normalduration);
                if (atclone && jumpclone) {
                    debrisAddItem(atclone, normalduration);
                    debrisAddItem(jumpclone, normalduration);
                }
            }
        }

        let enemy: Model | undefined;
        let enemyroot: BasePart | undefined;
        var attackingConn: RBXScriptConnection;
        let range = effects.FindFirstChild("CES3") ? 8.5 : 5.5;
        let locked = false;

        task.wait(0.15);

        const swingAirS = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
        swingAirS.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(swingAirS, 5);
        const randAir = math.random(10, 12) / 10;
        (swingAirS as unknown as { Pitch: number }).Pitch = randAir;
        (swingAirS as unknown as { Playing: boolean }).Playing = true;

        let hitsomeone = false;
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
                    const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const mag = charRoot.Position.add(charRoot.CFrame.LookVector.mul(range / 2)).sub(vRoot.Position).Magnitude;

                    if (mag <= range && !locked) {
                        locked = true;
                        enemy = vModel;
                        enemyroot = vRoot;
                        hitsomeone = true;

                        const bugForceAir = new Instance("BoolValue");
                        bugForceAir.Name = "ForceAir";
                        bugForceAir.Parent = effects;
                        debrisAddItem(bugForceAir, 0.75);

                        const ku = new Instance("BoolValue");
                        ku.Name = "KnockedUp";
                        ku.Parent = vModel.FindFirstChild("Effects") as Folder;
                        debrisAddItem(ku, 1.5);

                        const NO2 = new Instance("BoolValue");
                        NO2.Name = "NoAir";
                        NO2.Parent = vModel.FindFirstChild("Effects") as Folder;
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

                        // Destroy all non-AirComboVel BodyVelocities on attacker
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

                        let doBleed = !!effects.FindFirstChild("UpgradedBoneGuard");
                        const airPacket = {
                            element: "Tai",
                            typee: "Blunt",
                            damage: 4,
                            stun: 0.8,
                            speed: -7,
                            knockback: undefined as BodyVelocity | undefined,
                            knockbackduration: 0,
                            blockable: true,
                            blockbreak: false,
                            ragdoll: false,
                            behind: behindd,
                            customanim: cust,
                            boosttai: true,
                            speedset: 6,
                            bleed: doBleed,
                        };

                        if (puppetMaster) {
                            const rankToScaleTo = (effects.FindFirstChild("Rank") as IntValue).Value;
                            const scale = 6;
                            airPacket.damage = airPacket.damage + rankToScaleTo / scale;
                        }

                        let vfx = (script as Script).FindFirstChild("HITVFX")!.Clone() as unknown as BasePart;
                        vfx.Parent = Workspace;
                        ;(vfx as unknown as unknown as BasePart).CFrame = charRoot.CFrame.mul(new CFrame(0, 0, -2.5));
                        ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                        ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                        ;(vfx as unknown as unknown as BasePart).Anchored = true;
                        emitVfx(vfx);
                        task.delay(2, () => { if (vfx?.IsDescendantOf(game)) vfx.Destroy(); });

                        damageService.damage(character, vModel, airPacket);
                    }
                }
            }
        });

        return;
    }

    // --- Normal combo ---
    function findNearest(): [Model | undefined, boolean] {
        let noTP = false;
        let lowest = math.huge;
        let nearestPlayer: Model | undefined;
        const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
        for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
            const vModel = v as unknown as Model;
            if (vModel && vModel !== character && vModel.FindFirstChild("HumanoidRootPart")) {
                const vRoot = vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                const distance = charRoot.Position.sub(vRoot.Position).Magnitude;
                if (distance < lowest && distance < 15) {
                    lowest = distance;
                    nearestPlayer = vModel;
                    if (distance < 4) noTP = true;
                }
            }
        }
        return [nearestPlayer, noTP];
    }

    const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

    if (effects.FindFirstChild("LOCK")) {
        const [nearest, noTP] = findNearest();
        if (nearest && !noTP) {
            const nearestRoot = nearest.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
            const ray = new Ray(charRoot.Position, new CFrame(charRoot.Position, nearestRoot.Position).LookVector.mul(35));
            const [hit, position] = Workspace.FindPartOnRay(ray, character);
            if (hit) {
                const p = (game.GetService("ServerStorage") as ServerStorage).FindFirstChild("Assets")!.FindFirstChild("Tele")!.Clone() as unknown as BasePart;
                p.Parent = Workspace;
                p.CFrame = charRoot.CFrame;
                (p.FindFirstChild("Gate") as Sound | undefined)!.Playing = true;
                task.spawn(() => {
                    task.wait(0.1);
                    (p.FindFirstChild("Shunpo") as ParticleEmitter | undefined)!.Enabled = false;
                    task.wait(1);
                    p.Destroy();
                });
                charRoot.CFrame = new CFrame(position);
            }
        }
    }

    const noair = new Instance("BoolValue");
    noair.Name = "NoAir";
    noair.Parent = effects;
    debrisAddItem(noair, 0.55);

    const animTrack = humanoid.LoadAnimation(
        character.FindFirstChild("Anims")!.FindFirstChild("Hit" + hitVal.Value) as Animation
    );
    animTrack.Play();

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

    let atclone: BoolValue | undefined;
    let jumpclone: IntValue | undefined;
    if (puppetMaster) {
        atclone = attackingBool.Clone() as BoolValue;
        atclone.Parent = (puppetMaster.FindFirstChild("Effects") as Folder);
        jumpclone = speed.Clone() as IntValue;
        jumpclone.Parent = (puppetMaster.FindFirstChild("Effects") as Folder);
    }

    if (!last) {
        let defaultDur = 0.4;
        for (const v of effects.GetChildren()) {
            if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
        }
        debrisAddItem(attackingBool, defaultDur);
        debrisAddItem(speed, defaultDur + 0.15);
        debrisAddItem(jump, defaultDur + 0.15);
        if (puppetMaster && atclone && jumpclone) {
            debrisAddItem(atclone, defaultDur);
            debrisAddItem(jumpclone, defaultDur);
        }
    } else {
        const normalduration = 1;
        const puppetDuration = 3;
        if (!puppetMaster) {
            speed.Value = -600000;
            debrisAddItem(attackingBool, normalduration);
            debrisAddItem(speed, normalduration);
            debrisAddItem(jump, normalduration);
        } else {
            speed.Value = -600000;
            debrisAddItem(attackingBool, puppetDuration);
            debrisAddItem(speed, normalduration);
            debrisAddItem(jump, normalduration);
            if (atclone && jumpclone) {
                debrisAddItem(atclone, normalduration);
                debrisAddItem(jumpclone, normalduration);
            }
        }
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

    attackingConn = RunService.Heartbeat.Connect(() => {
        let range = effects.FindFirstChild("CES3") ? 5.7 : 3.25;

        if (effects.FindFirstChild("Stunned")) return;

        const HitChars = attackService.hitBox(character, charRoot.CFrame.mul(new CFrame(0, 0, -3)), range) as unknown as Model[];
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
                let knockOffBack: boolean | undefined;

                if (last) {
                    bvel.Velocity = charRoot.CFrame.LookVector.mul(85);
                    cust = "Fling";
                    knockOffBack = true;
                } else {
                    bvel.Velocity = charRoot.CFrame.LookVector.mul(15);
                }

                if (!last) {
                    const c = bvel.Clone() as BodyVelocity;
                    c.Parent = charRoot;
                    debrisAddItem(c, 0.1);
                }

                let bb = false;
                const gatesEffect = effects.FindFirstChild("Gates") as IntValue | undefined;
                if (gatesEffect) {
                    const gate = gatesEffect.Value;
                    if (gate === 7 && last) bb = true;
                    if (gate === 8) bb = true;
                }

                let doBleed = !!effects.FindFirstChild("UpgradedBoneGuard");

                const packet = {
                    element: "Tai",
                    typee: "Blunt",
                    damage: 4,
                    stun: 0.6,
                    speed: -7,
                    knockback: bvel,
                    knockbackduration: 0.1,
                    blockable: true,
                    blockbreak: bb,
                    ragdoll: false,
                    behind: behindd,
                    customanim: cust,
                    boosttai: true,
                    speedset: 6,
                    stopcarry: knockOffBack,
                    bleed: doBleed,
                };

                if (puppetMaster) {
                    const rankToScaleTo = (effects.FindFirstChild("Rank") as IntValue).Value;
                    const scale = 6;
                    packet.damage = packet.damage + rankToScaleTo / scale;
                }

                let vfx = (script as Script).FindFirstChild("HITVFX")!.Clone() as unknown as BasePart;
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
                        const vEffects = v.FindFirstChild("Effects") as Folder | undefined;
                        if (!vEffects) return;
                        const trueblock = new Instance("BoolValue");
                        trueblock.Name = "TrueBlock";
                        trueblock.Parent = vEffects;
                        debrisAddItem(trueblock, blocktime);
                        let e: RBXScriptConnection;
                        e = vEffects.ChildAdded.Connect((c) => {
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

export function heavy(playerOrCharacter: Player | Model, damageService: DamageService, attackService: AttackService): void {
    let character: Model;
    let puppetMaster: Model | undefined;
    let inAir = false;

    if (playerOrCharacter.IsA("Player")) {
        character = playerOrCharacter.Character!;
        const ownerVal = character.FindFirstChild("Owner") as ObjectValue | undefined;
        if (ownerVal) {
            if (ownerVal.Value !== undefined) {
                puppetMaster = (Players.FindFirstChild(ownerVal.Value as string) as Player | undefined)?.Character ?? undefined;
            } else {
                ownerVal.Destroy();
            }
        }
    } else {
        character = playerOrCharacter as unknown as Model;
        if (character.Name === "PuppetModel") {
            const ownerVal = character.FindFirstChild("Owner") as ObjectValue;
            puppetMaster = (Players.FindFirstChild(ownerVal.Value as string) as Player | undefined)?.Character ?? undefined;
        }
    }

    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;

    // TODO: shared.CanAttack (with {"Carryingg"} exclusion)
    const canAttack = true;
    if (!canAttack) return;

    if (
        humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
        humanoid.GetState() === Enum.HumanoidStateType.Jumping
    ) {
        inAir = true;
    }

    if (puppetMaster) {
        const puppetEffects = puppetMaster.FindFirstChild("Effects") as Folder;
        if (puppetEffects.FindFirstChild("AirCombo")) {
            const airCDVal = new Instance("Folder");
            airCDVal.Name = "AirCombo";
            airCDVal.Parent = effects;
            debrisAddItem(airCDVal, 1.5);

            const forceAirVal = new Instance("Folder");
            forceAirVal.Name = "ForceAir";
            forceAirVal.Parent = effects;
            debrisAddItem(forceAirVal, 1.5);
        }
        const puppetHumanoid = puppetMaster.FindFirstChildOfClass("Humanoid")!;
        if (
            puppetHumanoid.GetState() === Enum.HumanoidStateType.Freefall ||
            puppetHumanoid.GetState() === Enum.HumanoidStateType.Jumping ||
            puppetEffects.FindFirstChild("ForceAir")
        ) {
            inAir = true;
        }
    }

    // --- Air stomp ---
    if (
        (inAir || effects.FindFirstChild("ForceAir")) &&
        !effects.FindFirstChild("AirCombo") &&
        !effects.FindFirstChild("AirCDH") &&
        !effects.FindFirstChild("NoAir") &&
        !effects.FindFirstChild("NoAirM2")
    ) {
        const airCDH = new Instance("Folder");
        airCDH.Name = "AirCDH";
        airCDH.Parent = effects;
        debrisAddItem(airCDH, 3);

        const track = humanoid.LoadAnimation(character.FindFirstChild("Anims")!.FindFirstChild("Blockbreak") as Animation);
        track.Play();

        for (const v of character.GetChildren()) {
            const part = v as unknown as BasePart;
            if (part.IsA("BasePart") && (part.Name.match("Arm")[0] !== undefined || part.Name.match("Leg")[0] !== undefined)) {
                const trail = (game.GetService("ServerStorage") as ServerStorage).FindFirstChild("Assets")!.FindFirstChild("TrailPart")!.Clone() as unknown as BasePart;
                trail.Parent = v;
                const weld = new Instance("Weld");
                weld.Parent = trail;
                weld.Part0 = trail;
                weld.Part1 = part;
                weld.C0 = new CFrame(0, 1, 0);
                task.spawn(() => {
                    task.wait(0.8);
                    (trail.FindFirstChild("Trail") as Trail).Enabled = false;
                    task.wait(1);
                    trail.Destroy();
                });
            }
        }

        const attackingBool = new Instance("BoolValue");
        attackingBool.Name = "Attacking";
        attackingBool.Parent = effects;

        const speed = new Instance("IntValue");
        speed.Name = "Speed";
        speed.Value = -99999;
        speed.Parent = effects;

        const jump = new Instance("IntValue");
        jump.Name = "Jump";
        jump.Value = -9999999;
        jump.Parent = effects;

        const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
        for (const bvChild of charRoot.GetChildren()) {
            if (bvChild.IsA("BodyVelocity")) bvChild.Destroy();
        }

        const bvel = new Instance("BodyVelocity");
        bvel.MaxForce = new Vector3(10000, 10000, 10000);
        bvel.Velocity = new Vector3(0, 5, 0);

        if (puppetMaster) {
            bvel.Parent = puppetMaster.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
        } else {
            bvel.Parent = charRoot;
        }
        debrisAddItem(bvel, 0.7);

        task.wait(0.1);

        const s = (script as Script).FindFirstChild("Sound")!.Clone() as Sound;
        s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        (s as unknown as { Playing: boolean }).Playing = true;
        debrisAddItem(s, 1);

        bvel.Velocity = charRoot.CFrame.LookVector.mul(15).add(new Vector3(0, -90, 0));

        debrisAddItem(speed, 0.9);
        debrisAddItem(jump, 0.9);
        debrisAddItem(attackingBool, 0.9);

        let attackingConnection: RBXScriptConnection;
        const TaggedChars = new Map<Model, boolean>();

        task.spawn(() => {
            task.wait(0.6);
            attackingConnection.Disconnect();
        });

        attackingConnection = RunService.Heartbeat.Connect(() => {
            if (!character.FindFirstChild("HumanoidRootPart")) return;
            if (bvel) {
                bvel.Velocity = charRoot.CFrame.LookVector.mul(20).add(new Vector3(0, -80, 0));
            }

            if (
                humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
                humanoid.GetState() === Enum.HumanoidStateType.Jumping
            ) return;

            bvel.Destroy();
            if (effects.FindFirstChild("Stunned")) return;

            const HitChars = attackService.hitBox(character, charRoot.CFrame.mul(new CFrame(0, -2, -3)), 3.5) as unknown as Model[];
            if (HitChars.size() <= 0) return;

            for (const v of HitChars) {
                if (!TaggedChars.get(v)) {
                    TaggedChars.set(v, true);
                    const vEffects = v.FindFirstChild("Effects") as Folder;
                    const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    let stunn = 1;
                    const behindd = attackService.getBehind(character, v);

                    const knockback = new Instance("BodyVelocity");
                    knockback.MaxForce = new Vector3(100000, 100000, 100000);
                    knockback.Velocity = charRoot.CFrame.LookVector.mul(65);

                    let finalKnockback: BodyVelocity | undefined = knockback;
                    if (vEffects.FindFirstChild("Block")) {
                        finalKnockback = undefined;
                    } else {
                        stunn = 0.5;
                    }

                    const packet = {
                        element: "Tai",
                        typee: "Blunt",
                        damage: 8,
                        stun: stunn,
                        speed: -16,
                        knockback: finalKnockback,
                        knockbackduration: 0.2,
                        blockable: true,
                        blockbreak: true,
                        ragdoll: false,
                        behind: behindd,
                        boosttai: true,
                        speedset: 0,
                        customanim: "Fling",
                        stopcarry: true,
                    };

                    if (puppetMaster) {
                        const rankToScaleTo = ((playerOrCharacter as unknown as Model).FindFirstChild("Effects")!.FindFirstChild("Rank") as IntValue).Value;
                        const scale = 5;
                        packet.damage = packet.damage + rankToScaleTo / scale;
                    }

                    let vfx = (script as Script).FindFirstChild("HITVFX")!.Clone() as unknown as BasePart;
                    vfx.Parent = Workspace;
                    ;(vfx as unknown as unknown as BasePart).CFrame = vRoot.CFrame;
                    ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                    ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                    ;(vfx as unknown as unknown as BasePart).Anchored = true;
                    emitVfx(vfx);
                    task.delay(2, () => { if (vfx?.IsDescendantOf(game as any)) vfx.Destroy(); });

                    damageService.damage(character, v as Model, packet as unknown as DamagePacket);
                }
            }
        });

        return;
    }

    let hitVal = (puppetMaster
        ? (puppetMaster.FindFirstChild("Effects") as Folder)
        : effects
    ).FindFirstChild("Hit") as IntValue;

    const charRoot2 = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

    // --- Air combo heavy ---
    if (
        (inAir || effects.FindFirstChild("ForceAir")) &&
        effects.FindFirstChild("AirCombo") &&
        hitVal.Value !== 0
    ) {
        const val = new Instance("BoolValue");
        val.Name = "AirCombo";
        val.Parent = effects;
        debrisAddItem(val, 1.5);

        const NO = new Instance("BoolValue");
        NO.Name = "NoAir";
        NO.Parent = effects;
        debrisAddItem(NO, 1.5);

        const track = humanoid.LoadAnimation(character.FindFirstChild("Anims")!.FindFirstChild("AirHeavy") as Animation);
        track.Play();

        let last = false;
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

        let atclone: BoolValue | undefined;
        let jumpclone: IntValue | undefined;
        if (puppetMaster) {
            atclone = attackingBool.Clone() as BoolValue;
            atclone.Parent = (puppetMaster.FindFirstChild("Effects") as Folder);
            jumpclone = speed.Clone() as IntValue;
            jumpclone.Parent = (puppetMaster.FindFirstChild("Effects") as Folder);
        }

        if (!last) {
            debrisAddItem(attackingBool, 1);
            debrisAddItem(speed, 1);
            debrisAddItem(jump, 1);
            if (puppetMaster && atclone && jumpclone) {
                debrisAddItem(atclone, 1);
                debrisAddItem(jumpclone, 1);
            }
        } else {
            const normalduration = 1;
            const puppetDuration = 3;
            if (!puppetMaster) {
                speed.Value = -600000;
                debrisAddItem(attackingBool, normalduration);
                debrisAddItem(speed, normalduration);
                debrisAddItem(jump, normalduration);
            } else {
                speed.Value = -600000;
                debrisAddItem(attackingBool, puppetDuration);
                debrisAddItem(speed, normalduration);
                debrisAddItem(jump, normalduration);
                if (atclone && jumpclone) {
                    debrisAddItem(atclone, normalduration);
                    debrisAddItem(jumpclone, normalduration);
                }
            }
        }

        var attackingConn: RBXScriptConnection;
        let range = 6.5;
        let locked = false;
        let hitsomeone = false;

        task.wait(0.15);

        const sHeavy = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
        sHeavy.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(sHeavy, 5);
        const randH = math.random(10, 12) / 10;
        (sHeavy as unknown as { Pitch: number }).Pitch = randH;
        (sHeavy as unknown as { Playing: boolean }).Playing = true;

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
                    const mag = charRoot2.Position.add(charRoot2.CFrame.LookVector.mul(range / 2)).sub(vRoot.Position).Magnitude;

                    if (mag <= range && !locked) {
                        locked = true;
                        hitsomeone = true;

                        const behindd = attackService.getBehind(character, vModel);
                        const cust = last ? "Fling" : undefined;

                        for (const bvChild of vRoot.GetChildren()) {
                            if (bvChild.IsA("BodyVelocity")) bvChild.Destroy();
                        }

                        const bvel = new Instance("BodyVelocity");
                        bvel.MaxForce = new Vector3(100000, 100000, 100000);
                        bvel.Velocity = charRoot2.CFrame.LookVector.mul(90).add(new Vector3(0, -90, 0));

                        // Ground impact effect
                        task.spawn(() => {
                            let ef: RBXScriptConnection;
                            ef = RunService.Heartbeat.Connect(() => {
                                if (bvel && vModel.FindFirstChild("HumanoidRootPart")) {
                                    bvel.Destroy();
                                    const ignore = [Workspace.FindFirstChild("Alive"), Workspace.FindFirstChild("Projectiles")] as Instance[];
                                    const ray = new Ray(vRoot.Position, vRoot.CFrame.UpVector.mul(-5));
                                    const [hitPart] = Workspace.FindPartOnRayWithIgnoreList(ray, ignore);
                                    if (!hitPart) return;
                                    ef.Disconnect();
                                    task.wait(0.15);
                                    if (hitPart.Name !== "Water") {
                                        const em = (game.GetService("ServerStorage") as ServerStorage).FindFirstChild("Assets")!.FindFirstChild("Boom")!.Clone() as ParticleEmitter;
                                        em.Parent = vRoot;
                                        em.Color = new ColorSequence(hitPart.Color);
                                        em.Emit(5);
                                        debrisAddItem(em, 3);
                                        const explodeS = (script as Script).FindFirstChild("Explode")!.Clone() as Sound;
                                        explodeS.Parent = vModel.FindFirstChild("Head") as unknown as BasePart;
                                        (explodeS as unknown as { Playing: boolean }).Playing = true;
                                        debrisAddItem(explodeS, 3);
                                        task.spawn(() => {
                                            for (let i = 1; i <= 5; i++) {
                                                const debree = (game.GetService("ServerStorage") as ServerStorage).FindFirstChild("Assets")!.FindFirstChild("Debree")!.Clone() as unknown as BasePart;
                                                debree.Parent = Workspace;
                                                debree.CFrame = vRoot.CFrame.mul(new CFrame(0, 2, 0));
                                                debree.Material = hitPart.Material;
                                                debree.BrickColor = hitPart.BrickColor;
                                                debree.Velocity = new Vector3(math.random(-15, 15), 60, math.random(-15, 15));
                                                debree.RotVelocity = new Vector3(math.random(-5, 5), math.random(-5, 5), math.random(-5, 5));
                                                debrisAddItem(debree, 4);
                                            }
                                        });
                                    } else {
                                        const em = (game.GetService("ServerStorage") as ServerStorage).FindFirstChild("Assets")!.FindFirstChild("Water")!.Clone() as ParticleEmitter;
                                        em.Parent = vRoot;
                                        em.Emit(8);
                                        debrisAddItem(em, 3);
                                        const splashS = (script as Script).FindFirstChild("Splash")!.Clone() as Sound;
                                        splashS.Parent = vModel.FindFirstChild("Head") as unknown as BasePart;
                                        (splashS as unknown as { Playing: boolean }).Playing = true;
                                        debrisAddItem(splashS, 3);
                                    }
                                } else {
                                    ef.Disconnect();
                                }
                            });
                        });

                        const packet = {
                            element: "Tai",
                            typee: "Blunt",
                            damage: 6,
                            stun: 0.8,
                            speed: -7,
                            knockback: bvel,
                            knockbackduration: 0.5,
                            blockable: true,
                            blockbreak: true,
                            ragdoll: false,
                            behind: behindd,
                            customanim: cust,
                            customsound: "Strong" as unknown as Sound,
                            boosttai: true,
                            speedset: 6,
                        };

                        if (puppetMaster) {
                            const rankToScaleTo = ((playerOrCharacter as unknown as Model).FindFirstChild("Effects")!.FindFirstChild("Rank") as IntValue).Value;
                            const scale = 5;
                            packet.damage = packet.damage + rankToScaleTo / scale;
                        }

                        let vfx = (script as Script).FindFirstChild("HITVFX")!.Clone() as unknown as BasePart;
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

    // Floor check for puppets/NPCs
    if (
        humanoid.FloorMaterial === Enum.Material.Air &&
        !Players.GetPlayerFromCharacter(character.Parent as unknown as Model) &&
        !character.FindFirstChild("Owner")
    ) {
        return;
    }

    const heavyAnimTrack = humanoid.LoadAnimation(
        character.FindFirstChild("Anims")!.FindFirstChild("Heavy" + hitVal.Value) as Animation
    );
    heavyAnimTrack.Play();

    let last = false;
    if (hitVal.Value < 4) {
        hitVal.Value = hitVal.Value + 1;
    } else {
        hitVal.Value = 0;
        last = true;
    }

    const lastHit = hitVal.Value;
    task.spawn(() => {
        task.wait(1.35);
        if (hitVal.Value === lastHit) hitVal.Value = 0;
    });

    const attackingBool = new Instance("BoolValue");
    attackingBool.Name = "Attacking";
    attackingBool.Parent = effects;

    const speed = new Instance("IntValue");
    speed.Name = "Speed";
    speed.Value = -10;
    speed.Parent = effects;

    const jump = new Instance("IntValue");
    jump.Name = "Jump";
    jump.Value = -9999999;
    jump.Parent = effects;

    let atclone: BoolValue | undefined;
    let jumpclone: IntValue | undefined;
    if (puppetMaster) {
        atclone = attackingBool.Clone() as BoolValue;
        atclone.Parent = (puppetMaster.FindFirstChild("Effects") as Folder);
        jumpclone = speed.Clone() as IntValue;
        jumpclone.Parent = (puppetMaster.FindFirstChild("Effects") as Folder);
    }

    if (last) {
        const fuckOff = new Instance("BoolValue");
        fuckOff.Name = "NoAirM2";
        fuckOff.Parent = effects;
        debrisAddItem(fuckOff, 1.8);
    }

    if (!last) {
        let defaultDur = 0.6;
        for (const v of effects.GetChildren()) {
            if (v.Name === "ComboBoost") defaultDur -= (v as NumberValue).Value;
        }
        debrisAddItem(attackingBool, defaultDur);
        debrisAddItem(speed, defaultDur + 0.15);
        debrisAddItem(jump, defaultDur + 0.15);
        if (puppetMaster && atclone && jumpclone) {
            debrisAddItem(atclone, defaultDur);
            debrisAddItem(jumpclone, defaultDur);
        }
    } else {
        const normalduration = 0.6;
        const puppetDuration = 0.8;
        if (!puppetMaster) {
            speed.Value = -600000;
            debrisAddItem(attackingBool, normalduration);
            debrisAddItem(speed, normalduration);
            debrisAddItem(jump, normalduration);
        } else {
            speed.Value = -600000;
            debrisAddItem(attackingBool, puppetDuration);
            debrisAddItem(speed, normalduration);
            debrisAddItem(jump, normalduration);
            if (atclone && jumpclone) {
                debrisAddItem(atclone, normalduration);
                debrisAddItem(jumpclone, normalduration);
            }
        }
    }

    if (last) {
        task.wait(0.2);
    } else {
        task.wait(0.3);
    }

    if (effects.FindFirstChild("Stunned")) return;

    const sHeavy = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
    sHeavy.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
    debrisAddItem(sHeavy, 5);
    const randH = math.random(8, 10) / 10;
    (sHeavy as unknown as { Pitch: number }).Pitch = randH;
    (sHeavy as unknown as { Playing: boolean }).Playing = true;

    let attacking: RBXScriptConnection;
    const TaggedChars2 = new Map<Model, boolean>();

    task.spawn(() => {
        task.wait(0.2);
        attackingConn.Disconnect();
    });

    attackingConn = RunService.Heartbeat.Connect(() => {
        if (effects.FindFirstChild("Stunned")) return;

        const HitChars = attackService.hitBox(character, charRoot2.CFrame.mul(new CFrame(0, 0, -3)), 3.25) as unknown as Model[];
        if (HitChars.size() <= 0) return;

        for (const v of HitChars) {
            if (!TaggedChars2.get(v)) {
                TaggedChars2.set(v, true);
                const vEffects = v.FindFirstChild("Effects") as Folder;
                const behindd = attackService.getBehind(character, v);

                const bvel = new Instance("BodyVelocity");
                bvel.MaxForce = new Vector3(100000, 0, 100000);

                let cust: string | undefined;
                let timeed = 0.1;
                let stunnedd = 0.65;
                let animspeedd = 1;

                if (last) {
                    if (!vEffects.FindFirstChild("Block") || behindd) {
                        bvel.MaxForce = new Vector3(100000, 100000, 100000);
                        bvel.Velocity = charRoot2.CFrame.LookVector.mul(20).add(new Vector3(0, 15, 0));
                        timeed = 1;
                        stunnedd = 1.4;
                        cust = "Fling";
                        animspeedd = 0.25;

                        const ku = new Instance("BoolValue");
                        ku.Name = "KnockedUp";
                        ku.Parent = vEffects;
                        debrisAddItem(ku, 1.8);
                    }
                } else {
                    bvel.Velocity = charRoot2.CFrame.LookVector.mul(15);
                }

                if (!last) {
                    const c = bvel.Clone() as BodyVelocity;
                    c.Parent = charRoot2;
                    debrisAddItem(c, 0.1);
                }

                const packet = {
                    element: "Tai",
                    typee: "Blunt",
                    damage: 7,
                    stun: stunnedd,
                    speed: -12,
                    knockback: bvel,
                    knockbackduration: timeed,
                    blockable: true,
                    blockbreak: false,
                    ragdoll: false,
                    behind: behindd,
                    customanim: cust,
                    boosttai: true,
                    speedset: 4,
                    animspeed: animspeedd,
                };

                if (last) {
                    game.GetService("ReplicatedStorage").FindFirstChild("neweffects")!.FindFirstChild("remote")!
                        .FindFirstChildOfClass("RemoteEvent")?.FireAllClients("finalm2", [character] as any);
                }

                if (puppetMaster) {
                    const rankToScaleTo = ((playerOrCharacter as unknown as Model).FindFirstChild("Effects")!.FindFirstChild("Rank") as IntValue).Value;
                    const scale = 5;
                    packet.damage = packet.damage + rankToScaleTo / scale;
                }

                let vfx = (script as Script).FindFirstChild("HITVFX")!.Clone() as unknown as BasePart;
                const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                vfx.Parent = Workspace;
                ;(vfx as unknown as unknown as BasePart).CFrame = vRoot.CFrame;
                ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                ;(vfx as unknown as unknown as BasePart).Anchored = true;
                emitVfx(vfx);
                task.delay(2, () => { if (vfx?.IsDescendantOf(game)) vfx.Destroy(); });

                damageService.damage(character, v as Model, packet as unknown as DamagePacket);

                if (!last) {
                    task.spawn(() => {
                        task.wait(0.2);
                        const vEff = v.FindFirstChild("Effects") as Folder | undefined;
                        if (!vEff) return;
                        const trueblock = new Instance("BoolValue");
                        trueblock.Name = "TrueBlock";
                        trueblock.Parent = vEff;
                        debrisAddItem(trueblock, 0.25);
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
