import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import {
    debrisAddItem,
    getCharacter,
} from "server/combat/CombatUtil";

// -- Strong Fist Light ---------------------------------------------------------
export function light(
    playerOrCharacter: Player | Model,
    damageService: DamageService,
    attackService: AttackService,
): void {
    const character = getCharacter(playerOrCharacter);
    let puppetMaster: Model | undefined;

    if ((playerOrCharacter as Player).IsA("Player")) {
        const owner = character.FindFirstChild("Owner") as (ObjectValue | undefined);
        if (owner) {
            if (owner.Value !== undefined) {
                puppetMaster = (Players as Players)
                    .FindFirstChild((owner.Value as Player).Name)
                    ?.FindFirstChildOfClass("Model") as unknown as Model;
            } else {
                owner.Destroy();
            }
        }
    } else {
        if (character.Name === "PuppetModel") {
            puppetMaster = (Players as Players)
                .FindFirstChild((character.FindFirstChild("Owner") as StringValue).Value)
                ?.FindFirstChildOfClass("Model") as unknown as Model;
        }
    }

    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;
    const hrp = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    const anims = character.FindFirstChild("Anims") as Folder;

    // TODO: shared.CanAttack
    const canAttack = true;
    if (!canAttack) return;

    let inAir = false;
    if (
        (!puppetMaster &&
            (humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
                humanoid.GetState() === Enum.HumanoidStateType.Jumping)) ||
        effects.FindFirstChild("ForceAir")
    ) {
        inAir = true;
    }

    if (puppetMaster) {
        const pmEffects = puppetMaster.FindFirstChild("Effects") as Folder;
        if (pmEffects.FindFirstChild("AirCombo")) {
            const airComboVal = new Instance("Folder");
            airComboVal.Name = "AirCombo";
            airComboVal.Parent = effects;
            debrisAddItem(airComboVal, 1.5);

            const forceAirVal = new Instance("Folder");
            forceAirVal.Name = "ForceAir";
            forceAirVal.Parent = effects;
            debrisAddItem(forceAirVal, 1.5);
        }
        const pmHum = puppetMaster.FindFirstChildOfClass("Humanoid")!;
        if (
            pmHum.GetState() === Enum.HumanoidStateType.Freefall ||
            pmHum.GetState() === Enum.HumanoidStateType.Jumping ||
            pmEffects.FindFirstChild("ForceAir")
        ) {
            inAir = true;
        }
    }

    // -- Air counter ----------------------------------------------------------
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

        humanoid.LoadAnimation(anims.FindFirstChild("Aircounter") as Animation).Play();

        const bvel = new Instance("BodyVelocity");
        bvel.MaxForce = new Vector3(10000, 10000, 10000);
        bvel.Velocity = new Vector3(0, 0, 0);
        bvel.Parent = hrp;
        debrisAddItem(bvel, 0.3);

        const attackingVal = new Instance("BoolValue");
        attackingVal.Name = "Attacking";
        attackingVal.Parent = effects;
        debrisAddItem(attackingVal, 0.8);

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
                const puppetChar = puppetMaster;
                if (v.FindFirstChild("Humanoid") && v !== character && v !== puppetChar && v.FindFirstChild("HumanoidRootPart")) {
                    const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const vHum = v.FindFirstChildOfClass("Humanoid")!;
                    const mag = vRoot.Position.sub(hrp.Position).Magnitude;

                    if (
                        mag < 18 &&
                        !hitted &&
                        (vHum.GetState() === Enum.HumanoidStateType.Freefall ||
                            vHum.GetState() === Enum.HumanoidStateType.Jumping)
                    ) {
                        const vEffects = v.FindFirstChild("Effects") as Folder;
                        if (vEffects.FindFirstChild("KnockedUp")) return;
                        if (vRoot.Position.Y < hrp.Position.Y) return;

                        hitted = true;

                        const ray = new Ray(
                            hrp.Position,
                            new CFrame(hrp.Position, vRoot.Position).LookVector.mul(25),
                        );
                        const [hitPart, position] = Workspace.FindPartOnRay(ray, character);
                        if (!hitPart) return;

                        const ifram = new Instance("BoolValue");
                        ifram.Name = "SuperArmor";
                        ifram.Parent = character.FindFirstChild("Effects") as Folder;
                        debrisAddItem(ifram, 0.1);

                        const tweenInfo = new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);
                        hrp.Anchored = true;

                        let tweenPart = puppetMaster
                            ? (puppetMaster.FindFirstChild("HumanoidRootPart") as unknown as BasePart)
                            : hrp;
                        const tween = TweenService.Create(tweenPart as any, tweenInfo as unknown as TweenInfo, { CFrame: new CFrame(position as any) });
                        tween.Play();
                        tween.Completed.Connect(() => {
                            hrp.Anchored = false;
                        });

                        const knockBvel = new Instance("BodyVelocity");
                        knockBvel.MaxForce = new Vector3(100000, 100000, 100000);
                        knockBvel.Velocity = new CFrame(hrp.Position, vRoot.Position).LookVector.mul(50);

                        let stunn = 1;
                        if (!puppetMaster && vEffects.FindFirstChild("KnockedUp")) stunn = 0;

                        const packet: Record<string, unknown> = {
                            element: "Tai",
                            typee: "Blunt",
                            damage: 5,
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

                        if (puppetMaster) {
                            const rankToScaleTo = (
                                (playerOrCharacter as unknown as Model).FindFirstChild("Effects") as Folder
                            ).FindFirstChild("Rank") as IntValue;
                            const scale = 6;
                            const dmgAdd = rankToScaleTo.Value / scale;
                            packet.damage = (packet.damage as number) + dmgAdd;
                        }

                        damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    let hit = effects.FindFirstChild("Hit") as IntValue;
    if (puppetMaster) {
        hit = (puppetMaster.FindFirstChild("Effects") as Folder).FindFirstChild("Hit") as IntValue;
    }

    // -- Air combo -------------------------------------------------------------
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
            anims.FindFirstChild("StrongAir" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
        );
        anim.Play();

        let last = false;
        const first = (effects.FindFirstChild("Hit") as IntValue).Value === 0;

        if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
            (effects.FindFirstChild("Hit") as IntValue).Value += 1;
        } else {
            (effects.FindFirstChild("Hit") as IntValue).Value = 0;
            last = true;
        }

        const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value;
        task.spawn(() => {
            task.wait(1.5);
            if (effects.FindFirstChild("RisingWind")) {
                // wait until RisingWind is removed
                while (effects.FindFirstChild("RisingWind")) {
                    effects.ChildRemoved.Wait();
                }
            }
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

        const normalduration = 1;
        const puppetDuration = 3;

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
            if (!puppetMaster) {
                debrisAddItem(attackingInst, normalduration);
                debrisAddItem(speedVal, normalduration);
                debrisAddItem(jumpVal, normalduration);
            } else {
                debrisAddItem(attackingInst, puppetDuration);
                debrisAddItem(speedVal, normalduration);
                debrisAddItem(jumpVal, normalduration);
            }
        }

        let enemy: Model | undefined;
        let enemyroot: BasePart | undefined;
        var airAttackingConn: RBXScriptConnection;
        let range = 5.5;
        let locked = false;

        task.wait(0.15);

        const s = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
        s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(s, 5);
        s.PlaybackSpeed = math.random(10, 12) / 10;
        s.Playing = true;

        let hitsomeone = false;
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
                if (v.FindFirstChild("Humanoid") && v !== character && v.FindFirstChild("HumanoidRootPart")) {
                    const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const mag = hrp.Position
                        .add(hrp.CFrame.LookVector.mul(range / 2))
                        .sub(vRoot.Position).Magnitude;

                    if (mag <= range && !locked) {
                        const vEffects = v.FindFirstChild("Effects") as Folder;
                        if (!vEffects.FindFirstChild("KnockedUp")) return;

                        locked = true;
                        enemy = v as unknown as Model;
                        enemyroot = vRoot;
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

                        const behindd = attackService.getBehind(character, v as unknown as Model);
                        const cust = last ? "Fling" : undefined;

                        task.spawn(() => {
                            if (!first) return;
                            (enemy!.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame =
                                hrp.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
                            task.wait(0.1);
                            if (!last) {
                                (enemy!.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame =
                                    hrp.CFrame.mul(new CFrame(0, 0, -4)).mul(CFrame.Angles(0, math.pi, 0));
                            }
                        });

                        for (const bv of hrp.GetChildren()) {
                            if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
                        }
                        for (const bv of enemyroot!.GetChildren()) {
                            if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
                        }

                        // AirComboVel for attacker
                        let bv1: any = hrp.FindFirstChild("AirComboVel") as
                            | (BodyVelocity & { Time: IntValue; Script: Script })
                            | undefined;
                        if (!bv1) {
                            const cloned = (script as Script).FindFirstChild("AirComboVel")!.Clone() as BodyVelocity & {
                                Time: IntValue;
                                Script: Script;
                            };
                            cloned.Time.Value = 0.8;
                            cloned.Script.Disabled = false;
                            cloned.Parent = hrp;
                            bv1 = cloned;
                        } else {
                            (bv1 as any).Time.Value = 0.8;
                        }

                        // AirComboVel for enemy
                        let bv2: any = enemyroot!.FindFirstChild("AirComboVel") as
                            | (BodyVelocity & { Time: IntValue; Script: Script })
                            | undefined;
                        if (!bv2) {
                            const cloned = (script as Script).FindFirstChild("AirComboVel")!.Clone() as BodyVelocity & {
                                Time: IntValue;
                                Script: Script;
                            };
                            cloned.Time.Value = 0.8;
                            cloned.Script.Disabled = false;
                            cloned.Parent = enemyroot;
                            if (last) {
                                const check = new CFrame(hrp.Position, enemyroot!.Position).LookVector.mul(15);
                                debrisAddItem(cloned, 0.1);
                                cloned.Velocity = check.mul(5) as unknown as Vector3;
                            }
                            bv2 = cloned;
                        } else {
                            (bv2 as any).Time.Value = 0.8;
                        }

                        const check = new CFrame(hrp.Position, enemyroot!.Position).LookVector.mul(15);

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

                        const packet: Record<string, unknown> = {
                            element: "Tai",
                            typee: "Blunt",
                            damage: 5,
                            stun: 0.8,
                            speed: -7,
                            knockback: undefined as unknown as BodyVelocity,
                            knockbackduration: 0,
                            blockable: true,
                            blockbreak: false,
                            ragdoll: false,
                            behind: behindd,
                            customanim: cust,
                            boosttai: true,
                            speedset: 6,
                        };

                        if (puppetMaster) {
                            const rankToScaleTo = (
                                (playerOrCharacter as unknown as Model).FindFirstChild("Effects") as Folder
                            ).FindFirstChild("Rank") as IntValue;
                            const scale = 6;
                            const dmgAdd = rankToScaleTo.Value / scale;
                            packet.damage = (packet.damage as number) + dmgAdd;
                        }

                        damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    // -- Normal ground combo ---------------------------------------------------

    // LOCK teleport to nearest
    const FindNearest = (position: Vector3): [Model | undefined, boolean] => {
        let noTP = false;
        let lowest = math.huge;
        let NearestPlayer: Model | undefined;
        for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
            if (v && v !== character && v.FindFirstChild("HumanoidRootPart")) {
                const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                const distance = hrp.Position.sub(vRoot.Position).Magnitude;
                if (distance < lowest && distance < 15) {
                    lowest = distance;
                    NearestPlayer = v as unknown as Model;
                    if (distance < 4) noTP = true;
                }
            }
        }
        return [NearestPlayer, noTP];
    };

    if (effects.FindFirstChild("LOCK")) {
        const [nearest, noTP] = FindNearest(hrp.Position);
        if (nearest && !noTP) {
            const nearestRoot = nearest.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
            const ray = new Ray(
                hrp.Position,
                new CFrame(hrp.Position, nearestRoot.Position).LookVector.mul(35),
            );
            const [hitPart, position] = Workspace.FindPartOnRay(ray, character);
            if (hitPart) {
                const p = (game.GetService("ServerStorage") as ServerStorage & { Assets: Folder })
                    .FindFirstChild("Assets")!
                    .FindFirstChild("Tele")!
                    .Clone() as unknown as BasePart & { Gate: Sound; Shunpo: ParticleEmitter };
                p.Parent = Workspace;
                p.CFrame = hrp.CFrame;
                p.Gate.Playing = true;
                task.spawn(() => {
                    task.wait(0.1);
                    p.Shunpo.Enabled = false;
                    task.wait(1);
                    p.Destroy();
                });
                hrp.CFrame = new CFrame(position);
            }
        }
    }

    const noair = new Instance("BoolValue");
    noair.Name = "NoAir";
    noair.Parent = effects;
    debrisAddItem(noair, 0.55);

    const comboAnim = humanoid.LoadAnimation(
        anims.FindFirstChild("StrongFist" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
    );
    comboAnim.Play();

    let last = false;

    if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
        (effects.FindFirstChild("Hit") as IntValue).Value += 1;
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

    const normalduration = 1;
    const puppetDuration = 3;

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
        if (!puppetMaster) {
            debrisAddItem(attackingInst, normalduration);
            debrisAddItem(speedVal, normalduration);
            debrisAddItem(jumpVal, normalduration);
        } else {
            debrisAddItem(attackingInst, puppetDuration);
            debrisAddItem(speedVal, normalduration);
            debrisAddItem(jumpVal, normalduration);
        }
    }

    task.wait(0.2);

    if (effects.FindFirstChild("Stunned")) return;

    const swingSound = (script as Script).FindFirstChild("Swing")!.Clone() as Sound;
    swingSound.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
    debrisAddItem(swingSound, 5);
    swingSound.PlaybackSpeed = math.random(10, 12) / 10;
    swingSound.Playing = true;

    let groundAttackingConn: RBXScriptConnection;
    const TaggedChars = new Map<Model, boolean>();

    task.spawn(() => {
        task.wait(0.2);
        groundAttackingConn.Disconnect();
    });

    groundAttackingConn = RunService.Heartbeat.Connect(() => {
        if (effects.FindFirstChild("Stunned")) return;

        const HitChars = attackService.hitBox(
            character,
            hrp.CFrame.mul(new CFrame(0, 0, -3)),
            3.25,
        );
        if (HitChars.size() <= 0) return;

        for (const v of HitChars) {
            if (!TaggedChars.get(v)) {
                TaggedChars.set(v, true);

                const behindd = attackService.getBehind(character, v);

                const bvel = new Instance("BodyVelocity");
                bvel.MaxForce = new Vector3(100000, 0, 100000);

                let cust: string | undefined;
                let knockOffBack: boolean | undefined;

                if (last) {
                    bvel.Velocity = hrp.CFrame.LookVector.mul(135);
                    cust = "Fling";
                    knockOffBack = true;
                } else {
                    bvel.Velocity = hrp.CFrame.LookVector.mul(15);
                }

                if (!last) {
                    const c = bvel.Clone() as BodyVelocity;
                    c.Parent = hrp;
                    debrisAddItem(c, 0.1);
                }

                let bonebreak = false;
                let bb = false;

                if (effects.FindFirstChild("Gates")) {
                    const gate = (effects.FindFirstChild("Gates") as IntValue).Value;
                    if (gate === 7 && last) bb = true;
                    if (gate === 8) bb = true;
                }

                const x = math.random(1, 3);
                if ((effects.FindFirstChild("Hit") as IntValue).Value === 4 && x === 1) {
                    bonebreak = true;
                    bb = true;
                } else {
                    bonebreak = false;
                    bb = false;
                }

                const packet: Record<string, unknown> = {
                    element: "Tai",
                    typee: "Blunt",
                    damage: 5,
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
                    bonebreak: bonebreak,
                };

                if (puppetMaster) {
                    const rankToScaleTo = (
                        (playerOrCharacter as unknown as Model).FindFirstChild("Effects") as Folder
                    ).FindFirstChild("Rank") as IntValue;
                    const scale = 6;
                    const dmgAdd = rankToScaleTo.Value / scale;
                    packet.damage = (packet.damage as number) + dmgAdd;
                }

                damageService.damage(character, v as Model, packet as unknown as DamagePacket);

                // TrueBlock window after non-final hit
                if (!last) {
                    let blocktime = 0.2;
                    if (effects.FindFirstChild("UchihaReflex")) blocktime = 0.4;

                    task.spawn(() => {
                        task.wait(0.2);
                        if (!v.FindFirstChild("Effects")) return;
                        const vEffects = v.FindFirstChild("Effects") as Folder;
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

// -- Strong Fist Block ---------------------------------------------------------
export function block(
    playerOrCharacter: Player | Model,
    state: boolean,
): void {
    const character = getCharacter(playerOrCharacter);
    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;
    const blocking = effects.FindFirstChild("Block");

    if (state === true && !blocking) {
        // TODO: shared.CanAttack
        const canAttack = true;
        if (!canAttack && !effects.FindFirstChild("TrueBlock") && !effects.FindFirstChild("CanBlock")) return;
        if (effects.FindFirstChild("KnockedUp")) return;

        if (!character.FindFirstChild("Susanoo") && !character.FindFirstChild("ItachiSusanoo")) {
            const anim = humanoid.LoadAnimation(
                (character.FindFirstChild("Anims") as Folder).FindFirstChild("Block") as Animation,
            );
            (anim as AnimationTrack & { Name: string }).Name = "Block";
            anim.Play();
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

        const ribcage = character.FindFirstChild("Ribcage");
        const itachiSusanoo = character.FindFirstChild("ItachiSusanoo");
        const rightSand = character.FindFirstChild("RightSand");

        if (ribcage) {
            const ribAnim = (ribcage as unknown as Model & { AnimationController: AnimationController & { Animator: Animator } })
                .AnimationController.Animator.LoadAnimation(
                    (character.FindFirstChild("Anims") as Folder).FindFirstChild("RibBlock") as Animation,
                );
            (ribAnim as AnimationTrack & { Name: string }).Name = "Block";
            ribAnim.Play();
            const boost = new Instance("NumberValue");
            boost.Name = "DefenseBoost";
            boost.Parent = effects;
            boost.Value = 0.7;
            const b4 = new Instance("Folder");
            b4.Name = "Block";
            b4.Parent = boost;
        } else if (itachiSusanoo) {
            const boost = new Instance("NumberValue");
            boost.Name = "DefenseBoost";
            boost.Parent = effects;
            boost.Value = 0;
            const b4 = new Instance("Folder");
            b4.Name = "Block";
            b4.Parent = boost;
            const susAnim = (itachiSusanoo as unknown as Model & { Humanoid: Humanoid })
                .Humanoid.LoadAnimation(
                    (character.FindFirstChild("Anims") as Folder).FindFirstChild("ItachiSusanooBlock") as Animation,
                );
            (susAnim as AnimationTrack & { Name: string }).Name = "Block";
            susAnim.Play();
        }

        if (rightSand) {
            const boost = new Instance("NumberValue");
            boost.Name = "DefenseBoost";
            boost.Parent = effects;
            boost.Value = 0.8;
            const b4 = new Instance("Folder");
            b4.Name = "Block";
            b4.Parent = boost;
            const sandAnim = (rightSand as unknown as Model & { AnimationController: AnimationController })
                .AnimationController.LoadAnimation(
                    (character.FindFirstChild("Anims") as Folder).FindFirstChild("SandHandsBlock") as Animation,
                );
            (sandAnim as AnimationTrack & { Name: string }).Name = "Block";
            sandAnim.Play();
        }

    } else if (state === false) {
        if (!blocking) return;

        for (const v of humanoid.GetPlayingAnimationTracks()) {
            if ((v as AnimationTrack & { Name: string }).Name === "Block") v.Stop();
        }

        for (const v of effects.GetChildren()) {
            if (v.FindFirstChild("Block")) v.Destroy();
        }

        const ribcage = character.FindFirstChild("Ribcage");
        if (ribcage) {
            for (const v of (ribcage as unknown as Model & { AnimationController: AnimationController & { Animator: Animator } })
                .AnimationController.Animator.GetPlayingAnimationTracks()) {
                if ((v as AnimationTrack & { Name: string }).Name === "Block") v.Stop();
            }
        }

        const itachiSusanoo = character.FindFirstChild("ItachiSusanoo");
        if (itachiSusanoo) {
            for (const v of (itachiSusanoo as unknown as Model & { Humanoid: Humanoid }).Humanoid.GetPlayingAnimationTracks()) {
                if ((v as AnimationTrack & { Name: string }).Name === "Block") v.Stop();
            }
        }

        const rightSand = character.FindFirstChild("RightSand");
        if (rightSand) {
            for (const v of (rightSand as unknown as Model & { AnimationController: AnimationController })
                .AnimationController.GetPlayingAnimationTracks()) {
                if ((v as AnimationTrack & { Name: string }).Name === "Block") v.Stop();
            }
        }
    }
}
