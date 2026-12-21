import { FactionId, Language } from './game/types';

const STORAGE_KEY = 'astraea_language';

export function getStoredLanguage(): Language {
  if (typeof window === 'undefined') return 'fr';
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    if (val === 'fr' || val === 'de' || val === 'en') return val;
  } catch {
    // ignore storage errors
  }
  return 'fr';
}

export function saveLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export const LANGUAGE_LABELS: Record<Language, string> = {
  fr: 'FR',
  de: 'DE',
  en: 'EN',
};

export interface Translations {
  // Factions
  factions: Record<FactionId, string>;
  // Title screen
  strategyTag: (isMobile: boolean) => string;
  subtitle: string;
  planetsInSystem: string;
  planetsCountLabel: (n: number) => string;
  enemyAi: string;
  difficultyLabels: { normale: string; tactique: string; acharnee: string };
  asteroidsInSystem: string;
  rulesDestroyersTitle: string;
  rulesDestroyersBody: string;
  rulesHangarsTitle: string;
  rulesHangarsBody: string;
  rulesDefenseTitle: string;
  rulesDefenseBody: string;
  rulesTreasuryTitle: string;
  rulesTreasuryBody: string;
  startGame: string;
  pressEnterOrSpace: string;
  hintMobileSelect: string;
  hintMobileTap: string;
  hintMobileCam: string;
  hintPcSelect: string;
  hintPcClick: string;
  hintPcHangar: string;
  hintPcView: string;
  hintPcZoom: string;
  // HUD Top
  treasury: string;
  planets: string;
  orbitalFleet: string;
  remainingEnemiesMobile: (n: number) => string;
  remainingEnemiesDesktop: (n: number) => string;
  strikeShort: string;
  strikeOngoing: string;
  selectionShort: string;
  selectionKey: string;
  cameraMobileLabel: string;
  cameraKey: string;
  speedLabel: string;
  pause: string;
  resume: string;
  overview: string;
  muteOn: string;
  muteOff: string;
  musicOn: string;
  musicOff: string;
  settingsTitle: string;
  languageLabel: string;
  musicLabel: string;
  soundLabel: string;
  onLabel: string;
  offLabel: string;
  helpTitle: string;
  menuTitle: string;
  // Roster & Selection
  planetsHeader: (n: number) => string;
  orbitHeader: string;
  shipsSelected: (n: number) => string;
  tapTargetHint: string;
  clickTargetHint: (atkPct: number) => string;
  deathStarReady: string;
  deathStarCharging: (sec: number) => string;
  chargeDeathStarBtn: string;
  deployDeathStarHangarBtn: (count: number) => string;
  cancel: string;
  // Modals
  pausedTitle: string;
  pausedMeta: (dur: string, owned: number, total: number) => string;
  restart: string;
  mainMenu: string;
  victoryTag: string;
  defeatTag: string;
  victoryTitle: string;
  defeatTitle: string;
  victoryBody: string;
  defeatBody: string;
  campaignDuration: string;
  planetsCaptured: string;
  shipsDestroyed: string;
  bountiesLabel: string;
  bountiesEarned: (coins: number) => string;
  playAgain: string;
  // Planet Inspector
  prevPlanet: string;
  nextPlanet: string;
  underAttack: string;
  orbitLabel: string;
  coinsLabel: string;
  workersLabel: string;
  deployBtn: (n: number) => string;
  deployHangarsBtn: (n: number) => string;
  manageBtn: string;
  infoBtn: string;
  centerBtn: string;
  collapseBtn: string;
  visibleFactories: string;
  visibleHangars: string;
  visibleCannons: string;
  visibleMissileFactories: string;
  visibleMissileLaunchers: string;
  hiddenRoster: string;
  hiddenShort: string;
  orbitalDestroyers: string;
  sendToOrbitLabel: string;
  decreaseN: string;
  increaseN: string;
  addFactory: string;
  addHangar: string;
  addCannon: string;
  addMissileFactory: string;
  addMissileLauncher: string;
  sellFactory: string;
  sellHangar: string;
  sellCannon: string;
  sellMissileFactory: string;
  sellMissileLauncher: string;
  launchMissilesBtn: (count: number) => string;
  launchMissilesShort: (count: number) => string;
  launchingMissiles: (count: number) => string;
  missileStorageLabel: (used: number, cap: number) => string;
  shieldActiveShort: (hp: number, max: number) => string;
  shieldActiveLong: (hp: number, max: number) => string;
  planetaryShield: string;
  factoriesHeader: (
    f: number,
    h: number,
    c: number,
    mf: number,
    ml: number,
    max: number
  ) => string;
  shipsUnit: string;
  habUnit: string;
  // Help modal
  helpHeader: string;
  helpDeviceMobile: string;
  helpDevicePc: string;
  closeBtn: string;
  helpObjectiveTitle: string;
  helpObjectiveBody: string;
  helpCommandsTitle: string;
  helpMobileCmd1Title: string;
  helpMobileCmd1Body: string;
  helpMobileCmd2Title: string;
  helpMobileCmd2Body: string;
  helpMobileCmd3Title: string;
  helpMobileCmd3Body: string;
  helpMobileCmd4Title: string;
  helpMobileCmd4Body: string;
  helpPcCmd1Title: string;
  helpPcCmd1Body: string;
  helpPcCmd2Title: string;
  helpPcCmd2Body: string;
  helpPcCmd3Title: string;
  helpPcCmd3Body: string;
  helpPcCmd4Title: string;
  helpPcCmd4Body: string;
  helpDestroyersTitle: string;
  helpDestroyersBody: string;
  helpHangarsTitle: string;
  helpHangarsBody: string;
  helpEconomyTitle: string;
  helpEconomyBody: string;
  helpCometsTitle: string;
  helpCometsBody: string;
  // Canvas & Simulation strings
  canvasStrike: string;
  toastNotControlled: string;
  toastInsufficientWorkforce: (name: string) => string;
  toastInsufficientWorkforceShort: string;
  toastInsufficientTreasury: string;
  toastInsufficientTreasuryCoins: (coins: number) => string;
  toastFactoryBuilt: (name: string) => string;
  toastHangarBuilt: (name: string) => string;
  toastCannonBuilt: (name: string) => string;
  toastMissileFactoryBuilt: (name: string) => string;
  toastMissileLauncherBuilt: (name: string) => string;
  toastBuildingLimitReached: (name: string, max: number) => string;
  toastBuildingLimitShort: (max: number) => string;
  toastFactorySold: (name: string, refund: number) => string;
  toastHangarSold: (name: string, refund: number) => string;
  toastCannonSold: (name: string, refund: number) => string;
  toastMissileFactorySold: (name: string, refund: number) => string;
  toastMissileLauncherSold: (name: string, refund: number) => string;
  toastMissilesLaunched: (name: string, count: number) => string;
  toastNuclearHitPlanet: (name: string) => string;
  toastHydrogenHitPlanet: (name: string, count: number) => string;
  toastCometDestroyedMissileBuilding: (name: string, isFactory: boolean) => string;
  toastShieldAlreadyFull: (name: string) => string;
  toastShieldActivated: (name: string) => string;
  toastDeathStarAlreadyReady: string;
  toastDeathStarChargingLeft: (sec: number) => string;
  toastDeathStarNeedOutsideOrbit: string;
  toastDeathStarChargeStarted: string;
  toastDeathStarHangarEmpty: string;
  toastDeathStarHangarDeployed: (count: number) => string;
  toastHangarEmpty: string;
  toastOrbitFull: (name: string) => string;
  toastHangarDeployed: (count: number) => string;
  toastStrikeOnPlanet: (name: string) => string;
  toastShipsEnRoute: (count: number, name: string) => string;
  toastAssaultLaunched: (name: string, count: number) => string;
  toastFactoriesImmobile: string;
  toastInterceptionLaunched: (count: number) => string;
  toastPopGrowthLabel: (n: number) => string;
  toastTreasuryEmptyStrike: (name: string) => string;
  toastDeathStarDeployed: (name: string) => string;
  toastDestroyerFactoryDeployed: (name: string) => string;
  toastDeathStarCharged: string;
  toastPlanetDestroyedLabel: (name: string) => string;
  toastPlanetDestroyed: (name: string) => string;
  toastPlanetShieldBroken: (name: string) => string;
  toastWeakPointLabel: string;
  toastWeakPointToast: (faction: string) => string;
  toastCometDestroyedBuilding: (name: string, isFactory: boolean) => string;
  toastCometBlockedByShield: (name: string) => string;
  toastPlanetCapturedAllEnemiesLeft: (enemies: number) => string;
  toastPlanetCaptured: (name: string, coins: number) => string;
  toastPlanetCapturedLabel: (name: string) => string;
  toastPlanetLost: (name: string) => string;
  toastPlanetLostLabel: (name: string) => string;
}

