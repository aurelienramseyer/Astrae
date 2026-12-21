import { FactionId, FactionMeta, MissileTier, MissileType } from './types';

export const FACTIONS: Record<FactionId, FactionMeta> = {
  PLAYER: {
    id: 'PLAYER',
    name: 'République Solaire',
    shortCode: 'SOL',
    colorHex: 0x38bdf8,
    colorCss: '#38BDF8',
    accentCss: '#BAE6FD',
  },
  AI_1: {
    id: 'AI_1',
    name: 'Empire Kaelen',
    shortCode: 'KAE',
    colorHex: 0xf43f5e,
    colorCss: '#F43F5E',
    accentCss: '#FECDD3',
  },
  AI_2: {
    id: 'AI_2',
    name: 'Ligue Solari',
    shortCode: 'SLR',
    colorHex: 0xf59e0b,
    colorCss: '#F59E0B',
    accentCss: '#FDE68A',
  },
  AI_3: {
    id: 'AI_3',
    name: 'Syndicat Vex',
    shortCode: 'VEX',
    colorHex: 0x10b981,
    colorCss: '#10B981',
    accentCss: '#A7F3D0',
  },
  AI_4: {
    id: 'AI_4',
    name: 'Conclave Nyx',
    shortCode: 'NYX',
    colorHex: 0xa855f7,
    colorCss: '#A855F7',
    accentCss: '#E9D5FF',
  },
  AI_5: {
    id: 'AI_5',
    name: 'Hégémonie Orion',
    shortCode: 'ORI',
    colorHex: 0xf97316,
    colorCss: '#F97316',
    accentCss: '#FED7AA',
  },
};

export const PLANET_NAMES = [
  'Astraea',
  'Kaelen IV',
  'Solari Prime',
  'Vexis',
  'Nyx Major',
  'Orionis',
];

export const PLANET_SURFACE_TINTS = [
  0x1e3a5f,
  0x5c2432,
  0x543c1b,
  0x19473a,
  0x3b2259,
  0x522e19,
];

// Economy
export const STARTING_COINS = 1000;
export const STARTING_POPULATION = 1000;
export const FACTORY_COST = 400;
export const HANGAR_COST = 250;
export const CANNON_COST = 500;
export const MISSILE_FACTORY_COST = 200;
export const MISSILE_LAUNCHER_COST = 100;
export const PLANET_SHIELD_COST = 1000;
export const STARTING_CANNONS = 1;
export const MAX_BUILDINGS_PER_PLANET = 50;
export const FACTORY_WORKERS = 100;
export const HANGAR_WORKERS = 50;
export const CANNON_WORKERS = 0;
export const MISSILE_FACTORY_WORKERS = 50;
export const MISSILE_LAUNCHER_WORKERS = 20;
export const IDLE_INCOME_PER_SEC = 0.06;
export const WORKER_WAGE_PER_SEC = 0.06;
export const POPULATION_GROWTH_INTERVAL = 15.0;
export const POPULATION_GROWTH_RATE = 0.1;
export const STRIKE_RESUME_BUFFER = 45;

// Production & Capacities
export const FACTORY_CYCLE_DURATION = 2.8;
export const DESTROYER_FACTORY_CYCLE_DURATION = 2.0;
export const FACTORY_TRANSFORM_THRESHOLD = 16;
export const HANGAR_CAPACITY = 100;
export const ORBITAL_CAPACITY = 200;
export const DESTROYER_ORBIT_COST = 10;
export const TUP_DURATION = 4.0;
export const HANGAR_REGEN_DURATION = 20.0; // +100% HP in 20s
export const DESTROYER_REGEN_DURATION = 30.0; // +100% HP in 30s
export const DEATH_STAR_CHARGE_DURATION = 10.0;
export const DEATH_STAR_FIRE_RANGE_OFFSET = 235; // orbitZoneRadius + 235 = 345 px
export const DEATH_STAR_WEAKPOINT_CHANCE = 0.001; // 1 in 1000
export const DEFAULT_N_RATIO = 3;
export const MIN_N_RATIO = 1;
export const MAX_N_RATIO = 50;

