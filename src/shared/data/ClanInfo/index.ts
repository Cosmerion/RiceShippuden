import { ClanInfo, VillageClans } from "shared/types/ClanTypes";
import { Cloud } from "./Cloud";
import { Leaf } from "./Leaf";
import { Mist } from "./Mist";
import { Sand } from "./Sand";
import { Stone } from "./Stone";
import { Whirlpool } from "./Whirlpool";

const VILLAGES = { Leaf, Mist, Sand, Cloud, Stone, Whirlpool } satisfies Record<string, VillageClans>;
export type VillageName = keyof typeof VILLAGES;

// Flat map of all clans with ClanName + Village injected
export const ClanData: Record<string, ClanInfo> = {};
export const Villages: VillageName[] = [];

for (const [villageName, clans] of pairs(VILLAGES)) {
	Villages.push(villageName as VillageName);
	for (const [clanName, info] of pairs(clans)) {
		ClanData[clanName] = { ...info, ClanName: clanName, Village: villageName };
	}
}

const villageWhitelist: Record<string, VillageName> = {
	// "playername": "Leaf",
};

export function getClanInfo(clanName: string): ClanInfo {
	const info = ClanData[clanName];
	assert(info !== undefined, `No clan named "${clanName}"`);
	return info;
}

export function chooseClan(playerName: string): string {
	const whitelisted = villageWhitelist[playerName.lower()];
	const villageName = whitelisted ?? (Villages[math.random(0, Villages.size() - 1)] as VillageName);
	const villageClans = ((): string[] => { const keys: string[] = []; for (const [k] of pairs(VILLAGES[villageName])) keys.push(k as string); return keys; })();
	return villageClans[math.random(0, villageClans.size() - 1)];
}
