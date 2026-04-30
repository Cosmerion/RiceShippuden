import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import { ParryService } from "server/services/ParryService";
import {
    debrisAddItem,
    getCharacter,
} from "server/combat/CombatUtil";
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------


// ---------------------------------------------------------------------------
// parry
//   Parry.Parry(Attacker, Victim) from Garian/Parry/init.luau
//   Attacker = the character that got parried (receives the stun)
//   Victim   = the character who performed the parry (fires the counter)
// ---------------------------------------------------------------------------

export function parry(
    player: Player,
    damageService: DamageService,
    attackService: AttackService,
    parryService: ParryService,
): void {
    // parry is invoked internally by light() via parryService.
    // Expose it as a standalone export so the combat router can wire it up.
    // The actual per-hit parry resolution is done inside light() using
    // parryService.Parry(character, victim).
}

// ---------------------------------------------------------------------------
// Internal parry resolution (mirrors Garian/Parry/init.luau)
// Called from light() when a target has CanParry set.
// ---------------------------------------------------------------------------

function resolveParry(
    attacker: Model,
    victim: Model,
    damageService: DamageService,
): void {
    warn(attacker.Name + " Has parried " + victim.Name);

    // Play victim animation
    // TODO: move Victim animation asset to ReplicatedStorage
    const hum2 = victim.FindFirstChildOfClass("Humanoid");
    if (hum2) {
        // anim2 = script:FindFirstChild("Victim") � asset moved to RS
        // const anim2Track = hum2.LoadAnimation(...);
        // anim2Track.Looped = false; anim2Track.Play();
    }

    // Play parry sound on attacker's HRP
    const sfx = new Instance("Sound");
    sfx.SoundId = "rbxassetid://7850131259";
    sfx.Parent = attacker.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    sfx.Play();
    sfx.Ended.Connect(() => sfx.Destroy());

    // Spawn VFX on victim's arm
    // TODO: move Parry VFX part to ReplicatedStorage
    // const fx = (ReplicatedStorage.FindFirstChild("GarianParryFX") as Part).Clone();
    // const arm = victim.FindFirstChild("Right Arm") ?? victim.FindFirstChild("RightArm");
    // if (arm) {
    //     fx.Parent = arm;
    //     fx.Anchored = false;
    //     fx.CanCollide = false;
    //     fx.CFrame = (arm as unknown as BasePart).CFrame;
    //     const weld = new Instance("Weld");
    //     weld.Part0 = arm as unknown as BasePart;
    //     weld.Part1 = fx as unknown as BasePart;
    //     weld.C0 = new CFrame(0, 0, 0);
    //     weld.C1 = new CFrame(0, 0, 0);
    //     weld.Parent = fx;
    //     task.spawn(() => {
    //         for (const v2 of (fx as Instance).GetDescendants()) {
    //             if (v2.IsA("ParticleEmitter")) {
    //                 const emc = (v2.GetAttribute("EmitCount") as number) ?? 1;
    //                 v2.Emit(emc);
    //             }
    //         }
    //     });
    //     debrisAddItem(fx, 5);
    // }

    // Spawn hitbox in front of victim
    // TODO: move HB part to ReplicatedStorage
    // const hb = (ReplicatedStorage.FindFirstChild("GarianParryHB") as Part).Clone();
    const hb = new Instance("Part") as Part;
    hb.Size = new Vector3(4, 4, 4);
    hb.Transparency = 1;
    hb.Anchored = true;
    hb.CanCollide = false;
    hb.Parent = Workspace;

    const victimHRP = victim.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    hb.CFrame = victimHRP.CFrame.mul(new CFrame(0, 0, -2));

    debrisAddItem(hb, 0.5);

    const tagged = new Map<Model, boolean>();
    const touchCon = hb.Touched.Connect((hit) => {
        const hitParent = hit.Parent as unknown as Model;
        if (
            hitParent !== victim &&
            hitParent.FindFirstChild("HumanoidRootPart") &&
            hitParent.FindFirstChild("Humanoid") &&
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

            damageService.damage(victim, hitParent as Model, packet as unknown as DamagePacket);
            debrisAddItem(hb, 0.5);
        }
    });

    debrisAddItem(hb, 0.5);
    task.delay(0.5, () => touchCon.Disconnect());
}

