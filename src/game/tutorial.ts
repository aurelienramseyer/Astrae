import { Language } from './types';

export type TutorialStepId =
  | 'economy'
  | 'nRatio'
  | 'factory'
  | 'hangar'
  | 'missiles'
  | 'defense'
  | 'cameraTools'
  | 'startPlay';

export interface TutorialStepDef {
  id: TutorialStepId;
  target: string;
  needsInspectorOpen?: boolean;
  preferredSide: 'bottom' | 'top' | 'left' | 'right';
}

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  { id: 'economy', target: 'top-treasury', preferredSide: 'bottom' },
  {
    id: 'nRatio',
    target: 'n-ratio',
    needsInspectorOpen: true,
    preferredSide: 'left',
  },
  {
    id: 'factory',
    target: 'buy-factory',
    needsInspectorOpen: true,
    preferredSide: 'left',
  },
  {
    id: 'hangar',
    target: 'buy-hangar',
    needsInspectorOpen: true,
    preferredSide: 'left',
  },
  {
    id: 'missiles',
    target: 'buy-missile-factory',
    needsInspectorOpen: true,
    preferredSide: 'left',
  },
  {
    id: 'defense',
    target: 'buy-cannon',
    needsInspectorOpen: true,
    preferredSide: 'left',
  },
  { id: 'cameraTools', target: 'drag-tools', preferredSide: 'bottom' },
  { id: 'startPlay', target: 'pause-btn', preferredSide: 'bottom' },
];

const TUTORIAL_DONE_KEY = 'spacewar_tutorial_done';
const TUTORIAL_STEP_KEY = 'spacewar_tutorial_step';

export interface TutorialProgress {
  done: boolean;
  step: number;
}

export function loadTutorialProgress(): TutorialProgress {
  try {
    const done = localStorage.getItem(TUTORIAL_DONE_KEY) === '1';
    const rawStep = parseInt(localStorage.getItem(TUTORIAL_STEP_KEY) ?? '0', 10);
    const step = Number.isFinite(rawStep)
      ? Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, rawStep))
      : 0;
    return { done, step };
  } catch {
    return { done: false, step: 0 };
  }
}

export function saveTutorialStep(step: number): void {
  try {
    const clamped = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, step));
    localStorage.setItem(TUTORIAL_STEP_KEY, String(clamped));
  } catch {
    // Ignore storage errors
  }
}

export function markTutorialDone(): void {
  try {
    localStorage.setItem(TUTORIAL_DONE_KEY, '1');
    localStorage.setItem(TUTORIAL_STEP_KEY, '0');
  } catch {
    // Ignore storage errors
  }
}

export function resetTutorialProgress(): void {
  try {
    localStorage.removeItem(TUTORIAL_DONE_KEY);
    localStorage.setItem(TUTORIAL_STEP_KEY, '0');
  } catch {
    // Ignore storage errors
  }
}

export interface TutorialStrings {
  btnStart: string;
  btnResume: string;
  btnRestart: string;
  stepCounter: (current: number, total: number) => string;
  prev: string;
  next: string;
  skip: string;
  finish: string;
  mobileOpenTitle: string;
  mobileOpenBody: string;
  steps: Record<
    TutorialStepId,
    { title: string; body: string; actionHint?: string }
  >;
}

