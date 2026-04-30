const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, 'src/server/combat');

const weapons = [
    "ChakraLongswords.ts", "ChakraScalpel.ts", "CloudCutter.ts", "CrowPuppet.ts",
    "Crystallization.ts", "ExecutionersBlade.ts", "HashiramasLongSword.ts",
    "NanashakuJitte.ts", "Nuibari.ts", "Pitchfork.ts", "PoisonScythe.ts",
    "PuppetDuelist.ts", "PuppetDuelistChidori.ts", "Ragnarok.ts", "raijin.ts",
    "RainScythe.ts", "Samehada.ts", "Shichiseiken.ts", "ShoScythe.ts",
    "SnowflakeChakrams.ts", "SSpear.ts", "SwordOfKusanagi.ts",
    "WeakerBlackRod.ts", "WukongStaff.ts", "XiBlades.ts", "XiTanto.ts", "Yeti.ts"
];

for (const weapon of weapons) {
    const filePath = path.join(outDir, weapon);
    if (!fs.existsSync(filePath)) continue;

    let tsCode = fs.readFileSync(filePath, 'utf8');

    // Remove legacy module boilerplate
    tsCode = tsCode.replace(/const AttackService.*/g, '');
    tsCode = tsCode.replace(/const DamageService.*/g, '');
    tsCode = tsCode.replace(/const shared.*/g, '');
    tsCode = tsCode.replace(/^return light/gm, '');
    tsCode = tsCode.replace(/^return block/gm, '');
    tsCode = tsCode.replace(/^return heavy/gm, '');
    tsCode = tsCode.replace(/^return parry/gm, '');

    // Method calls: object:Method() -> object.Method()
    tsCode = tsCode.replace(/(\w+):([a-zA-Z0-9_]+)\(/g, '$1.$2(');

    // Fix if conditions: if xxx { -> if (xxx) {
    tsCode = tsCode.replace(/^(\s*)if\s+([^{]+?)\s*\{/gm, '$1if ($2) {');
    tsCode = tsCode.replace(/^(\s*)\} else if\s+([^{]+?)\s*\{/gm, '$1} else if ($2) {');

    // let/const variables
    tsCode = tsCode.replace(/\blocal\s+([a-zA-Z0-9_]+)\s*$/gm, 'let $1: any;');
    tsCode = tsCode.replace(/\bconst\s+(inAir|hitted|last|first|locked|hitsomeone|blocktime|dmg|stunn)\s*=/g, 'let $1 =');
    
    // Functions
    tsCode = tsCode.replace(/function\((.*?)\)/g, '($1) => {');
    tsCode = tsCode.replace(/spawn\(/g, 'task.spawn(');
    tsCode = tsCode.replace(/wait\(/g, 'task.wait(');

    // Object literals syntax (`key = value,` -> `key: value,`)
    tsCode = tsCode.replace(/(\s+)([a-zA-Z0-9_]+)\s*=\s*(.*?),/g, (match, space, key, value) => {
        // Only do this inside packets or tables; a hacky heuristic is anything that looks like property assignment
        return `${space}${key}: ${value},`;
    });

    // Replace typical roblox specific constructs
    tsCode = tsCode.replace(/TweenInfo\.new/g, 'new TweenInfo');
    tsCode = tsCode.replace(/script\.Swing\.Clone\(\)/g, '(script as any).Swing.Clone() as Sound');
    tsCode = tsCode.replace(/script\.AirComboVel\.Clone\(\)/g, '(script as any).AirComboVel.Clone() as BodyVelocity & { Time: IntValue; Script: Script }');
    
    tsCode = tsCode.replace(/character\.HumanoidRootPart/g, '(character.FindFirstChild("HumanoidRootPart") as BasePart)');
    tsCode = tsCode.replace(/character\.Effects/g, '(character.FindFirstChild("Effects") as Folder)');
    tsCode = tsCode.replace(/character\.Anims/g, '(character.FindFirstChild("Anims") as Folder)');
    tsCode = tsCode.replace(/v\.Effects/g, '(v.FindFirstChild("Effects") as Folder)');
    tsCode = tsCode.replace(/v\.HumanoidRootPart/g, '(v.FindFirstChild("HumanoidRootPart") as BasePart)');
    tsCode = tsCode.replace(/v\.Humanoid/g, '(v.FindFirstChild("Humanoid") as Humanoid)');
    
    // Fix `game["Run Service"]`
    tsCode = tsCode.replace(/game\["Run Service"\]\.Heartbeat\.connect/g, 'game.GetService("RunService").Heartbeat.Connect');
    tsCode = tsCode.replace(/\.connect\(/g, '.Connect(');
    
    // Fix lengths
    tsCode = tsCode.replace(/#HitChars/g, 'HitChars.size()');
    
    // Fix string concatenation
    tsCode = tsCode.replace(/\.\./g, ' + ');

    fs.writeFileSync(filePath, tsCode);
    console.log(`Fixed: ${weapon}`);
}
