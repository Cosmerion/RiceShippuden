const fs = require('fs');
const path = require('path');

const combatDir = path.join(__dirname, 'src', 'server', 'combat');

const files = fs.readdirSync(combatDir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
	let filepath = path.join(combatDir, file);
	let content = fs.readFileSync(filepath, 'utf8');

	// Fix the missing parenthesis from .mul(CFrame.Angles(x,y,z)
	// Right now we have ".mul(CFrame.Angles(0,math.pi,0)" which lacks a second closing parenthesis.
	// So we look for \.mul\(CFrame\.Angles\(([^)]+)\) that is NOT followed by ) or . or [a-zA-Z]
	// Actually we can just do:
	content = content.replace(/\.mul\(CFrame\.Angles\(([^)]+)\)(?!\s*\))/g, '.mul(CFrame.Angles($1)))');
	// Wait, if there isn't actually a space before ), maybe positive lookahead is better?
	// But `(?!\s*\))` means "assert that what follows is NOT optional whitespace followed by )"
	// Let's be rigorous:
	// We want to add a `)` if it's missing.
	
	fs.writeFileSync(filepath, content, 'utf8');
});

console.log('Fixed missing parenthesis for CFrame.Angles.');
