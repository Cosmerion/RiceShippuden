const fs = require('fs');
const path = require('path');

const combatDir = path.join(__dirname, 'src', 'server', 'combat');

const files = fs.readdirSync(combatDir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
	let filepath = path.join(combatDir, file);
	let content = fs.readFileSync(filepath, 'utf8');

	// Fix extra parentheses from fix_parens.js
	// We want `.mul(CFrame.Angles(0,math.pi,0))` (2 parens) instead of `.mul(...)` with 3 parens
	content = content.replace(/\.mul\(CFrame\.Angles\(([^)]+)\)\)\)/g, '.mul(CFrame.Angles($1))');

	// Fix property assignment in object literals
	content = content.replace(/bleed\s*=\s*(false|true|doBleed)/g, 'bleed: $1');
	content = content.replace(/poison\s*=\s*([^,\n}]+)/g, 'poison: $1');
	content = content.replace(/stabby\s*=\s*([^,\n}]+)/g, 'stabby: $1');

	fs.writeFileSync(filepath, content, 'utf8');
});

console.log('Fixed parenthesis syntax and property assignment.');
