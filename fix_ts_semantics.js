const fs = require('fs');
const path = require('path');

const combatDir = path.join(__dirname, 'src', 'server', 'combat');

const files = fs.readdirSync(combatDir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
	let filepath = path.join(combatDir, file);
	let content = fs.readFileSync(filepath, 'utf8');

	// 1. magnitude -> Magnitude, lookVector -> LookVector
	content = content.replace(/\.magnitude/g, '.Magnitude');
	content = content.replace(/\.lookVector/g, '.LookVector');

	// 2. Services
	content = content.replace(/game\.Workspace/g, 'Workspace');
	content = content.replace(/game\.Debris\.AddItem/g, 'debrisAddItem');
	content = content.replace(/game\.ServerStorage/g, 'ServerStorage');
	content = content.replace(/game\.GetService\("RunService"\)/g, 'RunService');
	content = content.replace(/game\.GetService\("TweenService"\)/g, 'TweenService');
	
	// 3. Fix TS math operators for Vector3 and CFrame
	// Replaces .Position - .Position -> .Position.sub(...)
	content = content.replace(/((?:\([^)]+\)\.|[a-zA-Z.]+)\.Position)\s*-\s*((?:\([^)]+\)\.|[a-zA-Z.]+)\.Position)/g, '$1.sub($2)');
	// Replaces .Position + (.LookVector * num)
	content = content.replace(/((?:\([^)]+\)\.|[a-zA-Z.]+)\.Position)\s*\+\s*\(((?:\([^)]+\)\.|[a-zA-Z.]+)\.LookVector)\s*\*\s*([0-9.]+)\s*\)/g, '$1.add($2.mul($3))');
	content = content.replace(/((?:\([^)]+\)\.|[a-zA-Z.]+)\.Position)\s*\+\s*((?:\([^)]+\)\.|[a-zA-Z.]+)\.LookVector\s*\*\s*([a-zA-Z0-9_\/.]+|[0-9.]+))/g, '$1.add($2)'); // We'll fix mul below
	content = content.replace(/((?:\([^)]+\)\.|[a-zA-Z.]+)\.LookVector)\s*\*\s*([a-zA-Z0-9_\/.]+|[0-9.]+)/g, '$1.mul($2)');

	// 4. TweenInfo syntax
	content = content.replace(/\{CFrame\s*=\s*([^}]+)\}/g, '{CFrame: $1}');

	// 5. Connections
	content = content.replace(/let attacking: any;/g, 'let attackingConn: RBXScriptConnection;');
	content = content.replace(/attacking = RunService\.Heartbeat\.Connect/g, 'attackingConn = RunService.Heartbeat.Connect');
	content = content.replace(/attacking\s*=\s*game\.GetService\("RunService"\)\.Heartbeat\.Connect/g, 'attackingConn = RunService.Heartbeat.Connect');
	content = content.replace(/attacking\.Disconnect\(\)/g, 'attackingConn.Disconnect()');

	// 6. Vector math
	content = content.replace(/Velocity\s*=\s*([a-zA-Z0-9_.]+)\s*\*\s*([0-9.]+)/g, 'Velocity = $1.mul($2)');
	
	// CFrame math
	content = content.replace(/([a-zA-Z0-9_.]+)\.CFrame\s*\*\s*(new CFrame\([^)]+\))/g, '$1.CFrame.mul($2)');
	content = content.replace(/(new CFrame\([^)]+\))\s*\*\s*CFrame\.Angles/g, '$1.mul(CFrame.Angles');
	content = content.replace(/([a-zA-Z0-9_.]+\.CFrame)\s*\*\s*CFrame\.Angles/g, '$1.mul(CFrame.Angles)');
	
	// 7. Any casting for unknown generic properties
	content = content.replace(/(!?)shared\.CanAttack\(/g, '$1(shared as any).CanAttack(');
	content = content.replace(/effects\.Hit/g, '(effects.FindFirstChild("Hit") as IntValue)');
	content = content.replace(/effects\.ForceAir/g, 'effects.FindFirstChild("ForceAir")');
	content = content.replace(/hit\.Value/g, '(effects.FindFirstChild("Hit") as IntValue).Value');
	content = content.replace(/let bv1:\s*any;/g, 'let bv1: BodyVelocity | undefined;');
	content = content.replace(/let bv2:\s*any;/g, 'let bv2: BodyVelocity | undefined;');

	fs.writeFileSync(filepath, content, 'utf8');
});

console.log('Applied TypeScript semantic fixes.');
