import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BoxSelect,
  Hand,
  HelpCircle,
  Maximize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioFX } from './game/AudioFX';
import { DEFAULT_ASTEROID_COUNT } from './game/constants';
import { GameController } from './game/GameController';
import { GameConfig, HudSnapshot, Language } from './game/types';
import { getStoredLanguage, getTranslations, LANGUAGE_LABELS } from './i18n';
import { useDevicePlatform } from './hooks/useDevicePlatform';
import { TitleOverlay } from './components/TitleOverlay';
import { PlanetInspector } from './components/PlanetInspector';
import { HelpModal } from './components/HelpModal';

function formatDuration(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const LANGUAGES: Language[] = ['fr', 'de', 'en'];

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
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(() =>
    audioFX.isMusicEnabled()
  );
  const [showHelp, setShowHelp] = useState(false);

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

  const handleChangeConfig = useCallback((next: GameConfig) => {
    setConfig(next);
    controllerRef.current?.returnToTitle(next);
  }, []);

  const handleChangeLanguage = useCallback((lang: Language) => {
    setLanguage(lang);
    controllerRef.current?.setLanguage(lang);
  }, []);

  const handleCycleLanguage = useCallback(() => {
    const idx = LANGUAGES.indexOf(activeLanguage);
    const next = LANGUAGES[(idx + 1) % LANGUAGES.length];
    handleChangeLanguage(next);
  }, [activeLanguage, handleChangeLanguage]);

  const handleStart = useCallback(() => {
    controllerRef.current?.startNewGame(config);
  }, [config]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioFX.setMuted(next);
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
          onChangeLanguage={handleChangeLanguage}
          onChangeConfig={handleChangeConfig}
          onStart={handleStart}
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
                <div className="pointer-events-auto flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#0B1120]/95 border border-slate-700/60 text-[11px] min-w-0">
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
                    onClick={() => controllerRef.current?.togglePause()}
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
                  <button
                    type="button"
                    onClick={handleToggleMusic}
                    className="p-1 rounded-md text-slate-300 cursor-pointer"
                    aria-label={musicEnabled ? tr.musicOff : tr.musicOn}
                  >
                    <Music
                      className={`w-3.5 h-3.5 ${
                        musicEnabled && !muted
                          ? 'text-sky-400'
                          : 'text-slate-500'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    className="p-1 rounded-md text-slate-300 cursor-pointer"
                    aria-label={muted ? tr.muteOn : tr.muteOff}
                  >
                    {muted ? (
                      <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCycleLanguage}
                    className="px-1.5 py-1 rounded-md text-[10px] font-semibold text-slate-200 bg-slate-800/80 cursor-pointer"
                    aria-label="Language"
                  >
                    {LANGUAGE_LABELS[activeLanguage]}
                  </button>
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
                    onClick={() => controllerRef.current?.returnToTitle(config)}
                    className="p-1 rounded-md text-slate-300 cursor-pointer"
                    aria-label={tr.menuTitle}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Mobile Top Row 2: Touch Tool Mode Toggle */}
              <div className="flex items-center justify-between gap-2 w-full">
                <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-lg bg-[#0B1120]/95 border border-slate-700/60">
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
              <div className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 rounded-xl bg-[#0B1120]/95 border border-slate-700/60 text-xs">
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
              <div className="pointer-events-auto flex items-center gap-1 p-1 rounded-xl bg-[#0B1120]/95 border border-slate-700/60">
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
                  onClick={() => controllerRef.current?.togglePause()}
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

                <button
                  type="button"
                  onClick={handleToggleMusic}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  title={musicEnabled ? tr.musicOff : tr.musicOn}
                  aria-label={musicEnabled ? tr.musicOff : tr.musicOn}
                >
                  <Music
                    className={`w-4 h-4 ${
                      musicEnabled && !muted
                        ? 'text-sky-400'
                        : 'text-slate-500'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  title={muted ? tr.muteOn : tr.muteOff}
                  aria-label={muted ? tr.muteOn : tr.muteOff}
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>

                <div className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded-lg bg-slate-900/90 border border-slate-700/60">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleChangeLanguage(lang)}
                      className={`px-1.5 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                        activeLanguage === lang
                          ? 'bg-sky-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {LANGUAGE_LABELS[lang]}
                    </button>
                  ))}
                </div>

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
                onSetN={(id, n) => controllerRef.current?.setNRatio(id, n)}
                onBuyFactory={(id) =>
                  controllerRef.current?.buyBuilding(id, 'FACTORY')
                }
                onBuyHangar={(id) =>
                  controllerRef.current?.buyBuilding(id, 'HANGAR')
                }
                onBuyCannon={(id) =>
                  controllerRef.current?.buyBuilding(id, 'CANNON')
                }
                onBuyMissileFactory={(id) =>
                  controllerRef.current?.buyBuilding(id, 'MISSILE_FACTORY')
                }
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

      {/* Pause Modal */}
      {hud?.mode === 'PAUSED' && (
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
                onClick={() => controllerRef.current?.togglePause()}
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
                onClick={() => controllerRef.current?.returnToTitle(config)}
                className="w-full py-2.5 rounded-lg text-slate-400 hover:text-white text-sm cursor-pointer"
              >
                {tr.mainMenu}
              </button>
            </div>
          </div>
        </div>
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
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleStart}
                className="flex-1 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                {tr.playAgain}
              </button>
              <button
                type="button"
                onClick={() => controllerRef.current?.returnToTitle(config)}
                className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm cursor-pointer whitespace-nowrap"
              >
                {tr.menuTitle}
              </button>
            </div>
          </div>
        </div>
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