const FR: Translations = {
  factions: {
    PLAYER: 'République Solaire',
    AI_1: 'Empire Kaelen',
    AI_2: 'Ligue Solari',
    AI_3: 'Syndicat Vex',
    AI_4: 'Conclave Nyx',
    AI_5: 'Hégémonie Orion',
  },
  strategyTag: (isMobile) =>
    `Stratégie spatiale · ${isMobile ? 'Mode Téléphone' : 'Mode PC'}`,
  subtitle:
    'Dirigez une planète en guerre ouverte. Gérez usines, hangars, boucliers et flottes orbitales pour conquérir toutes les planètes et détruire tous les vaisseaux adverses.',
  planetsInSystem: 'Planètes dans le système',
  planetsCountLabel: (n) => `${n} planètes`,
  enemyAi: 'Intelligence artificielle adverse',
  difficultyLabels: {
    normale: 'Normale',
    tactique: 'Tactique',
    acharnee: 'Acharnée',
  },
  asteroidsInSystem: 'Astéroïdes dans le système',
  rulesDestroyersTitle: 'Destroyers :',
  rulesDestroyersBody:
    "évoluent jusqu'au Niv. 7 (Usine orbitale & Étoile de la mort).",
  rulesHangarsTitle: 'Hangars :',
  rulesHangarsBody: 'régénèrent (+100%/20s) et améliorent (+10 % / Tup 4s).',
  rulesDefenseTitle: 'Défense & Risques :',
  rulesDefenseBody:
    'bouclier (1000p, 3000 PV), canons (500p), comètes et astéroïdes.',
  rulesTreasuryTitle: 'Trésorerie :',
  rulesTreasuryBody:
    'partagée également entre vos planètes ; max 20 bâtiments/planète.',
  startGame: 'Lancer la partie',
  pressEnterOrSpace: 'Appuyez sur Entrée ou Espace',
  hintMobileSelect: 'Glisser : Encadrer les vaisseaux',
  hintMobileTap: 'Toucher planète : Attaquer',
  hintMobileCam: 'Mode Caméra (M) : Glisser vue & pincer 2 doigts pour zoomer',
  hintPcSelect: 'Glisser : Encadrer les vaisseaux (V)',
  hintPcClick: 'Clic gauche planète : Attaquer',
  hintPcHangar: 'Double-clic hangar : Déployer',
  hintPcView: 'Clic droit glissé / Mode Caméra (M) / ZQSD : Vue',
  hintPcZoom: 'Molette : Zoom',
  treasury: 'Trésor',
  planets: 'Planètes',
  orbitalFleet: 'Flotte orbitale',
  remainingEnemiesMobile: (n) => `${n} ennemi${n > 1 ? 's' : ''}`,
  remainingEnemiesDesktop: (n) => `Vaisseaux adverses restants : ${n}`,
  strikeShort: 'Grève',
  strikeOngoing: 'Grève en cours',
  selectionShort: 'Sélection',
  selectionKey: 'Sélection (V)',
  cameraMobileLabel: 'Caméra M (2 doigts zoom)',
  cameraKey: 'Caméra (M)',
  speedLabel: 'Vitesse',
  pause: 'Pause',
  resume: 'Reprendre',
  overview: "Vue d'ensemble",
  muteOn: 'Activer le son',
  muteOff: 'Couper le son',
  musicOn: 'Activer la musique',
  musicOff: 'Couper la musique',
  settingsTitle: 'Paramètres',
  languageLabel: 'Langue',
  musicLabel: 'Musique',
  soundLabel: 'Sons',
  onLabel: 'Activé',
  offLabel: 'Coupé',
  helpTitle: 'Aide et règles',
  menuTitle: 'Menu',
  planetsHeader: (n) => `Planètes (1–${n})`,
  orbitHeader: 'Orbite',
  shipsSelected: (n) => `${n} vaisseau${n > 1 ? 'x' : ''}`,
  tapTargetHint: 'Touchez une cible',
  clickTargetHint: (atkPct) => `Cliquez une cible · Atq ${atkPct}%`,
  deathStarReady: 'Étoile prête !',
  deathStarCharging: (sec) => `Charge ${sec}s`,
  chargeDeathStarBtn: 'Charger Étoile (10s)',
  deployDeathStarHangarBtn: (count) => `Déployer hangar Étoile (${count})`,
  cancel: 'Annuler',
  pausedTitle: 'Partie en pause',
  pausedMeta: (dur, owned, total) =>
    `Temps écoulé : ${dur} · Planètes : ${owned}/${total}`,
  restart: 'Recommencer',
  mainMenu: 'Menu principal',
  victoryTag: 'Système stellaire unifié',
  defeatTag: 'Effondrement de la République',
  victoryTitle: 'Victoire totale',
  defeatTitle: 'Défaite',
  victoryBody:
    'Toutes les planètes sont conquises et tous les vaisseaux adverses ont été détruits.',
  defeatBody:
    'Toutes vos planètes et tous vos vaisseaux ont été éliminés par les forces adverses.',
  campaignDuration: 'Durée de campagne',
  planetsCaptured: 'Planètes conquises',
  shipsDestroyed: 'Vaisseaux détruits',
  bountiesLabel: 'Primes remportées',
  bountiesEarned: (coins) => `${coins} pièces`,
  playAgain: 'Rejouer',
  prevPlanet: 'Planète précédente',
  nextPlanet: 'Planète suivante',
  underAttack: 'Attaquée',
  orbitLabel: 'Orbite',
  coinsLabel: 'Pièces',
  workersLabel: 'Ouvriers',
  deployBtn: (n) => `Déployer (${n})`,
  deployHangarsBtn: (n) => `Déployer hangars (${n})`,
  manageBtn: 'Gérer',
  infoBtn: 'Infos',
  centerBtn: 'Centrer',
  collapseBtn: 'Réduire',
  visibleFactories: 'Usines visibles',
  visibleHangars: 'Hangars visibles',
  visibleCannons: 'Canons visibles',
  visibleMissileFactories: 'Fabriques missiles',
  visibleMissileLaunchers: 'Lance-missiles',
  hiddenRoster: 'effectif masqué',
  hiddenShort: '?',
  orbitalDestroyers: 'Destroyers en orbite',
  sendToOrbitLabel: 'Envoi en orbite : 1 sur N',
  decreaseN: 'Diminuer N',
  increaseN: 'Augmenter N',
  addFactory: '+ Usine',
  addHangar: '+ Hangar',
  addCannon: '+ Canon',
  addMissileFactory: '+ Fab. Missiles',
  addMissileLauncher: '+ Lance-Miss.',
  sellFactory: 'Vendre Usine',
  sellHangar: 'Vendre Hangar',
  sellCannon: 'Vendre Canon',
  sellMissileFactory: 'Vendre Fab. M.',
  sellMissileLauncher: 'Vendre Lance.',
  launchMissilesBtn: (count) => `Lancer les missiles (${count})`,
  launchMissilesShort: (count) => `Missiles (${count})`,
  launchingMissiles: (count) => `Lancement… (${count})`,
  missileStorageLabel: (used, cap) => `Stock : ${used}/${cap}`,
  shieldActiveShort: (hp, max) => `Bouclier (${hp}/${max})`,
  shieldActiveLong: (hp, max) => `Bouclier actif (${hp}/${max})`,
  planetaryShield: 'Bouclier planétaire',
  factoriesHeader: (f, h, c, mf, ml, max) =>
    `U:${f} H:${h} C:${c} FM:${mf} LM:${ml} (${f + h + c + mf + ml}/${max})`,
  shipsUnit: 'vaisseaux',
  habUnit: 'hab',
  helpHeader: 'Manuel tactique',
  helpDeviceMobile: 'Commandes tactiles (Téléphone)',
  helpDevicePc: 'Commandes PC',
  closeBtn: 'Fermer',
  helpObjectiveTitle: 'Objectif de victoire :',
  helpObjectiveBody:
    'conquérir toutes les planètes du système et détruire tous les vaisseaux adverses.',
  helpCommandsTitle: 'Commandes',
  helpMobileCmd1Title: 'Mode Sélection :',
  helpMobileCmd1Body:
    'glissez le doigt pour encadrer vos vaisseaux en orbite ou en transit (les hangars conservent leurs vaisseaux).',
  helpMobileCmd2Title: 'Toucher une planète ou un vaisseau ennemi :',
  helpMobileCmd2Body: 'envoie les vaisseaux sélectionnés attaquer cette cible.',
  helpMobileCmd3Title: 'Mode Caméra (M) — 1 doigt / 2 doigts :',
  helpMobileCmd3Body:
    'glissez avec 1 doigt pour déplacer la vue, et pincez/écartez avec 2 doigts pour zoomer ou dézoomer.',
  helpMobileCmd4Title: 'Déploiement rapide :',
  helpMobileCmd4Body:
    'utilisez le bouton Déployer en bas ou double-touchez un hangar.',
  helpPcCmd1Title: 'Mode Sélection (V, par défaut) — Cliquer-glisser gauche :',
  helpPcCmd1Body:
    'encadre et sélectionne tous vos vaisseaux entièrement contenus dans le rectangle, même à travers plusieurs de vos planètes. Les vaisseaux dans les hangars y restent.',
  helpPcCmd2Title: 'Clic gauche sur une planète ou un vaisseau ennemi :',
  helpPcCmd2Body: 'envoie les vaisseaux sélectionnés attaquer cette cible.',
  helpPcCmd3Title: 'Double-clic sur un hangar :',
  helpPcCmd3Body:
    'envoie immédiatement ses vaisseaux en espace orbital pour défendre la planète.',
  helpPcCmd4Title: 'Déplacer la vue :',
  helpPcCmd4Body:
    'clic droit glissé (ou Alt + glisser) à tout moment, mode Caméra (M / Tab) pour déplacer au clic gauche, ou ZQSD / Flèches · Molette : zoom · 1–6 / H / 0 : centrer sur planète / vue système.',
  helpDestroyersTitle: 'Usines, Destroyers (0–7) & Étoile de la mort',
  helpDestroyersBody:
    "À 16 vaisseaux, une usine peut forger un Destroyer (Niv. 0) et l'améliorer : Niv. 1 orangé (+50 % vit., +25 % vie, régénère), Niv. 2 argenté (+50 % atq., prod. 2,1 s), Niv. 3 doré + 1 cercle (bouclier), Niv. 4 doré + 3 cercles (vit. 100, ×2 atq./vie/bouclier/cadence), Niv. 5 invisible hors combat (produits à 1 chevron), Niv. 6 Usine à destroyer orbitale (ronde argentée, fixe, cycle 2 s, jusqu'au Niv. 5), Niv. 7 Étoile de la mort (ronde dorée, mobile, production 2x, hangar intégré de 100 vaisseaux). Double-cliquez hors orbite amie pour charger 10 s son tir destructeur de planète (éclats en astéroïdes et comètes) ; 1/1000 chance de toucher son point faible (★ +400 % atq/vie et +1 upgrade à l'équipe).",
  helpHangarsTitle: 'Hangars, Chevrons & Primes',
  helpHangarsBody:
    "Les vaisseaux en hangar régénèrent (+100 % en 20 s) et gagnent +10 % à une stat toutes les 4 s (Tup). Au combat : +25 % d'attaque et +5 % PV max par élimination (chevrons à 200/300/400 %) et primes de 1, 4, 10, 25 pièces (100 Destroyer, 400 Usine orbitale, 2000 Étoile de la mort).",
  helpEconomyTitle: 'Économie, Canons & Bouclier planétaire',
  helpEconomyBody:
    "Votre trésorerie est répartie à parts égales entre toutes vos planètes (max 50 bâtiments par planète : usines, hangars, canons, fabriques et lance-missiles). Toutes les 15 s, les inactifs augmentent de +10 %. Chaque planète commence avec 1 canon intégré (500 pièces pour en ajouter, 0 ouvrier, atq 36, portée 117 px depuis la surface, cadence 1 s). Les fabriques à missiles (200 p., 50 hab.) produisent MB → MA → SM (bus de 5 MB) → MN (nucléaire, détruit 1 bâtiment) → MH (hydrogène, détruit 2 bâtiments) stockés dans les lance-missiles (100 places, 100 p., 20 hab.) et lancés manuellement à 1/0,05 s. Le bouclier planétaire (1000 pièces, 3000 PV) bloque la capture et détruit les comètes pour 50 % de ses PV.",
  helpCometsTitle: 'Comètes & Astéroïdes',
  helpCometsBody:
    "Les astéroïdes orbitent entre les planètes et détruisent les petits vaisseaux (ou infligent 50 % d'un Destroyer Niv. 0 aux gros). Les comètes traversent le système en ligne droite : elles détruisent 1 bâtiment et ses ouvriers sur une planète non protégée, pulvérisent les petits vaisseaux (-10 % vitesse) et infligent 200 % d'un Destroyer Niv. 0 aux destroyers/usines/Étoiles de la mort.",
  canvasStrike: 'GRÈVE',
  toastNotControlled: 'Planète non contrôlée.',
  toastInsufficientWorkforce: (name) => `Main-d'œuvre insuffisante sur ${name}.`,
  toastInsufficientWorkforceShort: "Main-d'œuvre insuffisante.",
  toastInsufficientTreasury: 'Trésorerie insuffisante.',
  toastInsufficientTreasuryCoins: (coins) =>
    `Trésorerie insuffisante (${coins} pièces requises).`,
  toastFactoryBuilt: (name) => `Nouvelle usine construite sur ${name}.`,
  toastHangarBuilt: (name) => `Nouveau hangar construit sur ${name}.`,
  toastCannonBuilt: (name) => `Nouveau canon installé sur ${name}.`,
  toastMissileFactoryBuilt: (name) =>
    `Fabrique à missiles construite sur ${name}.`,
  toastMissileLauncherBuilt: (name) => `Lance-missiles installé sur ${name}.`,
  toastBuildingLimitReached: (name, max) =>
    `Limite de ${max} bâtiments atteinte sur ${name}.`,
  toastBuildingLimitShort: (max) => `Limite de ${max} bâtiments atteinte.`,
  toastFactorySold: (name, refund) =>
    `Usine vendue sur ${name} (+${refund} pièces).`,
  toastHangarSold: (name, refund) =>
    `Hangar vendu sur ${name} (+${refund} pièces).`,
  toastCannonSold: (name, refund) =>
    `Canon vendu sur ${name} (+${refund} pièces).`,
  toastMissileFactorySold: (name, refund) =>
    `Fabrique à missiles vendue sur ${name} (+${refund} pièces).`,
  toastMissileLauncherSold: (name, refund) =>
    `Lance-missiles vendu sur ${name} (+${refund} pièces).`,
  toastMissilesLaunched: (name, count) =>
    `${count} missiles lancés depuis ${name} !`,
  toastNuclearHitPlanet: (name) =>
    `Impact nucléaire sur ${name} ! 1 bâtiment détruit.`,
  toastHydrogenHitPlanet: (name, count) =>
    `Impact à hydrogène sur ${name} ! ${count} bâtiment(s) détruit(s).`,
  toastCometDestroyedMissileBuilding: (name, isFactory) =>
    `Une comète a détruit ${isFactory ? 'une fabrique à missiles' : 'un lance-missiles'} sur ${name} !`,
  toastShieldAlreadyFull: (name) => `Bouclier déjà à 100% sur ${name}.`,
  toastShieldActivated: (name) => `Bouclier planétaire activé sur ${name} !`,
  toastDeathStarAlreadyReady:
    "Étoile de la mort déjà chargée ! Envoyez-la près d'une planète ennemie.",
  toastDeathStarChargingLeft: (sec) => `Charge en cours : ${sec}s restantes.`,
  toastDeathStarNeedOutsideOrbit:
    "Charge impossible en orbite d'une planète amie ! Éloignez l'Étoile de la mort.",
  toastDeathStarChargeStarted:
    "Charge de l'Étoile de la mort déclenchée (10s) !",
  toastDeathStarHangarEmpty: "Le hangar de l'Étoile de la mort est vide.",
  toastDeathStarHangarDeployed: (count) =>
    `${count} vaisseaux déployés depuis l'Étoile de la mort !`,
  toastHangarEmpty: 'Ce hangar est vide.',
  toastOrbitFull: (name) => `Espace orbital de ${name} saturé (200/200).`,
  toastHangarDeployed: (count) => `${count} vaisseaux déployés en orbite !`,
  toastStrikeOnPlanet: (name) => `Grève en cours sur ${name}.`,
  toastShipsEnRoute: (count, name) => `${count} vaisseaux en route vers ${name}.`,
  toastAssaultLaunched: (name, count) =>
    `Assaut lancé sur ${name} (${count} vaisseaux) !`,
  toastFactoriesImmobile:
    'Les usines à destroyer restent en orbite et ne peuvent pas se déplacer.',
  toastInterceptionLaunched: (count) => `Interception lancée (${count} vaisseaux) !`,
  toastPopGrowthLabel: (n) => `+${n} hab`,
  toastTreasuryEmptyStrike: (name) => `Trésorerie à sec : grève sur ${name} !`,
  toastDeathStarDeployed: (name) => `Étoile de la mort déployée sur ${name} !`,
  toastDestroyerFactoryDeployed: (name) =>
    `Usine à destroyer déployée en orbite de ${name} !`,
  toastDeathStarCharged:
    "Étoile de la mort chargée ! À portée d'une planète ennemie, elle fera feu.",
  toastPlanetDestroyedLabel: (name) => `${name} DÉTRUITE !`,
  toastPlanetDestroyed: (name) =>
    `${name} a été pulvérisée par l'Étoile de la mort !`,
  toastPlanetShieldBroken: (name) => `Bouclier planétaire de ${name} détruit !`,
  toastWeakPointLabel: 'POINT FAIBLE ★!',
  toastWeakPointToast: (faction) =>
    `${faction} a détruit une Étoile de la mort par son point faible !`,
  toastCometDestroyedBuilding: (name, isFactory) =>
    `Une comète a frappé ${name} et détruit ${isFactory ? 'une usine' : 'un hangar'} !`,
  toastCometBlockedByShield: (name) =>
    `Le bouclier de ${name} a éliminé une comète (-50 % bouclier) !`,
  toastPlanetCapturedAllEnemiesLeft: (enemies) =>
    `Toutes les planètes sont conquises ! Éliminez les ${enemies} vaisseau(x) adverse(s) restant(s).`,
  toastPlanetCaptured: (name, coins) => `${name} conquise ! (+${coins} pièces)`,
  toastPlanetCapturedLabel: (name) => `${name} conquise !`,
  toastPlanetLost: (name) => `Alerte : ${name} perdue !`,
  toastPlanetLostLabel: (name) => `${name} perdue`,
};