// ---------------------------------------------------------------------------
// block  (Garian/Block.luau)
// ---------------------------------------------------------------------------

export function block(
    player: Player,
    damageService: DamageService,
    attackService: AttackService,
    parryService: ParryService,
    state: boolean,
): void {
    const character = getCharacter(player);
    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;
    const blocking = effects.FindFirstChild("Block");

    let parrycd = false;

    if (state === true && !blocking) {
        // TODO: shared.CanAttack � skip if cannot attack and not in TrueBlock/CanBlock
        if (effects.FindFirstChild("KnockedUp")) return;

        const anim = humanoid.LoadAnimation(
            (character.FindFirstChild("Anims") as Folder).FindFirstChild("KatanaBlock") as Animation,
        );
        anim.Name = "Block";
        anim.Play();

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
        blockVal.Value = "Sharp";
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

        if (!parrycd) {
            parrycd = true;
            character.SetAttribute("CanParry", true);
            warn("parry?");
            task.delay(0.4, () => {
                character.SetAttribute("CanParry", false);
                task.wait(0.5).then(() => {
                    parrycd = false;
                });
            });
        }
    } else if (state === false) {
        if (!blocking) return;

        for (const v of humanoid.GetPlayingAnimationTracks()) {
            if (v.Name === "Block") v.Stop();
        }

        for (const v of effects.GetChildren()) {
            if (v.FindFirstChild("Block")) v.Destroy();
        }
    }
}

// ---------------------------------------------------------------------------
// light  (Garian/Light/init.luau)
// ---------------------------------------------------------------------------

