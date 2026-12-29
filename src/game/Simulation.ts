import {
  BASE_SHIP_ATTACK,
  BASE_SHIP_HP,
  BASE_SHIP_SPEED,
  BOUNTY_CHEVRON_0,
  BOUNTY_CHEVRON_1,
  BOUNTY_CHEVRON_2,
  BOUNTY_CHEVRON_3,
  BOUNTY_DEATH_STAR,
  BOUNTY_DESTROYER,
  BOUNTY_DESTROYER_FACTORY,
  CANNON_ATTACK,
  CANNON_COST,
  CANNON_FIRE_COOLDOWN,
  CANNON_RANGE,
  CANNON_WORKERS,
  DEATH_STAR_CHARGE_DURATION,
  DEATH_STAR_FIRE_RANGE_OFFSET,
  DEATH_STAR_WEAKPOINT_CHANCE,
  DEFAULT_ASTEROID_COUNT,
  DEFAULT_N_RATIO,
  DESTROYER_BASE_ATTACK,
  DESTROYER_BASE_HP,
  DESTROYER_BASE_PROD_COOLDOWN,
  DESTROYER_BASE_SPEED,
  DESTROYER_FACTORY_CYCLE_DURATION,
  DESTROYER_FIRE_COOLDOWN,
  DESTROYER_ORBIT_COST,
  DESTROYER_RANGE,
  DESTROYER_RANGE_BY_LEVEL,
  DESTROYER_REGEN_DURATION,
  FACTIONS,
  FACTORY_COST,
  FACTORY_CYCLE_DURATION,
  FACTORY_TRANSFORM_THRESHOLD,
  FACTORY_WORKERS,
  FIRST_ORBIT_RADIUS,
  HANGAR_CAPACITY,
  HANGAR_COST,
  HANGAR_REGEN_DURATION,
  HANGAR_WORKERS,
  IDLE_INCOME_PER_SEC,
  MAX_BUILDINGS_PER_PLANET,
  MAX_N_RATIO,
  MH_SPACE_BLAST_DAMAGE,
  MH_SPACE_BLAST_RADIUS,
  MIN_N_RATIO,
  MISSILE_FACTORY_COST,
  MISSILE_FACTORY_CYCLE_DURATION,
  MISSILE_FACTORY_MAX_BATCH,
  MISSILE_FACTORY_WORKERS,
  MISSILE_LAUNCHER_CAPACITY,
  MISSILE_LAUNCHER_COST,
  MISSILE_LAUNCHER_WORKERS,
  MISSILE_LAUNCH_INTERVAL,
  MISSILE_SPECS,
  MISSILE_TYPES_BY_TIER,
  MN_SPACE_BLAST_DAMAGE,
  MN_SPACE_BLAST_RADIUS,
  ORBITAL_CAPACITY,
  ORBIT_STEP,
  ORBIT_ZONE_MAX,
  ORBIT_ZONE_MIN,
  PLANET_NAMES,
  PLANET_RADIUS,
  PLANET_SHIELD_COST,
  PLANET_SHIELD_MAX_HP,
  PLANET_SURFACE_TINTS,
  POPULATION_GROWTH_INTERVAL,
  POPULATION_GROWTH_RATE,
  SM_PAYLOAD_MB,
  SM_RELEASE_INTERVAL,
  SM_RELEASE_RANGE,
  STANDARD_FIRE_COOLDOWN,
  STANDARD_RANGE,
  STAR_RADIUS,
  STARTING_CANNONS,
  STARTING_COINS,
  STARTING_POPULATION,
  STRIKE_RESUME_BUFFER,
  TRANSIT_AGGRO_RANGE,
  TUP_DURATION,
  WORKER_WAGE_PER_SEC,
} from './constants';
import { audioFX } from './AudioFX';
import { getStoredLanguage, getTranslations } from '../i18n';
import {
  ActiveMissile,
  Asteroid,
  BuildingType,
  Comet,
  DestroyerLevel,
  DifficultyLevel,
  DragToolMode,
  FactionId,
  Factory,
  FloatingLabel,
  GameConfig,
  GameModeState,
  GameStats,
  HudSnapshot,
  Language,
  LaserEffect,
  MissileTier,
  MissileType,
  NuclearEffect,
  ParticleBurst,
  Planet,
  Ship,
  ShockwaveEffect,
  UpgradeStat,
} from './types';

let nextUid = 1;
function uid(prefix: string): string {
  return `${prefix}_${nextUid++}`;
}

export class SpaceWarSimulation {
  public language: Language = getStoredLanguage();
  public mode: GameModeState = 'TITLE_MENU';
  public dragToolMode: DragToolMode = 'SELECT';
  public speedMultiplier: 1 | 2 = 1;
  public config: GameConfig = {
    planetCount: 5,
    difficulty: 'tactique',
    asteroidCount: DEFAULT_ASTEROID_COUNT,
  };

  public planets: Planet[] = [];
  public spaceShips: Ship[] = []; // Ships in ORBIT or TRANSIT
  public activeMissiles: ActiveMissile[] = [];
  public comets: Comet[] = [];
  public asteroids: Asteroid[] = [];
  public selectedShipIds: Set<string> = new Set();
  public selectedPlanetId: string | null = null;

  public lasers: LaserEffect[] = [];
  public particles: ParticleBurst[] = [];
  public shockwaves: ShockwaveEffect[] = [];
  public nuclearEffects: NuclearEffect[] = [];
  public floatingLabels: FloatingLabel[] = [];

  public stats: GameStats = {
    elapsedSeconds: 0,
    planetsCaptured: 0,
    shipsDestroyed: 0,
    destroyersBuilt: 0,
    coinsEarned: 0,
    startingPlanetName: '',
    difficulty: 'tactique',
    planetCount: 5,
    asteroidCount: DEFAULT_ASTEROID_COUNT,
  };

  public toastMessage: string | null = null;
  private toastTimer = 0;
  private cometSpawnTimer = 10;

  public onCameraShake?: (intensity: number) => void;
  public onSystemFlash?: () => void;

  private get tr() {
    return getTranslations(this.language);
  }

  public setLanguage(lang: Language) {
    this.language = lang;
  }

  constructor(config?: Partial<GameConfig>) {
    if (config) {
      this.config = { ...this.config, ...config };
    }
    this.resetWorld(this.config, 'TITLE_MENU');
  }

  public resetWorld(config: GameConfig, initialMode: GameModeState) {
    nextUid = 1;
    this.config = { ...config };
    this.mode = initialMode;
    this.speedMultiplier = 1;
    this.planets = [];
    this.spaceShips = [];
    this.activeMissiles = [];
    this.comets = [];
    this.asteroids = [];
    this.selectedShipIds.clear();
    this.lasers = [];
    this.particles = [];
    this.shockwaves = [];
    this.nuclearEffects = [];
    this.floatingLabels = [];
    this.toastMessage = null;
    this.toastTimer = 0;
    this.cometSpawnTimer = 9 + Math.random() * 10;
    this.stats = {
      elapsedSeconds: 0,
      planetsCaptured: 0,
      shipsDestroyed: 0,
      destroyersBuilt: 0,
      coinsEarned: 0,
      startingPlanetName: '',
      difficulty: config.difficulty,
      planetCount: config.planetCount,
      asteroidCount: config.asteroidCount,
    };

    const activeFactions: FactionId[] = (
      ['PLAYER', 'AI_1', 'AI_2', 'AI_3', 'AI_4', 'AI_5'] as FactionId[]
    ).slice(0, config.planetCount);

    // Shuffle factions so the player starts on a random planet each game
    for (let i = activeFactions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [activeFactions[i], activeFactions[j]] = [
        activeFactions[j],
        activeFactions[i],
      ];
    }

    const baseAngleOffset = Math.random() * Math.PI * 2;

    for (let i = 0; i < config.planetCount; i++) {
      const ownerId = activeFactions[i];
      const orbitRadius = FIRST_ORBIT_RADIUS + i * ORBIT_STEP;
      const orbitAngle =
        (i / config.planetCount) * Math.PI * 2 + baseAngleOffset;
      const orbitAngularSpeed =
        0.045 / Math.pow(orbitRadius / FIRST_ORBIT_RADIUS, 1.15);

      const planetId = `planet_${i}`;
      const planet: Planet = {
        id: planetId,
        name: PLANET_NAMES[i],
        ownerId,
        orbitRadius,
        orbitAngle,
        orbitAngularSpeed,
        x: Math.cos(orbitAngle) * orbitRadius,
        y: Math.sin(orbitAngle) * orbitRadius,
        radius: PLANET_RADIUS,
        orbitZoneRadius: ORBIT_ZONE_MAX,
        surfaceTint: PLANET_SURFACE_TINTS[i],
        coins: STARTING_COINS,
        population: STARTING_POPULATION,
        nRatio: DEFAULT_N_RATIO,
        shipCounter: 0,
        factories: [],
        hangars: [],
        cannons: [],
        missileFactories: [],
        missileLaunchers: [],
        missileLaunchQueue: [],
        missileLaunchTimer: 0,
        hasShield: false,
        shieldHp: 0,
        maxShieldHp: PLANET_SHIELD_MAX_HP,
        underAttackTimer: 0,
        aiDecisionTimer: 1.5 + i * 0.6,
        strikeRecoveryTimer: 0,
        populationGrowthTimer: 0,
      };

      planet.factories.push({
        id: uid('fac'),
        planetId,
        localX: -18,
        localY: -8,
        storedShips: 0,
        destroyerLevel: -1,
        cycleTimer: 0,
        onStrike: false,
      });

      planet.hangars.push({
        id: uid('han'),
        planetId,
        localX: 18,
        localY: 8,
        capacity: HANGAR_CAPACITY,
        ships: [],
        onStrike: false,
      });

      for (let c = 0; c < STARTING_CANNONS; c++) {
        planet.cannons.push({
          id: uid('can'),
          planetId,
          cooldown: 0,
        });
      }

      this.recomputeBuildingPositions(planet);
      this.planets.push(planet);
    }

    const playerStart = this.planets.find((p) => p.ownerId === 'PLAYER');
    this.selectedPlanetId =
      playerStart?.id ??
      this.planets[0]?.id ??
      null;
    this.stats.startingPlanetName =
      playerStart?.name ?? this.planets[0]?.name ?? PLANET_NAMES[0];

    // Generate asteroids in safe orbital rings that NEVER collide with planets
    this.spawnInitialAsteroids(Math.max(0, Math.round(config.asteroidCount)));

    // Seed ambient ships in title menu so the background feels immediately alive
    if (initialMode === 'TITLE_MENU') {
      for (const planet of this.planets) {
        for (let k = 0; k < 5; k++) {
          const s = this.createStandardShip(planet.ownerId);
          this.placeShipInOrbit(s, planet);
        }
      }
    }
  }

  private spawnInitialAsteroids(count: number) {
    if (count <= 0 || this.planets.length === 0) return;

    // Build radial corridors strictly outside all planets' orbital zones + margin
    const bands: { min: number; max: number }[] = [];
    const margin = 16;

    const innerMin = STAR_RADIUS + 46;
    const innerMax = this.planets[0].orbitRadius - ORBIT_ZONE_MAX - margin;
    if (innerMax > innerMin + 12) {
      bands.push({ min: innerMin, max: innerMax });
    }

    for (let i = 0; i < this.planets.length - 1; i++) {
      const bMin = this.planets[i].orbitRadius + ORBIT_ZONE_MAX + margin;
      const bMax = this.planets[i + 1].orbitRadius - ORBIT_ZONE_MAX - margin;
      if (bMax > bMin + 12) {
        bands.push({ min: bMin, max: bMax });
      }
    }

    const lastOrbit = this.planets[this.planets.length - 1].orbitRadius;
    bands.push({
      min: lastOrbit + ORBIT_ZONE_MAX + 26,
      max: lastOrbit + ORBIT_ZONE_MAX + 150,
    });

    for (let i = 0; i < count; i++) {
      const band = bands[i % bands.length];
      const radius = 7 + Math.random() * 5;
      const safeMin = band.min + radius;
      const safeMax = Math.max(safeMin + 2, band.max - radius);
      const orbitRadius = safeMin + Math.random() * (safeMax - safeMin);
      const orbitAngle = Math.random() * Math.PI * 2;
      const orbitAngularSpeed =
        0.045 / Math.pow(orbitRadius / FIRST_ORBIT_RADIUS, 1.15);

      const vertices: number[] = [];
      for (let v = 0; v < 7; v++) {
        vertices.push(0.72 + Math.random() * 0.44);
      }

      this.asteroids.push({
        id: uid('ast'),
        orbitRadius,
        orbitAngle,
        orbitAngularSpeed,
        x: Math.cos(orbitAngle) * orbitRadius,
        y: Math.sin(orbitAngle) * orbitRadius,
        radius,
        vertices,
      });
    }
  }

  private recomputeBuildingPositions(planet: Planet) {
    const fCount = planet.factories.length;
    planet.factories.forEach((f, idx) => {
      if (fCount === 1) {
        f.localX = -20;
        f.localY = -6;
      } else {
        const angle =
          -Math.PI * 0.85 +
          (idx / Math.max(1, fCount - 1)) * Math.PI * 0.85;
        const dist = fCount > 4 && idx % 2 === 1 ? 20 : 34;
        f.localX = Math.cos(angle) * dist - 6;
        f.localY = Math.sin(angle) * dist;
      }
    });

    const hCount = planet.hangars.length;
    planet.hangars.forEach((h, idx) => {
      if (hCount === 1) {
        h.localX = 20;
        h.localY = 6;
      } else {
        const angle =
          Math.PI * 0.15 +
          (idx / Math.max(1, hCount - 1)) * Math.PI * 0.85;
        const dist = hCount > 4 && idx % 2 === 1 ? 20 : 34;
        h.localX = Math.cos(angle) * dist + 6;
        h.localY = Math.sin(angle) * dist;
      }
    });

    const mfCount = planet.missileFactories.length;
    planet.missileFactories.forEach((mf, idx) => {
      if (mfCount === 1) {
        mf.localX = 20;
        mf.localY = -20;
      } else {
        const angle =
          -Math.PI * 0.45 +
          (idx / Math.max(1, mfCount - 1)) * Math.PI * 0.42;
        const dist = mfCount > 3 && idx % 2 === 1 ? 28 : 42;
        mf.localX = Math.cos(angle) * dist;
        mf.localY = Math.sin(angle) * dist;
      }
    });

    const mlCount = planet.missileLaunchers.length;
    planet.missileLaunchers.forEach((ml, idx) => {
      if (mlCount === 1) {
        ml.localX = -18;
        ml.localY = 24;
      } else {
        const angle =
          Math.PI * 0.62 +
          (idx / Math.max(1, mlCount - 1)) * Math.PI * 0.42;
        const dist = mlCount > 3 && idx % 2 === 1 ? 28 : 42;
        ml.localX = Math.cos(angle) * dist;
        ml.localY = Math.sin(angle) * dist;
      }
    });
  }

  public showToast(msg: string, duration = 2.6) {
    this.toastMessage = msg;
    this.toastTimer = duration;
  }

  private createStandardShip(ownerId: FactionId): Ship {
    return {
      id: uid('ship'),
      ownerId,
      isDestroyer: false,
      destroyerLevel: 0,
      isDestroyerFactory: false,
      isDeathStar: false,
      speed: BASE_SHIP_SPEED,
      attack: BASE_SHIP_ATTACK,
      baseAttack: BASE_SHIP_ATTACK,
      hp: BASE_SHIP_HP,
      maxHp: BASE_SHIP_HP,
      baseMaxHp: BASE_SHIP_HP,
      shield: 0,
      maxShield: 0,
      productionCooldown: 0,
      productionTimer: 0,
      factoryStoredShips: 0,
      factoryBayLevel: -1,
      factoryCycleTimer: 0,
      hangarShips: [],
      hangarCapacity: 0,
      deathStarCharging: false,
      deathStarChargeTimer: 0,
      deathStarReady: false,
      chevrons: 0,
      hasStar: false,
      location: 'ORBIT',
      planetId: null,
      hangarId: null,
      hangarTime: 0,
      nextUpgradeAt: TUP_DURATION,
      lastUpgradeStat: null,
      orbitAngle: Math.random() * Math.PI * 2,
      orbitRadius:
        ORBIT_ZONE_MIN + Math.random() * (ORBIT_ZONE_MAX - ORBIT_ZONE_MIN),
      orbitSpeed:
        (Math.random() > 0.5 ? 1 : -1) * (0.55 + Math.random() * 0.35),
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      targetPlanetId: null,
      targetShipId: null,
      attackCooldown: Math.random() * 0.3,
      hitFlash: 0,
    };
  }

  private createDestroyer(ownerId: FactionId, level: DestroyerLevel): Ship {
    let speed = DESTROYER_BASE_SPEED;
    let hp = DESTROYER_BASE_HP;
    let attack = DESTROYER_BASE_ATTACK;
    let prodCooldown = DESTROYER_BASE_PROD_COOLDOWN;
    let shield = 0;

    const isDestroyerFactory = level === 6;
    const isDeathStar = level === 7;

    if (isDestroyerFactory) {
      // Lv 6: Usine à destroyer (fixed orbital factory, builds up to Lv 5)
      speed = 0;
      attack = 200;
      hp = 3000;
      shield = 1500;
      prodCooldown = 0;
    } else if (isDeathStar) {
      // Lv 7: Étoile de la mort (same transit speed as standard ships: 100 px/s)
      speed = BASE_SHIP_SPEED;
      attack = 200;
      hp = 6000;
      shield = 3000;
      prodCooldown = 0;
    } else {
      // Lv 0..5 cumulative upgrades:
      if (level >= 1) {
        // Lv 1 (Orangé): +50% speed, +25% HP + self-regeneration
        speed *= 1.5; // 75
        hp *= 1.25; // 325
      }
      if (level >= 2) {
        // Lv 2 (Argenté): +50% attack, 2.10s small-ship production
        attack *= 1.5; // 54
        prodCooldown = 2.1;
      }
      if (level >= 3) {
        // Lv 3 (Doré + 1 cercle): protective shield (325)
        shield = hp;
      }
      if (level >= 4) {
        // Lv 4 (Doré + 3 cercles) & Lv 5 (cloaked + 1-chevron spawns):
        // speed 100, 2x attack/HP/shield/prod rate
        speed = 100;
        hp *= 2; // 650
        attack *= 2; // 108
        shield *= 2; // 650
        prodCooldown *= 0.5; // 1.05
      }
    }

    return {
      id: uid(isDeathStar ? 'dstar' : isDestroyerFactory ? 'dfac' : 'dest'),
      ownerId,
      isDestroyer: true,
      destroyerLevel: level,
      isDestroyerFactory,
      isDeathStar,
      speed,
      attack,
      baseAttack: attack,
      hp,
      maxHp: hp,
      baseMaxHp: hp,
      shield,
      maxShield: shield,
      productionCooldown: prodCooldown,
      productionTimer: 0,
      factoryStoredShips: 0,
      factoryBayLevel: isDestroyerFactory ? 0 : -1,
      factoryCycleTimer: 0,
      hangarShips: [],
      hangarCapacity: isDeathStar ? HANGAR_CAPACITY : 0,
      deathStarCharging: false,
      deathStarChargeTimer: 0,
      deathStarReady: false,
      chevrons: 0,
      hasStar: false,
      location: 'ORBIT',
      planetId: null,
      hangarId: null,
      hangarTime: 0,
      nextUpgradeAt: TUP_DURATION,
      lastUpgradeStat: null,
      orbitAngle: Math.random() * Math.PI * 2,
      orbitRadius: ORBIT_ZONE_MIN + 14 + Math.random() * 14,
      orbitSpeed: isDestroyerFactory
        ? 0.22
        : 0.32 + Math.random() * 0.14,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      targetPlanetId: null,
      targetShipId: null,
      attackCooldown: 0,
      hitFlash: 0,
    };
  }