const EN: Translations = {
  factions: {
    PLAYER: 'Solar Republic',
    AI_1: 'Kaelen Empire',
    AI_2: 'Solari League',
    AI_3: 'Vex Syndicate',
    AI_4: 'Nyx Conclave',
    AI_5: 'Orion Hegemony',
  },
  strategyTag: (isMobile) =>
    `Space Strategy · ${isMobile ? 'Mobile Mode' : 'PC Mode'}`,
  subtitle:
    'Lead a planet in open stellar warfare. Manage factories, hangars, planetary shields, and orbital fleets to conquer every planet and destroy all enemy ships.',
  planetsInSystem: 'Planets in the system',
  planetsCountLabel: (n) => `${n} planets`,
  enemyAi: 'Enemy artificial intelligence',
  difficultyLabels: {
    normale: 'Normal',
    tactique: 'Tactical',
    acharnee: 'Relentless',
  },
  asteroidsInSystem: 'Asteroids in the system',
  rulesDestroyersTitle: 'Destroyers:',
  rulesDestroyersBody:
    'upgrade up to Lv. 7 (Orbital Factory & Death Star).',
  rulesHangarsTitle: 'Hangars:',
  rulesHangarsBody: 'regenerate (+100%/20s) and upgrade (+10% / Tup 4s).',
  rulesDefenseTitle: 'Defense & Hazards:',
  rulesDefenseBody:
    'shield (1000c, 3000 HP), cannons (500c), comets and asteroids.',
  rulesTreasuryTitle: 'Treasury:',
  rulesTreasuryBody:
    'split equally across your planets; max 20 buildings per planet.',
  startGame: 'Start Game',
  pressEnterOrSpace: 'Press Enter or Space',
  hintMobileSelect: 'Drag: Box-select ships',
  hintMobileTap: 'Tap planet: Attack',
  hintMobileCam: 'Camera Mode (M): Drag view & 2-finger pinch to zoom',
  hintPcSelect: 'Drag: Box-select ships (V)',
  hintPcClick: 'Left-click planet: Attack',
  hintPcHangar: 'Double-click hangar: Deploy',
  hintPcView: 'Right-drag / Camera Mode (M) / WASD: Pan view',
  hintPcZoom: 'Wheel: Zoom',
  treasury: 'Treasury',
  planets: 'Planets',
  orbitalFleet: 'Orbital fleet',
  remainingEnemiesMobile: (n) => `${n} ${n > 1 ? 'enemies' : 'enemy'}`,
  remainingEnemiesDesktop: (n) => `Remaining enemy ships: ${n}`,
  strikeShort: 'Strike',
  strikeOngoing: 'Strike active',
  selectionShort: 'Select',
  selectionKey: 'Select (V)',
  cameraMobileLabel: 'Camera M (2-finger zoom)',
  cameraKey: 'Camera (M)',
  speedLabel: 'Speed',
  pause: 'Pause',
  resume: 'Resume',
  overview: 'System overview',
  muteOn: 'Unmute audio',
  muteOff: 'Mute audio',
  musicOn: 'Enable music',
  musicOff: 'Mute music',
  settingsTitle: 'Settings',
  languageLabel: 'Language',
  musicLabel: 'Music',
  soundLabel: 'Sound effects',
  onLabel: 'On',
  offLabel: 'Off',
  helpTitle: 'Help & rules',
  menuTitle: 'Menu',
  planetsHeader: (n) => `Planets (1–${n})`,
  orbitHeader: 'Orbit',
  shipsSelected: (n) => `${n} ship${n > 1 ? 's' : ''}`,
  tapTargetHint: 'Tap a target',
  clickTargetHint: (atkPct) => `Click a target · Atk ${atkPct}%`,
  deathStarReady: 'Death Star ready!',
  deathStarCharging: (sec) => `Charging ${sec}s`,
  chargeDeathStarBtn: 'Charge Death Star (10s)',
  deployDeathStarHangarBtn: (count) => `Deploy DS hangar (${count})`,
  cancel: 'Cancel',
  pausedTitle: 'Game Paused',
  pausedMeta: (dur, owned, total) =>
    `Elapsed: ${dur} · Planets: ${owned}/${total}`,
  restart: 'Restart',
  mainMenu: 'Main Menu',
  victoryTag: 'Star system unified',
  defeatTag: 'Fall of the Republic',
  victoryTitle: 'Total Victory',
  defeatTitle: 'Defeat',
  victoryBody:
    'All planets have been conquered and all enemy ships have been destroyed.',
  defeatBody:
    'All of your planets and remaining ships have been eliminated by enemy forces.',
  campaignDuration: 'Campaign duration',
  planetsCaptured: 'Planets conquered',
  shipsDestroyed: 'Ships destroyed',
  bountiesLabel: 'Bounties earned',
  bountiesEarned: (coins) => `${coins} coins`,
  playAgain: 'Play Again',
  prevPlanet: 'Previous planet',
  nextPlanet: 'Next planet',
  underAttack: 'Under attack',
  orbitLabel: 'Orbit',
  coinsLabel: 'Coins',
  workersLabel: 'Workers',
  deployBtn: (n) => `Deploy (${n})`,
  deployHangarsBtn: (n) => `Deploy hangars (${n})`,
  manageBtn: 'Manage',
  infoBtn: 'Info',
  centerBtn: 'Center',
  collapseBtn: 'Collapse',
  visibleFactories: 'Visible factories',
  visibleHangars: 'Visible hangars',
  visibleCannons: 'Visible cannons',
  visibleMissileFactories: 'Missile factories',
  visibleMissileLaunchers: 'Missile launchers',
  hiddenRoster: 'count hidden',
  hiddenShort: '?',
  orbitalDestroyers: 'Orbital destroyers',
  sendToOrbitLabel: 'Send to orbit: 1 in N',
  decreaseN: 'Decrease N',
  increaseN: 'Increase N',
  addFactory: '+ Factory',
  addHangar: '+ Hangar',
  addCannon: '+ Cannon',
  addMissileFactory: '+ Missile Fac.',
  addMissileLauncher: '+ Launcher',
  sellFactory: 'Sell Factory',
  sellHangar: 'Sell Hangar',
  sellCannon: 'Sell Cannon',
  sellMissileFactory: 'Sell M. Fac.',
  sellMissileLauncher: 'Sell Launch.',
  launchMissilesBtn: (count) => `Launch missiles (${count})`,
  launchMissilesShort: (count) => `Fire (${count})`,
  launchingMissiles: (count) => `Launching… (${count})`,
  missileStorageLabel: (used, cap) => `Storage: ${used}/${cap}`,
  shieldActiveShort: (hp, max) => `Shield (${hp}/${max})`,
  shieldActiveLong: (hp, max) => `Shield active (${hp}/${max})`,
  planetaryShield: 'Planetary shield',
  factoriesHeader: (f, h, c, mf, ml, max) =>
    `F:${f} H:${h} C:${c} MF:${mf} ML:${ml} (${f + h + c + mf + ml}/${max})`,
  shipsUnit: 'ships',
  habUnit: 'pop',
  helpHeader: 'Tactical Manual',
  helpDeviceMobile: 'Touch Controls (Phone)',
  helpDevicePc: 'PC Controls',
  closeBtn: 'Close',
  helpObjectiveTitle: 'Victory Objective:',
  helpObjectiveBody:
    'conquer every planet in the star system and destroy all enemy ships.',
  helpCommandsTitle: 'Controls',
  helpMobileCmd1Title: 'Select Mode:',
  helpMobileCmd1Body:
    'drag your finger to box-select ships in orbit or transit (hangars keep their stored ships).',
  helpMobileCmd2Title: 'Tap an enemy planet or ship:',
  helpMobileCmd2Body: 'sends your selected ships to attack that target.',
  helpMobileCmd3Title: 'Camera Mode (M) — 1 finger / 2 fingers:',
  helpMobileCmd3Body:
    'drag with 1 finger to pan, and pinch with 2 fingers to zoom in or out.',
  helpMobileCmd4Title: 'Quick deploy:',
  helpMobileCmd4Body:
    'use the Deploy button at the bottom or double-tap a hangar.',
  helpPcCmd1Title: 'Select Mode (V, default) — Left-drag:',
  helpPcCmd1Body:
    'draws a selection box and selects all your ships fully inside it, even across multiple owned planets. Ships inside hangars stay docked.',
  helpPcCmd2Title: 'Left-click an enemy planet or ship:',
  helpPcCmd2Body: 'orders selected ships to attack that target.',
  helpPcCmd3Title: 'Double-click a hangar:',
  helpPcCmd3Body: 'immediately deploys its docked ships into orbit to defend.',
  helpPcCmd4Title: 'Pan & Camera:',
  helpPcCmd4Body:
    'right-drag (or Alt + drag) anytime, switch to Camera Mode (M / Tab) for left-drag pan, or WASD / Arrows · Wheel: zoom · 1–6 / H / 0: focus planet / overview.',
  helpDestroyersTitle: 'Factories, Destroyers (0–7) & Death Star',
  helpDestroyersBody:
    'At 16 ships, a factory can forge a Destroyer (Lv. 0) and upgrade it: Lv. 1 orange (+50% spd, +25% HP, regenerates), Lv. 2 silver (+50% atk, 2.1s prod), Lv. 3 gold + 1 ring (shield), Lv. 4 gold + 3 rings (spd 100, 2× atk/HP/shield/rate), Lv. 5 cloaked out of range (spawns 1-chevron ships), Lv. 6 Orbital Destroyer Factory (round silver, immobile, 2s cycle, builds up to Lv. 5), Lv. 7 Death Star (round gold, mobile, 2x factory speed, built-in 100-ship hangar). Double-click outside friendly orbit for a 10s charge to obliterate a planet (shatters into asteroids & comets); enemy shots have a 1/1000 chance to hit its weak point (★ +400% atk/HP + free team upgrade).',
  helpHangarsTitle: 'Hangars, Chevrons & Bounties',
  helpHangarsBody:
    'Docked ships heal (+100% in 20s) and gain +10% to a stat every 4s (Tup). In combat: +25% attack and +5% max HP per kill (yellow chevrons at 200/300/400%) and bounties of 1, 4, 10, 25 coins (100 Destroyer, 400 Orbital Factory, 2000 Death Star).',
  helpEconomyTitle: 'Economy, Cannons & Planetary Shield',
  helpEconomyBody:
    'Your treasury is split equally across your planets (max 50 buildings per planet: factories, hangars, cannons, missile factories, launchers). Non-working citizens grow +10% every 15s. Each planet starts with 1 integrated cannon (500 coins, 0 workers, atk 36, range 117 px from surface, 1s cooldown). Missile factories (200c, 50 pop) produce MB → MA → SM (5-MB carrier) → MN (nuclear, destroys 1 building) → MH (hydrogen, destroys 2 buildings), stored in launchers (100 storage, 100c, 20 pop) and fired manually at 1/0.05s. Planetary shields (1000c, 3000 HP) block capture and comets.',
  helpCometsTitle: 'Comets & Asteroids',
  helpCometsBody:
    'Asteroids orbit safely between planets, destroying small ships (or dealing 50% Lv. 0 Destroyer HP to large units). Comets cut straight across space: they destroy 1 building and its workers on an unshielded planet, shatter small ships (-10% speed), and deal 200% Lv. 0 Destroyer HP to destroyers/factories/Death Stars.',
  canvasStrike: 'STRIKE',
  toastNotControlled: 'Planet not under your control.',
  toastInsufficientWorkforce: (name) => `Insufficient workforce on ${name}.`,
  toastInsufficientWorkforceShort: 'Insufficient workforce.',
  toastInsufficientTreasury: 'Insufficient treasury.',
  toastInsufficientTreasuryCoins: (coins) =>
    `Insufficient treasury (${coins} coins required).`,
  toastFactoryBuilt: (name) => `New factory built on ${name}.`,
  toastHangarBuilt: (name) => `New hangar built on ${name}.`,
  toastCannonBuilt: (name) => `New cannon built on ${name}.`,
  toastMissileFactoryBuilt: (name) => `Missile factory built on ${name}.`,
  toastMissileLauncherBuilt: (name) => `Missile launcher built on ${name}.`,
  toastBuildingLimitReached: (name, max) =>
    `Building limit of ${max} reached on ${name}.`,
  toastBuildingLimitShort: (max) => `Building limit (${max}) reached.`,
  toastFactorySold: (name, refund) =>
    `Factory sold on ${name} (+${refund} coins).`,
  toastHangarSold: (name, refund) => `Hangar sold on ${name} (+${refund} coins).`,
  toastCannonSold: (name, refund) => `Cannon sold on ${name} (+${refund} coins).`,
  toastMissileFactorySold: (name, refund) =>
    `Missile factory sold on ${name} (+${refund} coins).`,
  toastMissileLauncherSold: (name, refund) =>
    `Missile launcher sold on ${name} (+${refund} coins).`,
  toastMissilesLaunched: (name, count) =>
    `${count} missiles launched from ${name}!`,
  toastNuclearHitPlanet: (name) =>
    `Nuclear hit on ${name}! 1 building destroyed.`,
  toastHydrogenHitPlanet: (name, count) =>
    `Hydrogen hit on ${name}! ${count} building(s) destroyed.`,
  toastCometDestroyedMissileBuilding: (name, isFactory) =>
    `A comet destroyed a ${isFactory ? 'missile factory' : 'missile launcher'} on ${name}!`,
  toastShieldAlreadyFull: (name) => `Shield already at 100% on ${name}.`,
  toastShieldActivated: (name) => `Planetary shield activated on ${name}!`,
  toastDeathStarAlreadyReady:
    'Death Star already charged! Send it near an enemy planet.',
  toastDeathStarChargingLeft: (sec) => `Charging: ${sec}s remaining.`,
  toastDeathStarNeedOutsideOrbit:
    'Cannot charge while orbiting a friendly planet! Move the Death Star out first.',
  toastDeathStarChargeStarted: 'Death Star superweapon charging (10s)!',
  toastDeathStarHangarEmpty: 'The Death Star hangar is empty.',
  toastDeathStarHangarDeployed: (count) =>
    `${count} ships deployed from Death Star hangar!`,
  toastHangarEmpty: 'This hangar is empty.',
  toastOrbitFull: (name) => `Orbital space of ${name} is full (200/200).`,
  toastHangarDeployed: (count) => `${count} ships deployed to orbit!`,
  toastStrikeOnPlanet: (name) => `Strike active on ${name}.`,
  toastShipsEnRoute: (count, name) => `${count} ships en route to ${name}.`,
  toastAssaultLaunched: (name, count) =>
    `Assault launched on ${name} (${count} ships)!`,
  toastFactoriesImmobile:
    'Destroyer factories remain in orbit and cannot travel.',
  toastInterceptionLaunched: (count) => `Intercept launched (${count} ships)!`,
  toastPopGrowthLabel: (n) => `+${n} pop`,
  toastTreasuryEmptyStrike: (name) => `Treasury empty: strike on ${name}!`,
  toastDeathStarDeployed: (name) => `Death Star deployed at ${name}!`,
  toastDestroyerFactoryDeployed: (name) =>
    `Destroyer factory deployed in orbit of ${name}!`,
  toastDeathStarCharged:
    'Death Star charged! Move into range of an enemy planet to fire.',
  toastPlanetDestroyedLabel: (name) => `${name} DESTROYED!`,
  toastPlanetDestroyed: (name) =>
    `${name} was obliterated by the Death Star!`,
  toastPlanetShieldBroken: (name) => `Planetary shield of ${name} destroyed!`,
  toastWeakPointLabel: 'WEAK POINT ★!',
  toastWeakPointToast: (faction) =>
    `${faction} destroyed a Death Star via its weak point!`,
  toastCometDestroyedBuilding: (name, isFactory) =>
    `A comet struck ${name} and destroyed a ${isFactory ? 'factory' : 'hangar'}!`,
  toastCometBlockedByShield: (name) =>
    `${name}'s shield blocked a comet (-50% shield)!`,
  toastPlanetCapturedAllEnemiesLeft: (enemies) =>
    `All planets conquered! Eliminate the remaining ${enemies} enemy ship(s).`,
  toastPlanetCaptured: (name, coins) => `${name} conquered! (+${coins} coins)`,
  toastPlanetCapturedLabel: (name) => `${name} conquered!`,
  toastPlanetLost: (name) => `Alert: ${name} lost!`,
  toastPlanetLostLabel: (name) => `${name} lost`,
};

