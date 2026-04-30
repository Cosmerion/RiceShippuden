const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src/ServerScriptService/Services/CombatFunctions');
const outDir = path.join(__dirname, 'src/server/combat');

const missingWeapons = [
    "Chakra Longswords", "Chakra Scalpel", "Cloud Cutter", "Crow Puppet",
    "Crystallization", "Executioner's Blade", "Hashirama's Long Sword",
    "Nanashaku Jitte", "Nuibari", "Pitchfork", "Poison Scythe",
    "Puppet Duelist", "Puppet Duelist Chidori", "Ragnarok", "raijin",
    "Rain Scythe", "Samehada", "Shichiseiken", "ShoScythe",
    "Snowflake Chakrams", "SSpear", "Sword Of Kusanagi",
    "Weaker Black Rod", "Wukong Staff", "Xi Blades", "XiTanto", "Yeti"
];

function sanitizeTs(luaCode, isBlock) {
    let tsCode = luaCode;
    // Comments
    tsCode = tsCode.replace(/--\[\[([\s\S]*?)\]\]/g, '/* $1 */');
    tsCode = tsCode.replace(/--\s?(.*)/g, '// $1');
    
    // Core structure
    if (isBlock) {
        tsCode = tsCode.replace(/^script\.Parent\.OnServerEvent:Connect\(function\((.*?)\)/m, 
            'export function block($1): void {\n  const character = getCharacter(player);');
    } else {
        tsCode = tsCode.replace(/^script\.Parent\.OnServerEvent:Connect\(function\((.*?)\)/m, 
            'export function light($1, damageService: DamageService, attackService: AttackService): void {\n  const character = getCharacter(player);');
    }
    
    // Variables & Functions
    tsCode = tsCode.replace(/\blocal\s+([a-zA-Z0-9_]+)\s*=\s*/g, 'const $1 = ');
    tsCode = tsCode.replace(/function ([a-zA-Z0-9_]+)\((.*?)\)/g, 'function $1($2)');
    
    // Common Roblox objects
    tsCode = tsCode.replace(/game\.Workspace/g, 'game.Workspace');
    tsCode = tsCode.replace(/Workspace|workspace/g, 'game.Workspace');
    tsCode = tsCode.replace(/game\.Debris:AddItem\((.*?), (.*?)\)/g, 'debrisAddItem($1, $2)');
    tsCode = tsCode.replace(/:Wait\(\)/g, '.Wait()');
    tsCode = tsCode.replace(/:Connect\(/g, '.Connect(');
    
    // Syntax
    tsCode = tsCode.replace(/\bmath\.random\b/g, 'math.random');
    tsCode = tsCode.replace(/\bmath\.huge\b/g, 'math.huge');
    tsCode = tsCode.replace(/\bmath\.pi\b/g, 'math.pi');
    tsCode = tsCode.replace(/\bCFrame\.new\b/g, 'new CFrame');
    tsCode = tsCode.replace(/\bCFrame\.Angles\b/g, 'CFrame.Angles');
    tsCode = tsCode.replace(/\bVector3\.new\b/g, 'new Vector3');
    tsCode = tsCode.replace(/\bInstance\.new\((["']\w+["'])(?:,\s*(.*?))?\)/g, (match, type, parent) => {
        return parent ? `new Instance(${type}, ${parent})` : `new Instance(${type})`;
    });
    
    tsCode = tsCode.replace(/\bFindFirstChild\b/g, 'FindFirstChild');
    tsCode = tsCode.replace(/\bWaitForChild\b/g, 'WaitForChild');
    tsCode = tsCode.replace(/\bGetChildren\(\)\b/g, 'GetChildren()');
    
    // Arrays & Loops
    tsCode = tsCode.replace(/for i, ?v in pairs\((.*?)\) do/g, 'for (const v of ($1) as any[]) {');
    tsCode = tsCode.replace(/for ([a-zA-Z0-9_]+), ?([a-zA-Z0-9_]+) in pairs\((.*?)\) do/g, 'for (const $2 of ($3) as any[]) {');
    tsCode = tsCode.replace(/\bthen\b/g, '{');
    tsCode = tsCode.replace(/\belseif\b/g, '} else if');
    tsCode = tsCode.replace(/\belse\b/g, '} else {');
    tsCode = tsCode.replace(/\bend\b/g, '}');
    tsCode = tsCode.replace(/\bnot\s+/g, '!');
    tsCode = tsCode.replace(/\band\s+/g, '&& ');
    tsCode = tsCode.replace(/\bor\s+/g, '|| ');
    tsCode = tsCode.replace(/~=/g, '!==');
    
    // Booleans and Nulls
    tsCode = tsCode.replace(/\bnil\b/g, 'undefined');
    
    // Sub-properties
    tsCode = tsCode.replace(/\.Magnitude\b/g, '.Magnitude');
    tsCode = tsCode.replace(/\.LookVector\b/g, '.LookVector');
    tsCode = tsCode.replace(/\.RightVector\b/g, '.RightVector');
    
    // Wait and spawn
    tsCode = tsCode.replace(/task\.wait\((.*?)\)/g, 'task.wait($1)');
    tsCode = tsCode.replace(/task\.delay\((.*?),\s*function\(\)/g, 'task.delay($1, () => {');
    tsCode = tsCode.replace(/task\.spawn\(function\(\)/g, 'task.spawn(() => {');
    
    // Raycasting
    tsCode = tsCode.replace(/Ray\.new\b/g, 'new Ray');
    tsCode = tsCode.replace(/FindPartOnRay\b/g, 'FindPartOnRay');
    
    // Enums
    tsCode = tsCode.replace(/Enum\.HumanoidStateType\.Freefall/g, 'Enum.HumanoidStateType.Freefall');
    tsCode = tsCode.replace(/Enum\.HumanoidStateType\.Jumping/g, 'Enum.HumanoidStateType.Jumping');
    
    // Types & specific fixups
    tsCode = tsCode.replace(/local ([a-zA-Z0-9_]+) = player\.Character/g, 'const $1 = getCharacter(player);');
    
    // Basic packet formatting
    tsCode = tsCode.replace(/local packet = {/g, 'const packet: Record<string, unknown> = {');
    
    return tsCode;
}

for (const weapon of missingWeapons) {
    const folderPath = path.join(srcDir, weapon);
    if (!fs.existsSync(folderPath)) continue;

    const outName = weapon.replace(/[' ]/g, '') + '.ts';
    const outPath = path.join(outDir, outName);
    
    let finalTs = `import { DamageService } from "server/services/DamageService";
import { AttackService } from "server/services/AttackService";
import { debrisAddItem, getCharacter } from "server/combat/CombatUtil";

`;

    // Process Light
    let lightPath = path.join(folderPath, "Light", "init.luau");
    if (!fs.existsSync(lightPath)) lightPath = path.join(folderPath, "Light.luau");
    if (!fs.existsSync(lightPath)) lightPath = path.join(folderPath, "Light", "init.lua");
    
    if (fs.existsSync(lightPath)) {
        let code = fs.readFileSync(lightPath, 'utf8');
        finalTs += sanitizeTs(code, false) + "\n\n";
    }

    // Process Block
    let blockPath = path.join(folderPath, "Block.luau");
    if (!fs.existsSync(blockPath)) blockPath = path.join(folderPath, "Block.lua");
    if (!fs.existsSync(blockPath)) blockPath = path.join(folderPath, "Block", "init.luau");
    
    if (fs.existsSync(blockPath)) {
        let code = fs.readFileSync(blockPath, 'utf8');
        finalTs += sanitizeTs(code, true) + "\n\n";
    }

    // Process Heavy
    let heavyPath = path.join(folderPath, "Heavy.luau");
    if (!fs.existsSync(heavyPath)) heavyPath = path.join(folderPath, "Heavy.lua");
    if (fs.existsSync(heavyPath)) {
        let code = fs.readFileSync(heavyPath, 'utf8');
        let tsCode = sanitizeTs(code, false);
        tsCode = tsCode.replace('export function light', 'export function heavy');
        finalTs += tsCode + "\n\n";
    }

    // Process Parry
    let parryPath = path.join(folderPath, "Parry.luau");
    if (!fs.existsSync(parryPath)) parryPath = path.join(folderPath, "Parry.lua");
    if (fs.existsSync(parryPath)) {
        let code = fs.readFileSync(parryPath, 'utf8');
        let tsCode = sanitizeTs(code, false);
        tsCode = tsCode.replace('export function light', 'export function parry');
        finalTs += tsCode + "\n\n";
    }

    fs.writeFileSync(outPath, finalTs);
    console.log(`Created: ${outName}`);
}