  private computeChevrons(ship: Ship): 0 | 1 | 2 | 3 {
    if (ship.hasStar) return 0;
    const ratio = ship.attack / ship.baseAttack;
    if (ratio >= 4.0) return 3;
    if (ratio >= 3.0) return 2;
    if (ratio >= 2.0) return 1;
    return 0;
  }

  private getShipRange(ship: Ship): number {
    if (!ship.isDestroyer) return STANDARD_RANGE;
    return DESTROYER_RANGE_BY_LEVEL[ship.destroyerLevel] ?? DESTROYER_RANGE;
  }

  public isShipVisibleToFaction(ship: Ship, viewerFactionId: FactionId): boolean {
    if (ship.ownerId === viewerFactionId) return true;
    // Level 5 Destroyer is invisible unless within enemy combat distance (+15%)
    if (ship.isDestroyer && ship.destroyerLevel === 5) {
      for (const other of this.spaceShips) {
        if (other.ownerId !== viewerFactionId) continue;
        const enemyRange = this.getShipRange(other);
        const detectDist = enemyRange * 1.15;
        if (Math.hypot(other.x - ship.x, other.y - ship.y) <= detectDist) {
          return true;
        }
      }
      return false;
    }
    return true;
  }

  public getOrbitalUsed(planetId: string): number {
    let used = 0;
    for (const s of this.spaceShips) {
      if (s.location === 'ORBIT' && s.planetId === planetId) {
        used += s.isDestroyer ? DESTROYER_ORBIT_COST : 1;
      }
    }
    return used;
  }

  public getOrbitalShipsOfPlanet(planetId: string): Ship[] {
    return this.spaceShips.filter(
      (s) => s.location === 'ORBIT' && s.planetId === planetId
    );
  }

  public getFactionCoins(factionId: FactionId): number {
    let sum = 0;
    for (const p of this.planets) {
      if (p.ownerId === factionId) sum += p.coins;
    }
    return sum;
  }

  /**
   * Equalize a faction's total coins equally across every planet it owns.
   * Ensures losing 1 planet out of k transfers exactly 1/k of total coins.
   */
  private equalizeFactionCoins(factionId: FactionId) {
    const owned = this.planets.filter((p) => p.ownerId === factionId);
    if (owned.length === 0) return;
    const total = Math.max(
      0,
      owned.reduce((acc, p) => acc + p.coins, 0)
    );
    const share = total / owned.length;
    for (const p of owned) {
      p.coins = share;
    }
  }

  private equalizeAllFactionsCoins() {
    const seen = new Set<FactionId>();
    for (const p of this.planets) {
      if (!seen.has(p.ownerId)) {
        seen.add(p.ownerId);
        this.equalizeFactionCoins(p.ownerId);
      }
    }
  }

  private spendFactionCoins(
    factionId: FactionId,
    _preferredPlanet: Planet,
    amount: number
  ): boolean {
    const owned = this.planets.filter((p) => p.ownerId === factionId);
    if (owned.length === 0) return false;
    const total = owned.reduce((acc, p) => acc + p.coins, 0);
    if (total < amount) return false;
    const newShare = Math.max(0, total - amount) / owned.length;
    for (const p of owned) {
      p.coins = newShare;
    }
    return true;
  }

  private addFactionCoins(factionId: FactionId, amount: number, isBounty = false) {
    const owned = this.planets.filter((p) => p.ownerId === factionId);
    if (owned.length > 0) {
      const total = owned.reduce((acc, p) => acc + p.coins, 0) + amount;
      const share = Math.max(0, total) / owned.length;
      for (const p of owned) {
        p.coins = share;
      }
    }
    if (isBounty && factionId === 'PLAYER') {
      this.stats.coinsEarned += amount;
    }
  }

  private getNearestEnemyPlanet(fromPlanet: Planet): Planet | null {
    let best: Planet | null = null;
    let bestDist = Infinity;
    for (const other of this.planets) {
      if (other.ownerId === fromPlanet.ownerId) continue;
      const d = Math.hypot(other.x - fromPlanet.x, other.y - fromPlanet.y);
      if (d < bestDist) {
        bestDist = d;
        best = other;
      }
    }
    return best;
  }

  private placeShipInOrbit(ship: Ship, planet: Planet) {
    ship.location = 'ORBIT';
    ship.planetId = planet.id;
    ship.hangarId = null;
    ship.targetPlanetId = null;
    ship.targetShipId = null;
    ship.x = planet.x + Math.cos(ship.orbitAngle) * ship.orbitRadius;
    ship.y = planet.y + Math.sin(ship.orbitAngle) * ship.orbitRadius;
    ship.angle =
      ship.orbitAngle + (ship.orbitSpeed >= 0 ? Math.PI / 2 : -Math.PI / 2);
    this.spaceShips.push(ship);
  }

  private sendShipToAttackPlanet(ship: Ship, origin: Planet, target: Planet) {
    // Fixed Lv 7 Destroyer Factory cannot leave orbit
    if (ship.isDestroyerFactory) {
      this.placeShipInOrbit(ship, origin);
      return;
    }
    ship.location = 'TRANSIT';
    ship.planetId = null;
    ship.hangarId = null;
    ship.targetPlanetId = target.id;
    ship.targetShipId = null;
    const ang = Math.atan2(target.y - origin.y, target.x - origin.x);
    const jitter = (Math.random() - 0.5) * 28;
    ship.x = origin.x + Math.cos(ang) * (origin.orbitZoneRadius + 4) + jitter;
    ship.y = origin.y + Math.sin(ang) * (origin.orbitZoneRadius + 4) + jitter;
    ship.angle = ang;
    this.spaceShips.push(ship);
  }

  private sendToOrbitOrOverflowAttack(ship: Ship, planet: Planet) {
    const cost = ship.isDestroyer ? DESTROYER_ORBIT_COST : 1;
    if (
      ship.isDestroyerFactory ||
      this.getOrbitalUsed(planet.id) + cost <= ORBITAL_CAPACITY
    ) {
      this.placeShipInOrbit(ship, planet);
      return;
    }
    const enemy = this.getNearestEnemyPlanet(planet);
    if (enemy) {
      this.sendShipToAttackPlanet(ship, planet, enemy);
    } else {
      this.placeShipInOrbit(ship, planet);
    }
  }

  // Player Actions
  public setPlanetNRatio(planetId: string, newN: number) {
    const planet = this.planets.find((p) => p.id === planetId);
    if (!planet || planet.ownerId !== 'PLAYER') return;
    const clamped = Math.max(MIN_N_RATIO, Math.min(MAX_N_RATIO, Math.round(newN)));
    if (clamped !== planet.nRatio) {
      planet.nRatio = clamped;
      planet.shipCounter = 0;
    }
  }

  public getPlanetBuildingCount(planet: Planet): number {
    return (
      planet.factories.length +
      planet.hangars.length +
      planet.cannons.length +
      planet.missileFactories.length +
      planet.missileLaunchers.length
    );
  }

  public getPlanetWorkersUsed(planet: Planet, activeOnly = false): number {
    const f = activeOnly
      ? planet.factories.filter((b) => !b.onStrike).length
      : planet.factories.length;
    const h = activeOnly
      ? planet.hangars.filter((b) => !b.onStrike).length
      : planet.hangars.length;
    const mf = activeOnly
      ? planet.missileFactories.filter((b) => !b.onStrike).length
      : planet.missileFactories.length;
    const ml = activeOnly
      ? planet.missileLaunchers.filter((b) => !b.onStrike).length
      : planet.missileLaunchers.length;
    return (
      f * FACTORY_WORKERS +
      h * HANGAR_WORKERS +
      mf * MISSILE_FACTORY_WORKERS +
      ml * MISSILE_LAUNCHER_WORKERS
    );
  }

  public getLauncherStorageUsed(launcher: { missiles: MissileType[] }): number {
    let used = 0;
    for (const m of launcher.missiles) {
      used += MISSILE_SPECS[m].storage;
    }
    return used;
  }

  public getPlanetMissileStorage(planet: Planet): {
    used: number;
    capacity: number;
    totalCount: number;
    counts: Record<MissileType, number>;
  } {
    const counts: Record<MissileType, number> = {
      MB: 0,
      MA: 0,
      SM: 0,
      MN: 0,
      MH: 0,
    };
    let used = 0;
    let capacity = 0;
    let totalCount = 0;
    for (const ml of planet.missileLaunchers) {
      capacity += ml.capacity;
      for (const m of ml.missiles) {
        counts[m]++;
        used += MISSILE_SPECS[m].storage;
        totalCount++;
      }
    }
    return { used, capacity, totalCount, counts };
  }

  public buyBuilding(
    planetId: string,
    type: BuildingType
  ): { ok: boolean; reason?: string } {
    const planet = this.planets.find((p) => p.id === planetId);
    if (!planet || planet.ownerId !== 'PLAYER') {
      return { ok: false, reason: this.tr.toastNotControlled };
    }
    if (this.getPlanetBuildingCount(planet) >= MAX_BUILDINGS_PER_PLANET) {
      this.showToast(
        this.tr.toastBuildingLimitReached(planet.name, MAX_BUILDINGS_PER_PLANET)
      );
      return {
        ok: false,
        reason: this.tr.toastBuildingLimitShort(MAX_BUILDINGS_PER_PLANET),
      };
    }

    const cost =
      type === 'FACTORY'
        ? FACTORY_COST
        : type === 'HANGAR'
        ? HANGAR_COST
        : type === 'CANNON'
        ? CANNON_COST
        : type === 'MISSILE_FACTORY'
        ? MISSILE_FACTORY_COST
        : MISSILE_LAUNCHER_COST;
    const reqWorkers =
      type === 'FACTORY'
        ? FACTORY_WORKERS
        : type === 'HANGAR'
        ? HANGAR_WORKERS
        : type === 'CANNON'
        ? CANNON_WORKERS
        : type === 'MISSILE_FACTORY'
        ? MISSILE_FACTORY_WORKERS
        : MISSILE_LAUNCHER_WORKERS;
    const currentWorkers = this.getPlanetWorkersUsed(planet, false);

    if (reqWorkers > 0 && planet.population - currentWorkers < reqWorkers) {
      this.showToast(this.tr.toastInsufficientWorkforce(planet.name));
      return { ok: false, reason: this.tr.toastInsufficientWorkforceShort };
    }
    if (!this.spendFactionCoins('PLAYER', planet, cost)) {
      this.showToast(this.tr.toastInsufficientTreasuryCoins(cost));
      return { ok: false, reason: this.tr.toastInsufficientTreasury };
    }

    if (type === 'FACTORY') {
      planet.factories.push({
        id: uid('fac'),
        planetId: planet.id,
        localX: 0,
        localY: 0,
        storedShips: 0,
        destroyerLevel: -1,
        cycleTimer: 0,
        onStrike: false,
      });
    } else if (type === 'HANGAR') {
      planet.hangars.push({
        id: uid('han'),
        planetId: planet.id,
        localX: 0,
        localY: 0,
        capacity: HANGAR_CAPACITY,
        ships: [],
        onStrike: false,
      });
    } else if (type === 'CANNON') {
      planet.cannons.push({
        id: uid('can'),
        planetId: planet.id,
        cooldown: 0,
      });
    } else if (type === 'MISSILE_FACTORY') {
      planet.missileFactories.push({
        id: uid('mf'),
        planetId: planet.id,
        localX: 0,
        localY: 0,
        storedCount: 0,
        tier: 0,
        cycleTimer: 0,
        onStrike: false,
      });
    } else {
      planet.missileLaunchers.push({
        id: uid('ml'),
        planetId: planet.id,
        localX: 0,
        localY: 0,
        capacity: MISSILE_LAUNCHER_CAPACITY,
        missiles: [],
        onStrike: false,
      });
    }
    this.recomputeBuildingPositions(planet);
    audioFX.playBuild();
    this.showToast(
      type === 'FACTORY'
        ? this.tr.toastFactoryBuilt(planet.name)
        : type === 'HANGAR'
        ? this.tr.toastHangarBuilt(planet.name)
        : type === 'CANNON'
        ? this.tr.toastCannonBuilt(planet.name)
        : type === 'MISSILE_FACTORY'
        ? this.tr.toastMissileFactoryBuilt(planet.name)
        : this.tr.toastMissileLauncherBuilt(planet.name)
    );
    return { ok: true };
  }

  public sellBuilding(
    planetId: string,
    type: BuildingType
  ): { ok: boolean } {
    const planet = this.planets.find((p) => p.id === planetId);
    if (!planet || planet.ownerId !== 'PLAYER') return { ok: false };

    if (type === 'FACTORY') {
      if (planet.factories.length === 0) return { ok: false };
      planet.factories.pop();
      const refund = FACTORY_COST / 2;
      this.addFactionCoins('PLAYER', refund);
      this.recomputeBuildingPositions(planet);
      audioFX.playSell();
      this.showToast(this.tr.toastFactorySold(planet.name, refund));
      return { ok: true };
    } else if (type === 'HANGAR') {
      if (planet.hangars.length === 0) return { ok: false };
      let idxToRemove = 0;
      for (let i = 1; i < planet.hangars.length; i++) {
        if (planet.hangars[i].ships.length < planet.hangars[idxToRemove].ships.length) {
          idxToRemove = i;
        }
      }
      const [removed] = planet.hangars.splice(idxToRemove, 1);
      for (const s of removed.ships) {
        const destHangar = planet.hangars.find((h) => h.ships.length < h.capacity);
        if (destHangar) {
          s.hangarId = destHangar.id;
          destHangar.ships.push(s);
        } else if (this.getOrbitalUsed(planet.id) + 1 <= ORBITAL_CAPACITY) {
          this.placeShipInOrbit(s, planet);
        }
      }
      const refund = HANGAR_COST / 2;
      this.addFactionCoins('PLAYER', refund);
      this.recomputeBuildingPositions(planet);
      audioFX.playSell();
      this.showToast(this.tr.toastHangarSold(planet.name, refund));
      return { ok: true };
    } else if (type === 'CANNON') {
      if (planet.cannons.length === 0) return { ok: false };
      planet.cannons.pop();
      const refund = CANNON_COST / 2;
      this.addFactionCoins('PLAYER', refund);
      audioFX.playSell();
      this.showToast(this.tr.toastCannonSold(planet.name, refund));
      return { ok: true };
    } else if (type === 'MISSILE_FACTORY') {
      if (planet.missileFactories.length === 0) return { ok: false };
      planet.missileFactories.pop();
      const refund = MISSILE_FACTORY_COST / 2;
      this.addFactionCoins('PLAYER', refund);
      this.recomputeBuildingPositions(planet);
      audioFX.playSell();
      this.showToast(this.tr.toastMissileFactorySold(planet.name, refund));
      return { ok: true };
    } else {
      if (planet.missileLaunchers.length === 0) return { ok: false };
      let idxToRemove = 0;
      for (let i = 1; i < planet.missileLaunchers.length; i++) {
        if (
          this.getLauncherStorageUsed(planet.missileLaunchers[i]) <
          this.getLauncherStorageUsed(planet.missileLaunchers[idxToRemove])
        ) {
          idxToRemove = i;
        }
      }
      const [removed] = planet.missileLaunchers.splice(idxToRemove, 1);
      // Relocate surviving missiles to remaining launchers if room
      for (const m of removed.missiles) {
        const size = MISSILE_SPECS[m].storage;
        const dest = planet.missileLaunchers.find(
          (ml) => this.getLauncherStorageUsed(ml) + size <= ml.capacity
        );
        if (dest) dest.missiles.push(m);
      }
      const refund = MISSILE_LAUNCHER_COST / 2;
      this.addFactionCoins('PLAYER', refund);
      this.recomputeBuildingPositions(planet);
      audioFX.playSell();
      this.showToast(this.tr.toastMissileLauncherSold(planet.name, refund));
      return { ok: true };
    }
  }

  public launchAllMissilesOnPlanet(planetId: string): number {
    const planet = this.planets.find((p) => p.id === planetId);
    if (!planet) return 0;
    let queued = 0;
    for (const ml of planet.missileLaunchers) {
      if (ml.onStrike || ml.missiles.length === 0) continue;
      while (ml.missiles.length > 0) {
        const m = ml.missiles.shift()!;
        planet.missileLaunchQueue.push(m);
        queued++;
      }
    }
    if (queued > 0 && planet.ownerId === 'PLAYER') {
      this.showToast(this.tr.toastMissilesLaunched(planet.name, queued));
    }
    return queued;
  }

  public buyPlanetShield(planetId: string): { ok: boolean } {
    const planet = this.planets.find((p) => p.id === planetId);
    if (!planet || planet.ownerId !== 'PLAYER') return { ok: false };

    if (planet.hasShield && planet.shieldHp >= planet.maxShieldHp) {
      this.showToast(this.tr.toastShieldAlreadyFull(planet.name));
      return { ok: false };
    }
    if (!this.spendFactionCoins('PLAYER', planet, PLANET_SHIELD_COST)) {
      this.showToast(this.tr.toastInsufficientTreasuryCoins(PLANET_SHIELD_COST));
      return { ok: false };
    }

    planet.hasShield = true;
    planet.maxShieldHp = PLANET_SHIELD_MAX_HP;
    planet.shieldHp = PLANET_SHIELD_MAX_HP;
    audioFX.playBuild();
    this.showToast(this.tr.toastShieldActivated(planet.name));
    return { ok: true };
  }

  private isShipInFriendlyOrbit(ship: Ship): boolean {
    if (ship.location === 'ORBIT' && ship.planetId) {
      const orbP = this.planets.find((p) => p.id === ship.planetId);
      if (orbP && orbP.ownerId === ship.ownerId) return true;
    }
    for (const p of this.planets) {
      if (p.ownerId !== ship.ownerId) continue;
      if (Math.hypot(ship.x - p.x, ship.y - p.y) <= p.orbitZoneRadius + 10) {
        return true;
      }
    }
    return false;
  }

  public triggerDeathStarCharge(shipId: string): boolean {
    const ship = this.spaceShips.find((s) => s.id === shipId);
    if (!ship || ship.ownerId !== 'PLAYER' || !ship.isDeathStar) return false;

    if (ship.deathStarReady) {
      this.showToast(this.tr.toastDeathStarAlreadyReady);
      return false;
    }
    if (ship.deathStarCharging) {
      this.showToast(
        this.tr.toastDeathStarChargingLeft(Math.ceil(ship.deathStarChargeTimer))
      );
      return false;
    }
    if (this.isShipInFriendlyOrbit(ship)) {
      this.showToast(this.tr.toastDeathStarNeedOutsideOrbit);
      return false;
    }

    ship.deathStarCharging = true;
    ship.deathStarChargeTimer = DEATH_STAR_CHARGE_DURATION;
    ship.deathStarReady = false;
    audioFX.playOrder();
    this.showToast(this.tr.toastDeathStarChargeStarted);
    return true;
  }