const DE: Translations = {
  factions: {
    PLAYER: 'Sonnenrepublik',
    AI_1: 'Kaelen-Imperium',
    AI_2: 'Solari-Liga',
    AI_3: 'Vex-Syndikat',
    AI_4: 'Nyx-Konklave',
    AI_5: 'Orion-Hegemonie',
  },
  strategyTag: (isMobile) =>
    `Weltraumstrategie · ${isMobile ? 'Mobil-Modus' : 'PC-Modus'}`,
  subtitle:
    'Führe einen Planeten im offenen Sternenkrieg. Verwalte Fabriken, Hangars, Schilde und Orbitalflotten, um alle Planeten zu erobern und alle feindlichen Schiffe zu zerstören.',
  planetsInSystem: 'Planeten im System',
  planetsCountLabel: (n) => `${n} Planeten`,
  enemyAi: 'Gegnerische KI',
  difficultyLabels: {
    normale: 'Normal',
    tactique: 'Taktisch',
    acharnee: 'Erbarmungslos',
  },
  asteroidsInSystem: 'Asteroiden im System',
  rulesDestroyersTitle: 'Zerstörer:',
  rulesDestroyersBody:
    'entwickeln sich bis St. 7 (Orbitale Fabrik & Todesstern).',
  rulesHangarsTitle: 'Hangars:',
  rulesHangarsBody: 'regenerieren (+100%/20s) und verbessern (+10 % / Tup 4s).',
  rulesDefenseTitle: 'Verteidigung & Gefahren:',
  rulesDefenseBody:
    'Schild (1000 M., 3000 LP), Kanonen (500 M.), Kometen und Asteroiden.',
  rulesTreasuryTitle: 'Schatzkammer:',
  rulesTreasuryBody:
    'gleichmäßig auf alle Planeten verteilt; max. 20 Gebäude/Planet.',
  startGame: 'Spiel starten',
  pressEnterOrSpace: 'Enter oder Leertaste drücken',
  hintMobileSelect: 'Ziehen: Schiffe einrahmen',
  hintMobileTap: 'Planet tippen: Angreifen',
  hintMobileCam: 'Kamera-Modus (M): Ziehen & 2-Finger-Zoom',
  hintPcSelect: 'Ziehen: Schiffe einrahmen (V)',
  hintPcClick: 'Linksklick Planet: Angreifen',
  hintPcHangar: 'Doppelklick Hangar: Einsetzen',
  hintPcView: 'Rechtsziehen / Kamera-Modus (M) / WASD: Ansicht',
  hintPcZoom: 'Mausrad: Zoom',
  treasury: 'Kasse',
  planets: 'Planeten',
  orbitalFleet: 'Orbitalflotte',
  remainingEnemiesMobile: (n) => `${n} Gegner`,
  remainingEnemiesDesktop: (n) => `Verbleibende Feindschiffe: ${n}`,
  strikeShort: 'Streik',
  strikeOngoing: 'Streik aktiv',
  selectionShort: 'Auswahl',
  selectionKey: 'Auswahl (V)',
  cameraMobileLabel: 'Kamera M (2-Finger-Zoom)',
  cameraKey: 'Kamera (M)',
  speedLabel: 'Tempo',
  pause: 'Pause',
  resume: 'Fortsetzen',
  overview: 'Systemübersicht',
  muteOn: 'Ton aktivieren',
  muteOff: 'Ton stummschalten',
  musicOn: 'Musik aktivieren',
  musicOff: 'Musik stummschalten',
  settingsTitle: 'Einstellungen',
  languageLabel: 'Sprache',
  musicLabel: 'Musik',
  soundLabel: 'Töne',
  onLabel: 'Ein',
  offLabel: 'Aus',
  helpTitle: 'Hilfe & Regeln',
  menuTitle: 'Menü',
  planetsHeader: (n) => `Planeten (1–${n})`,
  orbitHeader: 'Orbit',
  shipsSelected: (n) => `${n} Schiff${n > 1 ? 'e' : ''}`,
  tapTargetHint: 'Ziel antippen',
  clickTargetHint: (atkPct) => `Ziel anklicken · Ang. ${atkPct}%`,
  deathStarReady: 'Todesstern bereit!',
  deathStarCharging: (sec) => `Lädt ${sec}s`,
  chargeDeathStarBtn: 'Todesstern laden (10s)',
  deployDeathStarHangarBtn: (count) => `TS-Hangar starten (${count})`,
  cancel: 'Abbrechen',
  pausedTitle: 'Spiel pausiert',
  pausedMeta: (dur, owned, total) =>
    `Zeit: ${dur} · Planeten: ${owned}/${total}`,
  restart: 'Neu starten',
  mainMenu: 'Hauptmenü',
  victoryTag: 'Sternensystem geeint',
  defeatTag: 'Untergang der Republik',
  victoryTitle: 'Totaler Sieg',
  defeatTitle: 'Niederlage',
  victoryBody:
    'Alle Planeten wurden erobert und alle feindlichen Schiffe zerstört.',
  defeatBody:
    'Alle deine Planeten und verbleibenden Schiffe wurden von feindlichen Streitkräften vernichtet.',
  campaignDuration: 'Kampagnendauer',
  planetsCaptured: 'Eroberte Planeten',
  shipsDestroyed: 'Zerstörte Schiffe',
  bountiesLabel: 'Erhaltene Prämien',
  bountiesEarned: (coins) => `${coins} Münzen`,
  playAgain: 'Nochmal spielen',
  prevPlanet: 'Vorheriger Planet',
  nextPlanet: 'Nächster Planet',
  underAttack: 'Angegriffen',
  orbitLabel: 'Orbit',
  coinsLabel: 'Münzen',
  workersLabel: 'Arbeiter',
  deployBtn: (n) => `Starten (${n})`,
  deployHangarsBtn: (n) => `Hangars starten (${n})`,
  manageBtn: 'Verwalten',
  infoBtn: 'Info',
  centerBtn: 'Zentrieren',
  collapseBtn: 'Einklappen',
  visibleFactories: 'Sichtbare Fabriken',
  visibleHangars: 'Sichtbare Hangars',
  visibleCannons: 'Sichtbare Kanonen',
  visibleMissileFactories: 'Raketenfabriken',
  visibleMissileLaunchers: 'Raketenwerfer',
  hiddenRoster: 'Anzahl verborgen',
  hiddenShort: '?',
  orbitalDestroyers: 'Zerstörer im Orbit',
  sendToOrbitLabel: 'In Orbit senden: 1 von N',
  decreaseN: 'N verringern',
  increaseN: 'N erhöhen',
  addFactory: '+ Fabrik',
  addHangar: '+ Hangar',
  addCannon: '+ Kanone',
  addMissileFactory: '+ Rak.-Fabrik',
  addMissileLauncher: '+ Werfer',
  sellFactory: 'Fabrik verkaufen',
  sellHangar: 'Hangar verkaufen',
  sellCannon: 'Kanone verkaufen',
  sellMissileFactory: 'R.-Fabr. verk.',
  sellMissileLauncher: 'Werfer verk.',
  launchMissilesBtn: (count) => `Raketen starten (${count})`,
  launchMissilesShort: (count) => `Start (${count})`,
  launchingMissiles: (count) => `Startet… (${count})`,
  missileStorageLabel: (used, cap) => `Lager: ${used}/${cap}`,
  shieldActiveShort: (hp, max) => `Schild (${hp}/${max})`,
  shieldActiveLong: (hp, max) => `Schild aktiv (${hp}/${max})`,
  planetaryShield: 'Planetarer Schild',
  factoriesHeader: (f, h, c, mf, ml, max) =>
    `F:${f} H:${h} K:${c} RF:${mf} RW:${ml} (${f + h + c + mf + ml}/${max})`,
  shipsUnit: 'Schiffe',
  habUnit: 'Einw.',
  helpHeader: 'Taktisches Handbuch',
  helpDeviceMobile: 'Touch-Steuerung (Telefon)',
  helpDevicePc: 'PC-Steuerung',
  closeBtn: 'Schließen',
  helpObjectiveTitle: 'Siegesziel:',
  helpObjectiveBody:
    'alle Planeten im System erobern und alle feindlichen Schiffe zerstören.',
  helpCommandsTitle: 'Steuerung',
  helpMobileCmd1Title: 'Auswahl-Modus:',
  helpMobileCmd1Body:
    'mit dem Finger ziehen, um Schiffe im Orbit oder Transit einzurahmen (Hangars behalten ihre Schiffe).',
  helpMobileCmd2Title: 'Feindlichen Planeten oder Schiff antippen:',
  helpMobileCmd2Body: 'sendet ausgewählte Schiffe zum Angriff auf das Ziel.',
  helpMobileCmd3Title: 'Kamera-Modus (M) — 1 Finger / 2 Finger:',
  helpMobileCmd3Body:
    'mit 1 Finger Ansicht verschieben und mit 2 Fingern zoomen.',
  helpMobileCmd4Title: 'Schnellstart:',
  helpMobileCmd4Body:
    'unten auf Starten tippen oder doppelt auf einen Hangar tippen.',
  helpPcCmd1Title: 'Auswahl-Modus (V, Standard) — Links ziehen:',
  helpPcCmd1Body:
    'rahmt alle eigenen Schiffe vollständig ein – auch über mehrere eigene Planeten hinweg. Hangar-Schiffe bleiben im Hangar.',
  helpPcCmd2Title: 'Linksklick auf feindlichen Planeten oder Schiff:',
  helpPcCmd2Body: 'schickt ausgewählte Schiffe zum Angriff.',
  helpPcCmd3Title: 'Doppelklick auf einen Hangar:',
  helpPcCmd3Body: 'startet alle Schiffe sofort zur Verteidigung in den Orbit.',
  helpPcCmd4Title: 'Ansicht bewegen:',
  helpPcCmd4Body:
    'jederzeit Rechtsklick-Ziehen (oder Alt + Ziehen), Kamera-Modus (M / Tab) für Links-Ziehen oder WASD / Pfeile · Mausrad: Zoom · 1–6 / H / 0: Fokus.',
  helpDestroyersTitle: 'Fabriken, Zerstörer (0–7) & Todesstern',
  helpDestroyersBody:
    'Ab 16 Schiffen kann eine Fabrik einen Zerstörer (St. 0) bauen und verbessern: St. 1 orange (+50 % Tempo, +25 % LP, Regeneration), St. 2 silbern (+50 % Ang., 2,1s Prod.), St. 3 golden + 1 Ring (Schild), St. 4 golden + 3 Ringe (Tempo 100, 2× Ang./LP/Schild/Rate), St. 5 unsichtbar außerhalb Kampf (produziert 1-Chevron-Schiffe), St. 6 Orbitale Zerstörerfabrik (rund, silbern, stationär, 2s Zyklus, baut bis St. 5), St. 7 Todesstern (rund, golden, mobil, 2× Prod.-Tempo, integrierter 100-Schiff-Hangar). Doppelklick außerhalb befreundeter Orbits lädt 10 s den Planetenzerstörer (zerbricht in Asteroiden & Kometen); 1/1000 Chance auf Schwachpunkt (★ +400 % Ang./LP + Team-Upgrade).',
  helpHangarsTitle: 'Hangars, Chevrons & Kopfgelder',
  helpHangarsBody:
    'Schiffe im Hangar regenerieren (+100 % in 20 s) und erhalten alle 4 s (Tup) +10 % auf ein Attribut. Im Kampf: +25 % Angriff und +5 % max. LP pro Abschuss (gelbe Chevrons bei 200/300/400 %) und Prämien von 1, 4, 10, 25 Münzen (100 Zerstörer, 400 Orbitale Fabrik, 2000 Todesstern).',
  helpEconomyTitle: 'Wirtschaft, Kanonen & Planetarer Schild',
  helpEconomyBody:
    'Die Kasse wird gleichmäßig auf alle eigenen Planeten verteilt (max. 50 Gebäude pro Planet: Fabriken, Hangars, Kanonen, Raketenfabriken, Werfer). Nicht arbeitende Bevölkerung wächst alle 15 s um +10 %. Jeder Planet startet mit 1 Kanone (500 M., 0 Arb., Ang. 36, Reichweite 117 px ab Oberfläche). Raketenfabriken (200 M., 50 Einw.) bauen MB → MA → SM (5 MB-Träger) → MN (Nuklear, zerstört 1 Gebäude) → MH (Wasserstoff, zerstört 2 Gebäude) für Raketenwerfer (100 Lager, 100 M., 20 Einw.), manueller Start mit 1/0,05 s. Planetarer Schild (1000 M., 3000 LP) schützt vor Eroberung und Kometen.',
  helpCometsTitle: 'Kometen & Asteroiden',
  helpCometsBody:
    'Asteroiden kreisen zwischen Planetenbahnen und zerstören kleine Schiffe (50 % St.-0-Zerstörer-LP an großen). Kometen durchqueren das System geradlinig: zerstören 1 Gebäude samt Arbeitern auf ungeschützten Planeten, vernichten kleine Schiffe (-10 % Tempo) und fügen Großkampfschiffen 200 % St.-0-Zerstörer-LP zu.',
  canvasStrike: 'STREIK',
  toastNotControlled: 'Planet nicht unter deiner Kontrolle.',
  toastInsufficientWorkforce: (name) =>
    `Nicht genügend Arbeitskräfte auf ${name}.`,
  toastInsufficientWorkforceShort: 'Nicht genügend Arbeitskräfte.',
  toastInsufficientTreasury: 'Nicht genügend Münzen.',
  toastInsufficientTreasuryCoins: (coins) =>
    `Nicht genügend Münzen (${coins} benötigt).`,
  toastFactoryBuilt: (name) => `Neue Fabrik auf ${name} gebaut.`,
  toastHangarBuilt: (name) => `Neuer Hangar auf ${name} gebaut.`,
  toastCannonBuilt: (name) => `Neue Kanone auf ${name} installiert.`,
  toastMissileFactoryBuilt: (name) => `Raketenfabrik auf ${name} gebaut.`,
  toastMissileLauncherBuilt: (name) => `Raketenwerfer auf ${name} installiert.`,
  toastBuildingLimitReached: (name, max) =>
    `Gebäudelimit von ${max} auf ${name} erreicht.`,
  toastBuildingLimitShort: (max) => `Gebäudelimit (${max}) erreicht.`,
  toastFactorySold: (name, refund) =>
    `Fabrik auf ${name} verkauft (+${refund} Münzen).`,
  toastHangarSold: (name, refund) =>
    `Hangar auf ${name} verkauft (+${refund} Münzen).`,
  toastCannonSold: (name, refund) =>
    `Kanone auf ${name} verkauft (+${refund} Münzen).`,
  toastMissileFactorySold: (name, refund) =>
    `Raketenfabrik auf ${name} verkauft (+${refund} Münzen).`,
  toastMissileLauncherSold: (name, refund) =>
    `Raketenwerfer auf ${name} verkauft (+${refund} Münzen).`,
  toastMissilesLaunched: (name, count) =>
    `${count} Raketen von ${name} gestartet!`,
  toastNuclearHitPlanet: (name) =>
    `Nukleartreffer auf ${name}! 1 Gebäude zerstört.`,
  toastHydrogenHitPlanet: (name, count) =>
    `Wasserstofftreffer auf ${name}! ${count} Gebäude zerstört.`,
  toastCometDestroyedMissileBuilding: (name, isFactory) =>
    `Ein Komet hat ${isFactory ? 'eine Raketenfabrik' : 'einen Raketenwerfer'} auf ${name} zerstört!`,
  toastShieldAlreadyFull: (name) => `Schild auf ${name} bereits bei 100 %.`,
  toastShieldActivated: (name) => `Planetarer Schild auf ${name} aktiviert!`,
  toastDeathStarAlreadyReady:
    'Todesstern bereits geladen! Zu einem feindlichen Planeten senden.',
  toastDeathStarChargingLeft: (sec) => `Ladevorgang: noch ${sec}s.`,
  toastDeathStarNeedOutsideOrbit:
    'Laden im Orbit eines befreundeten Planeten nicht möglich!',
  toastDeathStarChargeStarted: 'Todesstern wird geladen (10s)!',
  toastDeathStarHangarEmpty: 'Der Hangar des Todessterns ist leer.',
  toastDeathStarHangarDeployed: (count) =>
    `${count} Schiffe aus dem Todesstern-Hangar gestartet!`,
  toastHangarEmpty: 'Dieser Hangar ist leer.',
  toastOrbitFull: (name) => `Orbit von ${name} ist voll (200/200).`,
  toastHangarDeployed: (count) => `${count} Schiffe in den Orbit gestartet!`,
  toastStrikeOnPlanet: (name) => `Streik auf ${name} aktiv.`,
  toastShipsEnRoute: (count, name) => `${count} Schiffe auf dem Weg nach ${name}.`,
  toastAssaultLaunched: (name, count) =>
    `Angriff auf ${name} gestartet (${count} Schiffe)!`,
  toastFactoriesImmobile:
    'Zerstörerfabriken bleiben im Orbit und sind unbeweglich.',
  toastInterceptionLaunched: (count) =>
    `Abfangmanöver gestartet (${count} Schiffe)!`,
  toastPopGrowthLabel: (n) => `+${n} Einw.`,
  toastTreasuryEmptyStrike: (name) => `Kasse leer: Streik auf ${name}!`,
  toastDeathStarDeployed: (name) => `Todesstern bei ${name} eingesetzt!`,
  toastDestroyerFactoryDeployed: (name) =>
    `Zerstörerfabrik im Orbit von ${name} errichtet!`,
  toastDeathStarCharged:
    'Todesstern geladen! In Reichweite eines Feindplaneten feuert er.',
  toastPlanetDestroyedLabel: (name) => `${name} ZERSTÖRT!`,
  toastPlanetDestroyed: (name) =>
    `${name} wurde vom Todesstern pulverisiert!`,
  toastPlanetShieldBroken: (name) => `Planetarer Schild von ${name} zerstört!`,
  toastWeakPointLabel: 'SCHWACHPUNKT ★!',
  toastWeakPointToast: (faction) =>
    `${faction} hat einen Todesstern über den Schwachpunkt zerstört!`,
  toastCometDestroyedBuilding: (name, isFactory) =>
    `Ein Komet traf ${name} und zerstörte ${isFactory ? 'eine Fabrik' : 'einen Hangar'}!`,
  toastCometBlockedByShield: (name) =>
    `Der Schild von ${name} hat einen Kometen abgewehrt (-50 % Schild)!`,
  toastPlanetCapturedAllEnemiesLeft: (enemies) =>
    `Alle Planeten erobert! Zerstöre die letzten ${enemies} Feindschiff(e).`,
  toastPlanetCaptured: (name, coins) => `${name} erobert! (+${coins} Münzen)`,
  toastPlanetCapturedLabel: (name) => `${name} erobert!`,
  toastPlanetLost: (name) => `Alarm: ${name} verloren!`,
  toastPlanetLostLabel: (name) => `${name} verloren`,
};

const TRANSLATIONS: Record<Language, Translations> = { fr: FR, en: EN, de: DE };

export function getTranslations(lang: Language): Translations {
  return TRANSLATIONS[lang] ?? FR;
}
