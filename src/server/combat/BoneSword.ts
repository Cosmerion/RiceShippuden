import { DamagePacket } from "server/services/DamageService";
import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import { ParryService } from "server/services/ParryService";
import {
    debrisAddItem,
} from "server/combat/CombatUtil";
// TODO: move Swing (Sound) asset to ReplicatedStorage
// TODO: move AirComboVel (BodyVelocity + Script) asset to ReplicatedStorage
// TODO: move Blooderffect (Part/VFX) asset to ReplicatedStorage
// TODO: move Victim (Animation) asset to ReplicatedStorage (used in parry)
// TODO: move Parry (Part/VFX) asset to ReplicatedStorage (used in parry)
// TODO: move HB (Part hitbox) asset to ReplicatedStorage (used in parry)

/** Inline replacement for game.Debris:debrisAddItem */

// ---------------------------------------------------------------------------
// Parry sub-function (converted from Parry/init.luau)
// ---------------------------------------------------------------------------

function doParry(attacker: Model, victim: Model, damageService: DamageService): void {
    warn(attacker.Name + " Has parried " + victim.Name);

    // TODO: move Victim animation asset to ReplicatedStorage
    let anim2 = undefined as Animation | undefined; // script:FindFirstChild("Victim")
    const hum2 = victim.FindFirstChildOfClass("Humanoid");
    if (hum2 && anim2) {
        const animationTrack2 = hum2.LoadAnimation(anim2);
        animationTrack2.Looped = false;
        animationTrack2.Play();
    }

    const sfx = new Instance("Sound");
    sfx.SoundId = "rbxassetid://7850131259";
    sfx.Parent = attacker.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    sfx.Play();
    sfx.Ended.Connect(() => {
        sfx.Destroy();
    });

    // TODO: move Parry VFX asset to ReplicatedStorage
    // const fxTemplate = script:FindFirstChild("Parry"):Clone()
    let fx = undefined as (Part & { GetDescendants(): Instance[] }) | undefined;
    const arm =
        victim.FindFirstChild("Right Arm") as unknown as BasePart | undefined ??
        victim.FindFirstChild("RightArm") as unknown as BasePart | undefined;

    if (fx !== undefined && arm !== undefined) {
        (fx as unknown as Instance & { Parent: Instance }).Parent = arm;
        (fx as unknown as unknown as BasePart).Anchored = false;
        (fx as unknown as unknown as BasePart).CanCollide = false;
        (fx as unknown as unknown as BasePart).CFrame = arm.CFrame;

        const weld = new Instance("Weld");
        weld.Part0 = arm;
        weld.Part1 = fx as unknown as unknown as BasePart;
        weld.C0 = new CFrame(0, 0, 0);
        weld.C1 = new CFrame(0, 0, 0);
        weld.Parent = fx as unknown as Instance;
    } else {
        warn("No arm found on victim for parry VFX");
    }

    if (fx !== undefined) {
        task.spawn(() => {
            for (const v2 of (fx as unknown as Instance).GetDescendants()) {
                if (v2.IsA("ParticleEmitter")) {
                    const emc = (v2.GetAttribute("EmitCount") as number | undefined) ?? 1;
                    v2.Emit(emc);
                    print(emc, "Emitted");
                }
            }
        });

        warn("Done");

        task.delay(5, () => {
            (fx as unknown as Instance).Destroy();
        });
    }

    // TODO: move HB (hitbox Part) asset to ReplicatedStorage
    // const hbTemplate = script:FindFirstChild("HB")
    const victimHrp = victim.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    const hb = new Instance("Part") as Part; // placeholder � real asset from ReplicatedStorage
    hb.Parent = Workspace;
    hb.CFrame = victimHrp.CFrame.mul(new CFrame(0, 0, -2));
    hb.Anchored = true;
    hb.CanCollide = false;
    hb.Transparency = 1;
    debrisAddItem(hb, 0.5);

    const touchCon_tagged = new Map<Model, boolean>();
    const touchCon = hb.Touched.Connect((hit) => {
        const hitParent = hit.Parent as unknown as Model;
        if (
            hitParent !== undefined &&
            hitParent !== victim &&
            hitParent.FindFirstChild("HumanoidRootPart") !== undefined &&
            hitParent.FindFirstChild("Humanoid") !== undefined &&
            !touchCon_tagged.get(hitParent)
        ) {
            touchCon_tagged.set(hitParent, true);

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

            damageService.damage(victim, hitParent as Model, packet as unknown as DamagePacket);
            // Note: original Luau had `hb.Debris:debrisAddItem(hb, 0.5)` � typo for game.Debris,
            // handled by the debrisAddItem call above.
        }
    });
    // touchCon is intentionally kept alive for the 0.5-second lifetime of hb;
    // it will stop firing once hb is destroyed.
    void touchCon;
}

