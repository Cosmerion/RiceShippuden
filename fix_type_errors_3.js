const fs = require('fs');
const path = require('path');

const dir = 'src/server/combat';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');

    // Fix damageService typeof
    content = content.replace(/damageService:\s*typeof\s*import\([^)]+\)\.DamageService/g, "damageService: any");
    content = content.replace(/attackService:\s*typeof\s*import\([^)]+\)\.AttackService/g, "attackService: any");

    fs.writeFileSync(path.join(dir, file), content);
});

console.log("Applied fix 3.");
