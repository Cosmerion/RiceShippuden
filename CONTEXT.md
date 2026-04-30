# RiceShippuden — Project Context

## Overview
A Roblox Naruto RPG game being converted from Luau to **roblox-ts (TypeScript)**.
Uses the **Flamework** framework (services/controllers pattern).

## Tech Stack
| Role | Package |
|---|---|
| Framework | `@flamework/core` + `@flamework/components` |
| DataStore | `@rbxts/profileservice` (replacing DataStore2) |
| Networking | `@rbxts/tether` (replacing custom remotes) |
| State | `@rbxts/reflex` |
| Build | `roblox-ts` + Rojo |

## Project Structure
```
src/
  server/
    services/          ← Flamework @Service() classes
  client/
    controllers/       ← Flamework @Controller() (StarterPlayerScripts)
    character/         ← Flamework @Controller() (StarterCharacterScripts)
  shared/
    data/              ← Pure data modules (clan info, defaults, etc.)
      ClanInfo/        ← Per-village clan data + index
    types/             ← Shared TypeScript interfaces
```

## Key Decisions

### Flamework replaces Aero
- Aero `Service` → Flamework `@Service()` with `OnStart` lifecycle
- Aero `Controller` → Flamework `@Controller()` with `OnStart` lifecycle
- Aero's `AeroServer.server.luau` bootstrapper is **deleted** — Flamework handles it
- Client entry: `src/client/init.client.ts` (adds both `controllers/` and `character/` paths)

### StarterCharacterScripts → `src/client/character/`
- `default.project.json` maps `StarterCharacterScripts.TS` → `out/client/character`
- These are still Flamework `@Controller()` classes but compiled into the character scripts service
- Character-specific logic (Sprint, Dash, Crouch, WallClimb, etc.) lives here

### ProfileService replaces DataStore2
- All player data goes through ProfileService session-locking
- Much safer than DataStore2 for preventing data loss

### Tether replaces custom RemoteEvents
- Type-safe remotes defined once, used everywhere
- Automatic binary serialization

### Clan Data Pattern
- All clan data lives in `src/shared/data/ClanInfo/`
- One file per clan (e.g. `Leaf/Uchiha.ts`) — each exports a `ClanInfo` object
- Village index files (`Leaf/index.ts`) aggregate clans for their village
- `ClanInfo/index.ts` is the main entry: exports `getClanInfo()`, `chooseClan()`, `ClanData`, `Villages`
- Types defined in `src/shared/types/ClanTypes.ts`

### ClanColor / ClanElement types
```ts
type ColorRange = { Type: "ColorRange"; Range: [number, number]; Values: Color3[] }
type RaritySet<T> = { Type: "RaritySet"; Values: Record<number, T> }
type ClanColor = Color3 | ColorRange | RaritySet<Color3 | ColorRange>
type ClanElement = string | RaritySet<string>
```

## Villages & Clans
- **Leaf**: Funato, Hyuga, Lee, Sarutobi, Senju, Uchiha
- **Mist**: Hoshigaki, Hozuki, Karatachi, Suzumura, Terumi, Yuki
- **Sand**: Houki, Jinton, Kazesuna, Kori, Namikaze, Oribe, Shirogane
- **Cloud**: Chinoike, Hagane, Rai, Tenro, Yotsuki
- **Stone**: Akafura, Kaguya, Kamizuru, Miyajima
- **Whirlpool**: Uzumaki

## Build Commands
```bash
npm run build    # compile once
npm run watch    # compile on save (use while developing)
```

## Conversion Status

### Shared
- [x] ClanTypes interface (`src/shared/types/ClanTypes.ts`)
- [x] PlayerData interface + defaults (`src/shared/types/PlayerData.ts`)
- [x] DamagePacket interface (`src/shared/types/DamagePacket.ts`)
- [x] All clan data files (all 6 villages, 36 clans)
- [x] ClanInfo index module (`src/shared/data/ClanInfo/index.ts`)
- [x] ClanProgression data (`src/shared/data/ClanProgression.ts`)

### Server Services (`src/server/services/`)
- [x] DataService
- [x] AttackService
- [x] CastingService
- [x] BotService
- [x] ClanSkillService
- [x] CollisionGroupService
- [x] DebrisService
- [x] EconomyService
- [x] EmoteService
- [x] ExplosionService
- [x] FamilyService
- [x] HotbarService
- [x] JoinHandlerService
- [x] MissionQueueService
- [x] PartyService
- [x] PerformanceService
- [x] PingService
- [x] RankService
- [x] ReplicatorService
- [x] SelfDamageService
- [x] ServerTimeService
- [x] SkillTreeService
- [x] SystemChatService
- [x] TalentsService
- [x] WeatherService