  public deployDeathStarHangar(shipId: string): number {
    const ds = this.spaceShips.find((s) => s.id === shipId);
    if (!ds || ds.ownerId !== 'PLAYER' || !ds.isDeathStar) return 0;
    if (ds.hangarShips.length === 0) {
      this.showToast(this.tr.toastDeathStarHangarEmpty);
      return 0;
    }

    const hostPlanet =
      ds.location === 'ORBIT' && ds.planetId
        ? this.planets.find((p) => p.id === ds.planetId)
        : undefined;
    let deployed = 0;
    while (ds.hangarShips.length > 0) {
      const child = ds.hangarShips[0];
      if (hostPlanet) {
        if (this.getOrbitalUsed(hostPlanet.id) + 1 <= ORBITAL_CAPACITY) {
          ds.hangarShips.shift();
          this.placeShipInOrbit(child, hostPlanet);
          deployed++;
        } else {
          break;
        }
      } else {
        ds.hangarShips.shift();
        const ang = Math.random() * Math.PI * 2;
        child.location = 'TRANSIT';
        child.planetId = null;
        child.hangarId = null;
        child.targetPlanetId = ds.targetPlanetId;
        child.targetShipId = ds.targetShipId;
        child.x = ds.x + Math.cos(ang) * 22;
        child.y = ds.y + Math.sin(ang) * 22;
        child.angle = ds.angle;
        this.spaceShips.push(child);
        deployed++;
      }
    }
    if (deployed > 0) {
      audioFX.playDeploy();
      this.showToast(this.tr.toastDeathStarHangarDeployed(deployed));
    } else if (hostPlanet) {
      this.showToast(this.tr.toastOrbitFull(hostPlanet.name));
    }
    return deployed;
  }

  public deployHangarToOrbit(planetId: string, hangarId: string): number {
    const planet = this.planets.find((p) => p.id === planetId);
    if (!planet || planet.ownerId !== 'PLAYER') return 0;
    const hangar = planet.hangars.find((h) => h.id === hangarId);
    if (!hangar) return 0;

    if (hangar.onStrike) {
      this.showToast(this.tr.toastStrikeOnPlanet(planet.name));
      return 0;
    }
    if (hangar.ships.length === 0) {
      this.showToast(this.tr.toastHangarEmpty);
      return 0;
    }

    const freeOrbit = ORBITAL_CAPACITY - this.getOrbitalUsed(planet.id);
    if (freeOrbit <= 0) {
      this.showToast(this.tr.toastOrbitFull(planet.name));
      return 0;
    }

    const deployCount = Math.min(freeOrbit, hangar.ships.length);
    for (let i = 0; i < deployCount; i++) {
      const ship = hangar.ships.shift()!;
      ship.orbitAngle =
        Math.atan2(hangar.localY, hangar.localX) + (Math.random() - 0.5) * 0.7;
      this.placeShipInOrbit(ship, planet);
      this.spawnParticles(
        planet.x + hangar.localX,
        planet.y + hangar.localY,
        FACTIONS.PLAYER.colorHex,
        2
      );
    }
    audioFX.playDeploy();
    this.showToast(this.tr.toastHangarDeployed(deployCount));
    return deployCount;
  }

  public deployAllHangarsOnPlanet(planetId: string): number {
    const planet = this.planets.find((p) => p.id === planetId);
    if (!planet || planet.ownerId !== 'PLAYER') return 0;
    let total = 0;
    for (const h of planet.hangars) {
      if (h.onStrike || h.ships.length === 0) continue;
      const freeOrbit = ORBITAL_CAPACITY - this.getOrbitalUsed(planet.id);
      if (freeOrbit <= 0) break;
      const count = Math.min(freeOrbit, h.ships.length);
      for (let i = 0; i < count; i++) {
        const s = h.ships.shift()!;
        this.placeShipInOrbit(s, planet);
        total++;
      }
    }
    if (total > 0) {
      audioFX.playDeploy();
      this.showToast(this.tr.toastHangarDeployed(total));
    } else if (planet.hangars.some((h) => h.onStrike)) {
      this.showToast(this.tr.toastStrikeOnPlanet(planet.name));
    }
    return total;
  }

  public selectShipsInWorldRect(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    additive = false
  ) {
    if (!additive) {
      this.selectedShipIds.clear();
    }
    for (const s of this.spaceShips) {
      if (s.ownerId !== 'PLAYER') continue;
      const pad = s.isDeathStar ? 18 : s.isDestroyer ? 13 : 7;
      if (
        s.x - pad >= minX &&
        s.x + pad <= maxX &&
        s.y - pad >= minY &&
        s.y + pad <= maxY
      ) {
        this.selectedShipIds.add(s.id);
      }
    }
  }

  public clearShipSelection() {
    this.selectedShipIds.clear();
  }

  public commandSelectedShipsToPlanet(targetPlanetId: string): boolean {
    if (this.selectedShipIds.size === 0) return false;
    const target = this.planets.find((p) => p.id === targetPlanetId);
    if (!target) return false;

    let sent = 0;
    let immobileSkipped = 0;
    for (const s of this.spaceShips) {
      if (!this.selectedShipIds.has(s.id) || s.ownerId !== 'PLAYER') continue;
      if (s.isDestroyerFactory) {
        immobileSkipped++;
        continue;
      }
      if (s.location === 'ORBIT' && s.planetId === targetPlanetId) continue;
      s.location = 'TRANSIT';
      s.planetId = null;
      s.targetPlanetId = target.id;
      s.targetShipId = null;
      sent++;
    }
    if (sent > 0) {
      audioFX.playOrder();
      if (target.ownerId === 'PLAYER') {
        this.showToast(this.tr.toastShipsEnRoute(sent, target.name));
      } else {
        this.showToast(this.tr.toastAssaultLaunched(target.name, sent));
      }
      this.selectedShipIds.clear();
      return true;
    } else if (immobileSkipped > 0) {
      this.showToast(this.tr.toastFactoriesImmobile);
    }
    return false;
  }

  public commandSelectedShipsToShip(targetShipId: string): boolean {
    if (this.selectedShipIds.size === 0) return false;
    const target = this.spaceShips.find(
      (s) => s.id === targetShipId && s.ownerId !== 'PLAYER'
    );
    if (!target) return false;

    let sent = 0;
    let immobileSkipped = 0;
    for (const s of this.spaceShips) {
      if (!this.selectedShipIds.has(s.id) || s.ownerId !== 'PLAYER') continue;
      if (s.isDestroyerFactory) {
        immobileSkipped++;
        continue;
      }
      s.location = 'TRANSIT';
      s.planetId = null;
      s.targetPlanetId = null;
      s.targetShipId = target.id;
      sent++;
    }
    if (sent > 0) {
      audioFX.playOrder();
      this.showToast(this.tr.toastInterceptionLaunched(sent));
      this.selectedShipIds.clear();
      return true;
    } else if (immobileSkipped > 0) {
      this.showToast(this.tr.toastFactoriesImmobile);
    }
    return false;
  }

  public update(rawDtSeconds: number) {
    const clampedDt = Math.min(rawDtSeconds, 0.05);

    if (this.mode === 'TITLE_MENU') {
      this.updateOrbits(clampedDt * 0.65);
      this.updateAsteroidsOrbit(clampedDt * 0.65);
      this.updateOrbitalShipPositions(clampedDt);
      return;
    }

    if (this.mode !== 'PLAYING') {
      return;
    }

    const dt = clampedDt * this.speedMultiplier;
    this.stats.elapsedSeconds += dt;

    if (this.toastTimer > 0) {
      this.toastTimer -= clampedDt;
      if (this.toastTimer <= 0) {
        this.toastMessage = null;
      }
    }

    this.updateOrbits(dt);
    this.updateAsteroidsOrbit(dt);
    this.updatePopulationGrowth(dt);
    this.updateEconomyAndStrikes(dt);
    this.updateFactories(dt);
    this.updateHangars(dt);
    this.updateMissileFactories(dt);
    this.updateMissileLaunchQueues(dt);
    this.updateDestroyerRegenAndProduction(dt);
    this.updateDeathStarSuperweapon(dt);
    this.updateShipsMovementAndCombat(dt);
    this.updatePlanetaryCannons(dt);
    this.updateMissiles(dt);
    this.updateCometsAndAsteroidsCollisions(dt);
    this.updateAI(dt);
    this.updateVisualEffects(clampedDt);
    this.checkWinLoss();
  }

  private updatePopulationGrowth(dt: number) {
    for (const planet of this.planets) {
      planet.populationGrowthTimer += dt;
      while (planet.populationGrowthTimer >= POPULATION_GROWTH_INTERVAL) {
        planet.populationGrowthTimer -= POPULATION_GROWTH_INTERVAL;
        const workingPeople = this.getPlanetWorkersUsed(planet, true);
        const nonWorkingPeople = Math.max(0, planet.population - workingPeople);
        const growth = Math.round(nonWorkingPeople * POPULATION_GROWTH_RATE);
        if (growth > 0) {
          planet.population = Math.min(1_000_000_000, planet.population + growth);
          if (planet.ownerId === 'PLAYER') {
            this.floatingLabels.push({
              x: planet.x,
              y: planet.y - planet.radius - 10,
              text: this.tr.toastPopGrowthLabel(growth),
              colorCss: '#34D399',
              ttl: 1.4,
              maxTtl: 1.4,
            });
          }
        }
      }
    }
  }

  private updateOrbits(dt: number) {
    for (const planet of this.planets) {
      planet.orbitAngle += planet.orbitAngularSpeed * dt;
      planet.x = Math.cos(planet.orbitAngle) * planet.orbitRadius;
      planet.y = Math.sin(planet.orbitAngle) * planet.orbitRadius;
      if (planet.underAttackTimer > 0) {
        planet.underAttackTimer = Math.max(0, planet.underAttackTimer - dt);
      }
    }
  }

  private updateAsteroidsOrbit(dt: number) {
    for (const ast of this.asteroids) {
      ast.orbitAngle += ast.orbitAngularSpeed * dt;
      ast.x = Math.cos(ast.orbitAngle) * ast.orbitRadius;
      ast.y = Math.sin(ast.orbitAngle) * ast.orbitRadius;
    }
  }

  private updateOrbitalShipPositions(dt: number) {
    const planetMap = new Map(this.planets.map((p) => [p.id, p]));
    for (const s of this.spaceShips) {
      if (s.location === 'ORBIT' && s.planetId) {
        const p = planetMap.get(s.planetId);
        if (!p) continue;
        s.orbitAngle += s.orbitSpeed * dt;
        s.x = p.x + Math.cos(s.orbitAngle) * s.orbitRadius;
        s.y = p.y + Math.sin(s.orbitAngle) * s.orbitRadius;
        s.angle =
          s.orbitAngle + (s.orbitSpeed >= 0 ? Math.PI / 2 : -Math.PI / 2);
      }
    }
  }

  private updateEconomyAndStrikes(dt: number) {
    // 1. Per-planet income minus wages
    for (const planet of this.planets) {
      const activeWorkers = this.getPlanetWorkersUsed(planet, true);
      const nonWorkingPeople = Math.max(0, planet.population - activeWorkers);

      const income = nonWorkingPeople * IDLE_INCOME_PER_SEC * dt;
      const wages = activeWorkers * WORKER_WAGE_PER_SEC * dt;

      planet.coins += income - wages;
    }

    // 2. Pool and equalize coins across all planets of each faction
    const factions = new Set(this.planets.map((p) => p.ownerId));
    for (const factionId of factions) {
      const owned = this.planets.filter((p) => p.ownerId === factionId);
      const total = owned.reduce((acc, p) => acc + p.coins, 0);

      if (total <= 0) {
        for (const p of owned) p.coins = 0;
        for (const p of owned) {
          const hadActive =
            p.factories.some((f) => !f.onStrike) ||
            p.hangars.some((h) => !h.onStrike) ||
            p.missileFactories.some((mf) => !mf.onStrike) ||
            p.missileLaunchers.some((ml) => !ml.onStrike);
          if (hadActive) {
            for (const f of p.factories) f.onStrike = true;
            for (const h of p.hangars) h.onStrike = true;
            for (const mf of p.missileFactories) mf.onStrike = true;
            for (const ml of p.missileLaunchers) ml.onStrike = true;
            p.strikeRecoveryTimer = 0;
            if (factionId === 'PLAYER') {
              this.showToast(this.tr.toastTreasuryEmptyStrike(p.name));
            }
          }
        }
      } else {
        const share = total / owned.length;
        for (const p of owned) {
          p.coins = share;
          const strikingHangars = p.hangars.filter((h) => h.onStrike);
          const strikingLaunchers = p.missileLaunchers.filter((ml) => ml.onStrike);
          const strikingFactories = p.factories.filter((f) => f.onStrike);
          const strikingMF = p.missileFactories.filter((mf) => mf.onStrike);
          if (
            strikingHangars.length > 0 ||
            strikingLaunchers.length > 0 ||
            strikingFactories.length > 0 ||
            strikingMF.length > 0
          ) {
            p.strikeRecoveryTimer += dt;
            if (
              total >= STRIKE_RESUME_BUFFER &&
              p.strikeRecoveryTimer >= 0.75
            ) {
              p.strikeRecoveryTimer = 0;
              if (strikingHangars.length > 0) {
                strikingHangars[0].onStrike = false;
              } else if (strikingLaunchers.length > 0) {
                strikingLaunchers[0].onStrike = false;
              } else if (strikingFactories.length > 0) {
                strikingFactories[0].onStrike = false;
              } else if (strikingMF.length > 0) {
                strikingMF[0].onStrike = false;
              }
            }
          }
        }
      }
    }
  }

  private updateFactories(dt: number) {
    for (const planet of this.planets) {
      for (const fac of planet.factories) {
        if (fac.onStrike) continue;
        fac.cycleTimer += dt;
        if (fac.cycleTimer < FACTORY_CYCLE_DURATION) continue;
        fac.cycleTimer -= FACTORY_CYCLE_DURATION;

        // Destroyer inside factory bay (levels 0..7)
        const dLvl = fac.destroyerLevel;
        if (dLvl !== -1) {
          if (dLvl === 7) {
            // Level 7 (Étoile de la mort) is max level -> 100% launch to orbit
            const d = this.createDestroyer(planet.ownerId, 7);
            this.sendToOrbitOrOverflowAttack(d, planet);
            fac.destroyerLevel = -1;
            if (planet.ownerId === 'PLAYER') {
              this.showToast(this.tr.toastDeathStarDeployed(planet.name));
            }
          } else {
            // 50% launch to orbit at current level, 50% upgrade
            if (Math.random() < 0.5) {
              const d = this.createDestroyer(planet.ownerId, dLvl);
              this.sendToOrbitOrOverflowAttack(d, planet);
              fac.destroyerLevel = -1;
              if (planet.ownerId === 'PLAYER' && dLvl === 6) {
                this.showToast(this.tr.toastDestroyerFactoryDeployed(planet.name));
              }
            } else {
              fac.destroyerLevel = (dLvl + 1) as DestroyerLevel;
            }
          }
          continue;
        }

        // Standard ship bay
        if (fac.storedShips === 0) {
          fac.storedShips = 1;
        } else if (fac.storedShips >= FACTORY_TRANSFORM_THRESHOLD) {
          // 50% send all 16 to hangar, 50% transform into Destroyer Level 0
          if (Math.random() < 0.5) {
            this.dispatchFactoryShips(planet, fac);
            fac.storedShips = 0;
          } else {
            fac.storedShips = 0;
            fac.destroyerLevel = 0;
            if (planet.ownerId === 'PLAYER') {
              this.stats.destroyersBuilt++;
            }
          }
        } else {
          // 50% send to nearest hangar, 50% multiply by 2 (max 16)
          if (Math.random() < 0.5) {
            this.dispatchFactoryShips(planet, fac);
            fac.storedShips = 0;
          } else {
            fac.storedShips = Math.min(
              FACTORY_TRANSFORM_THRESHOLD,
              fac.storedShips * 2
            );
          }
        }
      }
    }
  }

  private dispatchFactoryShips(planet: Planet, factory: Factory) {
    const count = factory.storedShips;
    if (count <= 0) return;

    const sortedHangars = [...planet.hangars].sort((a, b) => {
      const da = Math.hypot(
        a.localX - factory.localX,
        a.localY - factory.localY
      );
      const db = Math.hypot(
        b.localX - factory.localX,
        b.localY - factory.localY
      );
      return da - db;
    });

    for (let i = 0; i < count; i++) {
      const ship = this.createStandardShip(planet.ownerId);
      planet.shipCounter += 1;

      if (planet.shipCounter >= planet.nRatio) {
        planet.shipCounter = 0;
        this.sendToOrbitOrOverflowAttack(ship, planet);
        continue;
      }

      const targetHangar = sortedHangars.find(
        (h) => h.ships.length < h.capacity
      );
      if (targetHangar) {
        ship.location = 'HANGAR';
        ship.planetId = planet.id;
        ship.hangarId = targetHangar.id;
        ship.hangarTime = 0;
        ship.nextUpgradeAt = TUP_DURATION;
        ship.lastUpgradeStat = null;
        targetHangar.ships.push(ship);
      } else {
        this.sendToOrbitOrOverflowAttack(ship, planet);
      }
    }
  }

  private applyRandomUpgradeToShip(ship: Ship) {
    const statsList: UpgradeStat[] =
      ship.isDeathStar || ship.isDestroyerFactory
        ? ['attack', 'hp']
        : ['speed', 'attack', 'hp'];
    let chosen: UpgradeStat;
    if (!ship.lastUpgradeStat || !statsList.includes(ship.lastUpgradeStat)) {
      chosen = statsList[Math.floor(Math.random() * statsList.length)];
    } else {
      const r = Math.random();
      if (r < 0.5) {
        chosen = ship.lastUpgradeStat;
      } else {
        const others = statsList.filter((st) => st !== ship.lastUpgradeStat);
        chosen = others.length === 1 ? others[0] : r < 0.75 ? others[0] : others[1];
      }
    }
    if (chosen === 'speed') {
      ship.speed *= 1.1;
    } else if (chosen === 'attack') {
      ship.attack *= 1.1;
      ship.chevrons = this.computeChevrons(ship);
    } else {
      ship.maxHp *= 1.1;
      ship.hp = Math.min(ship.maxHp, ship.hp * 1.1);
    }
    ship.lastUpgradeStat = chosen;
  }

  private updateHangars(dt: number) {
    const stepHangarShip = (ship: Ship) => {
      // Hangar HP regeneration: +100% maxHp in 20s
      if (ship.hp < ship.maxHp) {
        ship.hp = Math.min(
          ship.maxHp,
          ship.hp + (ship.maxHp / HANGAR_REGEN_DURATION) * dt
        );
      }

      ship.hangarTime += dt;
      while (ship.hangarTime >= ship.nextUpgradeAt) {
        ship.nextUpgradeAt += TUP_DURATION;
        this.applyRandomUpgradeToShip(ship);
      }
    };

    for (const planet of this.planets) {
      for (const hangar of planet.hangars) {
        for (const ship of hangar.ships) {
          stepHangarShip(ship);
        }
      }
    }

    // Death Stars also have a built-in 100-ship hangar that heals & upgrades ships identically
    for (const ds of this.spaceShips) {
      if (!ds.isDeathStar || ds.hangarShips.length === 0) continue;
      for (const ship of ds.hangarShips) {
        stepHangarShip(ship);
      }
    }
  }