// Combat & Movement
export const BASE_SHIP_SPEED = 100;
export const BASE_SHIP_ATTACK = 10;
export const BASE_SHIP_HP = 32;
export const STANDARD_RANGE = 76;
export const STANDARD_FIRE_COOLDOWN = 0.75;

// Planetary Cannons
export const CANNON_ATTACK = 36;
export const CANNON_RANGE = 117; // 117 px from planet surface (radius + 117 = 175 px; 10 px clear of adjacent orbit)
export const CANNON_FIRE_COOLDOWN = 1.0;

// Destroyer Level 0 base stats (slower than standard ships)
export const DESTROYER_BASE_SPEED = 50;
export const DESTROYER_BASE_ATTACK = 36;
export const DESTROYER_BASE_HP = 260;
export const PLANET_SHIELD_MAX_HP = 3000;
export const DESTROYER_BASE_PROD_COOLDOWN = 3.0;
export const DESTROYER_RANGE = 104;
export const DESTROYER_RANGE_BY_LEVEL: Record<number, number> = {
  0: 104,
  1: 110,
  2: 120,
  3: 130,
  4: 140,
  5: 150,
  6: 150,
  7: 150,
};
export const DESTROYER_FIRE_COOLDOWN = 0.65;

// Engagement distances
export const TRANSIT_AGGRO_RANGE = 115;

// Bounties
export const BOUNTY_CHEVRON_0 = 1;
export const BOUNTY_CHEVRON_1 = 4;
export const BOUNTY_CHEVRON_2 = 10;
export const BOUNTY_CHEVRON_3 = 25;
export const BOUNTY_DESTROYER = 100;
export const BOUNTY_DESTROYER_FACTORY = 400;
export const BOUNTY_DEATH_STAR = 2000;

// World geometry (ORBIT_STEP = 295 leaves safe inter-orbit corridors for asteroids)
export const STAR_RADIUS = 64;
export const FIRST_ORBIT_RADIUS = 285;
export const ORBIT_STEP = 295;
export const PLANET_RADIUS = 58;
export const ORBIT_ZONE_MIN = 78;
export const ORBIT_ZONE_MAX = 110;
export const DEFAULT_ASTEROID_COUNT = 15;

// Missiles & Missile Buildings
export const MISSILE_FACTORY_CYCLE_DURATION = 1.0;
export const MISSILE_FACTORY_MAX_BATCH = 8;
export const MISSILE_LAUNCHER_CAPACITY = 100;
export const MISSILE_LAUNCH_INTERVAL = 0.05;
export const SM_RELEASE_RANGE = 200;
export const SM_RELEASE_INTERVAL = 0.05;
export const SM_PAYLOAD_MB = 5;
export const MN_SPACE_BLAST_RADIUS = 100;
export const MN_SPACE_BLAST_DAMAGE = 100;
export const MH_SPACE_BLAST_RADIUS = 200;
export const MH_SPACE_BLAST_DAMAGE = 500;

export const MISSILE_TYPES_BY_TIER: MissileType[] = [
  'MB',
  'MA',
  'SM',
  'MN',
  'MH',
];

export interface MissileSpec {
  tier: MissileTier;
  storage: number;
  attack: number;
  maxHp: number;
  speed: number;
}

export const MISSILE_SPECS: Record<MissileType, MissileSpec> = {
  MB: { tier: 0, storage: 1, attack: 50, maxHp: 1, speed: 200 },
  MA: { tier: 1, storage: 2, attack: 100, maxHp: 1, speed: 300 },
  SM: { tier: 2, storage: 3, attack: 0, maxHp: 30, speed: 180 },
  MN: { tier: 3, storage: 5, attack: 500, maxHp: 50, speed: 170 },
  MH: { tier: 4, storage: 10, attack: 2000, maxHp: 100, speed: 170 },
};
