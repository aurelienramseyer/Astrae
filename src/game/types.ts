export type Language = 'fr' | 'de' | 'en';

export type GameModeState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'VICTORY'
  | 'GAME_OVER';

export type DragToolMode = 'SELECT' | 'PAN';

export type DifficultyLevel = 'normale' | 'tactique' | 'acharnee';

export type FactionId =
  | 'PLAYER'
  | 'AI_1'
  | 'AI_2'
  | 'AI_3'
  | 'AI_4'
  | 'AI_5';

export interface FactionMeta {
  id: FactionId;
  name: string;
  shortCode: string;
  colorHex: number;
  colorCss: string;
  accentCss: string;
}

export type UpgradeStat = 'speed' | 'attack' | 'hp';

export type DestroyerLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type FactoryDestroyerBay = -1 | DestroyerLevel;

export interface Ship {
  id: string;
  ownerId: FactionId;
  isDestroyer: boolean;
  destroyerLevel: DestroyerLevel;
  isDestroyerFactory: boolean; // Level 6
  isDeathStar: boolean; // Level 7
  speed: number;
  attack: number;
  baseAttack: number;
  hp: number;
  maxHp: number;
  baseMaxHp: number;
  shield: number;
  maxShield: number;
  productionCooldown: number;
  productionTimer: number;
  // For Lv 6 (Usine à destroyer) & Lv 7 (Étoile de la mort) orbital production
  factoryStoredShips: number;
  factoryBayLevel: FactoryDestroyerBay;
  factoryCycleTimer: number;
  // Built-in 100-ship hangar for Lv 7 Death Star
  hangarShips: Ship[];
  hangarCapacity: number;
  // Death Star planet-buster superweapon
  deathStarCharging: boolean;
  deathStarChargeTimer: number;
  deathStarReady: boolean;
  // Chevrons & Weak-point killer star
  chevrons: 0 | 1 | 2 | 3;
  hasStar: boolean;
  location: 'HANGAR' | 'ORBIT' | 'TRANSIT';
  planetId: string | null;
  hangarId: string | null;
  hangarTime: number;
  nextUpgradeAt: number;
  lastUpgradeStat: UpgradeStat | null;
  orbitAngle: number;
  orbitRadius: number;
  orbitSpeed: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  targetPlanetId: string | null;
  targetShipId: string | null;
  attackCooldown: number;
  hitFlash: number;
}

export interface Factory {
  id: string;
  planetId: string;
  localX: number;
  localY: number;
  storedShips: number;
  destroyerLevel: FactoryDestroyerBay;
  cycleTimer: number;
  onStrike: boolean;
}

export interface Hangar {
  id: string;
  planetId: string;
  localX: number;
  localY: number;
  capacity: number;
  ships: Ship[];
  onStrike: boolean;
}

export interface Cannon {
  id: string;
  planetId: string;
  cooldown: number;
}

export interface Planet {
  id: string;
  name: string;
  ownerId: FactionId;
  orbitRadius: number;
  orbitAngle: number;
  orbitAngularSpeed: number;
  x: number;
  y: number;
  radius: number;
  orbitZoneRadius: number;
  surfaceTint: number;
  coins: number;
  population: number;
  nRatio: number;
  shipCounter: number;
  factories: Factory[];
  hangars: Hangar[];
  cannons: Cannon[];
  hasShield: boolean;
  shieldHp: number;
  maxShieldHp: number;
  underAttackTimer: number;
  aiDecisionTimer: number;
  strikeRecoveryTimer: number;
  populationGrowthTimer: number;
}

export interface Comet {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dirX: number;
  dirY: number;
  initialSpeed: number;
  currentSpeed: number;
  radius: number;
  hitUnitIds: Set<string>;
}

export interface Asteroid {
  id: string;
  orbitRadius: number;
  orbitAngle: number;
  orbitAngularSpeed: number;
  x: number;
  y: number;
  radius: number;
  vertices: number[]; // radial variation factors for irregular rock shape
}

export interface LaserEffect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: number;
  ttl: number;
  maxTtl: number;
  width: number;
}

export interface ParticleBurst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  size: number;
  ttl: number;
  maxTtl: number;
}

export interface ShockwaveEffect {
  x: number;
  y: number;
  maxRadius: number;
  color: number;
  ttl: number;
  maxTtl: number;
  lineWidth: number;
}

export interface FloatingLabel {
  x: number;
  y: number;
  text: string;
  colorCss: string;
  ttl: number;
  maxTtl: number;
}

export interface GameConfig {
  planetCount: 4 | 5 | 6;
  difficulty: DifficultyLevel;
  asteroidCount: number;
}

export interface PlanetHudSummary {
  id: string;
  name: string;
  ownerId: FactionId;
  ownerName: string;
  ownerColorCss: string;
  isPlayer: boolean;
  coins: number;
  population: number;
  workersUsed: number;
  orbitalUsed: number;
  orbitalCapacity: number;
  orbitalShipCount: number;
  orbitalDestroyerCount: number;
  nRatio: number;
  shipCounter: number;
  hasShield: boolean;
  shieldHp: number;
  maxShieldHp: number;
  underAttack: boolean;
  anyOnStrike: boolean;
  cannonsCount: number;
  maxBuildings: number;
  factories: {
    id: string;
    storedShips: number;
    destroyerLevel: number;
    progress: number;
    onStrike: boolean;
  }[];
  hangars: {
    id: string;
    count: number;
    capacity: number;
    onStrike: boolean;
    upgradedCount: number;
  }[];
}

export interface SelectionSummary {
  count: number;
  destroyerCount: number;
  deathStarIds: string[];
  deathStarCharging: boolean;
  deathStarReady: boolean;
  deathStarRemainingSec: number;
  deathStarHangarCount: number;
  avgAttackPct: number;
  totalChevrons: number;
}

export interface GameStats {
  elapsedSeconds: number;
  planetsCaptured: number;
  shipsDestroyed: number;
  destroyersBuilt: number;
  coinsEarned: number;
}

export interface HudSnapshot {
  language: Language;
  mode: GameModeState;
  dragToolMode: DragToolMode;
  speedMultiplier: 1 | 2;
  playerCoins: number;
  playerIncomePerSec: number;
  playerOwnedCount: number;
  totalPlanets: number;
  playerOrbitalShips: number;
  enemySpaceShips: number;
  playerAnyStrike: boolean;
  selectedPlanetId: string | null;
  planets: PlanetHudSummary[];
  selection: SelectionSummary;
  stats: GameStats;
  toastMessage: string | null;
}
