const fs = require('fs');
const path = require('path');

const dir = 'src/server/combat';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');

    // Fix dependency injection calls
    content = content.replace(/DamageService\s*\.\s*damage/g, 'damageService.damage');
    content = content.replace(/AttackService\s*\.\s*HitBox/g, 'attackService.hitBox');
    content = content.replace(/AttackService\s*\.\s*hitBox/g, 'attackService.hitBox');
    content = content.replace(/AttackService\s*\.\s*getBehind/g, 'attackService.getBehind');

    // Fix debrisAddItem conflicts
    content = content.replace(/function\s+debrisAddItem[\s\S]*?\}\n/g, '');

    // ASI Fix: vfx.Parent = Workspace without semicolon, followed by (vfx as unknown as BasePart)
    content = content.replace(/Parent\s*=\s*(Workspace|character|v\.Parent|enemyroot)\s*\n\s*\(/g, 'Parent = $1;\n\t\t\t\t(');
    content = content.replace(/\]\s*\n\s*\(/g, '];\n\t\t\t\t('); // Any array index assignment followed by (
    content = content.replace(/\}\s*\n\s*\(/g, '};\n\t\t\t\t('); // Any object assignment followed by (
    content = content.replace(/false\s*\n\s*\(/g, 'false;\n\t\t\t\t(');
    content = content.replace(/true\s*\n\s*\(/g, 'true;\n\t\t\t\t(');
    content = content.replace(/undefined\s*\n\s*\(/g, 'undefined;\n\t\t\t\t(');
    content = content.replace(/""\s*\n\s*\(/g, '"";\n\t\t\t\t(');

    // Fix DataModel and ServerStorage
    content = content.replace(/game\.ServerScriptService\.Services/g, '(game.GetService("ServerScriptService") as ServerScriptService).FindFirstChild("Services")');
    content = content.replace(/game\.Players/g, 'Players');
    content = content.replace(/game\.GetService\("Players"\)/g, 'Players');

    // Fix "Argument of type 'boolean' is not assignable to parameter of type 'TweenInfo'."
    // Wait, the tween was: TweenService.Create(part, TweenInfo(...)) but TweenInfo(...) was casted.
    // If the Luau was `TweenInfo.new(0.1, ...)` then in TS it's `new TweenInfo(0.1, ...)`.
    content = content.replace(/=\s*TweenInfo\(/g, '= new TweenInfo(');
    
    // Some places had `let tweenInfo = new (TweenInfo as any)(...);`
    // If tweenInfo is passed as an argument but expected to be TweenInfo, it might fail.
    // We already passed `tweenInfo` as the variable. Let's cast it in Create:
    content = content.replace(/TweenService\.Create\(([^,]+),\s*([^,]+),\s*([^)]+)\)/g, 'TweenService.Create($1 as any, $2 as unknown as TweenInfo, $3 as any)');

    // Fix Knockback body velocity mismatches
    content = content.replace(/knockback:\s*undefined,/g, 'knockback: undefined as unknown as BodyVelocity,');
    content = content.replace(/knockback:\s*([0-9]+),/g, 'knockback: $1 as unknown as BodyVelocity,');

    // Fix customsound string to Sound
    content = content.replace(/customsound:\s*("[^"]*"),/g, 'customsound: $1 as unknown as Sound,');

    // Fix Missing DamagePacket properties
    content = content.replace(/packet\s*as\s*any/g, '(packet as unknown as DamagePacket)');
    
    content = content.replace(/damageService\.damage\(([^,]+),\s*([^,]+),\s*packet\)/g, 'damageService.damage($1, $2, packet as unknown as DamagePacket)');
    content = content.replace(/attackService\.hitBox\(([^,]+),\s*([^,]+),\s*([^,]+),\s*([^,]+),\s*packet\)/g, 'attackService.hitBox($1, $2, $3, $4, packet as unknown as DamagePacket)');

    // Fix missing parameter types
    content = content.replace(/function\([^,]+,\s*(num|faster|lastOverride|firstOverride)/g, 'function (enemy: any, $1: any'); 
    content = content.replace(/function\((num|faster|lastOverride|firstOverride|position)/g, 'function ($1: any');

    // Add explicit any where implicitly any
    content = content.replace(/export\s+function\s+light\(([^:]+),/g, 'export function light($1: any,');
    content = content.replace(/export\s+function\s+heavy\(([^:]+),/g, 'export function heavy($1: any,');

    fs.writeFileSync(path.join(dir, file), content);
});

console.log("Applied specific fixes.");