const FR_TUTORIAL: TutorialStrings = {
  btnStart: 'Tutoriel',
  btnResume: 'Reprendre le tutoriel',
  btnRestart: 'Refaire le tutoriel',
  stepCounter: (c, t) => `Étape ${c}/${t}`,
  prev: 'Précédent',
  next: 'Suivant',
  skip: 'Passer',
  finish: "C'est parti !",
  mobileOpenTitle: 'Ouvrir le panneau planète',
  mobileOpenBody:
    'Touchez ce bouton pour afficher la gestion de votre planète et poursuivre le tutoriel.',
  steps: {
    economy: {
      title: 'Trésorerie et revenus',
      body: "Vos citoyens inactifs génèrent de l'or (+0,06/s) et vos ouvriers actifs coûtent un salaire (-0,06/s). Si le trésor tombe à 0, vos bâtiments se mettent en grève.",
    },
    nRatio: {
      title: 'Réglage 1 sur N',
      body: "Ce curseur décide quelle part des vaisseaux sort des usines directement en orbite (1 sur N). Le reste est stocké et amélioré dans les hangars.",
      actionHint: 'Modifiez N ou cliquez sur Suivant.',
    },
    factory: {
      title: 'Construire une usine',
      body: "Une usine (400 pièces, 100 ouvriers) double les vaisseaux produits (1 → 16), puis crée des destroyers et même l'Étoile de la mort.",
      actionHint: 'Cliquez sur + Usine pour tester.',
    },
    hangar: {
      title: 'Construire un hangar',
      body: "Un hangar (250 pièces, 50 ouvriers) stocke jusqu'à 100 vaisseaux, les répare et améliore leurs statistiques toutes les 4 s.",
      actionHint: 'Cliquez sur + Hangar pour tester.',
    },
    missiles: {
      title: 'Missiles tactiques',
      body: 'Les fabriques (200 pièces) créent des missiles MB → MA → SM → MN → MH. Ajoutez ensuite un lance-missiles (100 pièces) pour les tirer manuellement.',
      actionHint: 'Cliquez sur + Fab. miss. pour tester.',
    },
    defense: {
      title: 'Canons et bouclier',
      body: "Chaque planète commence avec 1 canon défensif. Ajoutez des canons (500 pièces) pour défendre votre orbite et activez le bouclier (1000 pièces) pour bloquer la capture.",
    },
    cameraTools: {
      title: 'Sélectionner et attaquer',
      body: 'En mode Sélection (V), tracez un cadre autour de vos vaisseaux puis cliquez une planète ennemie pour attaquer. Passez en mode Caméra (M) ou glissez au clic droit pour vous déplacer.',
    },
    startPlay: {
      title: 'Lancer la partie',
      body: 'Le jeu est actuellement en pause pour le tutoriel. Cliquez sur le bouton Lecture/Pause ci-dessus pour démarrer la bataille !',
      actionHint: 'Cliquez sur Lecture ou « C\'est parti ! ».',
    },
  },
};

const EN_TUTORIAL: TutorialStrings = {
  btnStart: 'Tutorial',
  btnResume: 'Resume tutorial',
  btnRestart: 'Replay tutorial',
  stepCounter: (c, t) => `Step ${c}/${t}`,
  prev: 'Back',
  next: 'Next',
  skip: 'Skip',
  finish: "Let's go!",
  mobileOpenTitle: 'Open planet panel',
  mobileOpenBody:
    'Tap this button to expand your planet controls and continue the tutorial.',
  steps: {
    economy: {
      title: 'Treasury & income',
      body: 'Idle citizens earn coins (+0.06/s) while active workers draw wages (-0.06/s). If your treasury hits 0, your buildings go on strike.',
    },
    nRatio: {
      title: '1-in-N production ratio',
      body: 'Choose how many ships fly straight into orbit (1 out of N). The rest go to hangars for repairs and upgrades.',
      actionHint: 'Adjust N or click Next.',
    },
    factory: {
      title: 'Build a factory',
      body: 'A factory (400 coins, 100 workers) doubles ships (1 → 16), then upgrades them into Destroyers and the Death Star.',
      actionHint: 'Click + Factory to try it.',
    },
    hangar: {
      title: 'Build a hangar',
      body: 'A hangar (250 coins, 50 workers) stores up to 100 ships, heals them, and boosts their stats every 4s.',
      actionHint: 'Click + Hangar to try it.',
    },
    missiles: {
      title: 'Tactical missiles',
      body: 'Missile factories (200 coins) evolve MB → MA → SM → MN → MH missiles. Add a launcher (100 coins) to fire them manually.',
      actionHint: 'Click + Missile F. to try it.',
    },
    defense: {
      title: 'Cannons & shield',
      body: 'Each planet starts with 1 cannon. Build more cannons (500 coins) to guard your orbit, and buy a shield (1000 coins) to block captures.',
    },
    cameraTools: {
      title: 'Select & attack',
      body: 'In Selection mode (V), drag a box over your ships, then click an enemy planet to attack. Switch to Camera mode (M) or right-drag to pan.',
    },
    startPlay: {
      title: 'Start playing',
      body: 'The game is paused for the tutorial. Click the Play/Pause button above to begin the battle!',
      actionHint: 'Click Play or "Let\'s go!".',
    },
  },
};

