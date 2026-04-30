import { Players } from "@rbxts/services";
import { DamagePacket } from "server/services/DamageService";
// src/server/combat/ElectricFists.ts
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import { KatanaParry } from "server/combat/KatanaParry";
import { Workspace, RunService, TweenService } from "@rbxts/services";
import {
    debrisAddItem,
    emitVfx,
} from "server/combat/CombatUtil";

// ──────────────────────────────────────────────
// LIGHT
// ──────────────────────────────────────────────
export function light(
    playerOrCharacter: Player | Model,
    damageService: DamageService,
    attackService: AttackService,
): void {
    let character: Model;
    let puppetMaster: Model | undefined;
    let inAir = false;

    if (playerOrCharacter.IsA("Player")) {
        character = playerOrCharacter.Character!;
        const ownerVal = character.FindFirstChild("Owner") as ObjectValue | undefined;
        if (ownerVal) {
            if (ownerVal.Value !== undefined) {
                puppetMaster =
                    (
                        game
                            .GetService("Players")
                            .FindFirstChild(ownerVal.Value as string) as Player | undefined
                    )?.Character ?? undefined;
            } else {
                ownerVal.Destroy();
            }
        }
    } else {
        character = playerOrCharacter as unknown as Model;
        if (character.Name === "PuppetModel") {
            const ownerVal = character.FindFirstChild("Owner") as ObjectValue;
            puppetMaster =
                (
                    game
                        .GetService("Players")
                        .FindFirstChild(ownerVal.Value as string) as Player | undefined
                )?.Character ?? undefined;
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
            const airComboVal = new Instance("Folder");
            airComboVal.Name = "AirCombo";
            airComboVal.Parent = effects;
            debrisAddItem(airComboVal, 1.5);

            const forceAirVal = new Instance("Folder");
            forceAirVal.Name = "ForceAir";
            forceAirVal.Parent = effects;
            debrisAddItem(forceAirVal, 1.5);
        }
        const puppetHum = puppetMaster.FindFirstChildOfClass("Humanoid")!;
        if (
            puppetHum.GetState() === Enum.HumanoidStateType.Freefall ||
            puppetHum.GetState() === Enum.HumanoidStateType.Jumping ||
            puppetEffects.FindFirstChild("ForceAir")
        ) {
            inAir = true;
        }
    }

    // ── Air counter ──────────────────────────────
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

        humanoid.LoadAnimation(
            (character.FindFirstChild("Anims") as Folder).FindFirstChild(
                "Aircounter",
            ) as Animation,
        ).Play();

        const bvelStop = new Instance("BodyVelocity");
        bvelStop.MaxForce = new Vector3(10000, 10000, 10000);
        bvelStop.Velocity = new Vector3(0, 0, 0);
        bvelStop.Parent = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
        debrisAddItem(bvelStop, 0.3);

        const attackingBool = new Instance("BoolValue");
        attackingBool.Name = "Attacking";
        attackingBool.Parent = effects;
        debrisAddItem(attackingBool, 0.8);

        task.wait(0.1);

        // Swing sound
        const swingSound = (script as Script & { Swing: Sound }).Swing.Clone();
        swingSound.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(swingSound, 5);
        swingSound.Pitch = math.random(10, 12) / 10;
        (swingSound as Sound & { Playing: boolean }).Playing = true;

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
            attackingConn!.Disconnect();
        });

        attackingConn = RunService.Heartbeat.Connect(() => {
            if (effects.FindFirstChild("Stunned")) return;

            for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
                const puppetChar = puppetMaster;
                if (
                    v.FindFirstChild("Humanoid") &&
                    v !== character &&
                    v !== puppetChar &&
                    v.FindFirstChild("HumanoidRootPart")
                ) {
                    const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const mag = vRoot.Position.sub(charRoot.Position).Magnitude;
                    const vHum = v.FindFirstChildOfClass("Humanoid")!;

                    if (
                        mag < 18 &&
                        !hitted &&
                        (vHum.GetState() === Enum.HumanoidStateType.Freefall ||
                            vHum.GetState() === Enum.HumanoidStateType.Jumping)
                    ) {
                        const vEffects = v.FindFirstChild("Effects") as Folder;
                        if (vEffects.FindFirstChild("KnockedUp")) return;
                        if (vRoot.Position.Y < charRoot.Position.Y) return;

                        hitted = true;

                        const ray = new Ray(
                            charRoot.Position,
                            new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(25),
                        );
                        const [hit, position] = Workspace.FindPartOnRay(ray, character);
                        if (!hit) return;

                        const ifram = new Instance("BoolValue");
                        ifram.Name = "SuperArmor";
                        ifram.Parent = effects;
                        debrisAddItem(ifram, 0.1);

                        const tweenInfo = new TweenInfo(
                            0.1,
                            Enum.EasingStyle.Linear,
                            Enum.EasingDirection.Out,
                        );
                        charRoot.Anchored = true;

                        let tweenPart = puppetMaster
                            ? (puppetMaster.FindFirstChild("HumanoidRootPart") as unknown as BasePart)
                            : charRoot;
                        const tween = TweenService.Create(tweenPart as any, tweenInfo as unknown as TweenInfo, {
                            CFrame: new CFrame(position as any),
                        });
                        tween.Play();
                        tween.Completed.Connect(() => {
                            charRoot.Anchored = false;
                        });

                        let doBleed = !!effects.FindFirstChild("UpgradedBoneGuard");

                        const bvel = new Instance("BodyVelocity");
                        bvel.MaxForce = new Vector3(100000, 100000, 100000);
                        bvel.Velocity = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(
                            50,
                        );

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
                            knockback: bvel,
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
                            const rankVal = (
                                (playerOrCharacter as Player | Model)
                                    .FindFirstChild("Effects") as Folder
                            ).FindFirstChild("Rank") as NumberValue;
                            const dmgAdd = rankVal.Value / 6;
                            packet.damage += dmgAdd;
                        }

                        const vfxTemplate = (script as ModuleScript).FindFirstChild(
                            "HITVFX",
                        ) as unknown as BasePart;
                        let vfx = vfxTemplate.Clone();
                        vfx.Parent = Workspace;
                        ;(vfx as unknown as unknown as BasePart).CFrame = vRoot.CFrame.mul(new CFrame(0, 0, 0));
                        ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                        ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                        ;(vfx as unknown as unknown as BasePart).Anchored = true;
                        emitVfx(vfx);
                        task.delay(2, () => {
                            if (vfx?.IsDescendantOf(game)) vfx.Destroy();
                        });

                        damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    // ── Hit value reference ───────────────────────
    let hit = (puppetMaster
        ? (puppetMaster.FindFirstChild("Effects") as Folder)
        : effects
    ).FindFirstChild("Hit") as IntValue;

    // ── Air combo ────────────────────────────────
    if (inAir && effects.FindFirstChild("AirCombo")) {
        const noDash = new Instance("BoolValue");
        noDash.Name = "NoDash";
        noDash.Parent = effects;
        debrisAddItem(noDash, 0.2);

        const airComboVal = new Instance("BoolValue");
        airComboVal.Name = "AirCombo";
        airComboVal.Parent = effects;
        debrisAddItem(airComboVal, 1.5);

        const noAir = new Instance("BoolValue");
        noAir.Name = "NoAir";
        noAir.Parent = effects;
        debrisAddItem(noAir, 1.5);

        const anims = character.FindFirstChild("Anims") as Folder;
        const anim = humanoid.LoadAnimation(
            anims.FindFirstChild("Air" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
        );
        anim.Play();

        let last = false;
        let first = false;
        if ((effects.FindFirstChild("Hit") as IntValue).Value === 0) first = true;

        if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
            (effects.FindFirstChild("Hit") as IntValue).Value++;
        } else {
            (effects.FindFirstChild("Hit") as IntValue).Value = 0;
            last = true;
        }

        const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value;

        task.spawn(() => {
            task.wait(1.5);
            if (effects.FindFirstChild("RisingWind")) {
                // wait until RisingWind is gone
                while (effects.FindFirstChild("RisingWind")) {
                    effects.ChildRemoved.Wait();
                }
            }
            if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit) (effects.FindFirstChild("Hit") as IntValue).Value = 0;
        });

        const attackingInst = new Instance("BoolValue");
        attackingInst.Name = "Attacking";
        attackingInst.Parent = effects;

        const speedInst = new Instance("IntValue");
        speedInst.Name = "Speed";
        speedInst.Value = -6;
        speedInst.Parent = effects;

        const jumpInst = new Instance("IntValue");
        jumpInst.Name = "Jump";
        jumpInst.Value = -9999999;
        jumpInst.Parent = effects;

        let atclone: BoolValue | undefined;
        let jumpclone: IntValue | undefined;
        if (puppetMaster) {
            atclone = attackingInst.Clone();
            atclone.Parent = (puppetMaster.FindFirstChild("Effects") as Folder);
            jumpclone = speedInst.Clone();
            jumpclone.Parent = (puppetMaster.FindFirstChild("Effects") as Folder);
        }

        if (!last) {
            let def = 0.4;
            for (const child of effects.GetChildren()) {
                if (child.Name === "ComboBoost") def -= (child as NumberValue).Value;
            }
            debrisAddItem(attackingInst, def);
            debrisAddItem(speedInst, def + 0.15);
            debrisAddItem(jumpInst, def + 0.15);
            if (puppetMaster && atclone && jumpclone) {
                debrisAddItem(atclone, def);
                debrisAddItem(jumpclone, def);
            }
        } else {
            const normalduration = 1;
            const puppetDuration = 3;
            if (!puppetMaster) {
                speedInst.Value = -600000;
                debrisAddItem(attackingInst, normalduration);
                debrisAddItem(speedInst, normalduration);
                debrisAddItem(jumpInst, normalduration);
            } else {
                speedInst.Value = -600000;
                debrisAddItem(attackingInst, puppetDuration);
                debrisAddItem(speedInst, normalduration);
                debrisAddItem(jumpInst, normalduration);
                if (atclone && jumpclone) {
                    debrisAddItem(atclone, normalduration);
                    debrisAddItem(jumpclone, normalduration);
                }
            }
        }

        let enemy: Model | undefined;
        let enemyroot: BasePart | undefined;
        var airAttackingConn: RBXScriptConnection;
        let range = 5.5;
        if (effects.FindFirstChild("CES3")) range = 8.5;
        let locked = false;

        task.wait(0.15);

        const swingS = (script as Script & { Swing: Sound }).Swing.Clone();
        swingS.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(swingS, 5);
        swingS.Pitch = math.random(10, 12) / 10;
        (swingS as Sound & { Playing: boolean }).Playing = true;

        let hitsomeone = false;
        task.spawn(() => {
            task.wait(0.1);
            airAttackingConn!.Disconnect();
            if (!hitsomeone) {
                const stunnedVal = new Instance("BoolValue");
                stunnedVal.Name = "Stunned";
                stunnedVal.Parent = effects;
                debrisAddItem(stunnedVal, 0.65);
            }
        });

        airAttackingConn = RunService.Heartbeat.Connect(() => {
            const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
            for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
                if (
                    v.FindFirstChild("Humanoid") &&
                    v !== character &&
                    v.FindFirstChild("HumanoidRootPart")
                ) {
                    const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const mag = charRoot.Position
                        .add(charRoot.CFrame.LookVector.mul(range / 2))
                        .sub(vRoot.Position).Magnitude;
                    if (mag <= range) {
                        if (!locked) {
                            const vEffects = v.FindFirstChild("Effects") as Folder;
                            if (!vEffects.FindFirstChild("KnockedUp")) return;
                            locked = true;
                            enemy = v as unknown as Model;
                            enemyroot = vRoot;
                            hitsomeone = true;

                            const bugVal = new Instance("BoolValue");
                            bugVal.Name = "ForceAir";
                            bugVal.Parent = effects;
                            debrisAddItem(bugVal, 0.75);

                            const kuVal = new Instance("BoolValue");
                            kuVal.Name = "KnockedUp";
                            kuVal.Parent = vEffects;
                            debrisAddItem(kuVal, 1.5);

                            const noAirEnemy = new Instance("BoolValue");
                            noAirEnemy.Name = "NoAir";
                            noAirEnemy.Parent = vEffects;
                            debrisAddItem(noAirEnemy, 1.5);

                            const behindd = attackService.getBehind(character, v as unknown as Model);
                            const cust = last ? "Fling" : undefined;

                            task.spawn(() => {
                                if (!first) return;
                                (v as unknown as Model).FindFirstChild(
                                    "HumanoidRootPart",
                                )!.CFrame = charRoot.CFrame
                                    .mul(new CFrame(0, 0, -4))
                                    .mul(CFrame.Angles(0, math.pi, 0));
                                task.wait(0.1);
                                if (!last) {
                                    (v as unknown as Model).FindFirstChild(
                                        "HumanoidRootPart",
                                    )!.CFrame = charRoot.CFrame
                                        .mul(new CFrame(0, 0, -4))
                                        .mul(CFrame.Angles(0, math.pi, 0));
                                }
                            });

                            // Clear non-AirComboVel body velocities
                            for (const child of charRoot.GetChildren()) {
                                if (
                                    child.IsA("BodyVelocity") &&
                                    child.Name !== "AirComboVel"
                                )
                                    child.Destroy();
                            }
                            for (const child of enemyroot!.GetChildren()) {
                                if (
                                    child.IsA("BodyVelocity") &&
                                    child.Name !== "AirComboVel"
                                )
                                    child.Destroy();
                            }

                            // AirComboVel for attacker
                            let bv1: BodyVelocity | undefined;
                            const existBv1 = charRoot.FindFirstChild(
                                "AirComboVel",
                            ) as (BodyVelocity & { Time: NumberValue }) | undefined;
                            if (!existBv1) {
                                const newBv1 = (
                                    script as ModuleScript & {
                                        AirComboVel: BodyVelocity & {
                                            Time: NumberValue;
                                            Script: Script;
                                        };
                                    }
                                ).AirComboVel.Clone();
                                newBv1.Time.Value = 0.8;
                                newBv1.Script.Disabled = false;
                                newBv1.Parent = charRoot;
                                bv1 = newBv1;
                            } else {
                                existBv1.Time.Value = 0.8;
                                bv1 = existBv1;
                            }

                            // AirComboVel for enemy
                            let bv2: BodyVelocity | undefined;
                            const existBv2 = enemyroot!.FindFirstChild(
                                "AirComboVel",
                            ) as (BodyVelocity & { Time: NumberValue }) | undefined;
                            if (!existBv2) {
                                const newBv2 = (
                                    script as ModuleScript & {
                                        AirComboVel: BodyVelocity & {
                                            Time: NumberValue;
                                            Script: Script;
                                        };
                                    }
                                ).AirComboVel.Clone();
                                newBv2.Time.Value = 0.8;
                                newBv2.Script.Disabled = false;
                                newBv2.Parent = enemyroot!;
                                if (last) {
                                    const check = new CFrame(
                                        charRoot.Position,
                                        enemyroot!.Position,
                                    ).LookVector.mul(15);
                                    debrisAddItem(newBv2, 0.1);
                                    newBv2.Velocity = check.mul(5);
                                }
                                bv2 = newBv2;
                            } else {
                                existBv2.Time.Value = 0.8;
                                bv2 = existBv2;
                            }

                            const check = new CFrame(
                                charRoot.Position,
                                enemyroot!.Position,
                            ).LookVector.mul(15);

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
                            const packet = {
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
                                const rankVal = (
                                    (playerOrCharacter as Player | Model)
                                        .FindFirstChild("Effects") as Folder
                                ).FindFirstChild("Rank") as NumberValue;
                                packet.damage += rankVal.Value / 6;
                            }

                            const vfxTemplate = (script as ModuleScript).FindFirstChild(
                                "HITVFX",
                            ) as unknown as BasePart;
                            let vfx = vfxTemplate.Clone();
                            vfx.Parent = Workspace;
                            ;(vfx as unknown as unknown as BasePart).CFrame = charRoot.CFrame.mul(new CFrame(0, 0, -2.5));
                            ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                            ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                            ;(vfx as unknown as unknown as BasePart).Anchored = true;
                            emitVfx(vfx);
                            task.delay(2, () => {
                                if (vfx?.IsDescendantOf(game)) vfx.Destroy();
                            });

                            damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                        }
                    }
                }
            }
        });

        return;
    }

    // ── Normal ground combo ───────────────────────
    function FindNearest(): [Model | undefined, boolean] {
        let noTP = false;
        let lowest = math.huge;
        let NearestPlayer: Model | undefined;
        const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
        for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
            if (v && v !== character && v.FindFirstChild("HumanoidRootPart")) {
                const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                const distance = charRoot.Position.sub(vRoot.Position).Magnitude;
                if (distance < lowest && distance < 15) {
                    lowest = distance;
                    NearestPlayer = v as unknown as Model;
                    if (distance < 4) noTP = true;
                }
            }
        }
        return [NearestPlayer, noTP];
    }

    const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

    if (effects.FindFirstChild("LOCK")) {
        const [nearest, noTP] = FindNearest();
        if (nearest && !noTP) {
            const nearestRoot = nearest.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
            const ray = new Ray(
                charRoot.Position,
                new CFrame(charRoot.Position, nearestRoot.Position).LookVector.mul(35),
            );
            const [hitPart, position] = Workspace.FindPartOnRay(ray, character);
            if (hitPart) {
                const teleAssets = game
                    .GetService("ServerStorage")
                    .FindFirstChild("Assets") as Folder;
                const p = (teleAssets.FindFirstChild("Tele") as unknown as BasePart).Clone();
                p.Parent = Workspace;
                p.CFrame = charRoot.CFrame;
                (p.FindFirstChild("Gate") as Sound & { Playing: boolean }).Playing = true;
                task.spawn(() => {
                    task.wait(0.1);
                    (p.FindFirstChild("Shunpo") as ParticleEmitter).Enabled = false;
                    task.wait(1);
                    p.Destroy();
                });
                charRoot.CFrame = new CFrame(position);
            }
        }
    }

    const noAirGround = new Instance("BoolValue");
    noAirGround.Name = "NoAir";
    noAirGround.Parent = effects;
    debrisAddItem(noAirGround, 0.55);

    const anims = character.FindFirstChild("Anims") as Folder;
    const groundAnim = humanoid.LoadAnimation(
        anims.FindFirstChild("Hit" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
    );
    groundAnim.Play();

    let last = false;
    if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
        (effects.FindFirstChild("Hit") as IntValue).Value++;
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

    const speedInst = new Instance("IntValue");
    speedInst.Name = "Speed";
    speedInst.Value = -6;
    speedInst.Parent = effects;

    const jumpInst = new Instance("IntValue");
    jumpInst.Name = "Jump";
    jumpInst.Value = -9999999;
    jumpInst.Parent = effects;

    let atclone: BoolValue | undefined;
    let jumpclone: IntValue | undefined;
    if (puppetMaster) {
        atclone = attackingInst.Clone();
        atclone.Parent = puppetMaster.FindFirstChild("Effects") as Folder;
        jumpclone = speedInst.Clone();
        jumpclone.Parent = puppetMaster.FindFirstChild("Effects") as Folder;
    }

    if (!last) {
        let def = 0.4;
        for (const child of effects.GetChildren()) {
            if (child.Name === "ComboBoost") def -= (child as NumberValue).Value;
        }
        debrisAddItem(attackingInst, def);
        debrisAddItem(speedInst, def + 0.15);
        debrisAddItem(jumpInst, def + 0.15);
        if (puppetMaster && atclone && jumpclone) {
            debrisAddItem(atclone, def);
            debrisAddItem(jumpclone, def);
        }
    } else {
        const normalduration = 1;
        const puppetDuration = 3;
        if (!puppetMaster) {
            speedInst.Value = -600000;
            debrisAddItem(attackingInst, normalduration);
            debrisAddItem(speedInst, normalduration);
            debrisAddItem(jumpInst, normalduration);
        } else {
            speedInst.Value = -600000;
            debrisAddItem(attackingInst, puppetDuration);
            debrisAddItem(speedInst, normalduration);
            debrisAddItem(jumpInst, normalduration);
            if (atclone && jumpclone) {
                debrisAddItem(atclone, normalduration);
                debrisAddItem(jumpclone, normalduration);
            }
        }
    }

    task.wait(0.2);

    if (effects.FindFirstChild("Stunned")) return;

    const swingGround = (script as Script & { Swing: Sound }).Swing.Clone();
    swingGround.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
    debrisAddItem(swingGround, 5);
    swingGround.Pitch = math.random(10, 12) / 10;
    (swingGround as Sound & { Playing: boolean }).Playing = true;

    const TaggedChars = new Map<Model, boolean>();
    let groundConn: RBXScriptConnection;

    task.spawn(() => {
        task.wait(0.2);
        groundConn!.Disconnect();
    });

    groundConn = RunService.Heartbeat.Connect(() => {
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

            if (v.GetAttribute("CanParry") && !v.GetAttribute("ParryEffectSpawned")) {
                v.SetAttribute("ParryEffectSpawned", true);
                KatanaParry.Parry(character, v, damageService);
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
                    const c = bvel.Clone();
                    c.Parent = charRoot;
                    debrisAddItem(c, 0.1);
                }

                let bb = false;
                const gatesFolder = effects.FindFirstChild("Gates") as
                    | (Folder & { Value: number })
                    | undefined;
                if (gatesFolder) {
                    const gate = gatesFolder.Value;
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
                    const rankVal = (
                        (playerOrCharacter as Player | Model).FindFirstChild(
                            "Effects",
                        ) as Folder
                    ).FindFirstChild("Rank") as NumberValue;
                    packet.damage += rankVal.Value / 6;
                }

                const vfxTemplate = (script as ModuleScript).FindFirstChild(
                    "HITVFX",
                ) as unknown as BasePart;
                let vfx = vfxTemplate.Clone();
                vfx.Parent = Workspace;
                ;(vfx as unknown as unknown as BasePart).CFrame = charRoot.CFrame.mul(new CFrame(0, 0, -2.5));
                ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                ;(vfx as unknown as unknown as BasePart).Anchored = true;
                emitVfx(vfx);
                task.delay(2, () => {
                    if (vfx?.IsDescendantOf(game as any)) vfx.Destroy();
                });

                damageService.damage(character, v as Model, packet as unknown as DamagePacket);

                let blocktime = 0.2;
                if (effects.FindFirstChild("UchihaReflex")) blocktime = 0.4;

                if (!last) {
                    task.spawn(() => {
                        task.wait(0.2);
                        const vEffects = v.FindFirstChild("Effects") as Folder | undefined;
                        if (!vEffects) return;
                        const trueblock = new Instance("BoolValue");
                        trueblock.Name = "TrueBlock";
                        trueblock.Parent = vEffects;
                        debrisAddItem(trueblock, blocktime);
                        let eConn: RBXScriptConnection;
                        eConn = vEffects.ChildAdded.Connect((c) => {
                            if (c.Name === "Stunned") {
                                trueblock.Destroy();
                                eConn.Disconnect();
                            }
                        });
                        task.wait(0.2);
                        eConn.Disconnect();
                    });
                }
            }
        }
    });
}

