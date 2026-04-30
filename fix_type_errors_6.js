const fs = require('fs');
const path = require('path');

const dir = 'src/server/combat';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');

    // kisame=true inside packet
    content = content.replace(/kisame\s*=\s*true/g, 'kisame: true');
    
    // (Workspace) (vfx as unknown ...
    // Because sometimes `Workspace` does NOT have a semicolon!
    // My previous script might have added semicolon but what about `vfx.Parent = Workspace\n`? Let's just replace all `vfx.Parent = Workspace` with `vfx.Parent = Workspace;`
    // Actually, to be safe, any `(vfx as ...` at the start of the line needs a semicolon before it.
    content = content.replace(/\n(\s*)\(vfx as /g, '\n$1;(vfx as ');
    
    // bv1?.Time -> TS18048 'bv1' is possibly 'undefined'
    // Let's replace `bv1.Time.Value` with `bv1?.Time?.Value` or just `(bv1 as any).Time.Value`
    content = content.replace(/bv1\.Time/g, '(bv1 as any).Time');
    content = content.replace(/bv2\.Time/g, '(bv2 as any).Time');

    // Cannot find name 'i' (for loop iteration)
    // `for (i = 1; i <= ... )` -> `for (let i = 1; i <= ...)`
    content = content.replace(/for\s*\(\s*i\s*=\s*/g, 'for (let i = ');

    // Type undefined is not assignable to Instance
    // e.g. `(character.FindFirstChild("Anims") as Folder)?.FindFirstChild("KatanaCounter")`
    // humanoid.LoadAnimation(...) needs defined
    content = content.replace(/\?\./g, '?.'); // already there
    content = content.replace(/LoadAnimation\(([^?]+)\?\.(.*?)\)/g, 'LoadAnimation($1?.$2 as any)');

    // "Anims") as Folder)?.
    content = content.replace(/as\s+Folder\)\?\./g, 'as any)?.');

    // as Model | undefined
    content = content.replace(/as\s+Model\s*\|\s*undefined/g, 'as Model');

    // `let bv1: any; if (!enemyroot.FindFirstChild... `
    // Let's make sure it's exported correctly
    
    fs.writeFileSync(path.join(dir, file), content);
});

console.log("Applied fix 6.");