const DE_TUTORIAL: TutorialStrings = {
  btnStart: 'Tutorial',
  btnResume: 'Tutorial fortsetzen',
  btnRestart: 'Tutorial neu starten',
  stepCounter: (c, t) => `Schritt ${c}/${t}`,
  prev: 'Zurück',
  next: 'Weiter',
  skip: 'Überspringen',
  finish: "Los geht's!",
  mobileOpenTitle: 'Planetenpanel öffnen',
  mobileOpenBody:
    'Tippe auf diese Schaltfläche, um die Planetenverwaltung zu öffnen und das Tutorial fortzusetzen.',
  steps: {
    economy: {
      title: 'Kasse & Einkommen',
      body: 'Untätige Bürger bringen Münzen (+0,06/s), aktive Arbeiter kosten Lohn (-0,06/s). Bei 0 Münzen streiken deine Gebäude.',
    },
    nRatio: {
      title: 'Verhältnis 1 zu N',
      body: 'Stelle ein, wie viele Schiffe direkt in den Orbit fliegen (1 von N). Der Rest wird im Hangar repariert und verbessert.',
      actionHint: 'Ändere N oder klicke Weiter.',
    },
    factory: {
      title: 'Fabrik bauen',
      body: 'Eine Fabrik (400 M., 100 Arb.) verdoppelt Schiffe (1 → 16) und baut später Zerstörer bis hin zum Todesstern.',
      actionHint: 'Klicke + Fabrik zum Testen.',
    },
    hangar: {
      title: 'Hangar bauen',
      body: 'Ein Hangar (250 M., 50 Arb.) fasst bis zu 100 Schiffe, repariert sie und verbessert ihre Werte alle 4 s.',
      actionHint: 'Klicke + Hangar zum Testen.',
    },
    missiles: {
      title: 'Taktische Raketen',
      body: 'Raketenfabriken (200 M.) entwickeln MB → MA → SM → MN → MH. Baue einen Werfer (100 M.), um sie manuell abzufeuern.',
      actionHint: 'Klicke + Rak.-Fab. zum Testen.',
    },
    defense: {
      title: 'Kanonen & Schild',
      body: 'Jeder Planet startet mit 1 Kanone. Weitere Kanonen (500 M.) schützen den Orbit, der Schild (1000 M.) blockiert Eroberungen.',
    },
    cameraTools: {
      title: 'Auswählen & angreifen',
      body: 'Ziehe im Auswahlmodus (V) einen Rahmen über deine Schiffe und klicke einen feindlichen Planeten zum Angriff an. Kamera (M) oder Rechtsklick-Ziehen bewegt die Ansicht.',
    },
    startPlay: {
      title: 'Schlacht starten',
      body: 'Das Spiel ist für das Tutorial pausiert. Klicke oben auf Play/Pause, um die Schlacht zu beginnen!',
      actionHint: 'Klicke Play oder "Los geht\'s!".',
    },
  },
};

export function getTutorialStrings(lang: Language): TutorialStrings {
  if (lang === 'en') return EN_TUTORIAL;
  if (lang === 'de') return DE_TUTORIAL;
  return FR_TUTORIAL;
}
