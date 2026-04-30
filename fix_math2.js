const fs = require('fs');
const path = require('path');

const combatDir = path.join(__dirname, 'src', 'server', 'combat');

const files = fs.readdirSync(combatDir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
	let filepath = path.join(combatDir, file);
	let content = fs.readFileSync(filepath, 'utf8');

	// Fix 1: Simple distance check
	// const mag = ((v.FindFirstChild("HumanoidRootPart") as BasePart).Position-(character.FindFirstChild("HumanoidRootPart") as BasePart).Position).Magnitude
	content = content.replace(
		/\(\(v\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)\.Position-\(character\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)\.Position\)\.Magnitude/g,
		'(v.FindFirstChild("HumanoidRootPart") as BasePart).Position.sub((character.FindFirstChild("HumanoidRootPart") as BasePart).Position).Magnitude'
	);

	// Fix 2: Complex distance check
	// const mag = (((character.FindFirstChild("HumanoidRootPart") as BasePart).Position + ((character.FindFirstChild("HumanoidRootPart") as BasePart).CFrame.LookVector.mul(range) / 2)) - (v.FindFirstChild("HumanoidRootPart") as BasePart).Position).Magnitude
	content = content.replace(
		/\(\(\(character\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)\.Position \+ \(\(character\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)\.CFrame\.LookVector\.(mul\([^)]+\))\s*\/\s*2\)\)\s*-\s*\(v\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)\.Position\)\.Magnitude/g,
		'(((character.FindFirstChild("HumanoidRootPart") as BasePart).Position.add((character.FindFirstChild("HumanoidRootPart") as BasePart).CFrame.LookVector.$1.div(2))).sub((v.FindFirstChild("HumanoidRootPart") as BasePart).Position)).Magnitude'
	);
	
	// Complex 2a (if not already converted to .mul):
	content = content.replace(
		/\(\(\(character\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)\.Position \+ \(\(character\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)\.CFrame\.LookVector\s*\*\s*([a-zA-Z0-9.]+)\s*\/\s*2\)\)\s*-\s*\(v\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)\.Position\)\.Magnitude/g,
		'(((character.FindFirstChild("HumanoidRootPart") as BasePart).Position.add((character.FindFirstChild("HumanoidRootPart") as BasePart).CFrame.LookVector.mul($1).div(2))).sub((v.FindFirstChild("HumanoidRootPart") as BasePart).Position)).Magnitude'
	);

	// Fix 3: CFrame translation
	// (character.FindFirstChild("HumanoidRootPart") as BasePart).CFrame * new CFrame(...)
	content = content.replace(
		/\(character\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)\.CFrame\s*\*\s*new CFrame\(([^)]*)\)/g,
		'(character.FindFirstChild("HumanoidRootPart") as BasePart).CFrame.mul(new CFrame($1))'
	);

	// Fix 4: BodyVelocity calculation
	// bvel.Velocity = (character.FindFirstChild("HumanoidRootPart") as BasePart).CFrame.LookVector.mul(85)
	// Or bvel.Velocity = CFrame.LookVector * 15
	
	// Fix 5: CFrame multiplication in AirCombo
	// enemy.HumanoidRootPart.CFrame = (character.FindFirstChild("HumanoidRootPart") as BasePart).CFrame * new CFrame(...) * CFrame.Angles(...)
	content = content.replace(
		/\(character\.FindFirstChild\("HumanoidRootPart"\) as BasePart\)\.CFrame\.mul\((new CFrame\([^)]*\))\)\s*\*\s*CFrame\.Angles\(([^)]*)\)/g,
		'(character.FindFirstChild("HumanoidRootPart") as BasePart).CFrame.mul($1).mul(CFrame.Angles($2))'
	);

	// Any other CFrame * CFrame
	// A generic replace for remaining CFrame multiplications that might have whitespace
	// This relies on the fact that CFrame.Angles generates a CFrame
	content = content.replace(
		/\.CFrame\s*\*\s*new CFrame\(([^)]*)\)/g,
		'.CFrame.mul(new CFrame($1))'
	);
	content = content.replace(
		/\.CFrame\.mul\(([^)]+)\)\s*\*\s*CFrame\.Angles\(([^)]*)\)/g,
		'.CFrame.mul($1).mul(CFrame.Angles($2))'
	);
	content = content.replace(
		/\s\*\s*CFrame\.Angles\(([^)]*)\)/g,
		'.mul(CFrame.Angles($1))'
	);

	// Fix LookVector * speed
	content = content.replace(
		/Velocity = check \*\s*([0-9.]+)/g,
		'Velocity = check.mul($1)'
	);

	fs.writeFileSync(filepath, content, 'utf8');
});

console.log('Targeted Vector3/CFrame patches applied.');