  private updateDestroyerRegenAndProduction(dt: number) {
    const planetMap = new Map(this.planets.map((p) => [p.id, p]));
    const spawned: { ship: Ship; planet?: Planet; copyFrom?: Ship }[] = [];

    const storeOrLaunchFromDeathStar = (ds: Ship, count: number) => {
      const hostPlanet =
        ds.location === 'ORBIT' && ds.planetId
          ? planetMap.get(ds.planetId)
          : undefined;
      const nRatio = hostPlanet ? hostPlanet.nRatio : DEFAULT_N_RATIO;
      for (let k = 0; k < count; k++) {
        const child = this.createStandardShip(ds.ownerId);
        // Use productionTimer as lightweight per-Death-Star 1/N dispatch counter
        ds.productionTimer += 1;
        if (ds.productionTimer >= nRatio) {
          ds.productionTimer = 0;
          if (hostPlanet) spawned.push({ ship: child, planet: hostPlanet });
          else spawned.push({ ship: child, copyFrom: ds });
        } else if (ds.hangarShips.length < ds.hangarCapacity) {
          child.location = 'HANGAR';
          child.planetId = ds.planetId;
          child.hangarId = ds.id;
          child.hangarTime = 0;
          child.nextUpgradeAt = TUP_DURATION;
          child.lastUpgradeStat = null;
          ds.hangarShips.push(child);
        } else {
          if (hostPlanet) spawned.push({ ship: child, planet: hostPlanet });
          else spawned.push({ ship: child, copyFrom: ds });
        }
      }
    };

    for (const ship of this.spaceShips) {
      if (!ship.isDestroyer) continue;

      // Destroyer Lv 1+ acquires self-regeneration (+100% HP in 30s)
      if (ship.destroyerLevel >= 1 && ship.hp < ship.maxHp) {
        ship.hp = Math.min(
          ship.maxHp,
          ship.hp + (ship.maxHp / DESTROYER_REGEN_DURATION) * dt
        );
      }

      // Lv 6 (Usine à destroyer): cycle 2s, produces destroyers starting at Lv 0, capped at Lv 5
      if (ship.isDestroyerFactory) {
        ship.factoryCycleTimer += dt;
        while (ship.factoryCycleTimer >= DESTROYER_FACTORY_CYCLE_DURATION) {
          ship.factoryCycleTimer -= DESTROYER_FACTORY_CYCLE_DURATION;
          const bay = ship.factoryBayLevel;
          if (bay === -1) {
            ship.factoryBayLevel = 0;
          } else if (bay >= 5 || Math.random() < 0.5) {
            const levelToSpawn = Math.min(5, bay) as DestroyerLevel;
            const child = this.createDestroyer(ship.ownerId, levelToSpawn);
            const p = ship.planetId ? planetMap.get(ship.planetId) : undefined;
            if (p) spawned.push({ ship: child, planet: p });
            else spawned.push({ ship: child, copyFrom: ship });
            ship.factoryBayLevel = 0;
          } else {
            ship.factoryBayLevel = (bay + 1) as DestroyerLevel;
          }
        }
        continue;
      }

      // Lv 7 (Étoile de la mort): 2x standard factory process + built-in 100-ship hangar
      if (ship.isDeathStar) {
        ship.factoryCycleTimer += dt * 2;
        while (ship.factoryCycleTimer >= FACTORY_CYCLE_DURATION) {
          ship.factoryCycleTimer -= FACTORY_CYCLE_DURATION;
          const bay = ship.factoryBayLevel;
          if (bay !== -1) {
            if (bay === 7 || Math.random() < 0.5) {
              const child = this.createDestroyer(ship.ownerId, bay);
              const p =
                ship.location === 'ORBIT' && ship.planetId
                  ? planetMap.get(ship.planetId)
                  : undefined;
              if (p) spawned.push({ ship: child, planet: p });
              else spawned.push({ ship: child, copyFrom: ship });
              ship.factoryBayLevel = -1;
            } else {
              ship.factoryBayLevel = (bay + 1) as DestroyerLevel;
            }
          } else if (ship.factoryStoredShips === 0) {
            ship.factoryStoredShips = 1;
          } else if (ship.factoryStoredShips >= FACTORY_TRANSFORM_THRESHOLD) {
            if (Math.random() < 0.5) {
              storeOrLaunchFromDeathStar(ship, ship.factoryStoredShips);
              ship.factoryStoredShips = 0;
            } else {
              ship.factoryStoredShips = 0;
              ship.factoryBayLevel = 0;
            }
          } else {
            if (Math.random() < 0.5) {
              storeOrLaunchFromDeathStar(ship, ship.factoryStoredShips);
              ship.factoryStoredShips = 0;
            } else {
              ship.factoryStoredShips = Math.min(
                FACTORY_TRANSFORM_THRESHOLD,
                ship.factoryStoredShips * 2
              );
            }
          }
        }
        continue;
      }

      // Lv 0..5 Destroyers produce standard small ships regularly
      ship.productionTimer += dt;
      while (ship.productionTimer >= ship.productionCooldown) {
        ship.productionTimer -= ship.productionCooldown;
        const child = this.createStandardShip(ship.ownerId);
        // Lv 5 produces small ships with 1 chevron (+100% attack -> 200%)
        if (ship.destroyerLevel === 5) {
          child.attack = child.baseAttack * 2;
          child.chevrons = 1;
        }
        if (ship.location === 'ORBIT' && ship.planetId) {
          const p = planetMap.get(ship.planetId);
          if (p) {
            spawned.push({ ship: child, planet: p });
          }
        } else if (ship.location === 'TRANSIT') {
          spawned.push({ ship: child, copyFrom: ship });
        }
      }
    }

    for (const item of spawned) {
      if (item.planet) {
        this.sendToOrbitOrOverflowAttack(item.ship, item.planet);
      } else if (item.copyFrom) {
        const parent = item.copyFrom;
        item.ship.location = 'TRANSIT';
        item.ship.planetId = null;
        item.ship.targetPlanetId = parent.targetPlanetId;
        item.ship.targetShipId = parent.targetShipId;
        item.ship.x = parent.x + (Math.random() - 0.5) * 20;
        item.ship.y = parent.y + (Math.random() - 0.5) * 20;
        item.ship.angle = parent.angle;
        this.spaceShips.push(item.ship);
      }
    }
  }

  private updateDeathStarSuperweapon(dt: number) {
    for (const ship of [...this.spaceShips]) {
      if (!ship.isDeathStar) continue;

      // AI Death Stars begin their 10s charge once outside friendly orbit
      if (
        ship.ownerId !== 'PLAYER' &&
        ship.location === 'TRANSIT' &&
        ship.targetPlanetId &&
        !ship.deathStarCharging &&
        !ship.deathStarReady &&
        !this.isShipInFriendlyOrbit(ship)
      ) {
        ship.deathStarCharging = true;
        ship.deathStarChargeTimer = DEATH_STAR_CHARGE_DURATION;
      }

      // AI Death Stars also deploy veteran ships from their built-in hangar when attacking
      if (
        ship.ownerId !== 'PLAYER' &&
        ship.location === 'TRANSIT' &&
        ship.hangarShips.length > 0 &&
        !this.isShipInFriendlyOrbit(ship)
      ) {
        const remaining: Ship[] = [];
        for (const hs of ship.hangarShips) {
          if (hs.hangarTime >= TUP_DURATION) {
            const ang = Math.random() * Math.PI * 2;
            hs.location = 'TRANSIT';
            hs.planetId = null;
            hs.hangarId = null;
            hs.targetPlanetId = ship.targetPlanetId;
            hs.targetShipId = ship.targetShipId;
            hs.x = ship.x + Math.cos(ang) * 22;
            hs.y = ship.y + Math.sin(ang) * 22;
            hs.angle = ship.angle;
            this.spaceShips.push(hs);
          } else {
            remaining.push(hs);
          }
        }
        ship.hangarShips = remaining;
      }

      if (ship.deathStarCharging) {
        ship.deathStarChargeTimer -= dt;
        if (ship.deathStarChargeTimer <= 0) {
          ship.deathStarCharging = false;
          ship.deathStarChargeTimer = 0;
          ship.deathStarReady = true;
          if (ship.ownerId === 'PLAYER') {
            this.showToast(this.tr.toastDeathStarCharged);
          }
        }
      }

      if (ship.deathStarReady) {
        let target: Planet | null = null;
        if (ship.targetPlanetId) {
          const tp = this.planets.find(
            (p) => p.id === ship.targetPlanetId && p.ownerId !== ship.ownerId
          );
          if (
            tp &&
            Math.hypot(tp.x - ship.x, tp.y - ship.y) <=
              tp.orbitZoneRadius + DEATH_STAR_FIRE_RANGE_OFFSET
          ) {
            target = tp;
          }
        }
        if (!target) {
          for (const p of this.planets) {
            if (p.ownerId === ship.ownerId) continue;
            if (
              Math.hypot(p.x - ship.x, p.y - ship.y) <=
              p.orbitZoneRadius + DEATH_STAR_FIRE_RANGE_OFFSET
            ) {
              target = p;
              break;
            }
          }
        }

        if (target) {
          this.destroyPlanetWithDeathStar(ship, target);
        }
      }
    }
  }

  private destroyPlanetWithDeathStar(deathStar: Ship, targetPlanet: Planet) {
    deathStar.deathStarReady = false;
    deathStar.deathStarCharging = false;
    deathStar.deathStarChargeTimer = 0;

    const oldOwner = targetPlanet.ownerId;
    const systemRadius =
      FIRST_ORBIT_RADIUS +
      Math.max(1, this.planets.length) * ORBIT_STEP +
      320;

    // Massive beam + system-wide light flash + shockwaves
    this.lasers.push({
      x1: deathStar.x,
      y1: deathStar.y,
      x2: targetPlanet.x,
      y2: targetPlanet.y,
      color: 0xfacc15,
      ttl: 0.65,
      maxTtl: 0.65,
      width: 10,
    });
    this.shockwaves.push(
      {
        x: targetPlanet.x,
        y: targetPlanet.y,
        maxRadius: systemRadius,
        color: 0xfef9c3,
        ttl: 0.75,
        maxTtl: 0.75,
        lineWidth: 5,
      },
      {
        x: targetPlanet.x,
        y: targetPlanet.y,
        maxRadius: targetPlanet.orbitZoneRadius + 65,
        color: 0xfacc15,
        ttl: 0.9,
        maxTtl: 0.9,
        lineWidth: 4.5,
      },
      {
        x: targetPlanet.x,
        y: targetPlanet.y,
        maxRadius: targetPlanet.radius * 1.9,
        color: 0xf97316,
        ttl: 0.65,
        maxTtl: 0.65,
        lineWidth: 3,
      }
    );
    this.spawnParticles(targetPlanet.x, targetPlanet.y, 0xfacc15, 48);
    this.spawnParticles(targetPlanet.x, targetPlanet.y, 0xf97316, 28);
    audioFX.playDeathStarShot();
    this.onCameraShake?.(0.02);
    this.onSystemFlash?.();

    // Remove the planet (buildings, workers, hangar ships, coins on planet are destroyed)
    this.planets = this.planets.filter((p) => p.id !== targetPlanet.id);

    // Planet shatters into comets and asteroids (NONE flying toward the Death Star!)
    const angleToDS = Math.atan2(
      deathStar.y - targetPlanet.y,
      deathStar.x - targetPlanet.x
    );
    const angleDiff = (a: number, b: number) =>
      Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    const pickSafeAngle = () => {
      let ang = Math.random() * Math.PI * 2;
      for (let attempt = 0; attempt < 20; attempt++) {
        if (angleDiff(ang, angleToDS) >= 0.85) return ang;
        ang = Math.random() * Math.PI * 2;
      }
      return angleToDS + Math.PI;
    };

    // Spawn 2 outward comets strictly away from the Death Star
    for (let c = 0; c < 2; c++) {
      const ang = pickSafeAngle();
      const dirX = Math.cos(ang);
      const dirY = Math.sin(ang);
      const speed = 200 + Math.random() * 55;
      this.comets.push({
        id: uid('comet'),
        x: targetPlanet.x + dirX * (targetPlanet.radius + 16),
        y: targetPlanet.y + dirY * (targetPlanet.radius + 16),
        vx: dirX * speed,
        vy: dirY * speed,
        dirX,
        dirY,
        initialSpeed: speed,
        currentSpeed: speed,
        radius: 11,
        hitUnitIds: new Set([deathStar.id]),
      });
    }

    // Spawn 4 debris asteroids along the shattered planet's former orbit (safe from surviving planets & DS)
    const dsDistFromStar = Math.hypot(deathStar.x, deathStar.y);
    const dsStarAngle = Math.atan2(deathStar.y, deathStar.x);
    for (let a = 0; a < 4; a++) {
      const astRadius = 8 + Math.random() * 4;
      const candidateOrbit =
        targetPlanet.orbitRadius + (Math.random() - 0.5) * 48;
      const safeFromPlanets = this.planets.every(
        (p) => Math.abs(p.orbitRadius - candidateOrbit) > ORBIT_ZONE_MAX + astRadius + 14
      );
      const orbitRadius = safeFromPlanets
        ? candidateOrbit
        : targetPlanet.orbitRadius;
      let orbitAngle =
        targetPlanet.orbitAngle + (a - 1.5) * 0.28 + (Math.random() - 0.5) * 0.1;
      if (
        Math.abs(dsDistFromStar - orbitRadius) < 42 &&
        angleDiff(orbitAngle, dsStarAngle) < 0.35
      ) {
        orbitAngle += 0.65;
      }
      const orbitAngularSpeed =
        0.045 / Math.pow(orbitRadius / FIRST_ORBIT_RADIUS, 1.15);
      const vertices: number[] = [];
      for (let v = 0; v < 7; v++) {
        vertices.push(0.72 + Math.random() * 0.44);
      }
      this.asteroids.push({
        id: uid('ast'),
        orbitRadius,
        orbitAngle,
        orbitAngularSpeed,
        x: Math.cos(orbitAngle) * orbitRadius,
        y: Math.sin(orbitAngle) * orbitRadius,
        radius: astRadius,
        vertices,
      });
    }

    // Orbital ships around the destroyed planet remain alive!
    for (const s of this.spaceShips) {
      if (s.location === 'ORBIT' && s.planetId === targetPlanet.id) {
        s.location = 'TRANSIT';
        s.planetId = null;
        s.targetShipId = null;
        if (s.isDestroyerFactory) {
          // Fixed factory stays in place in space
          s.targetPlanetId = null;
        } else {
          const fallback =
            this.planets.find((p) => p.ownerId === s.ownerId) ??
            this.planets.find((p) => p.ownerId !== s.ownerId) ??
            this.planets[0] ??
            null;
          s.targetPlanetId = fallback?.id ?? null;
        }
      } else if (s.targetPlanetId === targetPlanet.id) {
        s.targetPlanetId = null;
      }
    }

    if (deathStar.targetPlanetId === targetPlanet.id) {
      deathStar.targetPlanetId = null;
    }

    if (this.selectedPlanetId === targetPlanet.id) {
      this.selectedPlanetId =
        this.planets.find((p) => p.ownerId === 'PLAYER')?.id ??
        this.planets[0]?.id ??
        null;
    }

    // Old owner loses the coins stored on the destroyed planet
    this.equalizeFactionCoins(oldOwner);

    this.floatingLabels.push({
      x: targetPlanet.x,
      y: targetPlanet.y - 20,
      text: this.tr.toastPlanetDestroyedLabel(targetPlanet.name),
      colorCss: '#FACC15',
      ttl: 2.4,
      maxTtl: 2.4,
    });
    this.showToast(this.tr.toastPlanetDestroyed(targetPlanet.name), 3.5);
  }

