const fs = require('fs');
const path = require('path');

const dir = 'src/server/combat';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');

    // Remove the DamagePacket import and cast packet to any
    content = content.replace(/import\s+\{\s*DamagePacket\s*\}\s+from\s+"server\/services\/DamageService";\n?/g, '');
    content = content.replace(/packet\s+as\s+unknown\s+as\s+DamagePacket/g, 'packet as any');
    content = content.replace(/packet\s+as\s+DamagePacket/g, 'packet as any');

    // Fix bv1, bv2
    // It's `let bv1 = ...` or `const bv1 = ...`
    content = content.replace(/const\s+bv1/g, 'let bv1: any');
    content = content.replace(/let\s+bv1(\s*=\s*)([^:\n]+)/g, (match, p1, p2) => {
        if (p2 && !p2.includes('any')) return `let bv1: any${p1}${p2}`;
        return match;
    });

    // CFrame(...) calls: TS2349 CFrame has no call signatures
    // e.g. root.CFrame.LookVector * CFrame(...) -> this is wrong! In Roblox math, CFrame(...) is created via new CFrame(...) 
    // Wait, the error is: `Type 'boolean' is not assignable to type 'CFrame'`
    // Let's replace `new CFrame(...)` where it shouldn't be? No, `offset = true`?
    // Let's check what it actually is in Samehada!
    
    // Convert object property assignment `bleed = true` back to `bleed: true` if it got mangled inside objects 
    // Actually, `let bleedd = true` inside an object literal is wrong.
    content = content.replace(/let\s+bleedd\s*=\s*false/g, 'bleedd: false');
    content = content.replace(/let\s+doBleed\s*=\s*false/g, 'doBleed: false');
    content = content.replace(/let\s+doStabby\s*=\s*false/g, 'doStabby: false');
    content = content.replace(/let\s+offset\s*=\s*/g, 'offset: ');

    // For `TweenInfo` call signatures
    content = content.replace(/new\s+new\s+TweenInfo/g, 'new TweenInfo');

    // For `Task.wait` and `RunService.Heartbeat` vs variables
    content = content.replace(/ task\.wait/g, ' task.wait');

    // Types Yotsuki vs Rai
    content = content.replace(/==(\s*)"(Yotsuki|Rai)"(\s*as\s+string)?/g, '==$1("$2" as string)');

    // For `_G`
    content = content.replace(/_G\.CheckVil/g, '(_G as any).CheckVil');
    content = content.replace(/_G\.PlayerData/g, '(_G as any).PlayerData');
    content = content.replace(/_G\.CheckAlly/g, '(_G as any).CheckAlly');

    // player.Character
    content = content.replace(/v\.Character/g, '(v as any).Character');
    content = content.replace(/v\.Rank/g, '(v as any).Rank');
    content = content.replace(/playerstats\.Village/g, '(playerstats as any).Village');

    // ServerStorage.PlayerData
    // Already did replace `ServerStorage.PlayerData` to `ServerStorage.FindFirstChild("PlayerData")`
    content = content.replace(/ServerStorage\.FindFirstChild\("PlayerData"\)\[tostring\((.*?)\)\]/g, 'ServerStorage.FindFirstChild("PlayerData")?.FindFirstChild(tostring($1))');


    // ParryService
    content = content.replace(/import\s+.*ParryService.*(\n|$)/g, '');
    content = content.replace(/import\s+.*KatanaParry.*(\n|$)/g, '');

    // `Type 'boolean' is not assignable to type 'CFrame'`
    // e.g. `behind: new CFrame(0, 0, 5)` -> Oh my god, `behind: true` was the logic and it got replaced to `behind: new CFrame`??
    // Let's read Samehada to see where it comes from!

    fs.writeFileSync(path.join(dir, file), content);
});

console.log("Applied fix 5.");
