import { RunService } from "@rbxts/services";
import { DamagePacket } from "server/services/DamageService";
// src/server/combat/FlamingKunai.ts
// Flaming Kunai has only: Light + Block (no Heavy, Parry, or Sub modules found)
import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import { Workspace, TweenService } from "@rbxts/services";
import {
    debrisAddItem,
} from "server/combat/CombatUtil";

// ----------------------------------------------
// LIGHT
// ----------------------------------------------
export function light(
    playerOrCharacter: Player | Model,
    damageService: DamageService,
    attackService: AttackService,
): void {
    let character: Model;
    if (playerOrCharacter.IsA("Player")) {
        character = playerOrCharacter.Character!;
    } else {
        character = playerOrCharacter as unknown as Model;
    }

    const humanoid = character.FindFirstChildOfClass("Humanoid")!;
    const effects = character.FindFirstChild("Effects") as Folder;

    // TODO: shared.CanAttack
    const canAttack = true;
    if (!canAttack) return;

    // Enable Kunai trail briefly
    for (const v of character.GetChildren()) {
        if (v.Name === "Kunai" && v.FindFirstChild("Trail")) {
            const trail = v.FindFirstChild("Trail") as Trail;
            trail.Enabled = true;
            task.spawn(() => {
                task.wait(0.3);
                trail.Enabled = false;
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
    const anims = character.FindFirstChild("Anims") as Folder;

    // -- Air counter ------------------------------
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

        humanoid.LoadAnimation(anims.FindFirstChild("KunaiCounter") as Animation).Play();

        const bvelStop = new Instance("BodyVelocity");
        bvelStop.MaxForce = new Vector3(10000, 10000, 10000);
        bvelStop.Velocity = new Vector3(0, 0, 0);
        bvelStop.Parent = charRoot;
        debrisAddItem(bvelStop, 0.3);

        const attackingBool = new Instance("BoolValue");
        attackingBool.Name = "Attacking";
        attackingBool.Parent = effects;
        debrisAddItem(attackingBool, 0.8);

        task.wait(0.1);

        // TODO: move Swing asset to ReplicatedStorage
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
                if (v.FindFirstChild("Humanoid") && v !== character) {
                    const vRoot = v.FindFirstChild("HumanoidRootPart") as unknown as BasePart | undefined;
                    if (!vRoot) continue;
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
                        const tween = TweenService.Create(charRoot as any, tweenInfo as unknown as TweenInfo, {
                            CFrame: new CFrame(position as any),
                        });
                        tween.Play();
                        tween.Completed.Connect(() => {
                            charRoot.Anchored = false;
                        });

                        const bvel = new Instance("BodyVelocity");
                        bvel.MaxForce = new Vector3(100000, 100000, 100000);
                        bvel.Velocity = new CFrame(charRoot.Position, vRoot.Position).LookVector.mul(50);

                        let stunn = 1;
                        if (vEffects.FindFirstChild("KnockedUp")) stunn = 0;

                        const packet: Record<string, unknown> = {
                            element: "Tai",
                            typee: "Sharp",
                            damage: 6,
                            stun: stunn,
                            speed: -9999,
                            knockback: bvel,
                            knockbackduration: 0.1,
                            blockable: false,
                            blockbreak: false,
                            ragdoll: false,
                            behind: false,
                            customanim: "Fling",
                            speedset: 0,
                        };

                        // UchihaKunaiProcs: switch element to Fire with burn
                        if (effects.FindFirstChild("UchihaKunaiProcs")) {
                            packet.element = "Fire";
                            packet.burntime = 5;
                        }

                        damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                    }
                }
            }
        });

        return;
    }

    let hit = effects.FindFirstChild("Hit") as IntValue;

    // -- Air combo --------------------------------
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

        const anim = humanoid.LoadAnimation(
            anims.FindFirstChild("KunaiAir" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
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

        if (!last) {
            let def = 0.4;
            for (const child of effects.GetChildren()) {
                if (child.Name === "ComboBoost") def -= (child as NumberValue).Value;
            }
            debrisAddItem(attackingInst, def);
            debrisAddItem(speedInst, def + 0.15);
            debrisAddItem(jumpInst, def + 0.15);
        } else {
            speedInst.Value = -600000;
            debrisAddItem(attackingInst, 1);
            debrisAddItem(speedInst, 1);
            debrisAddItem(jumpInst, 1);
        }

        let range = 5.5;
        let locked = false;
        let hitsomeone = false;

        task.wait(0.15);

        // TODO: move Swing asset to ReplicatedStorage
        const swingS = (script as Script & { Swing: Sound }).Swing.Clone();
        swingS.Parent = character.FindFirstChild("Torso") as unknown as BasePart;
        debrisAddItem(swingS, 5);
        swingS.Pitch = math.random(10, 12) / 10;
        (swingS as Sound & { Playing: boolean }).Playing = true;

        var airAttackingConn: RBXScriptConnection;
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
                                (v as unknown as Model).FindFirstChild("HumanoidRootPart")!.CFrame =
                                    charRoot.CFrame
                                        .mul(new CFrame(0, 0, -4))
                                        .mul(CFrame.Angles(0, math.pi, 0));
                                task.wait(0.1);
                                if (!last) {
                                    (v as unknown as Model).FindFirstChild("HumanoidRootPart")!.CFrame =
                                        charRoot.CFrame
                                            .mul(new CFrame(0, 0, -4))
                                            .mul(CFrame.Angles(0, math.pi, 0));
                                }
                            });

                            // Clear non-AirComboVel body velocities
                            for (const child of charRoot.GetChildren()) {
                                if (child.IsA("BodyVelocity") && child.Name !== "AirComboVel")
                                    child.Destroy();
                            }
                            for (const child of vRoot.GetChildren()) {
                                if (child.IsA("BodyVelocity") && child.Name !== "AirComboVel")
                                    child.Destroy();
                            }

                            // AirComboVel attacker
                            // TODO: move AirComboVel asset to ReplicatedStorage
                            let bv1: BodyVelocity | undefined;
                            const existBv1 = charRoot.FindFirstChild("AirComboVel") as
                                | (BodyVelocity & { Time: NumberValue; Script: Script })
                                | undefined;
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

                            // AirComboVel enemy
                            let bv2: BodyVelocity | undefined;
                            const existBv2 = vRoot.FindFirstChild("AirComboVel") as
                                | (BodyVelocity & { Time: NumberValue; Script: Script })
                                | undefined;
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
                                newBv2.Parent = vRoot;
                                if (last) {
                                    const check = new CFrame(
                                        charRoot.Position,
                                        vRoot.Position,
                                    ).LookVector.mul(15);
                                    debrisAddItem(newBv2, 0.1);
                                    newBv2.Velocity = check.mul(5);
                                }
                                bv2 = newBv2;
                            } else {
                                existBv2.Time.Value = 0.8;
                                bv2 = existBv2;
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

                            const packet: Record<string, unknown> = {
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

                            // UchihaKunaiProcs: switch element to Fire with burn
                            if (effects.FindFirstChild("UchihaKunaiProcs")) {
                                packet.element = "Fire";
                                packet.burntime = 5;
                            }

                            damageService.damage(character, v as unknown as Model as Model, packet as unknown as DamagePacket);
                        }
                    }
                }
            }
        });

        return;
    }

    // -- Normal ground combo -----------------------
    const noAirGround = new Instance("BoolValue");
    noAirGround.Name = "NoAir";
    noAirGround.Parent = effects;
    debrisAddItem(noAirGround, 0.55);

    const groundAnim = humanoid.LoadAnimation(
        anims.FindFirstChild("Kunai" + tostring((effects.FindFirstChild("Hit") as IntValue).Value)) as Animation,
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

    if (!last) {
        let def = 0.4;
        for (const child of effects.GetChildren()) {
            if (child.Name === "ComboBoost") def -= (child as NumberValue).Value;
        }
        debrisAddItem(attackingInst, def);
        debrisAddItem(speedInst, def + 0.15);
        debrisAddItem(jumpInst, def + 0.15);
    } else {
        speedInst.Value = -600000;
        debrisAddItem(attackingInst, 1);
        debrisAddItem(speedInst, 1);
        debrisAddItem(jumpInst, 1);
    }

    task.wait(0.2);

    if (effects.FindFirstChild("Stunned")) return;

    // TODO: move Swing asset to ReplicatedStorage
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
        if (effects.FindFirstChild("Stunned")) return;

        const HitChars = attackService.hitBox(
            character,
            charRoot.CFrame.mul(new CFrame(0, 0, -3)),
            3.25,
        ) as unknown as Model[];
        if (HitChars.size() <= 0) return;

        for (const v of HitChars) {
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
                    const c = bvel.Clone();
                    c.Parent = charRoot;
                    debrisAddItem(c, 0.1);
                }

                const packet: Record<string, unknown> = {
                    element: "Tai",
                    typee: "Sharp",
                    damage: 6,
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
                };

                // UchihaKunaiProcs: switch element to Fire with burn
                if (effects.FindFirstChild("UchihaKunaiProcs")) {
                    packet.element = "Fire";
                    packet.burntime = 5;
                }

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

// ----------------------------------------------
// BLOCK
// ----------------------------------------------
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

    if (state === true && !blocking) {
        // TODO: shared.CanAttack
        const canAttack = true;
        if (!canAttack && !effects.FindFirstChild("TrueBlock") && !effects.FindFirstChild("CanBlock")) return;
        if (effects.FindFirstChild("KnockedUp")) return;

        const anim = humanoid.LoadAnimation(
            (character.FindFirstChild("Anims") as Folder).FindFirstChild("Block") as Animation,
        );
        anim.Name = "Block";
        anim.Play();

        const speedVal = new Instance("IntValue");
        speedVal.Name = "Speed";
        speedVal.Value = -8;
        speedVal.Parent = effects;

        const jumpVal = new Instance("IntValue");
        jumpVal.Name = "Jump";
        jumpVal.Value = -99999999;
        jumpVal.Parent = effects;

        // Flaming Kunai blocks as "Sharp"
        const blockVal = new Instance("StringValue");
        blockVal.Name = "Block";
        blockVal.Value = "Sharp";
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

    } else if (state === false) {
        if (!blocking) return;

        for (const track of humanoid.GetPlayingAnimationTracks()) {
            if (track.Name === "Block") track.Stop();
        }
        for (const child of effects.GetChildren()) {
            if (child.FindFirstChild("Block")) child.Destroy();
        }
    }
}