  private updateShipsMovementAndCombat(dt: number) {
    const planetMap = new Map(this.planets.map((p) => [p.id, p]));
    const shipMap = new Map(this.spaceShips.map((s) => [s.id, s]));
    const deadIds = new Set<string>();

    // 1. Movement & Target Acquisition
    for (const ship of this.spaceShips) {
      if (ship.hitFlash > 0) ship.hitFlash = Math.max(0, ship.hitFlash - dt);
      if (ship.attackCooldown > 0) {
        ship.attackCooldown = Math.max(0, ship.attackCooldown - dt);
      }

      if (ship.location === 'ORBIT' && ship.planetId) {
        const p = planetMap.get(ship.planetId);
        if (!p) continue;
        ship.orbitAngle += ship.orbitSpeed * dt;
        ship.x = p.x + Math.cos(ship.orbitAngle) * ship.orbitRadius;
        ship.y = p.y + Math.sin(ship.orbitAngle) * ship.orbitRadius;
        ship.angle =
          ship.orbitAngle + (ship.orbitSpeed >= 0 ? Math.PI / 2 : -Math.PI / 2);
      } else if (ship.location === 'TRANSIT') {
        if (ship.isDestroyerFactory) continue;

        // Check nearby visible enemies for automatic interplanetary skirmishes
        // (Death Stars can also be targeted from a wider aggro distance)
        let nearestEnemy: Ship | null = null;
        let nearestScore = Infinity;
        for (const other of this.spaceShips) {
          if (other.ownerId === ship.ownerId || deadIds.has(other.id)) continue;
          if (!this.isShipVisibleToFaction(other, ship.ownerId)) continue;
          const d = Math.hypot(other.x - ship.x, other.y - ship.y);
          const maxAggro = other.isDeathStar
            ? TRANSIT_AGGRO_RANGE * 1.9
            : TRANSIT_AGGRO_RANGE;
          if (d < maxAggro && d < nearestScore) {
            nearestScore = d;
            nearestEnemy = other;
          }
        }

        const weaponRange = this.getShipRange(ship);

        // If enemy ship in TRANSIT has lost its planet target, re-acquire nearest planet so it keeps fighting
        if (
          ship.ownerId !== 'PLAYER' &&
          !ship.targetShipId &&
          (!ship.targetPlanetId || !planetMap.has(ship.targetPlanetId)) &&
          this.planets.length > 0
        ) {
          let bestP: Planet | null = null;
          let bestDist = Infinity;
          for (const p of this.planets) {
            const d = Math.hypot(p.x - ship.x, p.y - ship.y);
            const score = p.ownerId === ship.ownerId ? d + 10000 : d;
            if (score < bestDist) {
              bestDist = score;
              bestP = p;
            }
          }
          if (bestP) ship.targetPlanetId = bestP.id;
        }

        const directTargetShip = ship.targetShipId
          ? shipMap.get(ship.targetShipId) ?? null
          : null;
        const validDirectTarget =
          directTargetShip &&
          !deadIds.has(directTargetShip.id) &&
          directTargetShip.ownerId !== ship.ownerId &&
          this.isShipVisibleToFaction(directTargetShip, ship.ownerId)
            ? directTargetShip
            : null;
        if (ship.targetShipId && !validDirectTarget) {
          ship.targetShipId = null;
        }

        if (nearestEnemy) {
          const dx = nearestEnemy.x - ship.x;
          const dy = nearestEnemy.y - ship.y;
          const dist = Math.hypot(dx, dy);
          ship.angle = Math.atan2(dy, dx);
          if (dist > weaponRange * 0.72) {
            const step = Math.min(dist, ship.speed * dt);
            ship.x += (dx / dist) * step;
            ship.y += (dy / dist) * step;
          }
        } else if (validDirectTarget) {
          const dx = validDirectTarget.x - ship.x;
          const dy = validDirectTarget.y - ship.y;
          const dist = Math.hypot(dx, dy);
          ship.angle = Math.atan2(dy, dx);
          if (dist > weaponRange * 0.72) {
            const step = Math.min(dist, ship.speed * dt);
            ship.x += (dx / dist) * step;
            ship.y += (dy / dist) * step;
          }
        } else if (ship.targetPlanetId) {
          const targetPlanet = planetMap.get(ship.targetPlanetId);
          if (targetPlanet) {
            const dx = targetPlanet.x - ship.x;
            const dy = targetPlanet.y - ship.y;
            const dist = Math.hypot(dx, dy);
            ship.angle = Math.atan2(dy, dx);

            if (dist <= targetPlanet.orbitZoneRadius) {
              if (targetPlanet.ownerId === ship.ownerId) {
                const cost = ship.isDestroyer ? DESTROYER_ORBIT_COST : 1;
                if (
                  this.getOrbitalUsed(targetPlanet.id) + cost <=
                  ORBITAL_CAPACITY
                ) {
                  ship.location = 'ORBIT';
                  ship.planetId = targetPlanet.id;
                  ship.targetPlanetId = null;
                  ship.orbitAngle = Math.atan2(
                    ship.y - targetPlanet.y,
                    ship.x - targetPlanet.x
                  );
                } else {
                  const ang = Math.atan2(
                    ship.y - targetPlanet.y,
                    ship.x - targetPlanet.x
                  );
                  ship.x =
                    targetPlanet.x +
                    Math.cos(ang + 0.35 * dt) * (targetPlanet.orbitZoneRadius + 10);
                  ship.y =
                    targetPlanet.y +
                    Math.sin(ang + 0.35 * dt) * (targetPlanet.orbitZoneRadius + 10);
                }
              } else {
                targetPlanet.underAttackTimer = 3.0;
                const defenders = this.spaceShips.filter(
                  (d) =>
                    d.location === 'ORBIT' &&
                    d.planetId === targetPlanet.id &&
                    d.ownerId !== ship.ownerId &&
                    !deadIds.has(d.id)
                );

                if (defenders.length === 0) {
                  if (targetPlanet.hasShield && targetPlanet.shieldHp > 0) {
                    // Orbiting defenders gone -> fire at planetary shield!
                    const ang = Math.atan2(
                      ship.y - targetPlanet.y,
                      ship.x - targetPlanet.x
                    );
                    ship.angle = ang + Math.PI;
                    if (ship.attackCooldown <= 0) {
                      ship.attackCooldown = ship.isDestroyer
                        ? DESTROYER_FIRE_COOLDOWN
                        : STANDARD_FIRE_COOLDOWN;
                      targetPlanet.shieldHp -= ship.attack;
                      this.lasers.push({
                        x1: ship.x,
                        y1: ship.y,
                        x2:
                          targetPlanet.x +
                          Math.cos(ang) * (targetPlanet.radius + 13),
                        y2:
                          targetPlanet.y +
                          Math.sin(ang) * (targetPlanet.radius + 13),
                        color: FACTIONS[ship.ownerId].colorHex,
                        ttl: 0.11,
                        maxTtl: 0.11,
                        width: ship.isDestroyer ? 2.4 : 1.4,
                      });
                      audioFX.playLaser(ship.isDestroyer);
                      if (targetPlanet.shieldHp <= 0) {
                        targetPlanet.shieldHp = 0;
                        targetPlanet.hasShield = false;
                        this.spawnParticles(
                          targetPlanet.x,
                          targetPlanet.y,
                          0x38bdf8,
                          20
                        );
                        audioFX.playExplosion(true);
                        if (targetPlanet.ownerId === 'PLAYER') {
                          this.showToast(
                            this.tr.toastPlanetShieldBroken(targetPlanet.name)
                          );
                        }
                      }
                    }
                  } else {
                    // No enemy ships and no shield -> CAPTURE PLANET!
                    this.capturePlanet(targetPlanet, ship.ownerId);
                    ship.location = 'ORBIT';
                    ship.planetId = targetPlanet.id;
                    ship.targetPlanetId = null;
                    ship.orbitAngle = Math.atan2(
                      ship.y - targetPlanet.y,
                      ship.x - targetPlanet.x
                    );
                  }
                } else {
                  // Engage visible orbital defenders (or circle planet until cloaked Lv6 comes in range)
                  const visibleDef = defenders.filter((d) =>
                    this.isShipVisibleToFaction(d, ship.ownerId)
                  );
                  const targetPool = visibleDef.length > 0 ? visibleDef : defenders;
                  const nearestDef = targetPool.reduce((best, cur) => {
                    const db = Math.hypot(best.x - ship.x, best.y - ship.y);
                    const dc = Math.hypot(cur.x - ship.x, cur.y - ship.y);
                    return dc < db ? cur : best;
                  }, targetPool[0]);
                  const edx = nearestDef.x - ship.x;
                  const edy = nearestDef.y - ship.y;
                  const edist = Math.hypot(edx, edy);
                  ship.angle = Math.atan2(edy, edx);
                  if (edist > weaponRange * 0.72) {
                    const step = Math.min(edist, ship.speed * dt);
                    ship.x += (edx / edist) * step;
                    ship.y += (edy / edist) * step;
                  }
                }
              }
            } else {
              const step = Math.min(dist, ship.speed * dt);
              ship.x += (dx / dist) * step;
              ship.y += (dy / dist) * step;
            }
          }
        }
      }
    }

    // 2. Weapon Firing (ships can also shoot down enemy missiles in range!)
    const deadMissileIds = new Set<string>();
    for (const attacker of this.spaceShips) {
      if (deadIds.has(attacker.id) || attacker.attackCooldown > 0) continue;
      const range = this.getShipRange(attacker);

      let bestTarget: Ship | null = null;
      let bestDist = range;
      for (const candidate of this.spaceShips) {
        if (
          candidate.ownerId === attacker.ownerId ||
          deadIds.has(candidate.id)
        ) {
          continue;
        }
        if (!this.isShipVisibleToFaction(candidate, attacker.ownerId)) {
          continue;
        }
        const d = Math.hypot(
          candidate.x - attacker.x,
          candidate.y - attacker.y
        );
        if (d <= bestDist) {
          bestDist = d;
          bestTarget = candidate;
        }
      }

      // Check enemy missiles in range (prioritize urgent MH/MN or closer missiles)
      let bestMissile: ActiveMissile | null = null;
      let bestMissileScore = Infinity;
      for (const m of this.activeMissiles) {
        if (m.ownerId === attacker.ownerId || deadMissileIds.has(m.id)) {
          continue;
        }
        const d = Math.hypot(m.x - attacker.x, m.y - attacker.y);
        if (d <= range) {
          const priorityOffset =
            m.type === 'MH' ? -80 : m.type === 'MN' ? -55 : m.type === 'SM' ? -25 : 0;
          const score = d + priorityOffset;
          if (score < bestMissileScore) {
            bestMissileScore = score;
            bestMissile = m;
          }
        }
      }

      // Engage high-threat nuclear/hydrogen missile in range first, else nearest target
      const prioritizeMissile =
        bestMissile &&
        (!bestTarget ||
          bestMissile.type === 'MH' ||
          bestMissile.type === 'MN' ||
          Math.hypot(bestMissile.x - attacker.x, bestMissile.y - attacker.y) <
            bestDist);

      if (prioritizeMissile && bestMissile) {
        attacker.attackCooldown = attacker.isDestroyer
          ? DESTROYER_FIRE_COOLDOWN
          : STANDARD_FIRE_COOLDOWN;
        bestMissile.hp -= attacker.attack;
        bestMissile.hitFlash = 0.14;
        this.lasers.push({
          x1: attacker.x,
          y1: attacker.y,
          x2: bestMissile.x,
          y2: bestMissile.y,
          color: FACTIONS[attacker.ownerId].colorHex,
          ttl: 0.1,
          maxTtl: 0.1,
          width: attacker.isDestroyer ? 2.2 : 1.3,
        });
        audioFX.playLaser(attacker.isDestroyer);
        if (bestMissile.hp <= 0) {
          deadMissileIds.add(bestMissile.id);
          this.handleMissileDestroyedInSpace(bestMissile, deadIds);
        }
        continue;
      }

      if (!bestTarget) continue;

      attacker.attackCooldown = attacker.isDestroyer
        ? DESTROYER_FIRE_COOLDOWN
        : STANDARD_FIRE_COOLDOWN;

      let hitWeakPoint = false;
      if (
        bestTarget.isDeathStar &&
        Math.random() < DEATH_STAR_WEAKPOINT_CHANCE
      ) {
        // 1 in 1000 shot hits the Death Star weak point!
        hitWeakPoint = true;
        bestTarget.shield = 0;
        bestTarget.hp = 0;
      } else {
        let dmg = attacker.attack;
        if (bestTarget.shield > 0) {
          const absorbed = Math.min(bestTarget.shield, dmg);
          bestTarget.shield -= absorbed;
          dmg -= absorbed;
        }
        bestTarget.hp -= dmg;
      }
      bestTarget.hitFlash = 0.14;

      if (bestTarget.location === 'ORBIT' && bestTarget.planetId) {
        const p = planetMap.get(bestTarget.planetId);
        if (p) p.underAttackTimer = 3.0;
      }

      this.lasers.push({
        x1: attacker.x,
        y1: attacker.y,
        x2: bestTarget.x,
        y2: bestTarget.y,
        color: hitWeakPoint ? 0xfacc15 : FACTIONS[attacker.ownerId].colorHex,
        ttl: hitWeakPoint ? 0.25 : 0.11,
        maxTtl: hitWeakPoint ? 0.25 : 0.11,
        width: hitWeakPoint ? 4 : attacker.isDestroyer ? 2.6 : 1.4,
      });
      audioFX.playLaser(attacker.isDestroyer);

      if (bestTarget.hp <= 0) {
        deadIds.add(bestTarget.id);
        this.selectedShipIds.delete(bestTarget.id);

        if (hitWeakPoint && bestTarget.isDeathStar) {
          // Special weak-point destruction effects & rewards
          this.handleDeathStarWeakPointKill(attacker, bestTarget);
        } else {
          // Standard kill: +25% base attack & +5% base max HP to killer
          attacker.attack += attacker.baseAttack * 0.25;
          const hpBonus = attacker.baseMaxHp * 0.05;
          attacker.maxHp += hpBonus;
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + hpBonus);
          attacker.chevrons = this.computeChevrons(attacker);
        }

        // Bounty payout
        let bounty = BOUNTY_CHEVRON_0;
        if (bestTarget.isDeathStar) {
          bounty = BOUNTY_DEATH_STAR;
        } else if (bestTarget.isDestroyerFactory) {
          bounty = BOUNTY_DESTROYER_FACTORY;
        } else if (bestTarget.isDestroyer) {
          bounty = BOUNTY_DESTROYER;
        } else if (bestTarget.chevrons === 3) {
          bounty = BOUNTY_CHEVRON_3;
        } else if (bestTarget.chevrons === 2) {
          bounty = BOUNTY_CHEVRON_2;
        } else if (bestTarget.chevrons === 1) {
          bounty = BOUNTY_CHEVRON_1;
        }
        this.addFactionCoins(attacker.ownerId, bounty, true);

        if (attacker.ownerId === 'PLAYER') {
          this.stats.shipsDestroyed++;
          this.floatingLabels.push({
            x: bestTarget.x,
            y: bestTarget.y - 8,
            text: `+${bounty}`,
            colorCss: '#FACC15',
            ttl: 0.9,
            maxTtl: 0.9,
          });
        }

        if (!hitWeakPoint) {
          this.spawnParticles(
            bestTarget.x,
            bestTarget.y,
            FACTIONS[bestTarget.ownerId].colorHex,
            bestTarget.isDeathStar ? 30 : bestTarget.isDestroyer ? 16 : 6
          );
          if (bestTarget.isDeathStar) {
            audioFX.playDeathStarExplosion();
          } else {
            audioFX.playExplosion(bestTarget.isDestroyer);
          }
          if (bestTarget.isDestroyer && this.onCameraShake) {
            this.onCameraShake(bestTarget.isDeathStar ? 0.014 : 0.006);
          }
        }
      }
    }

    if (deadMissileIds.size > 0) {
      this.activeMissiles = this.activeMissiles.filter(
        (m) => !deadMissileIds.has(m.id)
      );
    }

    if (deadIds.size > 0) {
      this.spaceShips = this.spaceShips.filter((s) => !deadIds.has(s.id));
    }

