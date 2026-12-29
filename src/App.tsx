import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  BoxSelect,
  Hand,
  HelpCircle,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { auth } from './firebase';
import { audioFX } from './game/AudioFX';
import { DEFAULT_ASTEROID_COUNT } from './game/constants';
import { GameController } from './game/GameController';
import { GameConfig, HudSnapshot, Language } from './game/types';
import { getStoredLanguage, getTranslations } from './i18n';
import { useDevicePlatform } from './hooks/useDevicePlatform';
import { TitleOverlay } from './components/TitleOverlay';
import { PlanetInspector } from './components/PlanetInspector';
import { HelpModal } from './components/HelpModal';
import { SettingsMenu } from './components/SettingsMenu';
import { TutorialOverlay } from './components/TutorialOverlay';
import { AuthModal } from './components/AuthModal';
import { HighscoresModal } from './components/HighscoresModal';
import {
  fetchUserProfile,
  logoutUser,
  submitHighscore,
  UserProfile,
} from './services/authScores';
import {
  loadTutorialProgress,
  markTutorialDone,
  resetTutorialProgress,
  saveTutorialStep,
  TUTORIAL_STEPS,
} from './game/tutorial';

function formatDuration(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<GameController | null>(null);
  const { isMobile } = useDevicePlatform();

  const [config, setConfig] = useState<GameConfig>({
    planetCount: 5,
    difficulty: 'tactique',
    asteroidCount: DEFAULT_ASTEROID_COUNT,
  });
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [language, setLanguage] = useState<Language>(() => getStoredLanguage());
  const [sfxEnabled, setSfxEnabled] = useState(() => audioFX.isSfxEnabled());
  const [musicEnabled, setMusicEnabled] = useState(() =>
    audioFX.isMusicEnabled()
  );
  const [showHelp, setShowHelp] = useState(false);
  const [showHighscores, setShowHighscores] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [scoreSaveStatus, setScoreSaveStatus] = useState<
    'idle' | 'saving' | 'saved' | 'error'
  >('idle');
  const scoreSubmittedRef = useRef(false);
  const [tutorialProgress, setTutorialProgress] = useState(() =>
    loadTutorialProgress()
  );
  const [tutorialActive, setTutorialActive] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(() =>
    loadTutorialProgress().step
  );

  const activeLanguage = hud?.language ?? language;
  const tr = getTranslations(activeLanguage);

  useEffect(() => {
    if (!containerRef.current) return;
    const controller = new GameController(containerRef.current, (snapshot) => {
      setHud(snapshot);
    });
    controllerRef.current = controller;

    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUserProfile(null);
        setAuthReady(true);
        return;
      }
      try {
        const profile = await fetchUserProfile(fbUser.uid);
        if (profile) {
          setUserProfile(profile);
        } else {
          const fallbackName = (fbUser.email ?? 'player').split('@')[0];
          setUserProfile({
            uid: fbUser.uid,
            username: fallbackName,
            usernameLower: fallbackName.toLowerCase(),
          });
        }
      } catch {
        const fallbackName = (fbUser.email ?? 'player').split('@')[0];
        setUserProfile({
          uid: fbUser.uid,
          username: fallbackName,
          usernameLower: fallbackName.toLowerCase(),
        });
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  // Automatically record victory once per match
  useEffect(() => {
    if (!hud) return;
    if (hud.mode !== 'VICTORY') {
      if (hud.mode === 'PLAYING' || hud.mode === 'TITLE_MENU') {
        scoreSubmittedRef.current = false;
        setScoreSaveStatus('idle');
      }
      return;
    }
    if (!userProfile || scoreSubmittedRef.current) return;
    scoreSubmittedRef.current = true;
    setScoreSaveStatus('saving');
    submitHighscore({
      username: userProfile.username,
      durationSeconds: hud.stats.elapsedSeconds,
      difficulty: hud.stats.difficulty,
      startingPlanet: hud.stats.startingPlanetName,
      planetCount: hud.stats.planetCount,
      asteroidCount: hud.stats.asteroidCount,
      planetsCaptured: hud.stats.planetsCaptured,
      shipsDestroyed: hud.stats.shipsDestroyed,
    })
      .then((id) => {
        setScoreSaveStatus(id ? 'saved' : 'error');
      })
      .catch(() => {
        setScoreSaveStatus('error');
      });
  }, [hud, userProfile]);

  const handleChangeConfig = useCallback((next: GameConfig) => {
    setConfig(next);
    controllerRef.current?.returnToTitle(next);
  }, []);

  const handleChangeLanguage = useCallback((lang: Language) => {
    setLanguage(lang);
    controllerRef.current?.setLanguage(lang);
  }, []);

  const handleStart = useCallback(() => {
    if (!userProfile) return;
    scoreSubmittedRef.current = false;
    setScoreSaveStatus('idle');
    const prog = loadTutorialProgress();
    setTutorialProgress(prog);
    if (!prog.done) {
      setTutorialStep(prog.step);
      setTutorialActive(true);
      controllerRef.current?.startNewGame(config, true);
    } else {
      setTutorialActive(false);
      controllerRef.current?.startNewGame(config, false);
    }
  }, [config, userProfile]);

  const handleLogout = useCallback(async () => {
    await logoutUser();
    setUserProfile(null);
    setShowHighscores(false);
    setTutorialActive(false);
    controllerRef.current?.returnToTitle(config);
  }, [config]);

  const handleStartTutorial = useCallback(() => {
    const prog = loadTutorialProgress();
    if (!prog.done && prog.step > 0) {
      // Resume saved tutorial step
      setTutorialProgress(prog);
      setTutorialStep(prog.step);
    } else {
      // Start or restart from step 0
      resetTutorialProgress();
      const fresh = { done: false, step: 0 };
      setTutorialProgress(fresh);
      setTutorialStep(0);
    }
    setTutorialActive(true);
    controllerRef.current?.startNewGame(config, true);
  }, [config]);

  const handleAdvanceTutorial = useCallback(
    (nextStep?: number) => {
      const target =
        typeof nextStep === 'number' ? nextStep : tutorialStep + 1;
      if (target >= TUTORIAL_STEPS.length) {
        markTutorialDone();
        setTutorialProgress({ done: true, step: 0 });
        setTutorialActive(false);
        setTutorialStep(0);
        controllerRef.current?.setPaused(false);
        return;
      }
      const clamped = Math.max(0, target);
      saveTutorialStep(clamped);
      setTutorialProgress({ done: false, step: clamped });
      setTutorialStep(clamped);
    },
    [tutorialStep]
  );

  const handleSkipOrFinishTutorial = useCallback(() => {
    markTutorialDone();
    setTutorialProgress({ done: true, step: 0 });
    setTutorialActive(false);
    setTutorialStep(0);
    controllerRef.current?.setPaused(false);
  }, []);

  const handleReturnToTitle = useCallback(() => {
    if (tutorialActive) {
      saveTutorialStep(tutorialStep);
      setTutorialProgress({ done: false, step: tutorialStep });
      setTutorialActive(false);
    }
    controllerRef.current?.returnToTitle(config);
  }, [config, tutorialActive, tutorialStep]);

  const handleTogglePause = useCallback(() => {
    if (tutorialActive) {
      const stepId = TUTORIAL_STEPS[tutorialStep]?.id;
      if (stepId === 'startPlay') {
        handleSkipOrFinishTutorial();
        return;
      }
      // Keep tutorial paused if toggled mid-tutorial, or allow resuming
      controllerRef.current?.togglePause();
      return;
    }
    controllerRef.current?.togglePause();
  }, [tutorialActive, tutorialStep, handleSkipOrFinishTutorial]);

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      audioFX.setSfxEnabled(next);
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      audioFX.setMusicEnabled(next);
      return next;
    });
  }, []);

  const selectedPlanet =
    hud?.planets.find((p) => p.id === hud.selectedPlanetId) ??
    hud?.planets.find((p) => p.isPlayer) ??
    hud?.planets[0] ??
    null;

  const cyclePlanet = useCallback(
    (delta: number) => {
      if (!hud || hud.planets.length === 0) return;
      const curIdx = hud.planets.findIndex((p) => p.id === selectedPlanet?.id);
      const nextIdx =
        (Math.max(0, curIdx) + delta + hud.planets.length) %
        hud.planets.length;
      const nextPlanet = hud.planets[nextIdx];
      if (nextPlanet) {
        controllerRef.current?.selectAndFocusPlanet(nextPlanet.id);
      }
    },
    [hud, selectedPlanet]
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050814]">
      {/* Isolated Phaser Canvas Mount */}
      <div ref={containerRef} className="phaser-touch-canvas w-full h-full" />

      {/* Title Screen Overlay */}
      {(!hud || hud.mode === 'TITLE_MENU') && (
        <TitleOverlay
          config={config}
          isMobile={isMobile}
          language={activeLanguage}
          musicEnabled={musicEnabled}
          sfxEnabled={sfxEnabled}
          tutorialHasProgress={
            !tutorialProgress.done && tutorialProgress.step > 0
          }
          tutorialDone={tutorialProgress.done}
          username={userProfile?.username ?? null}
          shortcutsDisabled={!authReady || !userProfile || showHighscores}
          onChangeLanguage={handleChangeLanguage}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
          onChangeConfig={handleChangeConfig}
          onStart={handleStart}
          onStartTutorial={handleStartTutorial}
          onOpenHighscores={() => setShowHighscores(true)}
          onLogout={handleLogout}
        />
      )}

      {/* Active Gameplay HUD (pointer-events-none wrapper) */}
      {hud && hud.mode !== 'TITLE_MENU' && (
        <div
          className={`pointer-events-none fixed inset-0 z-10 flex flex-col justify-between ${
            isMobile ? 'p-2' : 'p-4'
          }`}
        >
          {/* Top Bar Perimeter Clusters */}
          {isMobile ? (
            <div className="flex flex-col gap-1.5 w-full max-w-full">
              {/* Mobile Top Row 1: Compact Stats + System Actions */}
              <div className="flex items-center justify-between gap-1 w-full">
                <div
                  data-tutorial="top-treasury"
                  className="pointer-events-auto flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#0B1120]/95 border border-slate-700/60 text-[11px] min-w-0"
                >
                  <div className="flex items-baseline gap-0.5 whitespace-nowrap">
                    <span className="font-mono-tabular font-bold text-amber-300">
                      {hud.playerCoins}
                    </span>
                    <span
                      className={`font-mono-tabular text-[10px] ${
                        hud.playerIncomePerSec >= 0
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {hud.playerIncomePerSec >= 0 ? '+' : ''}
                      {hud.playerIncomePerSec.toFixed(0)}
                    </span>
                  </div>
                  <span className="text-slate-700" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-tabular text-sky-400 font-semibold whitespace-nowrap">
                    {hud.playerOwnedCount}/{hud.totalPlanets}
                  </span>
                  <span className="text-slate-700" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-tabular text-slate-200 font-semibold whitespace-nowrap">
                    {hud.playerOrbitalShips}
                  </span>
                </div>

                <div className="pointer-events-auto flex items-center gap-0.5 p-1 rounded-lg bg-[#0B1120]/95 border border-slate-700/60 shrink-0">
                  <button
                    type="button"
                    onClick={() => controllerRef.current?.toggleSpeed()}
                    className={`px-1.5 py-1 rounded-md text-[11px] font-mono-tabular font-semibold cursor-pointer ${
                      hud.speedMultiplier === 2
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-200'
                    }`}
                    aria-label={tr.speedLabel}
                  >
                    {hud.speedMultiplier}x
                  </button>
                  <button
                    type="button"
                    data-tutorial="pause-btn"
                    onClick={handleTogglePause}
                    className="p-1 rounded-md text-slate-200 cursor-pointer"
                    aria-label={hud.mode === 'PAUSED' ? tr.resume : tr.pause}
                  >
                    {hud.mode === 'PAUSED' ? (
                      <Play className="w-3.5 h-3.5 text-sky-400" />
                    ) : (
                      <Pause className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => controllerRef.current?.resetOverview()}
                    className="p-1 rounded-md text-slate-300 cursor-pointer"
                    aria-label={tr.overview}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <SettingsMenu
                    language={activeLanguage}
                    musicEnabled={musicEnabled}
                    sfxEnabled={sfxEnabled}
                    compact
                    onChangeLanguage={handleChangeLanguage}
                    onToggleMusic={handleToggleMusic}
                    onToggleSfx={handleToggleSfx}
                  />
                  <button
                    type="button"
                    onClick={() => setShowHelp(true)}
                    className="p-1 rounded-md text-slate-300 cursor-pointer"
                    aria-label={tr.helpTitle}
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleReturnToTitle}
                    className="p-1 rounded-md text-slate-300 cursor-pointer"
                    aria-label={tr.menuTitle}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Mobile Top Row 2: Touch Tool Mode Toggle */}
              <div className="flex items-center justify-between gap-2 w-full">
                <div
                  data-tutorial="drag-tools"
                  className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-lg bg-[#0B1120]/95 border border-slate-700/60"
                >
                  <button
                    type="button"
                    onClick={() =>
                      controllerRef.current?.setDragToolMode('SELECT')
                    }
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                      hud.dragToolMode === 'SELECT'
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'text-slate-300'
                    }`}
                  >
                    <BoxSelect className="w-3 h-3" />
                    <span>{tr.selectionShort}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => controllerRef.current?.setDragToolMode('PAN')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                      hud.dragToolMode === 'PAN'
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'text-slate-300'
                    }`}
                  >
                    <Hand className="w-3 h-3" />
                    <span>{tr.cameraMobileLabel}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {hud.playerOwnedCount === hud.totalPlanets &&
                    hud.enemySpaceShips > 0 && (
                      <span className="px-2 py-1 rounded-md bg-rose-950/90 border border-rose-500/40 text-[11px] text-rose-300 font-semibold whitespace-nowrap">
                        {tr.remainingEnemiesMobile(hud.enemySpaceShips)}
                      </span>
                    )}
                  {hud.playerAnyStrike && (
                    <span className="px-2 py-1 rounded-md bg-amber-950/90 border border-amber-500/40 text-[11px] text-amber-300 font-semibold whitespace-nowrap">
                      {tr.strikeShort}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Desktop Top Bar (3-zone layout) */
            <div className="flex items-start justify-between gap-4">
              {/* Top-Left Empire Treasury & Status */}
              <div
                data-tutorial="top-treasury"
                className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 rounded-xl bg-[#0B1120]/95 border border-slate-700/60 text-xs"
              >
                <div className="flex items-baseline gap-1.5">
                  <span className="text-slate-400">{tr.treasury}</span>
                  <span className="font-mono-tabular text-sm font-bold text-amber-300">
                    {hud.playerCoins}
                  </span>
                  <span
                    className={`font-mono-tabular text-[11px] ${
                      hud.playerIncomePerSec >= 0
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {hud.playerIncomePerSec >= 0 ? '+' : ''}
                    {hud.playerIncomePerSec.toFixed(1)}/s
                  </span>
                </div>

                <span className="text-slate-700" aria-hidden="true">
                  ·
                </span>

                <div className="flex items-baseline gap-1.5">
                  <span className="text-slate-400">{tr.planets}</span>
                  <span className="font-mono-tabular text-sm font-semibold text-sky-400">
                    {hud.playerOwnedCount}/{hud.totalPlanets}
                  </span>
                </div>

                <span className="text-slate-700" aria-hidden="true">
                  ·
                </span>

                <div className="flex items-baseline gap-1.5">
                  <span className="text-slate-400">{tr.orbitalFleet}</span>
                  <span className="font-mono-tabular text-sm font-semibold text-slate-100">
                    {hud.playerOrbitalShips}
                  </span>
                </div>

                {hud.playerOwnedCount === hud.totalPlanets &&
                  hud.enemySpaceShips > 0 && (
                    <>
                      <span className="text-slate-700" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-rose-400 font-semibold">
                        {tr.remainingEnemiesDesktop(hud.enemySpaceShips)}
                      </span>
                    </>
                  )}

                {hud.playerAnyStrike && (
                  <>
                    <span className="text-slate-700" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-amber-400 font-semibold">
                      {tr.strikeOngoing}
                    </span>
                  </>
                )}
              </div>

              {/* Top-Center Drag Tool Mode Toggle */}
              <div
                data-tutorial="drag-tools"
                className="pointer-events-auto flex items-center gap-1 p-1 rounded-xl bg-[#0B1120]/95 border border-slate-700/60"
              >
                <button
                  type="button"
                  onClick={() =>
                    controllerRef.current?.setDragToolMode('SELECT')
                  }
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    hud.dragToolMode === 'SELECT'
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <BoxSelect className="w-3.5 h-3.5" />
                  <span>{tr.selectionKey}</span>
                </button>
                <button
                  type="button"
                  onClick={() => controllerRef.current?.setDragToolMode('PAN')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    hud.dragToolMode === 'PAN'
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>{tr.cameraKey}</span>
                </button>
              </div>

              {/* Top-Right System Controls */}
              <div className="pointer-events-auto flex items-center gap-1.5 p-1.5 rounded-xl bg-[#0B1120]/95 border border-slate-700/60">
                <button
                  type="button"
                  onClick={() => controllerRef.current?.toggleSpeed()}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    hud.speedMultiplier === 2
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-200 hover:bg-slate-800'
                  }`}
                  title={tr.speedLabel}
                >
                  {hud.speedMultiplier}x
                </button>

                <button
                  type="button"
                  data-tutorial="pause-btn"
                  onClick={handleTogglePause}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {hud.mode === 'PAUSED' ? (
                    <>
                      <Play className="w-3.5 h-3.5 text-sky-400" />
                      <span>{tr.resume}</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>{tr.pause}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => controllerRef.current?.resetOverview()}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  title={tr.overview}
                  aria-label={tr.overview}
                >
                  <Maximize2 className="w-4 h-4" />
                </button>

                <SettingsMenu
                  language={activeLanguage}
                  musicEnabled={musicEnabled}
                  sfxEnabled={sfxEnabled}
                  onChangeLanguage={handleChangeLanguage}
                  onToggleMusic={handleToggleMusic}
                  onToggleSfx={handleToggleSfx}
                />

                <button
                  type="button"
                  onClick={() => setShowHelp(true)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  title={tr.helpTitle}
                  aria-label={tr.helpTitle}
                >
                  <HelpCircle className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => controllerRef.current?.returnToTitle(config)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  title={tr.menuTitle}
                  aria-label={tr.menuTitle}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Transient Toast Message */}
          {hud.toastMessage && (
            <div className="mx-auto mt-1.5 px-3 py-1 rounded-lg bg-[#0F172A]/95 border border-sky-500/40 text-[11px] sm:text-xs font-medium text-sky-200 max-w-full truncate">
              {hud.toastMessage}
            </div>
          )}

          {/* Bottom Perimeter Clusters */}
          <div
            className={`mt-auto flex ${
              isMobile
                ? 'flex-col items-stretch gap-1.5'
                : 'items-end justify-between gap-4'
            }`}
          >
            {/* Bottom-Left Compact Planet Roster (Desktop only) */}
            {!isMobile && (
              <div className="pointer-events-auto flex flex-col gap-1 p-2 rounded-xl bg-[#0B1120]/95 border border-slate-700/60 w-60">
                <div className="px-2 py-0.5 text-[11px] font-medium text-slate-400 flex justify-between">
                  <span>{tr.planetsHeader(hud.planets.length)}</span>
                  <span>{tr.orbitHeader}</span>
                </div>
                {hud.planets.map((p, idx) => {
                  const isSel = selectedPlanet?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        controllerRef.current?.selectAndFocusPlanet(p.id)
                      }
                      className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2 h-2 rounded-sm shrink-0"
                          style={{ backgroundColor: p.ownerColorCss }}
                        />
                        <span className="font-mono-tabular text-[11px] text-slate-500">
                          {idx + 1}
                        </span>
                        <span className="truncate font-medium">{p.name}</span>
                        {p.underAttack && (
                          <span className="text-[10px] text-rose-400 font-semibold">
                            !
                          </span>
                        )}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-slate-300 shrink-0">
                        {p.orbitalUsed}/{p.orbitalCapacity}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Selection Callout */}
            {hud.selection.count > 0 && (
              <div
                className={`pointer-events-auto mx-auto flex items-center justify-between gap-3 rounded-xl bg-[#0B1120]/95 border border-sky-500/50 ${
                  isMobile
                    ? 'w-full px-3 py-1.5 text-[11px]'
                    : 'px-4 py-2.5 text-xs gap-4'
                }`}
              >
                <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-white font-mono-tabular">
                    {tr.shipsSelected(hud.selection.count)}
                  </span>
                  {hud.selection.destroyerCount > 0 && (
                    <span className="text-amber-300 font-mono-tabular">
                      ({hud.selection.destroyerCount} D)
                    </span>
                  )}
                  <span className="text-sky-300">
                    {isMobile
                      ? tr.tapTargetHint
                      : tr.clickTargetHint(hud.selection.avgAttackPct)}
                  </span>
                  {hud.selection.deathStarIds.length > 0 && (
                    <>
                      {hud.selection.deathStarReady ? (
                        <span className="text-rose-400 font-semibold">
                          {tr.deathStarReady}
                        </span>
                      ) : hud.selection.deathStarCharging ? (
                        <span className="text-amber-300 font-mono-tabular font-semibold">
                          {tr.deathStarCharging(
                            hud.selection.deathStarRemainingSec
                          )}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            hud.selection.deathStarIds.forEach((id) =>
                              controllerRef.current?.triggerDeathStarCharge(id)
                            )
                          }
                          className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-semibold cursor-pointer"
                        >
                          {tr.chargeDeathStarBtn}
                        </button>
                      )}
                      {hud.selection.deathStarHangarCount > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            hud.selection.deathStarIds.forEach((id) =>
                              controllerRef.current?.deployDeathStarHangar(id)
                            )
                          }
                          className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-sky-300 font-semibold cursor-pointer"
                        >
                          {tr.deployDeathStarHangarBtn(
                            hud.selection.deathStarHangarCount
                          )}
                        </button>
                      )}
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => controllerRef.current?.clearShipSelection()}
                  className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium cursor-pointer whitespace-nowrap shrink-0"
                >
                  {tr.cancel}
                </button>
              </div>
            )}

            {/* Selected Planet Inspector & Shop */}
            {selectedPlanet && (
              <PlanetInspector
                planet={selectedPlanet}
                playerCoins={hud.playerCoins}
                isMobile={isMobile}
                language={activeLanguage}
                onPrevPlanet={() => cyclePlanet(-1)}
                onNextPlanet={() => cyclePlanet(1)}
                onSetN={(id, n) => {
                  controllerRef.current?.setNRatio(id, n);
                  if (
                    tutorialActive &&
                    TUTORIAL_STEPS[tutorialStep]?.id === 'nRatio'
                  ) {
                    handleAdvanceTutorial();
                  }
                }}
                onBuyFactory={(id) => {
                  const res = controllerRef.current?.buyBuilding(id, 'FACTORY');
                  if (
                    res?.ok &&
                    tutorialActive &&
                    TUTORIAL_STEPS[tutorialStep]?.id === 'factory'
                  ) {
                    handleAdvanceTutorial();
                  }
                }}
                onBuyHangar={(id) => {
                  const res = controllerRef.current?.buyBuilding(id, 'HANGAR');
                  if (
                    res?.ok &&
                    tutorialActive &&
                    TUTORIAL_STEPS[tutorialStep]?.id === 'hangar'
                  ) {
                    handleAdvanceTutorial();
                  }
                }}
                onBuyCannon={(id) =>
                  controllerRef.current?.buyBuilding(id, 'CANNON')
                }
                onBuyMissileFactory={(id) => {
                  const res = controllerRef.current?.buyBuilding(
                    id,
                    'MISSILE_FACTORY'
                  );
                  if (
                    res?.ok &&
                    tutorialActive &&
                    TUTORIAL_STEPS[tutorialStep]?.id === 'missiles'
                  ) {
                    handleAdvanceTutorial();
                  }
                }}
                onBuyMissileLauncher={(id) =>
                  controllerRef.current?.buyBuilding(id, 'MISSILE_LAUNCHER')
                }
                onSellFactory={(id) =>
                  controllerRef.current?.sellBuilding(id, 'FACTORY')
                }
                onSellHangar={(id) =>
                  controllerRef.current?.sellBuilding(id, 'HANGAR')
                }
                onSellCannon={(id) =>
                  controllerRef.current?.sellBuilding(id, 'CANNON')
                }
                onSellMissileFactory={(id) =>
                  controllerRef.current?.sellBuilding(id, 'MISSILE_FACTORY')
                }
                onSellMissileLauncher={(id) =>
                  controllerRef.current?.sellBuilding(id, 'MISSILE_LAUNCHER')
                }
                onLaunchMissiles={(id) =>
                  controllerRef.current?.launchAllMissiles(id)
                }
                onBuyShield={(id) =>
                  controllerRef.current?.buyPlanetShield(id)
                }
                onDeployAllHangars={(id) =>
                  controllerRef.current?.deployAllHangars(id)
                }
                onFocusPlanet={(id) =>
                  controllerRef.current?.selectAndFocusPlanet(id)
                }
              />
            )}
          </div>
        </div>
      )}

      {/* Pause Modal (suppressed while tutorial overlay is active) */}
      {hud?.mode === 'PAUSED' && !tutorialActive && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#050814]/75 p-4">
          <div className="w-full max-w-sm rounded-xl bg-[#0F172A] border border-slate-700/70 p-6 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">
              {tr.pausedTitle}
            </h2>
            <p className="text-xs text-slate-400">
              {tr.pausedMeta(
                formatDuration(hud.stats.elapsedSeconds),
                hud.playerOwnedCount,
                hud.totalPlanets
              )}
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={handleTogglePause}
                className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm cursor-pointer"
              >
                {tr.resume}
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm cursor-pointer"
              >
                {tr.restart}
              </button>
              <button
                type="button"
                onClick={handleReturnToTitle}
                className="w-full py-2.5 rounded-lg text-slate-400 hover:text-white text-sm cursor-pointer"
              >
                {tr.mainMenu}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Tutorial Overlay */}
      {tutorialActive && hud && hud.mode !== 'TITLE_MENU' && (
        <TutorialOverlay
          stepIndex={tutorialStep}
          language={activeLanguage}
          isMobile={isMobile}
          onPrev={() => handleAdvanceTutorial(Math.max(0, tutorialStep - 1))}
          onNext={() => handleAdvanceTutorial(tutorialStep + 1)}
          onSkip={handleSkipOrFinishTutorial}
          onFinish={handleSkipOrFinishTutorial}
        />
      )}

      {/* Victory / Game Over Modal */}
      {(hud?.mode === 'VICTORY' || hud?.mode === 'GAME_OVER') && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#050814]/82 p-4">
          <div className="w-full max-w-md rounded-xl bg-[#0F172A] border border-slate-700/70 p-6 sm:p-7 space-y-5">
            <div>
              <p
                className={`text-xs font-semibold ${
                  hud.mode === 'VICTORY' ? 'text-sky-400' : 'text-rose-400'
                }`}
              >
                {hud.mode === 'VICTORY' ? tr.victoryTag : tr.defeatTag}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                {hud.mode === 'VICTORY' ? tr.victoryTitle : tr.defeatTitle}
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                {hud.mode === 'VICTORY' ? tr.victoryBody : tr.defeatBody}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 py-4 border-y border-slate-800 text-xs">
              <div>
                <div className="text-slate-400">{tr.campaignDuration}</div>
                <div className="font-mono-tabular text-base font-semibold text-white">
                  {formatDuration(hud.stats.elapsedSeconds)}
                </div>
              </div>
              <div>
                <div className="text-slate-400">{tr.planetsCaptured}</div>
                <div className="font-mono-tabular text-base font-semibold text-sky-400">
                  {hud.stats.planetsCaptured}
                </div>
              </div>
              <div>
                <div className="text-slate-400">{tr.shipsDestroyed}</div>
                <div className="font-mono-tabular text-base font-semibold text-white">
                  {hud.stats.shipsDestroyed}
                </div>
              </div>
              <div>
                <div className="text-slate-400">{tr.bountiesLabel}</div>
                <div className="font-mono-tabular text-base font-semibold text-amber-300">
                  {tr.bountiesEarned(hud.stats.coinsEarned)}
                </div>
              </div>
              {hud.mode === 'VICTORY' && (
                <div className="col-span-2 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-300">
                  <span>
                    {hud.stats.startingPlanetName} · {hud.stats.planetCount}P ·{' '}
                    {tr.difficultyLabels[hud.stats.difficulty]}
                  </span>
                  {scoreSaveStatus === 'saved' && (
                    <span className="text-emerald-400 font-semibold">
                      {activeLanguage === 'en'
                        ? 'Score saved!'
                        : activeLanguage === 'de'
                        ? 'Score gespeichert!'
                        : 'Score enregistré !'}
                    </span>
                  )}
                  {scoreSaveStatus === 'saving' && (
                    <span className="text-sky-300">
                      {activeLanguage === 'en'
                        ? 'Saving...'
                        : activeLanguage === 'de'
                        ? 'Speichere...'
                        : 'Enregistrement...'}
                    </span>
                  )}
                  {scoreSaveStatus === 'error' && (
                    <span className="text-rose-400 font-semibold">
                      {activeLanguage === 'en'
                        ? 'Failed to save score'
                        : activeLanguage === 'de'
                        ? 'Score konnte nicht gespeichert werden'
                        : "Échec de l'enregistrement du score"}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleStart}
                className="flex-1 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                {tr.playAgain}
              </button>
              <button
                type="button"
                onClick={() => setShowHighscores(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-300 font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                <Trophy className="w-4 h-4 shrink-0" />
                <span>
                  {activeLanguage === 'de' ? 'Bestenliste' : 'Highscores'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleReturnToTitle}
                className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm cursor-pointer whitespace-nowrap"
              >
                {tr.menuTitle}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auth Gate (required to access the game & highscores) */}
      {authReady && !userProfile && (
        <AuthModal
          language={activeLanguage}
          onSuccess={(profile) => setUserProfile(profile)}
        />
      )}

      {/* Highscores Modal */}
      {showHighscores && (
        <HighscoresModal
          language={activeLanguage}
          currentUid={userProfile?.uid ?? null}
          onClose={() => setShowHighscores(false)}
        />
      )}

      {/* Help Modal */}
      {showHelp && (
        <HelpModal
          isMobile={isMobile}
          language={activeLanguage}
          onClose={() => setShowHelp(false)}
        />
      )}
    </div>
  );
}
