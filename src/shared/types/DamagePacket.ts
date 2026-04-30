export interface DamagePacket {
	element: string;
	typee: string;
	damage: number;
	stun: number;
	speed?: number;
	knockback?: BodyVelocity;
	knockbackduration?: number;
	blockable?: boolean;
	blockbreak?: boolean;
	ragdoll?: boolean;
	behind?: boolean;
	customanim?: string;
	playanim?: string;
	subbable?: boolean;
	customsound?: Sound;
	gentle?: number;
	boosttai?: boolean;
	bleed?: boolean;
	ice?: boolean;
	steamburn?: boolean;
	jumpset?: number;
	speedset?: number;
	blueburn?: boolean;
	burntime?: number;
	animspeed?: number;
	stopcarry?: boolean;
	projectilename?: string;
	hidan?: boolean;
	kisame?: boolean;
	nametag?: string;
	distort?: boolean;
	noragdollhit?: boolean;
	poison?: boolean;
	poisonproc?: number;
	chakradrain?: number;
	iceproc?: boolean;
	frostproc?: boolean;
	steelproc?: boolean;
	sixtyfour?: boolean;
	bleedproc?: boolean;
	foxfire?: boolean;
	executable?: boolean;
	noanim?: boolean;
	noleech?: boolean;
	ignoreHydro?: boolean;
	wrath?: boolean;
	chakraSteal?: number;
	bonebreak?: boolean;
	ignoreragdoll?: boolean;
	SwiftStrike?: boolean;
	CrystalStealing?: boolean;
	CrystalLifeStealing?: boolean;
}

export interface DamageResult {
	didHit: boolean;
	extraInfo: Record<string, unknown>;
}
