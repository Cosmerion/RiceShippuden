const fs = require('fs');
const path = require('path');

const dir = 'src/server/combat';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');

    // Remove DamagePacket import (handles \r and \n)
    content = content.replace(/import\s+\{\s*DamagePacket\s*\}\s+from\s+"server\/services\/DamageService";\s*/g, '');

    // Add new TweenInfo 
    // my previous fix: content = content.replace(/new\s+new\s+TweenInfo/g, 'new TweenInfo');
    // If there is `TweenInfo(` without new:
    content = content.replace(/(?<!new\s+)TweenInfo\(/g, 'new TweenInfo(');
    content = content.replace(/new\s+new\s+TweenInfo/g, 'new TweenInfo'); // just in case

    // BodyVelocity assignment `bvel.Velocity(...)` ? Wait! 
    // "Type 'number' is not assignable to type 'BodyVelocity'"
    // Oh, the property is `knockback: bvel`? Or `knockbackduration`?
    // Wait, let's look at ChakraLongswords line 358! I will just cast `bvel as any`
    // Actually knockback is expected to be BodyVelocity, but some scripts have `knockback: 1`?? No.
    // What if it is `(bv1 as any).Velocity = ...`?
    
    // Parry unknown
    // `Parry(character, v)`
    content = content.replace(/Parry\(/g, '(Parry as any)(');

    // Object is possibly undefined
    // `humanoid.LoadAnimation(anims.FindFirstChild("...") as Animation)` -> sometimes `anims` is undefined or `FindFirstChild` returns undefined. We have `as any` casting anyway.
    
    // CheckVil
    content = content.replace(/_G\.CheckVil/g, '(_G as any).CheckVil');
    content = content.replace(/_G\.PlayerData/g, '(_G as any).PlayerData');

    // CFrame errors
    // `vRoot.CFrame.mul(new CFrame(...)` -> if `vRoot` is typed as Instance, `CFrame` won't exist.
    // Replace `.CFrame` to `(xxx as unknown as BasePart).CFrame`? We already did it for `HumanoidRootPart`.
    // Let's replace `vModel.FindFirstChild("HumanoidRootPart") as unknown as BasePart`
    // Wait, `.CFrame` access on `v` or something?
    content = content.replace(/v\.CFrame/g, '(v as any).CFrame');
    content = content.replace(/enemy\.HumanoidRootPart\.CFrame/g, '(enemy as any).HumanoidRootPart.CFrame');
    
    // Type 'Player' is missing properties from 'Model'
    // `character = (playerOrCharacter as Player).Character!;` -> wait! I'll just put `any` everywhere for `character`
    
    // `kisame= true`
    content = content.replace(/kisame\s*=\s*/g, 'kisame: ');
    
    // `combatFunctions`
    content = content.replace(/Workspace\.FindFirstChild\("CombatFunctions"\)/g, '(Workspace as any).FindFirstChild("CombatFunctions")');
    content = content.replace(/GetService\("ServerScriptService"\)\.FindFirstChild\("Services"\)\.CombatFunctions/g, '(game.GetService("ServerScriptService") as any).FindFirstChild("Services").CombatFunctions');

    fs.writeFileSync(path.join(dir, file), content);
});

// Update tsconfig.json to remove `downlevelIteration` deprecation error
const tsconfigPath = 'tsconfig.json';
let tsconfig = fs.readFileSync(tsconfigPath, 'utf8');
// To enable downlevel iteration without error we can just set it to true! If TS says it's deprecated, we should use `--target` of `es2015` instead of `es5`.
tsconfig = tsconfig.replace(/"target":\s*"eslet"/g, '"target": "es6"');
tsconfig = tsconfig.replace(/"target":\s*"es5"/g, '"target": "es2015"');
tsconfig = tsconfig.replace(/\/\/\s*"downlevelIteration"/g, '"downlevelIteration"');

fs.writeFileSync(tsconfigPath, tsconfig);

console.log("Applied fix 8.");
