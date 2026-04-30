const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src/server/combat');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'));

for (const file of files) {
    const fullPath = path.join(dir, file);
    let code = fs.readFileSync(fullPath, 'utf8');

    // -- Variable declarations with colons --
    code = code.replace(/const\s+([a-zA-Z0-9_]+)\s*:\s*new\s+Instance/g, 'const $1 = new Instance');
    code = code.replace(/const\s+([a-zA-Z0-9_]+)\s*:\s*new\s+Ray/g, 'const $1 = new Ray');
    code = code.replace(/const\s+([a-zA-Z0-9_]+)\s*:\s*new\s+TweenInfo/g, 'const $1 = new TweenInfo');
    code = code.replace(/const\s+([a-zA-Z0-9_]+)\s*:\s*new\s+CFrame/g, 'const $1 = new CFrame');
    code = code.replace(/const\s+([a-zA-Z0-9_]+)\s*:\s*math\.random/g, 'const $1 = math.random');
    code = code.replace(/const\s+([a-zA-Z0-9_]+)\s*:\s*AttackService\.getBehind/g, 'const $1 = AttackService.getBehind');
    code = code.replace(/const\s+([a-zA-Z0-9_]+)\s*:\s*AttackService\.HitBox/g, 'const $1 = AttackService.HitBox');
    code = code.replace(/const\s+([a-zA-Z0-9_]+)\s*:\s*spawn/g, 'const $1 = spawn');
    
    // -- game:GetService -> game.GetService --
    code = code.replace(/game\.GetService\("Debris"\):AddItem\(([^,]+),\s*([^)]+)\)/g, 'debrisAddItem($1, $2)');
    code = code.replace(/game\.GetService\("Debris"\):AddItem/g, 'debrisAddItem');
    code = code.replace(/_G\.AddItem/g, 'debrisAddItem');
    
    code = code.replace(/game\.GetService\("TweenService"\):Create/g, 'game.GetService("TweenService").Create');
    code = code.replace(/const\s+([a-zA-Z0-9_]+)\s*:\s*game\.GetService\("TweenService"\)\.Create/g, 'const $1 = game.GetService("TweenService").Create');

    // -- Fix tuple assignment
    code = code.replace(/local\s+hit,\s*position:\s*game\.Workspace\.FindPartOnRay/g, 'const [hit, position] = game.Workspace.FindPartOnRay');

    // -- Fix `local` keywords left behind --
    code = code.replace(/local\s+([a-zA-Z0-9_]+);/g, 'let $1;');
    code = code.replace(/local\s+function\s+([a-zA-Z0-9_]+)/g, 'function $1');
    code = code.replace(/local\s+([a-zA-Z0-9_]+),([a-zA-Z0-9_]+)\s*=/g, 'let [$1, $2] =');

    // -- Fix function signature for light/heavy/parry --
    code = code.replace(/function\s+(light|heavy|parry)\s*\(\s*playerOrCharacter\s*\)/g, 'export function $1(playerOrCharacter: Player | Model, damageService: typeof import("server/services/DamageService").DamageService, attackService: typeof import("server/services/AttackService").AttackService) {');

    // -- Fix block function signature --
    code = code.replace(/function\s+block\s*\(\s*playerOrCharacter,\s*state\s*\)/g, 'export function block(playerOrCharacter: Player | Model, state: boolean) {');
    
    // -- Fix else if states --
    code = code.replace(/}\s*}\s*else\s*{\s*if\s+(state\s*==\s*false)\s*{/g, '} else if ($1) {');
    code = code.replace(/}\s*}\s*else\s*{\s*if\s+(stat\.Village\.Value\s*==\s*"Akatsuki")\s*{/g, '} else if ($1) {');
    code = code.replace(/}\s*}\s*else\s*{\s*if\s+(character\.FindFirstChild\("[^"]+"\))\s*{/g, '} else if ($1) {');

    // -- Fix tween dictionary syntax --
    code = code.replace(/\{CFrame\s*=\s*new\s+CFrame\(([^)]*)\)\}/g, '{CFrame: new CFrame($1)}');
    code = code.replace(/\{FillTransparency=1\}/g, '{FillTransparency: 1}');
    code = code.replace(/\{OutlineTransparency=1\}/g, '{OutlineTransparency: 1}');
    // Sometimes it's tweenService.Create(hrp, tweenInfo, {CFrame = ... })
    code = code.replace(/const\s+tween\s*:\s*TweenService\.Create\((.*)\)\s*tween\.Play\(\)/g, 'const tween = TweenService.Create($1);\ntween.Play();');
    code = code.replace(/const\s+tween\s*:\s*TweenService\.Create/g, 'const tween = TweenService.Create');

    // -- Fix LoadAnimation chained Play --
    code = code.replace(/const\s+anim\s*=\s*(.*?\.LoadAnimation\(.*?\)):Play\(\)/g, 'const anim = $1;\nanim.Play();');
    code = code.replace(/const\s+anim\s*=\s*(.*?\.LoadAnimation\(.*?\))\.Play\([^)]*\)/g, 'const anim = $1;\nanim.Play();');
    code = code.replace(/WaitForChild\("Animator"\):LoadAnimation/g, 'WaitForChild("Animator").LoadAnimation');

    // -- Unassigned variables or constants --
    code = code.replace(/const\s+([a-zA-Z0-9_]+)\s*=\s*undefined/g, 'let $1 = undefined');

    // -- Fix `default` keyword used as a variable --
    code = code.replace(/\bconst\s+default\s*=/g, 'let defaultDur =');
    code = code.replace(/default\s*=\s*defaultDur\s*-\s*v\.Value/g, 'defaultDur = defaultDur - v.Value'); // fix my previous mistake
    code = code.replace(/default\s*=\s*default\s*-\s*v\.Value/g, 'defaultDur = defaultDur - v.Value');
    code = code.replace(/default\s*-\s*v\.Value/g, 'defaultDur - v.Value');
    code = code.replace(/default\s*\+\s*0\.15/g, 'defaultDur + 0.15');
    code = code.replace(/debrisAddItem\(attacking,\s*default\)/g, 'debrisAddItem(attacking, defaultDur)');
    code = code.replace(/debrisAddItem\(atclone,\s*default\)/g, 'debrisAddItem(atclone, defaultDur)');
    code = code.replace(/debrisAddItem\(jumpclone,\s*default\)/g, 'debrisAddItem(jumpclone, defaultDur)');
    code = code.replace(/default:\s*math\.max/g, 'defaultDur = math.max');
    code = code.replace(/defaultDur:\s*math\.max/g, 'defaultDur = math.max'); // if we already changed it
    code = code.replace(/default\s*-\s*\(default/g, 'defaultDur - (defaultDur');

    // -- ipairs loops --
    code = code.replace(/for\s+_,\s*v2\s*in\s*ipairs\((.*?)\)\s*do/g, 'for (const v2 of ($1) as any[]) {');

    // -- lookVector multiplications -> LookVector.mul() --
    code = code.replace(/\.lookVector\s*\*\s*([0-9.]+)/ig, '.LookVector.mul($1)');
    code = code.replace(/\.LookVector\s*\*\s*([0-9.]+)/ig, '.LookVector.mul($1)');

    // -- repeat until loops --
    code = code.replace(/repeat\s+effects\.ChildRemoved\.Wait\(\)\s*until\s*!effects\.FindFirstChild\("RisingWind"\)/g, 'while (effects.FindFirstChild("RisingWind")) { effects.ChildRemoved.Wait(); }');

    // -- array types syntax error --
    code = code.replace(/const\s+nums:\s*\{0,1,0,3\}/g, 'const nums = [0,1,0,3]');
    code = code.replace(/const\s+nums:\s*\{1,2,1,4\}/g, 'const nums = [1,2,1,4]');

    // -- ElectricFists imports typo --
    code = code.replace(/import\s*\{\s*game\.Workspace/g, 'import { Workspace');

    fs.writeFileSync(fullPath, code);
}
console.log('Done applying targeted regex replacements v3.');
