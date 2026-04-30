const fs = require('fs');
const path = require('path');

const dir = 'src/server/combat';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');

    // 1. Add services import
    if (!content.includes('@rbxts/services')) {
        content = 'import { Workspace, RunService, TweenService, Players, ServerStorage, Lighting, ReplicatedStorage } from "@rbxts/services";\n' + content;
    }

    // 2. Remove TweenService / RunService / Workspace redeclarations
    content = content.replace(/const\s+TweenService\s*=\s*(?:[A-Za-z0-9_\.]*\.)?TweenService;?\s*\n?/g, '');
    content = content.replace(/const\s+RunService\s*=\s*(?:[A-Za-z0-9_\.]*\.)?RunService;?\s*\n?/g, '');
    content = content.replace(/const\s+Workspace\s*=\s*(?:[A-Za-z0-9_\.]*\.)?Workspace;?\s*\n?/g, '');

    // 3. Fix attackingConn redeclarations
    content = content.replace(/let\s+attackingConn(\s*:)/g, 'var attackingConn$1');
    content = content.replace(/let\s+airAttackingConn(\s*:)/g, 'var airAttackingConn$1');
    content = content.replace(/let\s+airCDVal(\s*:)/g, 'var airCDVal$1');

    // Fix variables being const but reassigned
    for (const vName of ['vfx', 'range', 'a', 'Cancel', 'parrycd', 'doBleed', 'hit', 'tweenPart', 'lowest', 'noTP', 'bb', 'canShock']) {
        let regex = new RegExp(`const\\s+${vName}\\s*=`, 'g');
        content = content.replace(regex, `let ${vName} =`);
    }

    // 4. TweenInfo no call signatures
    content = content.replace(/TweenInfo\.new\s*\(/g, 'new TweenInfo(');
    content = content.replace(/(?<!new\s)TweenInfo\s*\(/g, 'new (TweenInfo as any)(');

    // 5. Some missing properties fixes
    content = content.replace(/game\.Workspace/g, 'Workspace');
    content = content.replace(/\(character\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)/g, '(character.FindFirstChild("HumanoidRootPart") as unknown as BasePart)');
    content = content.replace(/Workspace\.Alive/g, '(Workspace.FindFirstChild("Alive") as Folder)');
    content = content.replace(/\(Workspace\.FindFirstChild\("Alive"\) as Folder\)\.GetChildren\(\)\s+as\s+any\[\]/g, '((Workspace.FindFirstChild("Alive") as Folder)?.GetChildren() || []) as unknown as Model[]');

    // Fix bv1 / bv2 (block scoping issues)
    content = content.replace(/if\s*\(\!\(character\.FindFirstChild\("HumanoidRootPart"\)\s*as\s*BasePart\)\.FindFirstChild\("AirComboVel"\)\)\s*\{\s*const\s+bv1/g, 'let bv1: any; if (!(character.FindFirstChild("HumanoidRootPart") as BasePart).FindFirstChild("AirComboVel")) { bv1');
    content = content.replace(/if\s*\(\!enemyroot\.FindFirstChild\("AirComboVel"\)\)\s*\{\s*const\s+bv2/g, 'let bv2: any; if (!enemyroot.FindFirstChild("AirComboVel")) { bv2');
    
    // Fix bv1 / bv2 when fallback does not catch
    content = content.replace(/const\s+bv1\s*=\s*(script\s*as\s*any)\.AirComboVel/g, 'bv1 = $1.AirComboVel');
    content = content.replace(/const\s+bv2\s*=\s*(script\s*as\s*any)\.AirComboVel/g, 'bv2 = $1.AirComboVel');

    // Fix vfx.Clone() - 'vfx' is possibly 'undefined'
    content = content.replace(/(\s*)(vfx\s*=\s*vfx\.Clone\(\))/g, '$1if (!vfx) return;$1$2');

    // Fix CFrame, CanCollide on undefined vfx
    content = content.replace(/vfx\.CFrame/g, '(vfx as unknown as BasePart).CFrame');
    content = content.replace(/vfx\.CanCollide/g, '(vfx as unknown as BasePart).CanCollide');
    content = content.replace(/vfx\.CanTouch/g, '(vfx as unknown as BasePart).CanTouch');
    content = content.replace(/vfx\.Anchored/g, '(vfx as unknown as BasePart).Anchored');

    // Fix KatanaCounter, KatanaBlock... 
    content = content.replace(/\.KatanaCounter/g, '?.FindFirstChild("KatanaCounter")');
    content = content.replace(/\.KunaiCounter/g, '?.FindFirstChild("KunaiCounter")');
    content = content.replace(/\.KatanaBlock/g, '?.FindFirstChild("KatanaBlock")');
    content = content.replace(/\.Block/g, '?.FindFirstChild("Block")');
    content = content.replace(/\.RibBlock/g, '?.FindFirstChild("RibBlock")');
    content = content.replace(/\.ItachiSusanooBlock/g, '?.FindFirstChild("ItachiSusanooBlock")');
    content = content.replace(/\.SandHandsBlock/g, '?.FindFirstChild("SandHandsBlock")');
    content = content.replace(/\.Aircounter/g, '?.FindFirstChild("Aircounter")');

    // Fix packet missing optional properties
    // Actually the easiest way to fix packet type errors when damageService expects some keys:
    // we can just cast packet to `any` when passing to DamageService.damage
    content = content.replace(/DamageService\.damage\(([^,]+),\s*([^,]+),\s*packet\)/g, 'DamageService.damage($1, $2, packet as any)');

    // Fix Model cast errors (e.g. ServerStorage to DataModel)
    content = content.replace(/as\s+Model/g, 'as unknown as Model');
    content = content.replace(/as\s+DataModel/g, 'as unknown as DataModel');
    content = content.replace(/as\s+BasePart/g, 'as unknown as BasePart');

    // Fix Effects missing
    content = content.replace(/\.Effects/g, '?.FindFirstChild("Effects")');

    fs.writeFileSync(path.join(dir, file), content);
});

console.log("Applied deep type fixes.");