    // 3. Secondary check: if defenders were wiped out while TRANSIT ship in orbit zone
    for (const ship of this.spaceShips) {
      if (ship.location !== 'TRANSIT' || !ship.targetPlanetId) continue;
      const targetPlanet = planetMap.get(ship.targetPlanetId);
      if (!targetPlanet || targetPlanet.ownerId === ship.ownerId) continue;
      if (targetPlanet.hasShield && targetPlanet.shieldHp > 0) continue;
      const dist = Math.hypot(targetPlanet.x - ship.x, targetPlanet.y - ship.y);
      if (dist <= targetPlanet.orbitZoneRadius) {
        const hasDefenders = this.spaceShips.some(
          (d) =>
            d.location === 'ORBIT' &&
            d.planetId === targetPlanet.id &&
            d.ownerId !== ship.ownerId
        );
        if (!hasDefenders) {
          this.capturePlanet(targetPlanet, ship.ownerId);
          ship.location = 'ORBIT';
          ship.planetId = targetPlanet.id;
          ship.targetPlanetId = null;
          ship.orbitAngle = Math.atan2(
            ship.y - targetPlanet.y,
            ship.x - targetPlanet.x
          );
        }
      }
    }
  }

  private updatePlanetaryCannons(dt: number) {
    const deadIds = new Set<string>();

    for (const planet of this.planets) {
      if (planet.cannons.length === 0) continue;

      const hasActiveShield = planet.hasShield && planet.shieldHp > 0;
      const hasOrbitalShips = this.spaceShips.some(
        (s) =>
          s.location === 'ORBIT' &&
          s.planetId === planet.id &&
          s.ownerId === planet.ownerId &&
          !deadIds.has(s.id)
      );

      for (const cannon of planet.cannons) {
        if (cannon.cooldown > 0) {
          cannon.cooldown = Math.max(0, cannon.cooldown - dt);
        }
        if (!hasActiveShield && !hasOrbitalShips) continue;
        if (cannon.cooldown > 0) continue;

        const maxRange = planet.radius + CANNON_RANGE;

        // Check incoming enemy missiles first (point-defense against MH/MN/SM/MA/MB!)
        let bestMissile: ActiveMissile | null = null;
        let bestMissileScore = Infinity;
        for (const m of this.activeMissiles) {
          if (m.ownerId === planet.ownerId || m.hp <= 0) continue;
          const d = Math.hypot(m.x - planet.x, m.y - planet.y);
          if (d <= maxRange) {
            const bonus =
              m.type === 'MH' ? -220 : m.type === 'MN' ? -150 : m.type === 'SM' ? -50 : 0;
            const score = d + bonus;
            if (score < bestMissileScore) {
              bestMissileScore = score;
              bestMissile = m;
            }
          }
        }

        if (bestMissile && (bestMissile.type === 'MH' || bestMissile.type === 'MN')) {
          cannon.cooldown = CANNON_FIRE_COOLDOWN;
          bestMissile.hp -= CANNON_ATTACK;
          bestMissile.hitFlash = 0.14;
          planet.underAttackTimer = 3.0;
          const fireAngle = Math.atan2(
            bestMissile.y - planet.y,
            bestMissile.x - planet.x
          );
          const fx = planet.x + Math.cos(fireAngle) * planet.radius;
          const fy = planet.y + Math.sin(fireAngle) * planet.radius;
          this.lasers.push({
            x1: fx,
            y1: fy,
            x2: bestMissile.x,
            y2: bestMissile.y,
            color: FACTIONS[planet.ownerId].colorHex,
            ttl: 0.12,
            maxTtl: 0.12,
            width: 2.0,
          });
          audioFX.playLaser(false);
          if (bestMissile.hp <= 0) {
            this.handleMissileDestroyedInSpace(bestMissile, deadIds);
            this.activeMissiles = this.activeMissiles.filter(
              (m) => m.id !== bestMissile!.id
            );
          }
          continue;
        }

        let bestTarget: Ship | null = null;
        let bestDist = maxRange;
        for (const candidate of this.spaceShips) {
          if (
            candidate.ownerId === planet.ownerId ||
            deadIds.has(candidate.id)
          ) {
            continue;
          }
          if (!this.isShipVisibleToFaction(candidate, planet.ownerId)) {
            continue;
          }
          const d = Math.hypot(
            candidate.x - planet.x,
            candidate.y - planet.y
          );
          if (d <= bestDist) {
            bestDist = d;
            bestTarget = candidate;
          }
        }

        if (!bestTarget && bestMissile) {
          cannon.cooldown = CANNON_FIRE_COOLDOWN;
          bestMissile.hp -= CANNON_ATTACK;
          bestMissile.hitFlash = 0.14;
          planet.underAttackTimer = 3.0;
          const fireAngle = Math.atan2(
            bestMissile.y - planet.y,
            bestMissile.x - planet.x
          );
          const fx = planet.x + Math.cos(fireAngle) * planet.radius;
          const fy = planet.y + Math.sin(fireAngle) * planet.radius;
          this.lasers.push({
            x1: fx,
            y1: fy,
            x2: bestMissile.x,
            y2: bestMissile.y,
            color: FACTIONS[planet.ownerId].colorHex,
            ttl: 0.12,
            maxTtl: 0.12,
            width: 2.0,
          });
          audioFX.playLaser(false);
          if (bestMissile.hp <= 0) {
            this.handleMissileDestroyedInSpace(bestMissile, deadIds);
            this.activeMissiles = this.activeMissiles.filter(
              (m) => m.id !== bestMissile!.id
            );
          }
          continue;
        }

        if (!bestTarget) continue;

        cannon.cooldown = CANNON_FIRE_COOLDOWN;
        let dmg = CANNON_ATTACK;
        if (bestTarget.shield > 0) {
          const absorbed = Math.min(bestTarget.shield, dmg);
          bestTarget.shield -= absorbed;
          dmg -= absorbed;
        }
        bestTarget.hp -= dmg;
        bestTarget.hitFlash = 0.14;
        planet.underAttackTimer = 3.0;

        // Cannons are distributed across the planet and fire from the facing rim point
        const fireAngle = Math.atan2(
          bestTarget.y - planet.y,
          bestTarget.x - planet.x
        );
        const fx = planet.x + Math.cos(fireAngle) * planet.radius;
        const fy = planet.y + Math.sin(fireAngle) * planet.radius;

        this.lasers.push({
          x1: fx,
          y1: fy,
          x2: bestTarget.x,
          y2: bestTarget.y,
          color: FACTIONS[planet.ownerId].colorHex,
          ttl: 0.12,
          maxTtl: 0.12,
          width: 2.0,
        });
        audioFX.playLaser(false);

        if (bestTarget.hp <= 0) {
          deadIds.add(bestTarget.id);
          this.selectedShipIds.delete(bestTarget.id);

          let bounty = BOUNTY_CHEVRON_0;
          if (bestTarget.isDeathStar) {
            bounty = BOUNTY_DEATH_STAR;
          } else if (bestTarget.isDestroyerFactory) {
            bounty = BOUNTY_DESTROYER_FACTORY;
          } else if (bestTarget.isDestroyer) {
            bounty = BOUNTY_DESTROYER;
          } else if (bestTarget.chevrons === 3) {
            bounty = BOUNTY_CHEVRON_3;
          } else if (bestTarget.chevrons === 2) {
            bounty = BOUNTY_CHEVRON_2;
          } else if (bestTarget.chevrons === 1) {
            bounty = BOUNTY_CHEVRON_1;
          }
          this.addFactionCoins(planet.ownerId, bounty, true);

          if (planet.ownerId === 'PLAYER') {
            this.stats.shipsDestroyed++;
            this.floatingLabels.push({
              x: bestTarget.x,
              y: bestTarget.y - 8,
              text: `+${bounty}`,
              colorCss: '#FACC15',
              ttl: 0.9,
              maxTtl: 0.9,
            });
          }

          this.spawnParticles(
            bestTarget.x,
            bestTarget.y,
            FACTIONS[bestTarget.ownerId].colorHex,
            bestTarget.isDeathStar ? 30 : bestTarget.isDestroyer ? 16 : 6
          );
          if (bestTarget.isDeathStar) {
            audioFX.playDeathStarExplosion();
          } else {
            audioFX.playExplosion(bestTarget.isDestroyer);
          }
          if (bestTarget.isDestroyer && this.onCameraShake) {
            this.onCameraShake(bestTarget.isDeathStar ? 0.014 : 0.006);
          }
        }
      }
    }

    if (deadIds.size > 0) {
      this.spaceShips = this.spaceShips.filter((s) => !deadIds.has(s.id));
    }
  }

  // ==================== MISSILES SYSTEM ====================

  private updateMissileFactories(dt: number) {
    for (const planet of this.planets) {
      for (const mf of planet.missileFactories) {
        if (mf.onStrike) continue;
        mf.cycleTimer += dt;
        if (mf.cycleTimer < MISSILE_FACTORY_CYCLE_DURATION) continue;
        mf.cycleTimer -= MISSILE_FACTORY_CYCLE_DURATION;

        if (mf.storedCount === 0) {
          mf.storedCount = 1;
          mf.tier = 0; // MB
        } else if (mf.storedCount < MISSILE_FACTORY_MAX_BATCH) {
          // 50% send MB batch to launcher, 50% double (max 8)
          if (Math.random() < 0.5) {
            const type = MISSILE_TYPES_BY_TIER[mf.tier];
            for (let i = 0; i < mf.storedCount; i++) {
              this.storeMissileOrLaunch(planet, type);
            }
            mf.storedCount = 0;
            mf.tier = 0;
          } else {
            mf.storedCount = Math.min(
              MISSILE_FACTORY_MAX_BATCH,
              mf.storedCount * 2
            );
          }
        } else {
          // At 8 missiles: Step 1..4 50% send / 50% upgrade; Step 5 (MH) 100% send
          if (mf.tier >= 4) {
            for (let i = 0; i < mf.storedCount; i++) {
              this.storeMissileOrLaunch(planet, 'MH');
            }
            mf.storedCount = 0;
            mf.tier = 0;
          } else if (Math.random() < 0.5) {
            const type = MISSILE_TYPES_BY_TIER[mf.tier];
            for (let i = 0; i < mf.storedCount; i++) {
              this.storeMissileOrLaunch(planet, type);
            }
            mf.storedCount = 0;
            mf.tier = 0;
          } else {
            mf.tier = (mf.tier + 1) as MissileTier;
          }
        }
      }
    }
  }

  private storeMissileOrLaunch(planet: Planet, type: MissileType) {
    const size = MISSILE_SPECS[type].storage;
    const launcher = planet.missileLaunchers.find(
      (ml) => !ml.onStrike && this.getLauncherStorageUsed(ml) + size <= ml.capacity
    );
    if (launcher) {
      launcher.missiles.push(type);
      return;
    }
    // Overflow: immediately launch at a valid enemy target
    this.spawnLaunchedMissile(planet, type);
  }

  private updateMissileLaunchQueues(dt: number) {
    for (const planet of this.planets) {
      if (planet.missileLaunchQueue.length === 0) {
        planet.missileLaunchTimer = 0;
        continue;
      }
      planet.missileLaunchTimer -= dt;
      while (
        planet.missileLaunchTimer <= 0 &&
        planet.missileLaunchQueue.length > 0
      ) {
        const nextType = planet.missileLaunchQueue.shift()!;
        this.spawnLaunchedMissile(planet, nextType);
        planet.missileLaunchTimer += MISSILE_LAUNCH_INTERVAL;
      }
    }
  }

  private spawnLaunchedMissile(
    planet: Planet,
    type: MissileType,
    overridePos?: { x: number; y: number; angle: number }
  ) {
    const spec = MISSILE_SPECS[type];
    const startX =
      overridePos?.x ??
      planet.x + (Math.random() - 0.5) * planet.radius * 0.6;
    const startY =
      overridePos?.y ??
      planet.y + (Math.random() - 0.5) * planet.radius * 0.6;

    const tgt = this.pickMissileTarget(
      planet.ownerId,
      type,
      startX,
      startY,
      planet.id
    );
    const angle =
      overridePos?.angle ??
      (tgt.tx !== null && tgt.ty !== null
        ? Math.atan2(tgt.ty - startY, tgt.tx - startX)
        : Math.random() * Math.PI * 2);

    this.activeMissiles.push({
      id: uid('msl'),
      type,
      ownerId: planet.ownerId,
      originPlanetId: planet.id,
      x: startX,
      y: startY,
      angle,
      speed: spec.speed,
      attack: spec.attack,
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      targetShipId: tgt.shipId,
      targetMissileId: tgt.missileId,
      targetPlanetId: tgt.planetId,
      hitFlash: 0,
      smState: type === 'SM' ? 'OUTBOUND' : undefined,
      smPayload: type === 'SM' ? SM_PAYLOAD_MB : 0,
      smReleaseTimer: 0,
      age: 0,
    });
    audioFX.playMissileLaunch();
  }

  private pickMissileTarget(
    ownerId: FactionId,
    type: MissileType,
    x: number,
    y: number,
    _originPlanetId: string | null
  ): {
    shipId: string | null;
    missileId: string | null;
    planetId: string | null;
    tx: number | null;
    ty: number | null;
  } {
    const none: {
      shipId: string | null;
      missileId: string | null;
      planetId: string | null;
      tx: number | null;
      ty: number | null;
    } = {
      shipId: null,
      missileId: null,
      planetId: null,
      tx: null,
      ty: null,
    };

    if (type === 'MH') {
      // Buildings ONLY: nearest enemy planet with buildings (fallback: nearest enemy planet)
      let bestP: Planet | null = null;
      let bestScore = Infinity;
      for (const p of this.planets) {
        if (p.ownerId === ownerId) continue;
        const bCount = this.getPlanetBuildingCount(p);
        const d = Math.hypot(p.x - x, p.y - y);
        const score = bCount > 0 ? d : d + 50000;
        if (score < bestScore) {
          bestScore = score;
          bestP = p;
        }
      }
      return bestP
        ? { shipId: null, missileId: null, planetId: bestP.id, tx: bestP.x, ty: bestP.y }
        : none;
    }

    if (type === 'MN') {
      // Priority: enemy planet with buildings; else any enemy destroyer
      let bestP: Planet | null = null;
      let bestPDist = Infinity;
      for (const p of this.planets) {
        if (p.ownerId === ownerId) continue;
        if (this.getPlanetBuildingCount(p) === 0) continue;
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < bestPDist) {
          bestPDist = d;
          bestP = p;
        }
      }
      if (bestP) {
        return {
          shipId: null,
          missileId: null,
          planetId: bestP.id,
          tx: bestP.x,
          ty: bestP.y,
        };
      }
      let bestD: Ship | null = null;
      let bestDDist = Infinity;
      for (const s of this.spaceShips) {
        if (s.ownerId === ownerId || !s.isDestroyer) continue;
        if (!this.isShipVisibleToFaction(s, ownerId)) continue;
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < bestDDist) {
          bestDDist = d;
          bestD = s;
        }
      }
      return bestD
        ? { shipId: bestD.id, missileId: null, planetId: null, tx: bestD.x, ty: bestD.y }
        : none;
    }

    if (type === 'SM') {
      // Nearest enemy fleet (ship), fallback nearest enemy planet
      let bestS: Ship | null = null;
      let bestDist = Infinity;
      for (const s of this.spaceShips) {
        if (s.ownerId === ownerId) continue;
        if (!this.isShipVisibleToFaction(s, ownerId)) continue;
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < bestDist) {
          bestDist = d;
          bestS = s;
        }
      }
      if (bestS) {
        return { shipId: bestS.id, missileId: null, planetId: null, tx: bestS.x, ty: bestS.y };
      }
      let bestP: Planet | null = null;
      bestDist = Infinity;
      for (const p of this.planets) {
        if (p.ownerId === ownerId) continue;
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < bestDist) {
          bestDist = d;
          bestP = p;
        }
      }
      return bestP
        ? { shipId: null, missileId: null, planetId: bestP.id, tx: bestP.x, ty: bestP.y }
        : none;
    }

    if (type === 'MA') {
      // Prioritize advanced enemy missiles & destroyers/Death Stars over basic units
      let bestScore = Infinity;
      let result = none;
      for (const m of this.activeMissiles) {
        if (m.ownerId === ownerId || m.hp <= 0) continue;
        const d = Math.hypot(m.x - x, m.y - y);
        const tierBonus = MISSILE_SPECS[m.type].tier * 180;
        const score = d - tierBonus;
        if (score < bestScore) {
          bestScore = score;
          result = { shipId: null, missileId: m.id, planetId: null, tx: m.x, ty: m.y };
        }
      }
      for (const s of this.spaceShips) {
        if (s.ownerId === ownerId) continue;
        if (!this.isShipVisibleToFaction(s, ownerId)) continue;
        const d = Math.hypot(s.x - x, s.y - y);
        const advBonus = s.isDeathStar
          ? 700
          : s.isDestroyerFactory
          ? 520
          : s.isDestroyer
          ? 240 + s.destroyerLevel * 45
          : 0;
        const score = d - advBonus;
        if (score < bestScore) {
          bestScore = score;
          result = { shipId: s.id, missileId: null, planetId: null, tx: s.x, ty: s.y };
        }
      }
      return result;
    }

    // MB: nearest enemy ship or enemy missile
    let bestDist = Infinity;
    let result = none;
    for (const s of this.spaceShips) {
      if (s.ownerId === ownerId) continue;
      if (!this.isShipVisibleToFaction(s, ownerId)) continue;
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < bestDist) {
        bestDist = d;
        result = { shipId: s.id, missileId: null, planetId: null, tx: s.x, ty: s.y };
      }
    }
    for (const m of this.activeMissiles) {
      if (m.ownerId === ownerId || m.hp <= 0) continue;
      const d = Math.hypot(m.x - x, m.y - y);
      if (d < bestDist) {
        bestDist = d;
        result = { shipId: null, missileId: m.id, planetId: null, tx: m.x, ty: m.y };
      }
    }
    return result;
  }

  private destroyRandomPlanetBuilding(planet: Planet): boolean {
    const pools: {
      kind: 'F' | 'H' | 'C' | 'MF' | 'ML';
      index: number;
    }[] = [];
    planet.factories.forEach((_, idx) => pools.push({ kind: 'F', index: idx }));
    planet.hangars.forEach((_, idx) => pools.push({ kind: 'H', index: idx }));
    planet.cannons.forEach((_, idx) => pools.push({ kind: 'C', index: idx }));
    planet.missileFactories.forEach((_, idx) =>
      pools.push({ kind: 'MF', index: idx })
    );
    planet.missileLaunchers.forEach((_, idx) =>
      pools.push({ kind: 'ML', index: idx })
    );
    if (pools.length === 0) return false;
    const pick = pools[Math.floor(Math.random() * pools.length)];
    if (pick.kind === 'F') {
      planet.factories.splice(pick.index, 1);
      planet.population = Math.max(0, planet.population - FACTORY_WORKERS);
    } else if (pick.kind === 'H') {
      planet.hangars.splice(pick.index, 1);
      planet.population = Math.max(0, planet.population - HANGAR_WORKERS);
    } else if (pick.kind === 'C') {
      planet.cannons.splice(pick.index, 1);
    } else if (pick.kind === 'MF') {
      planet.missileFactories.splice(pick.index, 1);
      planet.population = Math.max(
        0,
        planet.population - MISSILE_FACTORY_WORKERS
      );
    } else {
      planet.missileLaunchers.splice(pick.index, 1);
      planet.population = Math.max(
        0,
        planet.population - MISSILE_LAUNCHER_WORKERS
      );
    }
    this.recomputeBuildingPositions(planet);
    return true;
  }

  private triggerNuclearSpaceBlast(
    x: number,
    y: number,
    isHydrogen: boolean,
    deadShipIds: Set<string>
  ) {
    const radius = isHydrogen ? MH_SPACE_BLAST_RADIUS : MN_SPACE_BLAST_RADIUS;
    const dmg = isHydrogen ? MH_SPACE_BLAST_DAMAGE : MN_SPACE_BLAST_DAMAGE;
    this.nuclearEffects.push({
      x,
      y,
      kind: isHydrogen ? 'MH_SPACE' : 'MN_SPACE',
      maxRadius: radius,
      ttl: isHydrogen ? 1.6 : 1.0,
      maxTtl: isHydrogen ? 1.6 : 1.0,
    });
    audioFX.playNuclearExplosion(isHydrogen);
    this.onCameraShake?.(isHydrogen ? 0.02 : 0.012);

    // Damages ALL friendly AND enemy ships inside the circular blast radius
    for (const ship of this.spaceShips) {
      if (deadShipIds.has(ship.id)) continue;
      if (Math.hypot(ship.x - x, ship.y - y) <= radius) {
        let rem = dmg;
        if (ship.shield > 0) {
          const absorbed = Math.min(ship.shield, rem);
          ship.shield -= absorbed;
          rem -= absorbed;
        }
        ship.hp -= rem;
        ship.hitFlash = 0.25;
        if (ship.hp <= 0) {
          deadShipIds.add(ship.id);
          this.selectedShipIds.delete(ship.id);
          this.spawnParticles(
            ship.x,
            ship.y,
            FACTIONS[ship.ownerId].colorHex,
            ship.isDestroyer ? 14 : 6
          );
        }
      }
    }
  }

  private handleMissileDestroyedInSpace(
    m: ActiveMissile,
    deadShipIds: Set<string>
  ) {
    if (m.type === 'MN') {
      this.triggerNuclearSpaceBlast(m.x, m.y, false, deadShipIds);
    } else if (m.type === 'MH') {
      this.triggerNuclearSpaceBlast(m.x, m.y, true, deadShipIds);
    } else {
      this.spawnParticles(m.x, m.y, FACTIONS[m.ownerId].colorHex, 5);
      audioFX.playExplosion(false);
    }
  }

  private consumePlanetMBs(planet: Planet, count: number): boolean {
    let available = 0;
    for (const ml of planet.missileLaunchers) {
      for (const m of ml.missiles) {
        if (m === 'MB') available++;
      }
    }
    if (available < count) return false;
    let remaining = count;
    for (const ml of planet.missileLaunchers) {
      for (let i = ml.missiles.length - 1; i >= 0 && remaining > 0; i--) {
        if (ml.missiles[i] === 'MB') {
          ml.missiles.splice(i, 1);
          remaining--;
        }
      }
    }
    return true;
  }

  private updateMissiles(dt: number) {
    if (this.activeMissiles.length === 0) return;

    const planetMap = new Map(this.planets.map((p) => [p.id, p]));
    const shipMap = new Map(this.spaceShips.map((s) => [s.id, s]));
    const missileMap = new Map(this.activeMissiles.map((m) => [m.id, m]));
    const deadMissileIds = new Set<string>();
    const deadShipIds = new Set<string>();
    const newlySpawnedMBs: ActiveMissile[] = [];

    for (const m of this.activeMissiles) {
      if (deadMissileIds.has(m.id)) continue;
      m.age += dt;
      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);

      // Clean expiration only for basic stray missiles after 45s
      if ((m.type === 'MB' || m.type === 'MA') && m.age > 45) {
        deadMissileIds.add(m.id);
        continue;
      }

      // 1. Split-Missile (SM) bus lifecycle
      if (m.type === 'SM') {
        const origin =
          (m.originPlanetId ? planetMap.get(m.originPlanetId) : null) ??
          this.planets.find((p) => p.ownerId === m.ownerId) ??
          null;
        if (origin && origin.ownerId !== m.ownerId) {
          const fallback = this.planets.find((p) => p.ownerId === m.ownerId);
          if (fallback) m.originPlanetId = fallback.id;
        }

        if (m.smState === 'OUTBOUND') {
          // Check if within 200 px of any enemy ship or enemy missile
          let enemyNear = false;
          for (const s of this.spaceShips) {
            if (s.ownerId === m.ownerId || deadShipIds.has(s.id)) continue;
            if (!this.isShipVisibleToFaction(s, m.ownerId)) continue;
            if (Math.hypot(s.x - m.x, s.y - m.y) <= SM_RELEASE_RANGE) {
              enemyNear = true;
              break;
            }
          }
          if (!enemyNear) {
            for (const other of this.activeMissiles) {
              if (other.ownerId === m.ownerId || deadMissileIds.has(other.id))
                continue;
              if (Math.hypot(other.x - m.x, other.y - m.y) <= SM_RELEASE_RANGE) {
                enemyNear = true;
                break;
              }
            }
          }

          if (enemyNear && m.smPayload > 0) {
            m.smState = 'RELEASING';
            m.smReleaseTimer = 0;
          } else {
            const targetShip = m.targetShipId ? shipMap.get(m.targetShipId) : null;
            const targetPlanet = m.targetPlanetId
              ? planetMap.get(m.targetPlanetId)
              : null;
            let tx: number | null = null;
            let ty: number | null = null;
            if (targetShip && targetShip.ownerId !== m.ownerId && !deadShipIds.has(targetShip.id)) {
              tx = targetShip.x;
              ty = targetShip.y;
            } else if (targetPlanet && targetPlanet.ownerId !== m.ownerId) {
              tx = targetPlanet.x;
              ty = targetPlanet.y;
            } else {
              const tgt = this.pickMissileTarget(m.ownerId, 'SM', m.x, m.y, m.originPlanetId);
              m.targetShipId = tgt.shipId;
              m.targetPlanetId = tgt.planetId;
              tx = tgt.tx;
              ty = tgt.ty;
            }
            if (tx !== null && ty !== null) {
              const dx = tx - m.x;
              const dy = ty - m.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 1) {
                m.angle = Math.atan2(dy, dx);
                const step = Math.min(dist, m.speed * dt);
                m.x += (dx / dist) * step;
                m.y += (dy / dist) * step;
              }
            }
          }
        } else if (m.smState === 'RELEASING') {
          m.smReleaseTimer -= dt;
          while (m.smReleaseTimer <= 0 && m.smPayload > 0) {
            m.smPayload--;
            const tgt = this.pickMissileTarget(m.ownerId, 'MB', m.x, m.y, m.originPlanetId);
            const mbAngle =
              tgt.tx !== null && tgt.ty !== null
                ? Math.atan2(tgt.ty - m.y, tgt.tx - m.x)
                : m.angle + (Math.random() - 0.5) * 0.6;
            const spec = MISSILE_SPECS.MB;
            newlySpawnedMBs.push({
              id: uid('msl'),
              type: 'MB',
              ownerId: m.ownerId,
              originPlanetId: m.originPlanetId,
              x: m.x,
              y: m.y,
              angle: mbAngle,
              speed: spec.speed,
              attack: spec.attack,
              hp: spec.maxHp,
              maxHp: spec.maxHp,
              targetShipId: tgt.shipId,
              targetMissileId: tgt.missileId,
              targetPlanetId: tgt.planetId,
              hitFlash: 0,
              smPayload: 0,
              smReleaseTimer: 0,
              age: 0,
            });
            audioFX.playMissileLaunch();
            m.smReleaseTimer += SM_RELEASE_INTERVAL;
          }
          if (m.smPayload <= 0) {
            m.smState = 'RETURNING';
          }
        } else if (m.smState === 'RETURNING') {
          const home =
            (m.originPlanetId ? planetMap.get(m.originPlanetId) : null) ??
            this.planets.find((p) => p.ownerId === m.ownerId) ??
            null;
          if (home) {
            m.originPlanetId = home.id;
            const dx = home.x - m.x;
            const dy = home.y - m.y;
            const dist = Math.hypot(dx, dy);
            if (dist <= home.radius + 14) {
              // Healed 100% on arrival, attempt full 5 MB reload
              m.hp = m.maxHp;
              if (this.consumePlanetMBs(home, SM_PAYLOAD_MB)) {
                m.smPayload = SM_PAYLOAD_MB;
                m.smState = 'OUTBOUND';
              } else {
                m.smState = 'RELOADING';
              }
            } else {
              m.angle = Math.atan2(dy, dx);
              const step = Math.min(dist, m.speed * dt);
              m.x += (dx / dist) * step;
              m.y += (dy / dist) * step;
            }
          }
        } else if (m.smState === 'RELOADING') {
          const home =
            (m.originPlanetId ? planetMap.get(m.originPlanetId) : null) ??
            null;
          if (home && home.ownerId === m.ownerId) {
            // Keep parked neatly at origin planet rim
            m.hp = m.maxHp;
            const parkAngle = m.age * 0.8;
            m.x = home.x + Math.cos(parkAngle) * (home.radius + 10);
            m.y = home.y + Math.sin(parkAngle) * (home.radius + 10);
            m.angle = parkAngle + Math.PI / 2;
            if (this.consumePlanetMBs(home, SM_PAYLOAD_MB)) {
              m.smPayload = SM_PAYLOAD_MB;
              m.smState = 'OUTBOUND';
            }
          } else {
            // Origin lost — seek nearest allied planet
            const fallback = this.planets.find((p) => p.ownerId === m.ownerId);
            if (fallback) {
              m.originPlanetId = fallback.id;
              m.smState = 'RETURNING';
            }
          }
        }
        continue;
      }

      // 2. Standard homing missiles: MB, MA, MN, MH
      let tx: number | null = null;
      let ty: number | null = null;
      let targetShip: Ship | null = m.targetShipId ? shipMap.get(m.targetShipId) ?? null : null;
      let targetMissile: ActiveMissile | null = m.targetMissileId
        ? missileMap.get(m.targetMissileId) ?? null
        : null;
      let targetPlanet: Planet | null = m.targetPlanetId
        ? planetMap.get(m.targetPlanetId) ?? null
        : null;

      if (targetShip && (targetShip.ownerId === m.ownerId || deadShipIds.has(targetShip.id))) {
        targetShip = null;
        m.targetShipId = null;
      }
      if (targetMissile && (targetMissile.ownerId === m.ownerId || deadMissileIds.has(targetMissile.id) || targetMissile.hp <= 0)) {
        targetMissile = null;
        m.targetMissileId = null;
      }
      if (targetPlanet && targetPlanet.ownerId === m.ownerId) {
        targetPlanet = null;
        m.targetPlanetId = null;
      }

      if (targetPlanet) {
        tx = targetPlanet.x;
        ty = targetPlanet.y;
      } else if (targetMissile) {
        tx = targetMissile.x;
        ty = targetMissile.y;
      } else if (targetShip) {
        tx = targetShip.x;
        ty = targetShip.y;
      } else {
        const tgt = this.pickMissileTarget(
          m.ownerId,
          m.type,
          m.x,
          m.y,
          m.originPlanetId
        );
        m.targetShipId = tgt.shipId;
        m.targetMissileId = tgt.missileId;
        m.targetPlanetId = tgt.planetId;
        targetShip = tgt.shipId ? shipMap.get(tgt.shipId) ?? null : null;
        targetMissile = tgt.missileId ? missileMap.get(tgt.missileId) ?? null : null;
        targetPlanet = tgt.planetId ? planetMap.get(tgt.planetId) ?? null : null;
        tx = tgt.tx;
        ty = tgt.ty;
      }

      if (tx !== null && ty !== null) {
        const dx = tx - m.x;
        const dy = ty - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.5) {
          m.angle = Math.atan2(dy, dx);
          const step = Math.min(dist, m.speed * dt);
          m.x += (dx / dist) * step;
          m.y += (dy / dist) * step;
        }
        const remaining = Math.hypot(tx - m.x, ty - m.y);

        // Impact on Enemy Planet (MN / MH)
        if (targetPlanet && remaining <= targetPlanet.radius + 6) {
          deadMissileIds.add(m.id);
          const isH = m.type === 'MH';
          const ix = m.x;
          const iy = m.y;
          targetPlanet.underAttackTimer = 4.0;
          this.nuclearEffects.push({
            x: ix,
            y: iy,
            kind: isH ? 'MH_PLANET' : 'MN_PLANET',
            maxRadius: isH ? 92 : 62,
            ttl: isH ? 2.6 : 1.8,
            maxTtl: isH ? 2.6 : 1.8,
          });
          audioFX.playNuclearExplosion(isH);
          this.onCameraShake?.(isH ? 0.024 : 0.015);
          const destroyCount = isH ? 2 : 1;
          let destroyed = 0;
          for (let d = 0; d < destroyCount; d++) {
            if (this.destroyRandomPlanetBuilding(targetPlanet)) destroyed++;
          }
          if (destroyed > 0 && targetPlanet.ownerId === 'PLAYER') {
            this.showToast(
              isH
                ? this.tr.toastHydrogenHitPlanet(targetPlanet.name, destroyed)
                : this.tr.toastNuclearHitPlanet(targetPlanet.name)
            );
          }
          continue;
        }

        // Impact on Enemy Missile (MB / MA)
        if (targetMissile && remaining <= 10) {
          deadMissileIds.add(m.id);
          targetMissile.hp -= m.attack;
          if (targetMissile.hp <= 0) {
            deadMissileIds.add(targetMissile.id);
            this.handleMissileDestroyedInSpace(targetMissile, deadShipIds);
          } else {
            this.spawnParticles(targetMissile.x, targetMissile.y, 0xfbbf24, 5);
          }
          continue;
        }

        // Impact on Enemy Ship (MB / MA / MN)
        const hitRad = targetShip?.isDeathStar
          ? 22
          : targetShip?.isDestroyer
          ? 15
          : 10;
        if (targetShip && remaining <= hitRad) {
          deadMissileIds.add(m.id);
          if (m.type === 'MN') {
            this.triggerNuclearSpaceBlast(m.x, m.y, false, deadShipIds);
          } else {
            let dmg = m.attack;
            if (targetShip.shield > 0) {
              const absorbed = Math.min(targetShip.shield, dmg);
              targetShip.shield -= absorbed;
              dmg -= absorbed;
            }
            targetShip.hp -= dmg;
            targetShip.hitFlash = 0.2;
            this.spawnParticles(targetShip.x, targetShip.y, 0xf97316, 8);
            audioFX.playExplosion(targetShip.isDestroyer);
            if (targetShip.hp <= 0) {
              deadShipIds.add(targetShip.id);
              this.selectedShipIds.delete(targetShip.id);
              this.spawnParticles(
                targetShip.x,
                targetShip.y,
                FACTIONS[targetShip.ownerId].colorHex,
                targetShip.isDestroyer ? 16 : 6
              );
              if (m.ownerId === 'PLAYER') {
                this.stats.shipsDestroyed++;
              }
            }
          }
          continue;
        }
      } else {
        // Drift slowly along current heading if no valid target right now
        m.x += Math.cos(m.angle) * (m.speed * 0.25) * dt;
        m.y += Math.sin(m.angle) * (m.speed * 0.25) * dt;
      }
    }

    if (newlySpawnedMBs.length > 0) {
      this.activeMissiles.push(...newlySpawnedMBs);
    }
    if (deadMissileIds.size > 0) {
      this.activeMissiles = this.activeMissiles.filter(
        (m) => !deadMissileIds.has(m.id)
      );
    }
    if (deadShipIds.size > 0) {
      this.spaceShips = this.spaceShips.filter((s) => !deadShipIds.has(s.id));
    }
  }

  private handleDeathStarWeakPointKill(attacker: Ship, deathStar: Ship) {
    // 1. Special animation + sound
    this.shockwaves.push(
      {
        x: deathStar.x,
        y: deathStar.y,
        maxRadius: 140,
        color: 0xfacc15,
        ttl: 0.95,
        maxTtl: 0.95,
        lineWidth: 4,
      },
      {
        x: deathStar.x,
        y: deathStar.y,
        maxRadius: 90,
        color: 0xffffff,
        ttl: 0.65,
        maxTtl: 0.65,
        lineWidth: 3,
      }
    );
    this.spawnParticles(deathStar.x, deathStar.y, 0xfacc15, 42);
    this.spawnParticles(deathStar.x, deathStar.y, 0xffffff, 22);
    audioFX.playDeathStarExplosion();
    this.onCameraShake?.(0.02);

    // 2. All ships of the winning team get 1 free random upgrade
    for (const ally of this.spaceShips) {
      if (ally.ownerId === attacker.ownerId) {
        this.applyRandomUpgradeToShip(ally);
      }
    }
    for (const p of this.planets) {
      if (p.ownerId !== attacker.ownerId) continue;
      for (const h of p.hangars) {
        for (const hs of h.ships) {
          this.applyRandomUpgradeToShip(hs);
        }
      }
    }

    // 3. The exact ship that hit the weak point gets 1 Star (★) + 400% attack & 400% HP (full HP)
    attacker.hasStar = true;
    attacker.chevrons = 0;
    attacker.attack = Math.max(attacker.attack, attacker.baseAttack * 4);
    attacker.maxHp = Math.max(attacker.maxHp, attacker.baseMaxHp * 4);
    attacker.hp = attacker.maxHp;

    this.floatingLabels.push({
      x: deathStar.x,
      y: deathStar.y - 22,
      text: this.tr.toastWeakPointLabel,
      colorCss: '#FDE047',
      ttl: 2.2,
      maxTtl: 2.2,
    });
    this.showToast(
      this.tr.toastWeakPointToast(this.tr.factions[attacker.ownerId]),
      3.5
    );
  }

  private spawnRandomComet() {
    const outerR =
      FIRST_ORBIT_RADIUS +
      Math.max(1, this.planets.length - 1) * ORBIT_STEP +
      360;
    const entryAngle = Math.random() * Math.PI * 2;
    const x = Math.cos(entryAngle) * outerR;
    const y = Math.sin(entryAngle) * outerR;

    // Aim across the inner star system (random target point within planetary system)
    const aimRadius =
      FIRST_ORBIT_RADIUS +
      Math.random() * Math.max(1, this.planets.length - 1) * ORBIT_STEP * 0.85;
    const aimAngle = entryAngle + Math.PI + (Math.random() - 0.5) * 1.1;
    const tx = Math.cos(aimAngle) * aimRadius * 0.65;
    const ty = Math.sin(aimAngle) * aimRadius * 0.65;

    const dx = tx - x;
    const dy = ty - y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const dirX = dx / len;
    const dirY = dy / len;
    const speed = 195 + Math.random() * 65;

    this.comets.push({
      id: uid('comet'),
      x,
      y,
      vx: dirX * speed,
      vy: dirY * speed,
      dirX,
      dirY,
      initialSpeed: speed,
      currentSpeed: speed,
      radius: 11,
      hitUnitIds: new Set(),
    });
  }

  private updateCometsAndAsteroidsCollisions(dt: number) {
    // 1. Spawn Comets periodically
    this.cometSpawnTimer -= dt;
    if (this.cometSpawnTimer <= 0) {
      this.cometSpawnTimer = 14 + Math.random() * 14;
      if (this.comets.length < 3) {
        this.spawnRandomComet();
      }
    }

    const deadShipIds = new Set<string>();
    const deadAsteroidIds = new Set<string>();
    const deadCometIds = new Set<string>();
    const maxSystemBound =
      FIRST_ORBIT_RADIUS + this.planets.length * ORBIT_STEP + 600;

    // 2. Move Comets & Resolve Comet Collisions
    for (const comet of this.comets) {
      comet.vx = comet.dirX * comet.currentSpeed;
      comet.vy = comet.dirY * comet.currentSpeed;
      comet.x += comet.vx * dt;
      comet.y += comet.vy * dt;

      if (Math.hypot(comet.x, comet.y) > maxSystemBound || comet.currentSpeed <= 12) {
        deadCometIds.add(comet.id);
        continue;
      }

      // 2a. Comet vs Planets
      let hitPlanet = false;
      for (const planet of this.planets) {
        if (
          Math.hypot(comet.x - planet.x, comet.y - planet.y) <=
          planet.radius + comet.radius
        ) {
          this.handleCometHitPlanet(comet, planet);
          deadCometIds.add(comet.id);
          hitPlanet = true;
          break;
        }
      }
      if (hitPlanet) continue;

      // 2b. Comet vs Ships / Destroyers / Lv7 / Death Star
      for (const ship of this.spaceShips) {
        if (deadShipIds.has(ship.id) || comet.hitUnitIds.has(ship.id)) continue;
        const unitRadius = ship.isDeathStar
          ? 20
          : ship.isDestroyer
          ? 14
          : 7;
        if (
          Math.hypot(comet.x - ship.x, comet.y - ship.y) <=
          comet.radius + unitRadius
        ) {
          comet.hitUnitIds.add(ship.id);
          audioFX.playCrash();
          this.spawnParticles(ship.x, ship.y, 0x38bdf8, 12);
          this.spawnParticles(ship.x, ship.y, 0xf97316, 8);

          if (!ship.isDestroyer) {
            // Standard ship destroyed, comet continues & slows by 10% of initialSpeed
            deadShipIds.add(ship.id);
            this.selectedShipIds.delete(ship.id);
            comet.currentSpeed -= comet.initialSpeed * 0.1;
          } else if (ship.isDestroyerFactory || ship.isDeathStar) {
            // Lv 7 / Lv 8: comet destroyed, unit loses 200% of Lv 0 Destroyer HP
            ship.hp -= DESTROYER_BASE_HP * 2;
            ship.hitFlash = 0.2;
            deadCometIds.add(comet.id);
            if (ship.hp <= 0) {
              deadShipIds.add(ship.id);
              this.selectedShipIds.delete(ship.id);
              audioFX.playDeathStarExplosion();
            }
            break;
          } else {
            // Destroyer Lv 0..6: loses 200% of Lv 0 Destroyer HP, comet slows by 50% of initialSpeed
            ship.hp -= DESTROYER_BASE_HP * 2;
            ship.hitFlash = 0.2;
            comet.currentSpeed -= comet.initialSpeed * 0.5;
            if (ship.hp <= 0) {
              deadShipIds.add(ship.id);
              this.selectedShipIds.delete(ship.id);
              audioFX.playExplosion(true);
            }
          }

          if (comet.currentSpeed <= 12) {
            deadCometIds.add(comet.id);
            break;
          }
        }
      }
    }

    // 3. Resolve Asteroid vs Ships / Destroyers / Death Star Collisions
    for (const ast of this.asteroids) {
      if (deadAsteroidIds.has(ast.id)) continue;
      for (const ship of this.spaceShips) {
        if (deadShipIds.has(ship.id)) continue;
        const unitRadius = ship.isDeathStar
          ? 20
          : ship.isDestroyer
          ? 14
          : 7;
        if (
          Math.hypot(ast.x - ship.x, ast.y - ship.y) <=
          ast.radius + unitRadius
        ) {
          deadAsteroidIds.add(ast.id);
          audioFX.playCrash();
          this.spawnParticles(ast.x, ast.y, 0x94a3b8, 10);
          this.spawnParticles(ast.x, ast.y, 0xf97316, 6);

          if (!ship.isDestroyer) {
            deadShipIds.add(ship.id);
            this.selectedShipIds.delete(ship.id);
          } else {
            // Destroyer (0..6) or Lv 7 / Death Star loses 50% of Lv 0 Destroyer initial HP
            ship.hp -= DESTROYER_BASE_HP * 0.5;
            ship.hitFlash = 0.18;
            if (ship.hp <= 0) {
              deadShipIds.add(ship.id);
              this.selectedShipIds.delete(ship.id);
              audioFX.playExplosion(true);
            }
          }
          break;
        }
      }
    }

    if (deadShipIds.size > 0) {
      this.spaceShips = this.spaceShips.filter((s) => !deadShipIds.has(s.id));
    }
    if (deadAsteroidIds.size > 0) {
      this.asteroids = this.asteroids.filter(
        (a) => !deadAsteroidIds.has(a.id)
      );
    }
    if (deadCometIds.size > 0) {
      this.comets = this.comets.filter((c) => !deadCometIds.has(c.id));
    }
  }

  private handleCometHitPlanet(comet: Comet, planet: Planet) {
    audioFX.playCrash();
    this.onCameraShake?.(0.01);

    // Impact point on planet surface
    const ang = Math.atan2(comet.y - planet.y, comet.x - planet.x);
    const ix = planet.x + Math.cos(ang) * planet.radius;
    const iy = planet.y + Math.sin(ang) * planet.radius;

    // Planetary shield intercepts the comet: shield reduced by 50%, comet destroyed
    if (planet.hasShield && planet.shieldHp > 0) {
      planet.shieldHp = Math.floor(planet.shieldHp * 0.5);
      this.shockwaves.push({
        x: planet.x,
        y: planet.y,
        maxRadius: planet.radius + 28,
        color: 0x38bdf8,
        ttl: 0.45,
        maxTtl: 0.45,
        lineWidth: 2.5,
      });
      this.spawnParticles(ix, iy, 0x38bdf8, 18);
      if (planet.shieldHp <= 0) {
        planet.shieldHp = 0;
        planet.hasShield = false;
      }
      if (planet.ownerId === 'PLAYER') {
        this.showToast(this.tr.toastCometBlockedByShield(planet.name));
      }
      return;
    }

    this.shockwaves.push({
      x: ix,
      y: iy,
      maxRadius: 42,
      color: 0xf97316,
      ttl: 0.5,
      maxTtl: 0.5,
      lineWidth: 3,
    });
    this.spawnParticles(ix, iy, 0xf97316, 22);
    this.spawnParticles(ix, iy, 0xfacc15, 12);

    const totalBuildings =
      planet.factories.length +
      planet.hangars.length +
      planet.missileFactories.length +
      planet.missileLaunchers.length;
    if (totalBuildings === 0) return;

    let pick = Math.floor(Math.random() * totalBuildings);
    if (pick < planet.factories.length) {
      planet.factories.splice(pick, 1);
      planet.population = Math.max(0, planet.population - FACTORY_WORKERS);
      this.recomputeBuildingPositions(planet);
      if (planet.ownerId === 'PLAYER') {
        this.showToast(this.tr.toastCometDestroyedBuilding(planet.name, true));
      }
      return;
    }
    pick -= planet.factories.length;
    if (pick < planet.hangars.length) {
      planet.hangars.splice(pick, 1);
      planet.population = Math.max(0, planet.population - HANGAR_WORKERS);
      this.recomputeBuildingPositions(planet);
      if (planet.ownerId === 'PLAYER') {
        this.showToast(this.tr.toastCometDestroyedBuilding(planet.name, false));
      }
      return;
    }
    pick -= planet.hangars.length;
    if (pick < planet.missileFactories.length) {
      planet.missileFactories.splice(pick, 1);
      planet.population = Math.max(
        0,
        planet.population - MISSILE_FACTORY_WORKERS
      );
      this.recomputeBuildingPositions(planet);
      if (planet.ownerId === 'PLAYER') {
        this.showToast(this.tr.toastCometDestroyedMissileBuilding(planet.name, true));
      }
      return;
    }
    pick -= planet.missileFactories.length;
    if (pick < planet.missileLaunchers.length) {
      planet.missileLaunchers.splice(pick, 1);
      planet.population = Math.max(
        0,
        planet.population - MISSILE_LAUNCHER_WORKERS
      );
      this.recomputeBuildingPositions(planet);
      if (planet.ownerId === 'PLAYER') {
        this.showToast(this.tr.toastCometDestroyedMissileBuilding(planet.name, false));
      }
    }
  }

  private capturePlanet(planet: Planet, newOwnerId: FactionId) {
    const oldOwner = planet.ownerId;
    if (oldOwner === newOwnerId) return;

    const transferredCoins = Math.floor(planet.coins);
    planet.ownerId = newOwnerId;
    planet.shipCounter = 0;

    for (const h of planet.hangars) {
      for (const s of h.ships) {
        s.ownerId = newOwnerId;
      }
    }

    // Equalize coins for both factions so oldOwner lost 1/k and newOwner pooled it equally
    this.equalizeFactionCoins(oldOwner);
    this.equalizeFactionCoins(newOwnerId);

    this.spawnParticles(
      planet.x,
      planet.y,
      FACTIONS[newOwnerId].colorHex,
      24
    );

    if (newOwnerId === 'PLAYER') {
      this.stats.planetsCaptured++;
      audioFX.playCapture(true);
      const allPlanetsPlayer =
        this.planets.length > 0 &&
        this.planets.every((p) => p.ownerId === 'PLAYER');
      const remainingEnemies = this.spaceShips.filter(
        (s) => s.ownerId !== 'PLAYER'
      ).length;
      if (allPlanetsPlayer && remainingEnemies > 0) {
        this.showToast(
          this.tr.toastPlanetCapturedAllEnemiesLeft(remainingEnemies),
          4.0
        );
      } else {
        this.showToast(
          this.tr.toastPlanetCaptured(planet.name, transferredCoins)
        );
      }
      this.floatingLabels.push({
        x: planet.x,
        y: planet.y - planet.radius - 20,
        text: this.tr.toastPlanetCapturedLabel(planet.name),
        colorCss: '#38BDF8',
        ttl: 1.8,
        maxTtl: 1.8,
      });
    } else if (oldOwner === 'PLAYER') {
      if (this.selectedPlanetId === planet.id) {
        const nextOwned = this.planets.find((p) => p.ownerId === 'PLAYER');
        if (nextOwned) {
          this.selectedPlanetId = nextOwned.id;
        }
      }
      audioFX.playCapture(false);
      this.showToast(this.tr.toastPlanetLost(planet.name));
      this.floatingLabels.push({
        x: planet.x,
        y: planet.y - planet.radius - 20,
        text: this.tr.toastPlanetLostLabel(planet.name),
        colorCss: '#F43F5E',
        ttl: 1.8,
        maxTtl: 1.8,
      });
    }
  }

  private updateAI(dt: number) {
    const intervalByDiff: Record<DifficultyLevel, number> = {
      normale: 4.5,
      tactique: 3.0,
      acharnee: 2.0,
    };
    const decisionPeriod = intervalByDiff[this.config.difficulty];

    for (const planet of this.planets) {
      if (planet.ownerId === 'PLAYER') continue;

      planet.aiDecisionTimer -= dt;
      if (planet.aiDecisionTimer > 0) continue;
      planet.aiDecisionTimer = decisionPeriod + Math.random() * 1.1;

      const orbitalShips = this.getOrbitalShipsOfPlanet(planet.id);
      const orbitalPower = orbitalShips.reduce(
        (acc, s) => acc + (s.isDestroyer ? 10 : 1),
        0
      );

      // 1. If under attack -> set N = 1 and deploy hangars if not on strike
      if (planet.underAttackTimer > 0) {
        if (planet.nRatio !== 1) {
          planet.nRatio = 1;
          planet.shipCounter = 0;
        }
        for (const h of planet.hangars) {
          if (h.onStrike || h.ships.length === 0) continue;
          const freeOrbit = ORBITAL_CAPACITY - this.getOrbitalUsed(planet.id);
          if (freeOrbit <= 0) break;
          const deploy = Math.min(freeOrbit, h.ships.length);
          for (let i = 0; i < deploy; i++) {
            const s = h.ships.shift()!;
            this.placeShipInOrbit(s, planet);
          }
        }
        continue;
      }

      // 2. Strategic N tuning (integer 1..50, resets counter on change)
      let desiredN = planet.nRatio;
      if (orbitalPower < 18) {
        desiredN = 2;
      } else if (orbitalPower < 45) {
        desiredN = 4;
      } else {
        desiredN = this.config.difficulty === 'acharnee' ? 3 : 6;
      }
      desiredN = Math.max(MIN_N_RATIO, Math.min(MAX_N_RATIO, desiredN));
      if (desiredN !== planet.nRatio) {
        planet.nRatio = desiredN;
        planet.shipCounter = 0;
      }

      // 3. AI Economy Expansion, Cannons, Missiles & Planetary Shield (respecting 50-building cap)
      const workersUsed = this.getPlanetWorkersUsed(planet, false);
      const idlePop = planet.population - workersUsed;
      const factionCoins = this.getFactionCoins(planet.ownerId);
      const totalBuildings = this.getPlanetBuildingCount(planet);
      const maxFactories = this.config.difficulty === 'normale' ? 3 : 5;
      const maxCannons =
        this.config.difficulty === 'normale'
          ? 2
          : this.config.difficulty === 'tactique'
          ? 3
          : 4;
      const maxMissileBuildings = this.config.difficulty === 'normale' ? 1 : 2;

      if (
        !planet.hasShield &&
        this.config.difficulty !== 'normale' &&
        factionCoins >= PLANET_SHIELD_COST + 450 &&
        planet.factories.length >= 2
      ) {
        if (this.spendFactionCoins(planet.ownerId, planet, PLANET_SHIELD_COST)) {
          planet.hasShield = true;
          planet.maxShieldHp = PLANET_SHIELD_MAX_HP;
          planet.shieldHp = PLANET_SHIELD_MAX_HP;
        }
      } else if (
        totalBuildings < MAX_BUILDINGS_PER_PLANET &&
        planet.factories.length < maxFactories &&
        idlePop >= FACTORY_WORKERS &&
        factionCoins >= FACTORY_COST + 160
      ) {
        if (this.spendFactionCoins(planet.ownerId, planet, FACTORY_COST)) {
          planet.factories.push({
            id: uid('fac'),
            planetId: planet.id,
            localX: 0,
            localY: 0,
            storedShips: 0,
            destroyerLevel: -1,
            cycleTimer: 0,
            onStrike: false,
          });
          this.recomputeBuildingPositions(planet);
        }
      } else if (
        totalBuildings < MAX_BUILDINGS_PER_PLANET &&
        planet.hangars.length < 3 &&
        idlePop >= HANGAR_WORKERS &&
        factionCoins >= HANGAR_COST + 140 &&
        planet.hangars.some((h) => h.ships.length > 65)
      ) {
        if (this.spendFactionCoins(planet.ownerId, planet, HANGAR_COST)) {
          planet.hangars.push({
            id: uid('han'),
            planetId: planet.id,
            localX: 0,
            localY: 0,
            capacity: HANGAR_CAPACITY,
            ships: [],
            onStrike: false,
          });
          this.recomputeBuildingPositions(planet);
        }
      } else if (
        totalBuildings < MAX_BUILDINGS_PER_PLANET &&
        planet.missileLaunchers.length < maxMissileBuildings &&
        planet.factories.length >= 2 &&
        idlePop >= MISSILE_LAUNCHER_WORKERS &&
        factionCoins >= MISSILE_LAUNCHER_COST + 220
      ) {
        if (this.spendFactionCoins(planet.ownerId, planet, MISSILE_LAUNCHER_COST)) {
          planet.missileLaunchers.push({
            id: uid('ml'),
            planetId: planet.id,
            localX: 0,
            localY: 0,
            capacity: MISSILE_LAUNCHER_CAPACITY,
            missiles: [],
            onStrike: false,
          });
          this.recomputeBuildingPositions(planet);
        }
      } else if (
        totalBuildings < MAX_BUILDINGS_PER_PLANET &&
        planet.missileFactories.length < maxMissileBuildings &&
        planet.missileLaunchers.length >= 1 &&
        idlePop >= MISSILE_FACTORY_WORKERS &&
        factionCoins >= MISSILE_FACTORY_COST + 240
      ) {
        if (this.spendFactionCoins(planet.ownerId, planet, MISSILE_FACTORY_COST)) {
          planet.missileFactories.push({
            id: uid('mf'),
            planetId: planet.id,
            localX: 0,
            localY: 0,
            storedCount: 0,
            tier: 0,
            cycleTimer: 0,
            onStrike: false,
          });
          this.recomputeBuildingPositions(planet);
        }
      } else if (
        totalBuildings < MAX_BUILDINGS_PER_PLANET &&
        planet.cannons.length < maxCannons &&
        planet.factories.length >= 2 &&
        factionCoins >= CANNON_COST + 200
      ) {
        if (this.spendFactionCoins(planet.ownerId, planet, CANNON_COST)) {
          planet.cannons.push({
            id: uid('can'),
            planetId: planet.id,
            cooldown: 0,
          });
        }
      }

      // 3b. AI Missile Volley Launch
      if (planet.missileLaunchers.length > 0 && planet.missileLaunchQueue.length === 0) {
        const mInfo = this.getPlanetMissileStorage(planet);
        if (
          (mInfo.used >= 30 || mInfo.totalCount >= 12) &&
          this.planets.some((p) => p.ownerId !== planet.ownerId)
        ) {
          this.launchAllMissilesOnPlanet(planet.id);
        }
      }

      // 4. AI Attack Decision (NEVER inspects enemy hangar contents & respects Lv 6 cloaking)
      const minAttackThreshold =
        this.config.difficulty === 'normale'
          ? 24
          : this.config.difficulty === 'tactique'
          ? 18
          : 14;
      if (orbitalPower >= minAttackThreshold) {
        for (const h of planet.hangars) {
          if (h.onStrike) continue;
          const free = ORBITAL_CAPACITY - this.getOrbitalUsed(planet.id);
          if (free <= 0) break;
          const veteranIndex = h.ships.findIndex(
            (s) => s.hangarTime >= TUP_DURATION
          );
          if (veteranIndex !== -1 && h.ships.length > 12) {
            const batch = Math.min(free, Math.floor(h.ships.length * 0.5));
            for (let i = 0; i < batch; i++) {
              const s = h.ships.shift()!;
              this.placeShipInOrbit(s, planet);
            }
          }
        }

        let bestTarget: Planet | null = null;
        let bestScore = -Infinity;
        const movableOrbital = this.getOrbitalShipsOfPlanet(planet.id).filter(
          (s) => !s.isDestroyerFactory
        );
        const currentPower = movableOrbital.reduce(
          (acc, s) => acc + (s.isDestroyer ? 8 : 1),
          0
        );

        for (const candidate of this.planets) {
          if (candidate.ownerId === planet.ownerId) continue;
          const visDefenders = this.getOrbitalShipsOfPlanet(candidate.id).filter(
            (d) => this.isShipVisibleToFaction(d, planet.ownerId)
          );
          const visPower = visDefenders.reduce(
            (acc, s) => acc + (s.isDestroyer ? 8 : 1),
            0
          );
          const dist = Math.hypot(
            candidate.x - planet.x,
            candidate.y - planet.y
          );
          if (currentPower * 0.65 > visPower * 1.25 + 4) {
            const score = -visPower * 15 - dist * 0.04;
            if (score > bestScore) {
              bestScore = score;
              bestTarget = candidate;
            }
          }
        }

        if (bestTarget && movableOrbital.length >= 10) {
          const sendCount = Math.floor(movableOrbital.length * 0.6);
          for (let i = 0; i < sendCount; i++) {
            const s = movableOrbital[i];
            s.location = 'TRANSIT';
            s.planetId = null;
            s.targetPlanetId = bestTarget.id;
            s.targetShipId = null;
          }
        }
      }
    }
  }

  private spawnParticles(
    x: number,
    y: number,
    color: number,
    count: number
  ) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 90;
      const ttl = 0.25 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        size: 1.5 + Math.random() * 2.5,
        ttl,
        maxTtl: ttl,
      });
    }
  }

  private updateVisualEffects(dt: number) {
    for (const l of this.lasers) l.ttl -= dt;
    this.lasers = this.lasers.filter((l) => l.ttl > 0);

    for (const p of this.particles) {
      p.ttl -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }
    this.particles = this.particles.filter((p) => p.ttl > 0);

    for (const sw of this.shockwaves) sw.ttl -= dt;
    this.shockwaves = this.shockwaves.filter((sw) => sw.ttl > 0);

    for (const ne of this.nuclearEffects) ne.ttl -= dt;
    this.nuclearEffects = this.nuclearEffects.filter((ne) => ne.ttl > 0);

    for (const f of this.floatingLabels) {
      f.ttl -= dt;
      f.y -= 18 * dt;
    }
    this.floatingLabels = this.floatingLabels.filter((f) => f.ttl > 0);
  }

  private checkWinLoss() {
    const playerPlanets = this.planets.filter((p) => p.ownerId === 'PLAYER');
    const hasPlayerShips = this.spaceShips.some((s) => s.ownerId === 'PLAYER');
    const hasEnemyShips = this.spaceShips.some((s) => s.ownerId !== 'PLAYER');

    if (playerPlanets.length === 0 && !hasPlayerShips) {
      this.mode = 'GAME_OVER';
      return;
    }

    if (
      !hasEnemyShips &&
      ((this.planets.length > 0 && playerPlanets.length === this.planets.length) ||
        (this.planets.length === 0 && hasPlayerShips))
    ) {
      this.mode = 'VICTORY';
    }
  }

  public getHudSnapshot(): HudSnapshot {
    let playerCoins = 0;
    let playerIncomePerSec = 0;
    let playerOwnedCount = 0;
    let playerOrbitalShips = 0;
    let playerAnyStrike = false;

    const planetSummaries = this.planets.map((p) => {
      const isPlayer = p.ownerId === 'PLAYER';
      const activeWorkers = this.getPlanetWorkersUsed(p, true);
      const workersUsed = this.getPlanetWorkersUsed(p, false);
      const nonWorking = Math.max(0, p.population - activeWorkers);
      const netPerSec =
        nonWorking * IDLE_INCOME_PER_SEC - activeWorkers * WORKER_WAGE_PER_SEC;

      const orbitalList = this.getOrbitalShipsOfPlanet(p.id);
      const visibleOrbital = isPlayer
        ? orbitalList
        : orbitalList.filter((s) => this.isShipVisibleToFaction(s, 'PLAYER'));
      const orbitalUsed = visibleOrbital.reduce(
        (acc, s) => acc + (s.isDestroyer ? DESTROYER_ORBIT_COST : 1),
        0
      );
      const orbitalDestroyerCount = visibleOrbital.filter(
        (s) => s.isDestroyer
      ).length;
      const anyOnStrike =
        p.factories.some((f) => f.onStrike) ||
        p.hangars.some((h) => h.onStrike) ||
        p.missileFactories.some((mf) => mf.onStrike) ||
        p.missileLaunchers.some((ml) => ml.onStrike);
      const mInfo = this.getPlanetMissileStorage(p);

      if (isPlayer) {
        playerCoins += p.coins;
        playerIncomePerSec += netPerSec;
        playerOwnedCount++;
        playerOrbitalShips += orbitalList.length;
        if (anyOnStrike) playerAnyStrike = true;
      }

      const faction = FACTIONS[p.ownerId];
      return {
        id: p.id,
        name: p.name,
        ownerId: p.ownerId,
        ownerName: this.tr.factions[p.ownerId],
        ownerColorCss: faction.colorCss,
        isPlayer,
        coins: Math.floor(p.coins),
        population: p.population,
        workersUsed,
        orbitalUsed,
        orbitalCapacity: ORBITAL_CAPACITY,
        orbitalShipCount: visibleOrbital.length,
        orbitalDestroyerCount,
        nRatio: p.nRatio,
        shipCounter: p.shipCounter,
        hasShield: p.hasShield,
        shieldHp: Math.round(p.shieldHp),
        maxShieldHp: p.maxShieldHp,
        underAttack: p.underAttackTimer > 0,
        anyOnStrike,
        cannonsCount: p.cannons.length,
        maxBuildings: MAX_BUILDINGS_PER_PLANET,
        factories: p.factories.map((f) => ({
          id: f.id,
          storedShips: f.storedShips,
          destroyerLevel: f.destroyerLevel,
          progress: Math.min(1, f.cycleTimer / FACTORY_CYCLE_DURATION),
          onStrike: f.onStrike,
        })),
        hangars: p.hangars.map((h) => ({
          id: h.id,
          count: isPlayer ? h.ships.length : -1,
          capacity: h.capacity,
          onStrike: h.onStrike,
          upgradedCount: isPlayer
            ? h.ships.filter((s) => s.hangarTime >= TUP_DURATION).length
            : -1,
        })),
        missileFactories: p.missileFactories.map((mf) => ({
          id: mf.id,
          storedCount: mf.storedCount,
          tier: mf.tier,
          progress: Math.min(1, mf.cycleTimer / MISSILE_FACTORY_CYCLE_DURATION),
          onStrike: mf.onStrike,
        })),
        missileLaunchers: p.missileLaunchers.map((ml) => ({
          id: ml.id,
          used: isPlayer ? this.getLauncherStorageUsed(ml) : -1,
          capacity: ml.capacity,
          onStrike: ml.onStrike,
        })),
        totalMissilesCount: isPlayer ? mInfo.totalCount : -1,
        missileStorageUsed: isPlayer ? mInfo.used : -1,
        missileStorageCapacity: mInfo.capacity,
        missileLaunchQueueCount: p.missileLaunchQueue.length,
        missileCounts: isPlayer
          ? mInfo.counts
          : { MB: -1, MA: -1, SM: -1, MN: -1, MH: -1 },
      };
    });

    // Selection summary
    let selCount = 0;
    let selDestroyers = 0;
    let totalAtkPct = 0;
    let totalChevrons = 0;
    const deathStarIds: string[] = [];
    let deathStarCharging = false;
    let deathStarReady = false;
    let deathStarRemainingSec = 0;
    let deathStarHangarCount = 0;

    const validSelectedIds = new Set<string>();
    for (const s of this.spaceShips) {
      if (s.ownerId === 'PLAYER' && this.selectedShipIds.has(s.id)) {
        validSelectedIds.add(s.id);
        selCount++;
        if (s.isDestroyer) selDestroyers++;
        if (s.isDeathStar) {
          deathStarIds.push(s.id);
          deathStarHangarCount += s.hangarShips.length;
          if (s.deathStarCharging) {
            deathStarCharging = true;
            deathStarRemainingSec = Math.max(
              deathStarRemainingSec,
              Math.ceil(s.deathStarChargeTimer)
            );
          }
          if (s.deathStarReady) deathStarReady = true;
        }
        totalAtkPct += (s.attack / s.baseAttack) * 100;
        totalChevrons += s.chevrons;
      }
    }
    if (validSelectedIds.size !== this.selectedShipIds.size) {
      this.selectedShipIds = validSelectedIds;
    }

    const enemySpaceShips = this.spaceShips.filter(
      (s) => s.ownerId !== 'PLAYER'
    ).length;

    return {
      language: this.language,
      mode: this.mode,
      dragToolMode: this.dragToolMode,
      speedMultiplier: this.speedMultiplier,
      playerCoins: Math.floor(playerCoins),
      playerIncomePerSec,
      playerOwnedCount,
      totalPlanets: this.planets.length,
      playerOrbitalShips,
      enemySpaceShips,
      playerAnyStrike,
      selectedPlanetId: this.selectedPlanetId,
      planets: planetSummaries,
      selection: {
        count: selCount,
        destroyerCount: selDestroyers,
        deathStarIds,
        deathStarCharging,
        deathStarReady,
        deathStarRemainingSec,
        deathStarHangarCount,
        avgAttackPct: selCount > 0 ? Math.round(totalAtkPct / selCount) : 0,
        totalChevrons,
      },
      stats: { ...this.stats },
      toastMessage: this.toastMessage,
    };
  }
}