// ──────────────────────────────────────────────
// HEAVY
// ──────────────────────────────────────────────
export function heavy(
    playerOrCharacter: Player | Model,
    damageService: DamageService,
    attackService: AttackService,
): void {
    let character: Model;
    let puppetMaster: Model | undefined;
    let inAir = false;

    if (playerOrCharacter.IsA("Player")) {
        character = playerOrCharacter.Character!;
        const ownerVal = character.FindFirstChild("Owner") as ObjectValue | undefined;
        if (ownerVal) {
            if (ownerVal.Value !== undefined) {
                puppetMaster =
                    (
                        game
                            .GetService("Players")
                            .FindFirstChild(ownerVal.Value as string) as Player | undefined
                    )?.Character ?? undefined;
            } else {
                ownerVal.Destroy();
            }
        }
    } else {
        character = playerOrCharacter as unknown as Model;
        if (character.Name === "PuppetModel") {
            const ownerVal = character.FindFirstChild("Owner") as ObjectValue;
            puppetMaster =
                (
                    game
                        .GetService("Players")
                        .FindFirstChild(ownerVal.Value as string) as Player | undefined
                )?.Character ?? undefined;
        }
    }

    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;

    // TODO: shared.CanAttack (excludes "Carryingg")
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
            const acVal = new Instance("Folder");
            acVal.Name = "AirCombo";
            acVal.Parent = effects;
            debrisAddItem(acVal, 1.5);
            const faVal = new Instance("Folder");
            faVal.Name = "ForceAir";
            faVal.Parent = effects;
            debrisAddItem(faVal, 1.5);
        }
        const puppetHum = puppetMaster.FindFirstChildOfClass("Humanoid")!;
        if (
            puppetHum.GetState() === Enum.HumanoidStateType.Freefall ||
            puppetHum.GetState() === Enum.HumanoidStateType.Jumping ||
            puppetEffects.FindFirstChild("ForceAir")
        ) {
            inAir = true;
        }
    }

    const charRoot = character.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    const anims = character.FindFirstChild("Anims") as Folder;

    // ── Air slam (no AirCombo) ───────────────────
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

        humanoid.LoadAnimation(anims.FindFirstChild("Blockbreak") as Animation).Play();

        for (const v of character.GetChildren()) {
            if (v.IsA("BasePart") && (v.Name.match("Arm")[0] || v.Name.match("Leg")[0])) {
                const trail = (
                    game
                        .GetService("ServerStorage")
                        .FindFirstChild("Assets") as Folder
                )
                    .FindFirstChild("TrailPart")!
                    .Clone() as unknown as BasePart;
                trail.Parent = v;
                const weld = new Instance("Weld");
                weld.Part0 = trail;
                weld.Part1 = v as unknown as BasePart;
                weld.C0 = new CFrame(0, 1, 0);
                weld.Parent = trail;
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

        const speedVal = new Instance("IntValue");
        speedVal.Name = "Speed";
        speedVal.Value = -99999;
        speedVal.Parent = effects;

        const jumpVal = new Instance("IntValue");
        jumpVal.Name = "Jump";
        jumpVal.Value = -9999999;
        jumpVal.Parent = effects;

        for (const child of charRoot.GetChildren()) {
            if (child.IsA("BodyVelocity")) child.Destroy();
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

        const soundClone = (script as ModuleScript & { Sound: Sound }).Sound.Clone();
        soundClone.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        (soundClone as Sound & { Playing: boolean }).Playing = true;
        debrisAddItem(soundClone, 1);

        bvel.Velocity = charRoot.CFrame.LookVector.mul(15).add(new Vector3(0, -90, 0));

        debrisAddItem(speedVal, 0.9);
        debrisAddItem(jumpVal, 0.9);
        debrisAddItem(attackingBool, 0.9);

        const TaggedChars = new Map<Model, boolean>();
        let airSlamConn: RBXScriptConnection;

        task.spawn(() => {
            task.wait(0.6);
            airSlamConn!.Disconnect();
        });

        airSlamConn = RunService.Heartbeat.Connect(() => {
            if (!character.FindFirstChild("HumanoidRootPart")) return;
            if (bvel) {
                bvel.Velocity = charRoot.CFrame.LookVector.mul(20).add(new Vector3(0, -80, 0));
            }
            if (
                humanoid.GetState() === Enum.HumanoidStateType.Freefall ||
                humanoid.GetState() === Enum.HumanoidStateType.Jumping
            )
                return;
            bvel.Destroy();
            if (effects.FindFirstChild("Stunned")) return;

            const HitChars = attackService.hitBox(
                character,
                charRoot.CFrame.mul(new CFrame(0, -2, -3)),
                3.5,
            ) as unknown as Model[];
            if (HitChars.size() <= 0) return;

            for (const v of HitChars) {
                if (!TaggedChars.get(v)) {
                    TaggedChars.set(v, true);

                    const behindd = attackService.getBehind(character, v);
                    const vEffects = v.FindFirstChild("Effects") as Folder;

                    let stunn = 1;
                    let knockback: BodyVelocity | undefined = new Instance("BodyVelocity");
                    knockback.MaxForce = new Vector3(100000, 100000, 100000);
                    knockback.Velocity = charRoot.CFrame.LookVector.mul(65);

                    if (vEffects.FindFirstChild("Block")) {
                        knockback = undefined;
                    } else {
                        stunn = 0.5;
                    }

                    const packet = {
                        element: "Tai",
                        typee: "Blunt",
                        damage: 8,
                        stun: stunn,
                        speed: -16,
                        knockback: knockback,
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
                        const rankVal = (
                            (playerOrCharacter as Player | Model).FindFirstChild(
                                "Effects",
                            ) as Folder
                        ).FindFirstChild("Rank") as NumberValue;
                        packet.damage += rankVal.Value / 5;
                    }

                    const vfxTemplate = (script as ModuleScript).FindFirstChild(
                        "HITVFX",
                    ) as unknown as BasePart;
                    const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    let vfx = vfxTemplate.Clone();
                    vfx.Parent = Workspace;
                    ;(vfx as unknown as unknown as BasePart).CFrame = vRoot.CFrame.mul(new CFrame(0, 0, 0));
                    ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                    ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                    ;(vfx as unknown as unknown as BasePart).Anchored = true;
                    emitVfx(vfx);
                    task.delay(2, () => {
                        if (vfx?.IsDescendantOf(game as any)) vfx.Destroy();
                    });

                    damageService.damage(character, v as Model, packet as unknown as DamagePacket);
                }
            }
        });

        return;
    }

    let hit = (puppetMaster
        ? (puppetMaster.FindFirstChild("Effects") as Folder)
        : effects
    ).FindFirstChild("Hit") as IntValue;

    // ── Air combo heavy ──────────────────────────
    if ((inAir || effects.FindFirstChild("ForceAir")) && effects.FindFirstChild("AirCombo") && (effects.FindFirstChild("Hit") as IntValue).Value !== 0) {
        const val = new Instance("BoolValue");
        val.Name = "AirCombo";
        val.Parent = effects;
        debrisAddItem(val, 1.5);

        const noAir = new Instance("BoolValue");
        noAir.Name = "NoAir";
        noAir.Parent = effects;
        debrisAddItem(noAir, 1.5);

        const airHeavyAnim = humanoid.LoadAnimation(
            anims.FindFirstChild("AirHeavy") as Animation,
        );
        airHeavyAnim.Play();

        let last = false;
        if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
            (effects.FindFirstChild("Hit") as IntValue).Value++;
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

        const speedInst = new Instance("IntValue");
        speedInst.Name = "Speed";
        speedInst.Value = -6;
        speedInst.Parent = effects;

        const jumpInst = new Instance("IntValue");
        jumpInst.Name = "Jump";
        jumpInst.Value = -9999999;
        jumpInst.Parent = effects;

        let atclone: BoolValue | undefined;
        let jumpclone: IntValue | undefined;
        if (puppetMaster) {
            atclone = attackingInst.Clone();
            atclone.Parent = puppetMaster.FindFirstChild("Effects") as Folder;
            jumpclone = speedInst.Clone();
            jumpclone.Parent = puppetMaster.FindFirstChild("Effects") as Folder;
        }

        if (!last) {
            debrisAddItem(attackingInst, 1);
            debrisAddItem(speedInst, 1);
            debrisAddItem(jumpInst, 1);
            if (puppetMaster && atclone && jumpclone) {
                debrisAddItem(atclone, 1);
                debrisAddItem(jumpclone, 1);
            }
        } else {
            const normalduration = 1;
            const puppetDuration = 3;
            if (!puppetMaster) {
                speedInst.Value = -600000;
                debrisAddItem(attackingInst, normalduration);
                debrisAddItem(speedInst, normalduration);
                debrisAddItem(jumpInst, normalduration);
            } else {
                speedInst.Value = -600000;
                debrisAddItem(attackingInst, puppetDuration);
                debrisAddItem(speedInst, normalduration);
                debrisAddItem(jumpInst, normalduration);
                if (atclone && jumpclone) {
                    debrisAddItem(atclone, normalduration);
                    debrisAddItem(jumpclone, normalduration);
                }
            }
        }

        let range = 6.5;
        let locked = false;
        let hitsomeone = false;

        task.wait(0.15);

        const swingH = (script as Script & { Swing: Sound }).Swing.Clone();
        swingH.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(swingH, 5);
        swingH.Pitch = math.random(10, 12) / 10;
        (swingH as Sound & { Playing: boolean }).Playing = true;

        let airHeavyConn: RBXScriptConnection;
        task.spawn(() => {
            task.wait(0.1);
            airHeavyConn!.Disconnect();
            if (!hitsomeone) {
                const stunnedVal = new Instance("BoolValue");
                stunnedVal.Name = "Stunned";
                stunnedVal.Parent = effects;
                debrisAddItem(stunnedVal, 0.65);
            }
        });

        airHeavyConn = RunService.Heartbeat.Connect(() => {
            for (const v of (Workspace.FindFirstChild("Alive") as Folder).GetChildren()) {
                if (
                    v.FindFirstChild("Humanoid") &&
                    v !== character &&
                    v.FindFirstChild("HumanoidRootPart")
                ) {
                    const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
                    const mag = charRoot.Position
                        .add(charRoot.CFrame.LookVector.mul(range / 2))
                        .sub(vRoot.Position).Magnitude;
                    if (mag <= range) {
                        if (!locked) {
                            const vEffects = v.FindFirstChild("Effects") as Folder;
                            if (!vEffects.FindFirstChild("KnockedUp")) return;
                            locked = true;
                            hitsomeone = true;

                            const behindd = attackService.getBehind(character, v as unknown as Model);
                            const cust = last ? "Fling" : undefined;

                            for (const child of vRoot.GetChildren()) {
                                if (child.IsA("BodyVelocity")) child.Destroy();
                            }

                            const bvel = new Instance("BodyVelocity");
                            bvel.MaxForce = new Vector3(100000, 100000, 100000);
                            bvel.Velocity = charRoot.CFrame.LookVector.mul(90).add(
                                new Vector3(0, -90, 0),
                            );

                            // Ground slam VFX + debris spawn
                            task.spawn(() => {
                                let ef: RBXScriptConnection;
                                ef = RunService.Heartbeat.Connect(() => {
                                    if (bvel && v.FindFirstChild("HumanoidRootPart")) {
                                        bvel.Destroy();
                                        const ignore = [
                                            Workspace.FindFirstChild("Alive"),
                                            Workspace.FindFirstChild("Projectiles"),
                                        ];
                                        const ray = new Ray(
                                            vRoot.Position,
                                            vRoot.CFrame.UpVector.mul(-5),
                                        );
                                        const [hitFloor] = Workspace.FindPartOnRayWithIgnoreList(
                                            ray,
                                            ignore as Instance[],
                                        );
                                        if (!hitFloor) return;
                                        ef.Disconnect();
                                        task.wait(0.15);
                                        const assets = game
                                            .GetService("ServerStorage")
                                            .FindFirstChild("Assets") as Folder;
                                        if (hitFloor.Name !== "Water") {
                                            const em = (
                                                assets.FindFirstChild("Boom") as ParticleEmitter
                                            ).Clone();
                                            em.Parent = vRoot;
                                            em.Color = new ColorSequence(hitFloor.Color);
                                            em.Emit(5);
                                            debrisAddItem(em, 3);
                                            const explodeSound = (
                                                script as ModuleScript & { Explode: Sound }
                                            ).Explode.Clone();
                                            explodeSound.Parent = v.FindFirstChild("Head") as unknown as BasePart;
                                            (explodeSound as Sound & { Playing: boolean }).Playing = true;
                                            debrisAddItem(explodeSound, 3);
                                            task.spawn(() => {
                                                for (let i = 0; i < 5; i++) {
                                                    const debree = (
                                                        assets.FindFirstChild("Debree") as unknown as BasePart
                                                    ).Clone();
                                                    debree.Parent = Workspace;
                                                    debree.CFrame = vRoot.CFrame.mul(new CFrame(0, 2, 0));
                                                    debree.Material = hitFloor.Material;
                                                    debree.BrickColor = hitFloor.BrickColor;
                                                    debree.Velocity = new Vector3(
                                                        math.random(-15, 15),
                                                        60,
                                                        math.random(-15, 15),
                                                    );
                                                    debree.RotVelocity = new Vector3(
                                                        math.random(-5, 5),
                                                        math.random(-5, 5),
                                                        math.random(-5, 5),
                                                    );
                                                    debrisAddItem(debree, 4);
                                                }
                                            });
                                        } else {
                                            const em = (
                                                assets.FindFirstChild("Water") as ParticleEmitter
                                            ).Clone();
                                            em.Parent = vRoot;
                                            em.Emit(8);
                                            debrisAddItem(em, 3);
                                            const splashSound = (
                                                script as ModuleScript & { Splash: Sound }
                                            ).Splash.Clone();
                                            splashSound.Parent = v.FindFirstChild("Head") as unknown as BasePart;
                                            (splashSound as Sound & { Playing: boolean }).Playing = true;
                                            debrisAddItem(splashSound, 3);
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
                                const rankVal = (
                                    (playerOrCharacter as Player | Model).FindFirstChild(
                                        "Effects",
                                    ) as Folder
                                ).FindFirstChild("Rank") as NumberValue;
                                packet.damage += rankVal.Value / 5;
                            }

                            const vfxTemplate = (script as ModuleScript).FindFirstChild(
                                "HITVFX",
                            ) as unknown as BasePart;
                            let vfx = vfxTemplate.Clone();
                            vfx.Parent = Workspace;
                            ;(vfx as unknown as unknown as BasePart).CFrame = vRoot.CFrame.mul(new CFrame(0, 0, 0));
                            ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                            ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                            ;(vfx as unknown as unknown as BasePart).Anchored = true;
                            emitVfx(vfx);
                            task.delay(2, () => {
                                if (vfx?.IsDescendantOf(game)) vfx.Destroy();
                            });

                            damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                        }
                    }
                }
            }
        });

        return;
    }

    if (effects.FindFirstChild("AirCombo") && inAir) return;

    // Floor material check
    if (
        humanoid.FloorMaterial === Enum.Material.Air &&
        !Players.GetPlayerFromCharacter(character.Parent as unknown as Model) &&
        !character.FindFirstChild("Owner")
    ) {
        return;
    }

    // ── Normal ground heavy ──────────────────────
    const groundHeavyAnim = humanoid.LoadAnimation(
        anims.FindFirstChild("Heavy" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
    );
    groundHeavyAnim.Play();

    let last = false;
    if ((effects.FindFirstChild("Hit") as IntValue).Value < 4) {
        (effects.FindFirstChild("Hit") as IntValue).Value++;
    } else {
        (effects.FindFirstChild("Hit") as IntValue).Value = 0;
        last = true;
    }

    const lastHit = (effects.FindFirstChild("Hit") as IntValue).Value;
    task.spawn(() => {
        task.wait(1.35);
        if ((effects.FindFirstChild("Hit") as IntValue).Value === lastHit) (effects.FindFirstChild("Hit") as IntValue).Value = 0;
    });

    const attackingInst = new Instance("BoolValue");
    attackingInst.Name = "Attacking";
    attackingInst.Parent = effects;

    const speedInst = new Instance("IntValue");
    speedInst.Name = "Speed";
    speedInst.Value = -10;
    speedInst.Parent = effects;

    const jumpInst = new Instance("IntValue");
    jumpInst.Name = "Jump";
    jumpInst.Value = -9999999;
    jumpInst.Parent = effects;

    let atclone: BoolValue | undefined;
    let jumpclone: IntValue | undefined;
    if (puppetMaster) {
        atclone = attackingInst.Clone();
        atclone.Parent = puppetMaster.FindFirstChild("Effects") as Folder;
        jumpclone = speedInst.Clone();
        jumpclone.Parent = puppetMaster.FindFirstChild("Effects") as Folder;
    }

    if (last) {
        const fuckOff = new Instance("BoolValue");
        fuckOff.Name = "NoAirM2";
        fuckOff.Parent = effects;
        debrisAddItem(fuckOff, 1.8);
    }

    if (!last) {
        let def = 0.6;
        for (const child of effects.GetChildren()) {
            if (child.Name === "ComboBoost") def -= (child as NumberValue).Value;
        }
        debrisAddItem(attackingInst, def);
        debrisAddItem(speedInst, def + 0.15);
        debrisAddItem(jumpInst, def + 0.15);
        if (puppetMaster && atclone && jumpclone) {
            debrisAddItem(atclone, def);
            debrisAddItem(jumpclone, def);
        }
    } else {
        const normalduration = 0.6;
        const puppetDuration = 0.8;
        if (!puppetMaster) {
            speedInst.Value = -600000;
            debrisAddItem(attackingInst, normalduration);
            debrisAddItem(speedInst, normalduration);
            debrisAddItem(jumpInst, normalduration);
        } else {
            speedInst.Value = -600000;
            debrisAddItem(attackingInst, puppetDuration);
            debrisAddItem(speedInst, normalduration);
            debrisAddItem(jumpInst, normalduration);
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

    const swingGH = (script as Script & { Swing: Sound }).Swing.Clone();
    swingGH.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
    debrisAddItem(swingGH, 5);
    swingGH.Pitch = math.random(8, 10) / 10;
    (swingGH as Sound & { Playing: boolean }).Playing = true;

    const TaggedCharsH = new Map<Model, boolean>();
    let groundHeavyConn: RBXScriptConnection;

    task.spawn(() => {
        task.wait(0.2);
        groundHeavyConn!.Disconnect();
    });

    groundHeavyConn = RunService.Heartbeat.Connect(() => {
        if (effects.FindFirstChild("Stunned")) return;

        const HitChars = attackService.hitBox(
            character,
            charRoot.CFrame.mul(new CFrame(0, 0, -3)),
            3.25,
        ) as unknown as Model[];
        if (HitChars.size() <= 0) return;

        for (const v of HitChars) {
            if (!TaggedCharsH.get(v)) {
                TaggedCharsH.set(v, true);

                const behindd = attackService.getBehind(character, v);
                const vEffects = v.FindFirstChild("Effects") as Folder;
                const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart;

                const bvel = new Instance("BodyVelocity");
                bvel.MaxForce = new Vector3(100000, 0, 100000);

                let cust: string | undefined;
                let timeed = 0.1;
                let stunnedd = 0.65;
                let animspeedd = 1;

                if (last) {
                    if (!vEffects.FindFirstChild("Block") || behindd) {
                        bvel.MaxForce = new Vector3(100000, 100000, 100000);
                        bvel.Velocity = charRoot.CFrame.LookVector.mul(20).add(
                            new Vector3(0, 15, 0),
                        );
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
                    bvel.Velocity = charRoot.CFrame.LookVector.mul(15);
                }

                if (!last) {
                    const c = bvel.Clone();
                    c.Parent = charRoot;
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

                if (puppetMaster) {
                    const rankVal = (
                        (playerOrCharacter as Player | Model).FindFirstChild(
                            "Effects",
                        ) as Folder
                    ).FindFirstChild("Rank") as NumberValue;
                    packet.damage += rankVal.Value / 5;
                }

                const vfxTemplate = (script as ModuleScript).FindFirstChild("HITVFX") as unknown as BasePart;
                let vfx = vfxTemplate.Clone();
                vfx.Parent = Workspace;
                ;(vfx as unknown as unknown as BasePart).CFrame = vRoot.CFrame.mul(new CFrame(0, 0, 0));
                ;(vfx as unknown as unknown as BasePart).CanCollide = false;
                ;(vfx as unknown as unknown as BasePart).CanTouch = false;
                ;(vfx as unknown as unknown as BasePart).Anchored = true;
                emitVfx(vfx);
                task.delay(2, () => {
                    if (vfx?.IsDescendantOf(game as any)) vfx.Destroy();
                });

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
                        let eConn: RBXScriptConnection;
                        eConn = vEff.ChildAdded.Connect((c) => {
                            if (c.Name === "Stunned") {
                                trueblock.Destroy();
                                eConn.Disconnect();
                            }
                        });
                        task.wait(0.2);
                        eConn.Disconnect();
                    });
                }
            }
        }
    });
}

// ──────────────────────────────────────────────
// PARRY
// ──────────────────────────────────────────────
export function parry(
    attacker: Model,
    victim: Model,
    damageService: DamageService,
): void {
    warn(attacker.Name + " Has parried " + victim.Name);

    const hum2 = victim.FindFirstChildOfClass("Humanoid");
    const anim2 = (script as ModuleScript).FindFirstChild("Victim") as Animation | undefined;
    if (hum2 && anim2) {
        const animTrack2 = hum2.LoadAnimation(anim2 as Animation);
        animTrack2.Looped = false;
        animTrack2.Play();
    }

    const Sfx = new Instance("Sound");
    Sfx.SoundId = "rbxassetid://7850131259";
    Sfx.Parent = attacker.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    Sfx.Play();
    Sfx.Ended.Connect(() => Sfx.Destroy());

    const fxTemplate = (script as ModuleScript).FindFirstChild("Parry") as unknown as BasePart;
    const fx = fxTemplate.Clone();
    const arm =
        (victim.FindFirstChild("Right Arm") ?? victim.FindFirstChild("RightArm")) as
            | BasePart
            | undefined;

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
        warn("No arm found on victim");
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

    task.delay(5, () => {
        if (fx?.IsDescendantOf(game)) fx.Destroy();
    });

    const victimRoot = victim.FindFirstChild("HumanoidRootPart") as unknown as BasePart;
    const hbTemplate = (script as ModuleScript).FindFirstChild("HB") as unknown as BasePart;
    const hb = hbTemplate.Clone();
    hb.Parent = Workspace;
    hb.CFrame = victimRoot.CFrame.mul(new CFrame(0, 0, -2));
    hb.Anchored = true;
    hb.CanCollide = false;
    hb.Transparency = 1;
    task.delay(0.5, () => {
        if (hb?.IsDescendantOf(game)) hb.Destroy();
    });

    const tagged = new Map<Model, boolean>();
    hb.Touched.Connect((hitPart) => {
        const hitParent = hitPart.Parent as unknown as Model;
        if (
            hitParent &&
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
}

// ──────────────────────────────────────────────
// BLOCK
// ──────────────────────────────────────────────
export function block(playerOrCharacter: Player | Model, state: boolean): void {
    let character: Model;
    if (playerOrCharacter.IsA("Player")) {
        character = playerOrCharacter.Character!;
    } else {
        character = playerOrCharacter as unknown as Model;
    }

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
            const anim = humanoid.LoadAnimation(
                (character.FindFirstChild("Anims") as Folder).FindFirstChild("Block") as Animation,
            );
            anim.Name = "Block";
            anim.Play();
        }

        const speedVal = new Instance("IntValue");
        speedVal.Name = "Speed";
        speedVal.Value = -8;
        speedVal.Parent = effects;

        const jumpVal = new Instance("IntValue");
        jumpVal.Name = "Jump";
        jumpVal.Value = -99999999;
        jumpVal.Parent = effects;

        const blockVal = new Instance("StringValue");
        blockVal.Name = "Block";
        blockVal.Value = "Blunt";
        blockVal.Parent = effects;

        const b1 = new Instance("Folder");
        b1.Name = "Block";
        b1.Parent = speedVal;

        const b2 = new Instance("Folder");
        b2.Name = "Block";
        b2.Parent = jumpVal;

        const b3 = new Instance("Folder");
        b3.Name = "Block";
        b3.Parent = blockVal;

        const ribcage = character.FindFirstChild("Ribcage");
        const itachiSusanoo = character.FindFirstChild("ItachiSusanoo");
        const rightSand = character.FindFirstChild("RightSand");

        if (ribcage) {
            const ribAnimator = (ribcage as unknown as Model)
                .FindFirstChild("AnimationController")!
                .FindFirstChild("Animator") as Animator;
            const ribAnim = ribAnimator.LoadAnimation(
                (character.FindFirstChild("Anims") as Folder).FindFirstChild("RibBlock") as Animation,
            );
            ribAnim.Name = "Block";
            ribAnim.Play();
            const boost = new Instance("NumberValue");
            boost.Name = "DefenseBoost";
            boost.Value = 0.7;
            boost.Parent = effects;
            const b4 = new Instance("Folder");
            b4.Name = "Block";
            b4.Parent = boost;
        } else if (itachiSusanoo) {
            const boost = new Instance("NumberValue");
            boost.Name = "DefenseBoost";
            boost.Value = 0;
            boost.Parent = effects;
            const b4 = new Instance("Folder");
            b4.Name = "Block";
            b4.Parent = boost;
            const susHum = (itachiSusanoo as unknown as Model).FindFirstChildOfClass("Humanoid")!;
            const susAnim = susHum.LoadAnimation(
                (character.FindFirstChild("Anims") as Folder).FindFirstChild(
                    "ItachiSusanooBlock",
                ) as Animation,
            );
            susAnim.Name = "Block";
            susAnim.Play();
        }

        if (rightSand) {
            const boost = new Instance("NumberValue");
            boost.Name = "DefenseBoost";
            boost.Value = 0.8;
            boost.Parent = effects;
            const b4 = new Instance("Folder");
            b4.Name = "Block";
            b4.Parent = boost;
            const sandAnimController = (rightSand as unknown as Model).FindFirstChild(
                "AnimationController",
            ) as AnimationController;
            const sandAnim = sandAnimController.LoadAnimation(
                (character.FindFirstChild("Anims") as Folder).FindFirstChild(
                    "SandHandsBlock",
                ) as Animation,
            );
            sandAnim.Name = "Block";
            sandAnim.Play();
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

        for (const track of humanoid.GetPlayingAnimationTracks()) {
            if (track.Name === "Block") track.Stop();
        }
        for (const child of effects.GetChildren()) {
            if (child.FindFirstChild("Block")) child.Destroy();
        }

        const ribcage = character.FindFirstChild("Ribcage");
        if (ribcage) {
            const ribAnimator = (ribcage as unknown as Model)
                .FindFirstChild("AnimationController")!
                .FindFirstChild("Animator") as Animator;
            for (const track of ribAnimator.GetPlayingAnimationTracks()) {
                if (track.Name === "Block") track.Stop();
            }
        }

        const itachiSusanoo = character.FindFirstChild("ItachiSusanoo");
        if (itachiSusanoo) {
            const susHum = (itachiSusanoo as unknown as Model).FindFirstChildOfClass("Humanoid")!;
            for (const track of susHum.GetPlayingAnimationTracks()) {
                if (track.Name === "Block") track.Stop();
            }
        }

        const rightSand = character.FindFirstChild("RightSand");
        if (rightSand) {
            const sandAnimController = (rightSand as unknown as Model).FindFirstChild(
                "AnimationController",
            ) as AnimationController;
            for (const track of sandAnimController.GetPlayingAnimationTracks()) {
                if (track.Name === "Block") track.Stop();
            }
        }
    }
}

// ──────────────────────────────────────────────
// SUB
// ──────────────────────────────────────────────
export function sub(playerOrCharacter: Player | Model): void {
    let character: Model;
    if (playerOrCharacter.IsA("Player")) {
        character = playerOrCharacter.Character!;
    } else {
        character = playerOrCharacter as unknown as Model;
    }

    const effects = character.FindFirstChild("Effects") as Folder;

    if ((playerOrCharacter as Player).Name === "iElek") {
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

    let dodgetime = 0.25;
    if (effects.FindFirstChild("UchihaReflex")) dodgetime = 0.5;

    let jutsudodge = 0.5;
    if (effects.FindFirstChild("UchihaReflex")) jutsudodge = 1;

    const subVal = new Instance("BoolValue");
    subVal.Name = "Sub";
    subVal.Parent = effects;
    debrisAddItem(subVal, 0.5);

    const subCDVal = new Instance("BoolValue");
    subCDVal.Name = "SubCD";
    subCDVal.Parent = effects;
    debrisAddItem(subCDVal, 6);

    const dodgeVal = new Instance("BoolValue");
    dodgeVal.Name = "Dodge";
    dodgeVal.Parent = effects;
    debrisAddItem(dodgeVal, dodgetime);

    const jutsuDodgeVal = new Instance("BoolValue");
    jutsuDodgeVal.Name = "JutsuDodge";
    jutsuDodgeVal.Parent = effects;
    debrisAddItem(jutsuDodgeVal, jutsudodge);
}