export function light(
    player: Player,
    damageService: DamageService,
    attackService: AttackService,
    parryService: ParryService,
): void {
    const character = getCharacter(player);
    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;
    const hrp = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

    // TODO: shared.CanAttack check
    // if (!(shared as any).CanAttack(character)) return;

    // Enable Katana trails
    for (const v of character.GetChildren()) {
        if (v.Name === "Katana" && v.FindFirstChild("Trail")) {
            (v.FindFirstChild("Trail") as Trail).Enabled = true;
            task.spawn(() => {
                task.wait(0.3);
                if (v.FindFirstChild("Trail")) {
                    (v.FindFirstChild("Trail") as Trail).Enabled = false;
                }
            });
        }
    }

    const inAir =
        humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
        humanoid.GetState() === Enum.HumanoidStateType.Jumping ||
        effects.FindFirstChild("ForceAir") !== undefined;

    // -- Air counter ----------------------------------------------------------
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

        humanoid
            .LoadAnimation(
                (character.FindFirstChild("Anims") as Folder).FindFirstChild(
                    "KatanaCounter",
                ) as Animation,
            )
            .Play();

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

        // TODO: move Swing sound asset to ReplicatedStorage
        // const s = (ReplicatedStorage.FindFirstChild("GarianSwing") as Sound).Clone();
        // s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        // debrisAddItem(s, 5);
        // s.PlaybackSpeed = math.random(10, 12) / 10;
        // s.Playing = true;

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
                if (v.FindFirstChild("Humanoid") && v !== character) {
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

                        const tweenInfo = new TweenInfo(
                            0.1,
                            Enum.EasingStyle.Linear,
                            Enum.EasingDirection.Out,
                        );
                        hrp.Anchored = true;
                        const tween = TweenService.Create(hrp as any, tweenInfo as unknown as TweenInfo, {
                            CFrame: new CFrame(position as any),
                        });
                        tween.Play();
                        tween.Completed.Connect(() => {
                            hrp.Anchored = false;
                        });

                        const knockBvel = new Instance("BodyVelocity");
                        knockBvel.MaxForce = new Vector3(100000, 100000, 100000);
                        knockBvel.Velocity = new CFrame(hrp.Position, vRoot.Position).LookVector.mul(50);

                        let stunn = 1;
                        if (vEffects.FindFirstChild("KnockedUp")) {
                            stunn = 0;
                        }

                        const packet = {
                            element: "Tai",
                            typee: "Sharp",
                            damage: 7,
                            stun: stunn,
                            speed: -9999,
                            knockback: knockBvel,
                            knockbackduration: 0.1,
                            blockable: false,
                            blockbreak: false,
                            ragdoll: false,
                            behind: false,
                            customanim: "Fling",
                            speedset: 0,
                        };

                        // TODO: move Blooderffect VFX part to ReplicatedStorage
                        // let vfx = (ReplicatedStorage.FindFirstChild("GarianBlooderffect") as Part).Clone();
                        // vfx.Parent = Workspace;
                        // (vfx as unknown as unknown as BasePart).CFrame = hrp.CFrame.mul(new CFrame(0, 0, -2.5));
                        // (vfx as unknown as unknown as BasePart).CanCollide = false;
                        // (vfx as unknown as unknown as BasePart).CanTouch = false;
                        // (vfx as unknown as unknown as BasePart).Anchored = true;
                        // task.spawn(() => {
                        //     for (const v2 of (vfx as Instance).GetDescendants()) {
                        //         if (v2.IsA("ParticleEmitter")) {
                        //             const emc = (v2.GetAttribute("EmitCount") as number) ?? 10;
                        //             v2.Emit(emc);
                        //             print(emc, "Emitted");
                        //         }
                        //     }
                        // });
                        // debrisAddItem(vfx, 2);

                        damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    let hit = effects.FindFirstChild("Hit") as IntValue;

    // -- Air combo ------------------------------------------------------------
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
            (character.FindFirstChild("Anims") as Folder).FindFirstChild(
                "KatanaAir" + tostring((effects.FindFirstChild("Hit") as IntValue).Value),
            ) as Animation,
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
            let defaultDur = 0.45;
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

        let enemy: Model | undefined;
        let enemyroot: BasePart | undefined;
        var airAttackingConn: RBXScriptConnection;
        let range = 5.5;
        let locked = false;

        task.wait(0.15);

        // TODO: move Swing sound asset to ReplicatedStorage
        // const s = (ReplicatedStorage.FindFirstChild("GarianSwing") as Sound).Clone();
        // s.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        // debrisAddItem(s, 5);
        // s.PlaybackSpeed = math.random(10, 12) / 10;
        // s.Playing = true;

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
                if (
                    v.FindFirstChild("Humanoid") &&
                    v !== character &&
                    v.FindFirstChild("HumanoidRootPart")
                ) {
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
                                hrp.CFrame
                                    .mul(new CFrame(0, 0, -4))
                                    .mul(CFrame.Angles(0, math.pi, 0));
                            task.wait(0.1);
                            if (!last) {
                                (enemy!.FindFirstChild("HumanoidRootPart") as unknown as BasePart).CFrame =
                                    hrp.CFrame
                                        .mul(new CFrame(0, 0, -4))
                                        .mul(CFrame.Angles(0, math.pi, 0));
                            }
                        });

                        // Clear stale BodyVelocities
                        for (const bv of hrp.GetChildren()) {
                            if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
                        }
                        for (const bv of enemyroot.GetChildren()) {
                            if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
                        }

                        // TODO: move AirComboVel model to ReplicatedStorage
                        type AirComboVelInst = BodyVelocity & { Time: IntValue; Script: Script };

                        let bv1: any = hrp.FindFirstChild("AirComboVel") as AirComboVelInst | undefined;
                        if (!bv1) {
                            // const cloned = (ReplicatedStorage.FindFirstChild("GarianAirComboVel")!).Clone() as AirComboVelInst;
                            // cloned.Time.Value = 0.8;
                            // cloned.Script.Disabled = false;
                            // cloned.Parent = hrp;
                            // bv1 = cloned;
                        } else {
                            (bv1 as any).Time.Value = 0.8;
                        }

                        let bv2: any = enemyroot.FindFirstChild("AirComboVel") as AirComboVelInst | undefined;
                        if (!bv2) {
                            // const cloned = (ReplicatedStorage.FindFirstChild("GarianAirComboVel")!).Clone() as AirComboVelInst;
                            // cloned.Time.Value = 0.8;
                            // cloned.Script.Disabled = false;
                            // cloned.Parent = enemyroot;
                            // if (last) {
                            //     const check = new CFrame(hrp.Position, enemyroot.Position).LookVector.mul(15);
                            //     debrisAddItem(cloned, 0.1);
                            //     cloned.Velocity = check.mul(5);
                            // }
                            // bv2 = cloned;
                        } else {
                            (bv2 as any).Time.Value = 0.8;
                        }

                        const check = new CFrame(hrp.Position, enemyroot.Position).LookVector.mul(15);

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

                        // TODO: move Blooderffect VFX part to ReplicatedStorage
                        // let vfx = (ReplicatedStorage.FindFirstChild("GarianBlooderffect") as Part).Clone();
                        // vfx.Parent = Workspace;
                        // (vfx as unknown as unknown as BasePart).CFrame = hrp.CFrame.mul(new CFrame(0, 0, -2.5));
                        // (vfx as unknown as unknown as BasePart).CanCollide = false;
                        // (vfx as unknown as unknown as BasePart).CanTouch = false;
                        // (vfx as unknown as unknown as BasePart).Anchored = true;
                        // task.spawn(() => {
                        //     for (const v2 of (vfx as Instance).GetDescendants()) {
                        //         if (v2.IsA("ParticleEmitter")) {
                        //             const emc = (v2.GetAttribute("EmitCount") as number) ?? 10;
                        //             v2.Emit(emc);
                        //             print(emc, "Emitted");
                        //         }
                        //     }
                        // });
                        // debrisAddItem(vfx, 2);

                        damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    // -- Normal ground combo --------------------------------------------------

    const noair = new Instance("BoolValue");
    noair.Name = "NoAir";
    noair.Parent = effects;
    debrisAddItem(noair, 0.55);

    // Garian source uses "Scythe" anim prefix for the ground combo
    const comboAnim = humanoid.LoadAnimation(
        (character.FindFirstChild("Anims") as Folder).FindFirstChild(
            "Scythe" + tostring((effects.FindFirstChild("Hit") as IntValue).Value),
        ) as Animation,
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

    if (!last) {
        let defaultDur = 0.45;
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

    // TODO: move Swing sound asset to ReplicatedStorage
    // const swingSound = (ReplicatedStorage.FindFirstChild("GarianSwing") as Sound).Clone();
    // swingSound.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
    // debrisAddItem(swingSound, 5);
    // swingSound.PlaybackSpeed = math.random(10, 12) / 10;
    // swingSound.Playing = true;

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
            hrp.CFrame.mul(new CFrame(0, 0, -3)),
            range,
        );

        if (HitChars.size() <= 0) return;

        let Cancel = false;

        for (const v of HitChars) {
            if (Cancel) return;

            // Parry check
            if (
                v.GetAttribute("CanParry") &&
                !v.GetAttribute("ParryEffectSpawned")
            ) {
                v.SetAttribute("ParryEffectSpawned", true);
                resolveParry(character, v, damageService);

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
                    bvel.Velocity = hrp.CFrame.LookVector.mul(85);
                    cust = "Fling";
                } else {
                    bvel.Velocity = hrp.CFrame.LookVector.mul(15);
                }

                if (!last) {
                    const c = bvel.Clone() as BodyVelocity;
                    c.Parent = hrp;
                    debrisAddItem(c, 0.1);
                }

                const packet = {
                    element: "Water",
                    typee: "Splash",
                    damage: 6,
                    stun: 1,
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

                damageService.damage(character, v as Model, packet as unknown as DamagePacket);

                // TrueBlock window after non-final hits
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