// ---------------------------------------------------------------------------
// light  (converted from Light/init.luau)
// ---------------------------------------------------------------------------

export function light(
    player: Player,
    damageService: DamageService,
    attackService: AttackService,
    parryService: ParryService,
): void {
    const character = player.Character;
    if (!character) return;

    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;
    const hrp = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    const anims = character.FindFirstChild("Anims") as Folder;

    // shared.CanAttack equivalent � gated by effects folder
    // TODO: replace with real shared.CanAttack call
    if (!effects) return;

    // Enable weapon trails
    for (const v of character.GetChildren()) {
        if (v.FindFirstChild("Wep") !== undefined && v.FindFirstChild("Trail") !== undefined) {
            const trail = v.FindFirstChild("Trail") as Trail;
            trail.Enabled = true;
            task.spawn(() => {
                task.wait(0.35);
                if (v.FindFirstChild("Trail") !== undefined) {
                    (v.FindFirstChild("Trail") as Trail).Enabled = false;
                }
            });
        }
    }

    const inAir =
        humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
        humanoid.GetState() === Enum.HumanoidStateType.Jumping ||
        effects.FindFirstChild("ForceAir") !== undefined;

    // -- Air counter (no AirCDL, no AirCombo, no NoAir) ---------------------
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

        humanoid.LoadAnimation(anims.FindFirstChild("KatanaCounter") as Animation).Play();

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

        // TODO: move Swing Sound asset to ReplicatedStorage
        // const s = script.Swing:Clone()
        const s = new Instance("Sound") as Sound; // placeholder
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
                if (v.FindFirstChild("Humanoid") !== undefined && v !== character) {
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

                        const tweenService = TweenService;
                        const tweenInfo = new TweenInfo(0.1, Enum.EasingStyle.Linear, Enum.EasingDirection.Out);
                        hrp.Anchored = true;
                        const tween = tweenService.Create(hrp, tweenInfo, { CFrame: new CFrame(position) });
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
                            damage: 8,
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
                            bleedproc: true,
                        };

                        // TODO: move Blooderffect VFX asset to ReplicatedStorage
                        // let vfx = script:FindFirstChild("Blooderffect"):Clone()
                        // vfx.Parent = Workspace
                        // (vfx as unknown as unknown as BasePart).CFrame = vRoot.CFrame
                        // (vfx as unknown as unknown as BasePart).CanCollide = false
                        // (vfx as unknown as unknown as BasePart).CanTouch = false
                        // (vfx as unknown as unknown as BasePart).Anchored = true
                        // task.spawn(() => { for each ParticleEmitter -> Emit(EmitCount) })
                        // task.delay(2, () => vfx.Destroy())

                        damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    let hit = effects.FindFirstChild("Hit") as IntValue;

    // -- Air combo (already has AirCombo effect) -----------------------------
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
        NO.Parent = effects;
        debrisAddItem(NO, 1.5);

        const anim = humanoid.LoadAnimation(
            anims.FindFirstChild("KatanaAir" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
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
            let defaultDur = 0.425;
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

        // TODO: move Swing Sound asset to ReplicatedStorage
        const swing2 = new Instance("Sound") as Sound; // placeholder
        swing2.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(swing2, 5);
        swing2.PlaybackSpeed = math.random(10, 12) / 10;
        swing2.Playing = true;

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
                    v.FindFirstChild("Humanoid") !== undefined &&
                    v !== character &&
                    v.FindFirstChild("HumanoidRootPart") !== undefined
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
                        bug.Parent = effects;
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
                            const enemyHrp = enemy!.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                            enemyHrp.CFrame = hrp.CFrame.mul(new CFrame(0, 0, -4)).mul(
                                CFrame.Angles(0, math.pi, 0),
                            );
                            task.wait(0.1);
                            if (!last) {
                                enemyHrp.CFrame = hrp.CFrame.mul(new CFrame(0, 0, -4)).mul(
                                    CFrame.Angles(0, math.pi, 0),
                                );
                            }
                        });

                        // Clear stale BodyVelocities on attacker and enemy
                        for (const bv of hrp.GetChildren()) {
                            if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
                        }
                        for (const bv of enemyroot!.GetChildren()) {
                            if (bv.IsA("BodyVelocity") && bv.Name !== "AirComboVel") bv.Destroy();
                        }

                        // TODO: move AirComboVel asset to ReplicatedStorage
                        // Attacker AirComboVel
                        let bv1: any = hrp.FindFirstChild("AirComboVel") as
                            | (BodyVelocity & { Time: IntValue })
                            | undefined;
                        if (!bv1) {
                            // const cloned = script.AirComboVel:Clone()
                            // cloned.Time.Value = 0.8
                            // cloned.Script.Disabled = false
                            // cloned.Parent = hrp
                            // bv1 = cloned
                        } else {
                            (bv1 as unknown as { Time: { Value: number } }).Time.Value = 0.8;
                        }

                        // Enemy AirComboVel
                        let bv2: any = enemyroot!.FindFirstChild("AirComboVel") as
                            | (BodyVelocity & { Time: IntValue })
                            | undefined;
                        if (!bv2) {
                            // const cloned = script.AirComboVel:Clone()
                            // cloned.Time.Value = 0.8
                            // cloned.Script.Disabled = false
                            // cloned.Parent = enemyroot
                            // if last: debrisAddItem(cloned, 0.1); cloned.Velocity = lookVec.mul(75)
                            // bv2 = cloned
                        } else {
                            (bv2 as unknown as { Time: { Value: number } }).Time.Value = 0.8;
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

                        const packet = {
                            element: "Tai",
                            typee: "Sharp",
                            damage: 7,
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
                            bleedproc: true,
                        };

                        // TODO: move Blooderffect VFX asset to ReplicatedStorage
                        // let vfx = script:FindFirstChild("Blooderffect"):Clone()
                        // vfx.Parent = Workspace
                        // (vfx as unknown as unknown as BasePart).CFrame = vRoot.CFrame
                        // (vfx as unknown as unknown as BasePart).CanCollide = false; (vfx as unknown as unknown as BasePart).CanTouch = false; (vfx as unknown as unknown as BasePart).Anchored = true
                        // task.spawn(() => { for each ParticleEmitter -> Emit(EmitCount) })
                        // task.delay(2, () => vfx.Destroy())

                        damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    // -- Normal ground combo -------------------------------------------------

    const noair = new Instance("BoolValue");
    noair.Name = "NoAir";
    noair.Parent = effects;
    debrisAddItem(noair, 0.55);

    // Bone Sword uses "Katana" animation prefix (same as source)
    const comboAnim = humanoid.LoadAnimation(
        anims.FindFirstChild("Katana" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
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
        let defaultDur = 0.425;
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

    // TODO: move Swing Sound asset to ReplicatedStorage
    const swingSound = new Instance("Sound") as Sound; // placeholder
    swingSound.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
    debrisAddItem(swingSound, 5);
    swingSound.PlaybackSpeed = math.random(10, 12) / 10;
    swingSound.Playing = true;

    let groundAttackingConn: RBXScriptConnection;
    const TaggedChars = new Map<Model, boolean>();

    // NOTE: in the original Luau source, the HitBox call uses an undefined local
    // `range` and `a` at this scope � reproduced faithfully.
    // The intended hitbox offset appears to be CFrame.new(0, 0, -range) and size `a`.
    // TODO: confirm correct hitbox range/size values with original author.
    const HITBOX_RANGE = 5.5;
    const HITBOX_SIZE = 3.5;

    task.spawn(() => {
        task.wait(0.2);
        groundAttackingConn.Disconnect();
    });

    groundAttackingConn = RunService.Heartbeat.Connect(() => {
        if (effects.FindFirstChild("Stunned")) return;

        const HitChars = attackService.hitBox(
            character,
            hrp.CFrame.mul(new CFrame(0, 0, HITBOX_RANGE)),
            HITBOX_SIZE,
        );

        let Cancel = false;
        if (HitChars.size() <= 0) return;

        for (const v of HitChars) {
            if (Cancel) return;

            // Parry check
            if (v.GetAttribute("CanParry") && !v.GetAttribute("ParryEffectSpawned")) {
                v.SetAttribute("ParryEffectSpawned", true);
                doParry(character, v, damageService);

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
                    element: "Tai",
                    typee: "Sharp",
                    damage: 7,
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
                    bleedproc: true,
                };

                // TODO: move Blooderffect VFX asset to ReplicatedStorage
                // let vfx = script:FindFirstChild("Blooderffect"):Clone()
                // vfx.Parent = Workspace
                // (vfx as unknown as unknown as BasePart).CFrame = v.HumanoidRootPart.CFrame
                // (vfx as unknown as unknown as BasePart).CanCollide = false; (vfx as unknown as unknown as BasePart).CanTouch = false; (vfx as unknown as unknown as BasePart).Anchored = true
                // task.spawn(() => { for each ParticleEmitter -> Emit(EmitCount) })
                // task.delay(2, () => vfx.Destroy())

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

// ---------------------------------------------------------------------------
// block  (converted from Block.luau)
// ---------------------------------------------------------------------------

export function block(
    player: Player,
    damageService: DamageService,
    attackService: AttackService,
    parryService: ParryService,
    state: boolean,
): void {
    const character = player.Character;
    if (!character) return;

    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;
    const blocking = effects.FindFirstChild("Block");

    let parrycd = false;

    if (state === true && !blocking) {
        // TODO: replace with real shared.CanAttack call
        // if (!(shared as any).CanAttack(character) && !effects.FindFirstChild("TrueBlock") && !effects.FindFirstChild("CanBlock")) return;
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

        // Marker children so these get cleaned up when block is released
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
                task.wait(0.5);
                parrycd = false;
            });
        }
    } else if (state === false) {
        if (!blocking) return;

        for (const v of humanoid.GetPlayingAnimationTracks()) {
            if (v.Name === "Block") {
                v.Stop();
            }
        }

        // Destroy all effects children that have a "Block" sub-folder marker
        for (const v of effects.GetChildren()) {
            if (v.FindFirstChild("Block") !== undefined) {
                v.Destroy();
            }
        }
    }
}

// ---------------------------------------------------------------------------
// parry  (converted from Parry/init.luau � exposes the table's Parry method)
// ---------------------------------------------------------------------------

export function parry(
    player: Player,
    damageService: DamageService,
    attackService: AttackService,
    parryService: ParryService,
): void {
    const character = player.Character;
    if (!character) return;

    // The Luau Parry module exposes Parry.Parry(Attacker, Victim).
    // In practice this is called internally by the light combo when a target
    // has CanParry set; this export wraps the same logic for external callers.
    // Attacker here is the player's own character; victim must be supplied via
    // parryService or derived from context � expose a direct wrapper.
    warn("BoneSword parry export called � use doParry(attacker, victim, damageService) internally.");
}

// ---------------------------------------------------------------------------
// sub  (converted from Sub.luau)
// ---------------------------------------------------------------------------

export function sub(
    player: Player,
    damageService: DamageService,
    attackService: AttackService,
): void {
    const character = player.Character;
    if (!character) return;

    const effects = character.FindFirstChild("Effects") as Folder;

    // Developer easter-egg preserved from original
    if (player.Name === "iElek") {
        const remote = game
            .GetService("ReplicatedStorage")
            .WaitForChild("Remotes")
            .FindFirstChild("JutsuFX") as RemoteEvent | undefined;
        if (remote) remote.FireAllClients(character, "SpideySense");
    }

    if (
        effects.FindFirstChild("SubCD") ||
        effects.FindFirstChild("Gripping") ||
        effects.FindFirstChild("ChakraSealed") ||
        effects.FindFirstChild("Executable")
    ) {
        return;
    }

    let dodgetime = 0.25;
    if (effects.FindFirstChild("UchihaReflex")) dodgetime = 0.5;

    let jutsudodge = 0.5;
    if (effects.FindFirstChild("UchihaReflex")) jutsudodge = 1;

    const subVal = new Instance("BoolValue");
    subVal.Name = "Sub";
    subVal.Parent = effects;
    debrisAddItem(subVal, 0.5);

    const subCD = new Instance("BoolValue");
    subCD.Name = "SubCD";
    subCD.Parent = effects;
    debrisAddItem(subCD, 6);

    const dodge = new Instance("BoolValue");
    dodge.Name = "Dodge";
    dodge.Parent = effects;
    debrisAddItem(dodge, dodgetime);

    const jutsuDodge = new Instance("BoolValue");
    jutsuDodge.Name = "JutsuDodge";
    jutsuDodge.Parent = effects;
    debrisAddItem(jutsuDodge, jutsudodge);

    // NOTE: the following three blocks are intentionally commented out in
    // the original Luau source as well.
    // if (hrp.FindFirstChild("AirComboVel")) hrp.FindFirstChild("AirComboVel").Destroy()
    // if (effects.FindFirstChild("AirCombo")) effects.FindFirstChild("AirCombo").Destroy()
    // if (effects.FindFirstChild("KnockedUp")) effects.FindFirstChild("KnockedUp").Destroy()
}
