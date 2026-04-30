const fs = require('fs');
const path = require('path');

const combatDir = path.join(__dirname, 'src', 'server', 'combat');

const files = fs.readdirSync(combatDir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
	let filepath = path.join(combatDir, file);
	let content = fs.readFileSync(filepath, 'utf8');

	// Math patches
	
	// .Position - X.Position -> .Position.sub(X.Position)
	// We use [^;]+? to prevent matching across completely unrelated statements
	content = content.replace(/\.Position\s*-\s*([^;{]+?)\.Position/g, '.Position.sub($1.Position)');

	// Magnitude and lookVector (often causing TS2363 when doing a-b.magnitude because "a-b" evaluates to generic number without TS knowing)
	content = content.replace(/\.magnitude/g, '.Magnitude');
	content = content.replace(/\.lookVector/g, '.LookVector');

	// Fix LookVector * range -> LookVector.mul(range)
	// Usually: LookVector * range or LookVector * 15 or LookVector * (range / 2)
	content = content.replace(/\.LookVector\s*\*\s*([a-zA-Z0-9.]+)/g, '.LookVector.mul($1)');
	content = content.replace(/\.LookVector\s*\*\s*([a-zA-Z0-9.]+)\s*\/\s*([a-zA-Z0-9.]+)/g, '.LookVector.mul($1).div($2)');
	
	// Vector3 addition:
	// .Position + (X.LookVector.mul(Y)) -> .Position.add(X.LookVector.mul(Y))
	content = content.replace(/\.Position\s*\+\s*\(([^()]+?\.LookVector.*?)\)/g, '.Position.add($1)');

	// CFrame math: .CFrame * new CFrame -> .CFrame.mul(new CFrame)
	content = content.replace(/\.CFrame\s*\*\s*(new CFrame\([^)]*\))/g, '.CFrame.mul($1)');
	content = content.replace(/\.CFrame\s*\*\s*CFrame\.Angles\((.*?)\)/g, '.CFrame.mul(CFrame.Angles($1))');
	content = content.replace(/\.CFrame\s*\*\s*([^;{]+?\.CFrame)/g, '.CFrame.mul($1)');
	
	fs.writeFileSync(filepath, content, 'utf8');
});

console.log('Applied math patches v2.');
