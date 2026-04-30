const fs = require('fs');
const path = require('path');

const dir = 'src/server/combat';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');

    // Remove `( as any)` syntax error
    content = content.replace(/\(\s*as\s+any\)/g, '()');

    fs.writeFileSync(path.join(dir, file), content);
});

console.log("Applied fix 7.");