### Server Combat (`src/server/combat/`)
- [x] ChakraBlades, Cleaver, Durendal, Fist, Gunbai, Katana, Kunai, Scythe

### Client Controllers — PlayerScripts (`src/client/controllers/`)
- [x] CooldownController  ⚠️ UI portion incomplete (GUI source in rbxm)
- [x] VFXController       ⚠️ spawn logic incomplete (VFX modules in rbxm)
- [x] ReplicatorController ⚠️ only StopSprinting handled; more types in rbxm
- [x] SkillTreeController  ⚠️ GUI hookup incomplete (GUI source in rbxm)
- [x] TalentController     ⚠️ card UI incomplete (GUI source in rbxm)
- [x] PingController       ⚠️ world-space indicator UI incomplete (rbxm)
- [x] FadeController       ⚠️ functional stub; original had more features
- [x] DeathUIController    ⚠️ GUI hookup incomplete (rbxm)
- [x] CustomShiftLockController ⚠️ functional stub; exact original logic unknown
- [x] ChuninCutsceneController  ⚠️ cutscene commands unknown (rbxm)

### Client Controllers — CharacterScripts (`src/client/character/`)
- [x] SprintController        ⚠️ speed/anim values unknown (rbxm)
- [x] CrouchController        ⚠️ anim ID / speed delta unknown (rbxm)
- [x] DashController          ⚠️ keybind / force values unknown (rbxm)
- [x] FallController          ⚠️ damage thresholds unknown (rbxm)
- [x] ToggleHandsignTrainingController ⚠️ keybind unknown (rbxm)
- [x] TreeJumpController      ⚠️ jump force / detection unknown (rbxm)
- [x] WallClimbController     ⚠️ climb speed / cost unknown (rbxm)
- [ ] TeleportBlind           — seen in rbxm, source needed
- [ ] Input (Chakra/Heartbeats/JinWhisper/Vault sounds) — seen in rbxm, source needed

### Still needed from rbxm extraction (StarterPlayerScripts.rbxm)
- [ ] Aero/Controllers/TaskScheduler  — task scheduling utility
- [ ] Aero/Controllers/UserInput      — input abstraction layer
- [ ] Aero/Internal/AeroClient        — Aero bootstrap (to be deleted, replaced by Flamework)
- [ ] Aero/Modules/CameraShaker       — camera shake module
- [ ] Aero/Modules/PID                — PID controller utility
- [ ] Aero/Modules/Smooth             — smoothing utility
- [ ] Aero/Modules/Tween              — tween utility
- [ ] Crate                           — unknown purpose, source needed
- [ ] Crater                          — unknown purpose, source needed
- [ ] LocalScript                     — unknown purpose, source needed
- [ ] VFXHandler (cut off in screenshot) — VFX spawning implementation

### Still needed from rbxm extraction (StarterCharacterScripts.rbxm)
- [ ] TeleportBlind          — blinds screen during teleport
- [ ] Input folder sounds    — Chakra, Heartbeats, JinWhisper, Vault (Sound objects)
- [ ] Any additional scripts below WallClimb (cut off in screenshot)

### Remaining Server Lua (not yet converted)
- [ ] DamageService (`ServerScriptService/Services/DamageService/init.luau` — 2,372 lines)
- [ ] ServerFunctions (`ServerScriptService/Functions/` — 10 utility files)
- [ ] ChuninExams / JouninExams server scripts
- [ ] PlayerInteraction systems (Economy, MissionQueue, Family, Party, etc.)

## rbxm Package Issue
Rojo's syncback packed `StarterPlayerScripts` and `StarterCharacterScripts` as binary
`.rbxm` files because they had no explicit `$path` mapping in `default.project.json`
for their original Lua content. The TS output now maps correctly, but the **original
Lua source** for many client scripts is only readable by opening the `.rbxl` in Studio
and extracting the scripts manually. All TS client controllers created so far are
**functional stubs** — the exact logic (animation IDs, keybinds, speed values, remote
names, GUI hookups) needs to be verified/completed once the source is extracted.
