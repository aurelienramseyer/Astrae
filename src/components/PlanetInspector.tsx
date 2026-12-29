import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import {
  CANNON_COST,
  CANNON_WORKERS,
  FACTORY_COST,
  FACTORY_WORKERS,
  HANGAR_COST,
  HANGAR_WORKERS,
  MAX_N_RATIO,
  MIN_N_RATIO,
  MISSILE_FACTORY_COST,
  MISSILE_FACTORY_WORKERS,
  MISSILE_LAUNCHER_COST,
  MISSILE_LAUNCHER_WORKERS,
  PLANET_SHIELD_COST,
} from '../game/constants';
import { Language, PlanetHudSummary } from '../game/types';
import { getTranslations } from '../i18n';

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 100_000) return `${Math.floor(n / 1_000)}k`;
  return `${Math.floor(n)}`;
}

interface PlanetInspectorProps {
  planet: PlanetHudSummary;
  playerCoins: number;
  isMobile: boolean;
  language: Language;
  onPrevPlanet?: () => void;
  onNextPlanet?: () => void;
  onSetN: (planetId: string, n: number) => void;
  onBuyFactory: (planetId: string) => void;
  onBuyHangar: (planetId: string) => void;
  onBuyCannon: (planetId: string) => void;
  onBuyMissileFactory: (planetId: string) => void;
  onBuyMissileLauncher: (planetId: string) => void;
  onSellFactory: (planetId: string) => void;
  onSellHangar: (planetId: string) => void;
  onSellCannon: (planetId: string) => void;
  onSellMissileFactory: (planetId: string) => void;
  onSellMissileLauncher: (planetId: string) => void;
  onLaunchMissiles: (planetId: string) => void;
  onBuyShield: (planetId: string) => void;
  onDeployAllHangars: (planetId: string) => void;
  onFocusPlanet: (planetId: string) => void;
}

export const PlanetInspector: React.FC<PlanetInspectorProps> = ({
  planet,
  playerCoins,
  isMobile,
  language,
  onPrevPlanet,
  onNextPlanet,
  onSetN,
  onBuyFactory,
  onBuyHangar,
  onBuyCannon,
  onBuyMissileFactory,
  onBuyMissileLauncher,
  onSellFactory,
  onSellHangar,
  onSellCannon,
  onSellMissileFactory,
  onSellMissileLauncher,
  onLaunchMissiles,
  onBuyShield,
  onDeployAllHangars,
  onFocusPlanet,
}) => {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const prevWasPlayerRef = useRef<{ id: string; isPlayer: boolean }>({
    id: planet.id,
    isPlayer: planet.isPlayer,
  });

  useEffect(() => {
    const prev = prevWasPlayerRef.current;
    if (prev.id === planet.id && prev.isPlayer && !planet.isPlayer) {
      setMobileExpanded(false);
    }
    prevWasPlayerRef.current = { id: planet.id, isPlayer: planet.isPlayer };
  }, [planet.id, planet.isPlayer]);

  const tr = getTranslations(language);

  const idlePop = Math.max(0, planet.population - planet.workersUsed);
  const totalBuildings =
    planet.factories.length +
    planet.hangars.length +
    planet.cannonsCount +
    planet.missileFactories.length +
    planet.missileLaunchers.length;
  const atBuildingCap = totalBuildings >= planet.maxBuildings;
  const canAffordFactory =
    !atBuildingCap &&
    playerCoins >= FACTORY_COST &&
    idlePop >= FACTORY_WORKERS;
  const canAffordHangar =
    !atBuildingCap &&
    playerCoins >= HANGAR_COST &&
    idlePop >= HANGAR_WORKERS;
  const canAffordCannon = !atBuildingCap && playerCoins >= CANNON_COST;
  const canAffordMissileFactory =
    !atBuildingCap &&
    playerCoins >= MISSILE_FACTORY_COST &&
    idlePop >= MISSILE_FACTORY_WORKERS;
  const canAffordMissileLauncher =
    !atBuildingCap &&
    playerCoins >= MISSILE_LAUNCHER_COST &&
    idlePop >= MISSILE_LAUNCHER_WORKERS;
  const canBuyShield =
    playerCoins >= PLANET_SHIELD_COST &&
    (!planet.hasShield || planet.shieldHp < planet.maxShieldHp);
  const totalLaunchableMissiles = Math.max(0, planet.totalMissilesCount);

  const totalHangarShips = planet.hangars.reduce(
    (sum, h) => sum + Math.max(0, h.count),
    0
  );

  // Compact mobile layout so the playfield stays unobstructed
  if (isMobile) {
    if (!mobileExpanded) {
      return (
        <div className="pointer-events-auto w-full rounded-xl bg-[#0B1120]/95 border border-slate-700/60 px-2.5 py-2 text-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {onPrevPlanet && (
              <button
                type="button"
                onClick={onPrevPlanet}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800/80 text-slate-300 active:bg-slate-700 shrink-0 cursor-pointer"
                aria-label={tr.prevPlanet}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onFocusPlanet(planet.id)}
              className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
            >
              <span
                className="inline-block w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: planet.ownerColorCss }}
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate flex items-center gap-1.5">
                  <span>{planet.name}</span>
                  {planet.underAttack && (
                    <span className="text-[10px] text-rose-400 font-semibold">
                      {tr.underAttack}
                    </span>
                  )}
                  {planet.isPlayer && planet.anyOnStrike && (
                    <span className="text-[10px] text-amber-400 font-semibold">
                      {tr.strikeShort}
                    </span>
                  )}
                </div>
                <div className="font-mono-tabular text-[11px] text-slate-400">
                  {tr.orbitLabel} {planet.orbitalUsed}/{planet.orbitalCapacity}
                  {planet.isPlayer ? ` · N=${planet.nRatio}` : ''}
                </div>
              </div>
            </button>
            {onNextPlanet && (
              <button
                type="button"
                onClick={onNextPlanet}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800/80 text-slate-300 active:bg-slate-700 shrink-0 cursor-pointer"
                aria-label={tr.nextPlanet}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {planet.isPlayer && totalLaunchableMissiles > 0 && (
              <button
                type="button"
                onClick={() => onLaunchMissiles(planet.id)}
                disabled={planet.anyOnStrike}
                className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 disabled:opacity-40 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
              >
                {tr.launchMissilesShort(totalLaunchableMissiles)}
              </button>
            )}
            {planet.isPlayer && totalHangarShips > 0 && (
              <button
                type="button"
                onClick={() => onDeployAllHangars(planet.id)}
                disabled={planet.anyOnStrike}
                className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 border border-sky-500/40 text-sky-300 disabled:opacity-40 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
              >
                {tr.deployBtn(totalHangarShips)}
              </button>
            )}
            <button
              type="button"
              data-tutorial="mobile-manage"
              onClick={() => setMobileExpanded(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-[11px] font-medium whitespace-nowrap cursor-pointer"
            >
              <span>{planet.isPlayer ? tr.manageBtn : tr.infoBtn}</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="pointer-events-auto w-full max-h-[42vh] overflow-y-auto rounded-xl bg-[#0B1120]/95 border border-slate-700/60 p-2.5 text-slate-100 space-y-2">
        {/* Compact Header */}
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800">
          <div className="flex items-center gap-1 min-w-0">
            {onPrevPlanet && (
              <button
                type="button"
                onClick={onPrevPlanet}
                className="w-7 h-7 flex items-center justify-center rounded-md bg-slate-800 text-slate-300 shrink-0 cursor-pointer"
                aria-label={tr.prevPlanet}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            )}
            <span
              className="inline-block w-2.5 h-2.5 rounded-sm shrink-0 ml-0.5"
              style={{ backgroundColor: planet.ownerColorCss }}
            />
            <span className="font-display text-sm font-semibold text-white truncate">
              {planet.name}
            </span>
            <span className="text-[11px] text-slate-400 truncate">
              · {planet.ownerName}
            </span>
            {onNextPlanet && (
              <button
                type="button"
                onClick={onNextPlanet}
                className="w-7 h-7 flex items-center justify-center rounded-md bg-slate-800 text-slate-300 shrink-0 cursor-pointer"
                aria-label={tr.nextPlanet}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onFocusPlanet(planet.id)}
              className="px-2 py-1 text-[11px] font-medium text-slate-300 bg-slate-800 rounded-md cursor-pointer"
            >
              {tr.centerBtn}
            </button>
            <button
              type="button"
              onClick={() => setMobileExpanded(false)}
              className="flex items-center gap-0.5 px-2 py-1 text-[11px] font-medium text-slate-300 bg-slate-800 rounded-md cursor-pointer"
              aria-label={tr.collapseBtn}
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Inline compact stats */}
        <div className="flex items-center justify-between text-[11px] text-slate-300 font-mono-tabular">
          <span>
            {tr.orbitLabel} {planet.orbitalUsed}/{planet.orbitalCapacity}
          </span>
          <span className="text-amber-300">
            {formatCount(planet.coins)} {tr.coinsLabel}
          </span>
          <span>
            {tr.workersLabel} {planet.workersUsed}/
            {formatCount(planet.population)}
          </span>
        </div>

        {!planet.isPlayer ? (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-1 border-t border-slate-800">
            <span>
              {tr.visibleFactories}: {planet.factories.length}
            </span>
            <span>
              {tr.visibleHangars}: {planet.hangars.length} ({tr.hiddenShort})
            </span>
            <span>
              {tr.visibleCannons}: {planet.cannonsCount}
            </span>
            <span>
              {tr.visibleMissileFactories}: {planet.missileFactories.length}
            </span>
            <span>
              {tr.visibleMissileLaunchers}: {planet.missileLaunchers.length} ({tr.hiddenShort})
            </span>
            <span>
              {tr.orbitalDestroyers}: {planet.orbitalDestroyerCount}
            </span>
          </div>
        ) : (
          <div className="space-y-2 pt-1 border-t border-slate-800">
            {/* Compact N Ratio */}
            <div
              data-tutorial="n-ratio"
              className="flex items-center gap-2 text-[11px]"
            >
              <span className="text-slate-300 whitespace-nowrap">
                1/{planet.nRatio}
              </span>
              <button
                type="button"
                onClick={() => onSetN(planet.id, planet.nRatio - 1)}
                disabled={planet.nRatio <= MIN_N_RATIO}
                className="w-7 h-7 flex items-center justify-center rounded bg-slate-800 disabled:opacity-40 text-xs font-semibold cursor-pointer"
                aria-label={tr.decreaseN}
              >
                -
              </button>
              <input
                type="range"
                min={MIN_N_RATIO}
                max={MAX_N_RATIO}
                value={planet.nRatio}
                onChange={(e) =>
                  onSetN(planet.id, parseInt(e.target.value, 10))
                }
                className="tactical-range flex-1"
                aria-label={tr.sendToOrbitLabel}
              />
              <button
                type="button"
                onClick={() => onSetN(planet.id, planet.nRatio + 1)}
                disabled={planet.nRatio >= MAX_N_RATIO}
                className="w-7 h-7 flex items-center justify-center rounded bg-slate-800 disabled:opacity-40 text-xs font-semibold cursor-pointer"
                aria-label={tr.increaseN}
              >
                +
              </button>
            </div>

            {/* Compact Shop: Buy & Sell & Shield */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-tutorial="buy-factory"
                onClick={() => onBuyFactory(planet.id)}
                disabled={!canAffordFactory}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-800/90 disabled:opacity-45 border border-slate-700/70 text-[11px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="font-semibold text-white">{tr.addFactory}</span>
                <span className="font-mono-tabular text-amber-300">
                  {FACTORY_COST}
                </span>
              </button>

              <button
                type="button"
                data-tutorial="buy-hangar"
                onClick={() => onBuyHangar(planet.id)}
                disabled={!canAffordHangar}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-800/90 disabled:opacity-45 border border-slate-700/70 text-[11px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="font-semibold text-white">{tr.addHangar}</span>
                <span className="font-mono-tabular text-amber-300">
                  {HANGAR_COST}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSellFactory(planet.id)}
                disabled={planet.factories.length === 0}
                className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-900/90 disabled:opacity-35 border border-slate-700/60 text-[10px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-slate-300">{tr.sellFactory}</span>
                <span className="font-mono-tabular text-emerald-400">
                  +{FACTORY_COST / 2}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSellHangar(planet.id)}
                disabled={planet.hangars.length === 0}
                className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-900/90 disabled:opacity-35 border border-slate-700/60 text-[10px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-slate-300">{tr.sellHangar}</span>
                <span className="font-mono-tabular text-emerald-400">
                  +{HANGAR_COST / 2}
                </span>
              </button>

              <button
                type="button"
                data-tutorial="buy-cannon"
                onClick={() => onBuyCannon(planet.id)}
                disabled={!canAffordCannon}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-800/90 disabled:opacity-45 border border-slate-700/70 text-[11px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="font-semibold text-white">{tr.addCannon}</span>
                <span className="font-mono-tabular text-amber-300">
                  {CANNON_COST}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSellCannon(planet.id)}
                disabled={planet.cannonsCount === 0}
                className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-900/90 disabled:opacity-35 border border-slate-700/60 text-[10px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-slate-300">{tr.sellCannon}</span>
                <span className="font-mono-tabular text-emerald-400">
                  +{CANNON_COST / 2}
                </span>
              </button>

              <button
                type="button"
                data-tutorial="buy-missile-factory"
                onClick={() => onBuyMissileFactory(planet.id)}
                disabled={!canAffordMissileFactory}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-800/90 disabled:opacity-45 border border-orange-500/35 text-[11px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="font-semibold text-orange-200">{tr.addMissileFactory}</span>
                <span className="font-mono-tabular text-amber-300">
                  {MISSILE_FACTORY_COST}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onBuyMissileLauncher(planet.id)}
                disabled={!canAffordMissileLauncher}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-800/90 disabled:opacity-45 border border-rose-500/35 text-[11px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="font-semibold text-rose-200">{tr.addMissileLauncher}</span>
                <span className="font-mono-tabular text-amber-300">
                  {MISSILE_LAUNCHER_COST}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSellMissileFactory(planet.id)}
                disabled={planet.missileFactories.length === 0}
                className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-900/90 disabled:opacity-35 border border-slate-700/60 text-[10px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-slate-300">{tr.sellMissileFactory}</span>
                <span className="font-mono-tabular text-emerald-400">
                  +{MISSILE_FACTORY_COST / 2}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSellMissileLauncher(planet.id)}
                disabled={planet.missileLaunchers.length === 0}
                className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-900/90 disabled:opacity-35 border border-slate-700/60 text-[10px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-slate-300">{tr.sellMissileLauncher}</span>
                <span className="font-mono-tabular text-emerald-400">
                  +{MISSILE_LAUNCHER_COST / 2}
                </span>
              </button>
            </div>

            {(totalLaunchableMissiles > 0 || planet.missileLaunchQueueCount > 0) && (
              <button
                type="button"
                onClick={() => onLaunchMissiles(planet.id)}
                disabled={totalLaunchableMissiles === 0}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-rose-950/80 disabled:opacity-45 border border-rose-500/50 text-[11px] font-semibold text-rose-200 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>
                  {planet.missileLaunchQueueCount > 0 && totalLaunchableMissiles === 0
                    ? tr.launchingMissiles(planet.missileLaunchQueueCount)
                    : tr.launchMissilesBtn(totalLaunchableMissiles)}
                </span>
                <span className="font-mono-tabular text-[10px] text-rose-300">
                  MB:{planet.missileCounts.MB} MA:{planet.missileCounts.MA} SM:{planet.missileCounts.SM} MN:{planet.missileCounts.MN} MH:{planet.missileCounts.MH}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onBuyShield(planet.id)}
              disabled={!canBuyShield}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-sky-950/70 disabled:opacity-45 border border-sky-500/40 text-[11px] cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="font-semibold text-sky-200">
                {planet.hasShield
                  ? tr.shieldActiveShort(planet.shieldHp, planet.maxShieldHp)
                  : tr.planetaryShield}
              </span>
              <span className="font-mono-tabular text-amber-300">
                {PLANET_SHIELD_COST}
              </span>
            </button>

            {/* Compact Buildings & Deploy */}
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-400 truncate font-mono-tabular">
                {tr.factoriesHeader(
                  planet.factories.length,
                  planet.hangars.length,
                  planet.cannonsCount,
                  planet.missileFactories.length,
                  planet.missileLaunchers.length,
                  planet.maxBuildings
                )}{' '}
                ({totalHangarShips} {tr.shipsUnit})
              </span>
              {totalHangarShips > 0 && (
                <button
                  type="button"
                  onClick={() => onDeployAllHangars(planet.id)}
                  disabled={planet.anyOnStrike}
                  className="text-sky-400 disabled:text-slate-500 font-semibold whitespace-nowrap cursor-pointer"
                >
                  {tr.deployBtn(totalHangarShips)}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Desktop layout
  return (
    <div className="pointer-events-auto w-80 max-w-[calc(100vw-2rem)] rounded-xl bg-[#0B1120]/95 border border-slate-700/60 p-4 text-slate-100">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="inline-block w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: planet.ownerColorCss }}
            />
            <h2 className="font-display text-base font-semibold text-white truncate">
              {planet.name}
            </h2>
          </div>
          <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
            <span>{planet.ownerName}</span>
            {planet.underAttack && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-rose-400 font-medium">
                  {tr.underAttack}
                </span>
              </>
            )}
            {planet.isPlayer && planet.anyOnStrike && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-400 font-medium">
                  {tr.strikeShort}
                </span>
              </>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onFocusPlanet(planet.id)}
          className="px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {tr.centerBtn}
        </button>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-3 gap-2 py-3 border-b border-slate-800 text-xs">
        <div>
          <div className="text-slate-400">{tr.orbitLabel}</div>
          <div className="font-mono-tabular text-sm font-semibold text-slate-100">
            {planet.orbitalUsed}/{planet.orbitalCapacity}
          </div>
        </div>
        <div>
          <div className="text-slate-400">{tr.coinsLabel}</div>
          <div className="font-mono-tabular text-sm font-semibold text-amber-300">
            {formatCount(planet.coins)}
          </div>
        </div>
        <div>
          <div className="text-slate-400">{tr.workersLabel}</div>
          <div
            className="font-mono-tabular text-sm font-semibold text-slate-100 truncate"
            title={`${planet.workersUsed} / ${Math.floor(planet.population)}`}
          >
            {planet.workersUsed}/{formatCount(planet.population)}
          </div>
        </div>
      </div>

      {!planet.isPlayer ? (
        <div className="pt-3 text-xs text-slate-400 space-y-1.5">
          <div className="flex justify-between">
            <span>{tr.visibleFactories}</span>
            <span className="font-mono-tabular text-slate-200">
              {planet.factories.length}
            </span>
          </div>
          <div className="flex justify-between">
            <span>{tr.visibleHangars}</span>
            <span className="font-mono-tabular text-slate-200">
              {planet.hangars.length} ({tr.hiddenRoster})
            </span>
          </div>
          <div className="flex justify-between">
            <span>{tr.visibleCannons}</span>
            <span className="font-mono-tabular text-slate-200">
              {planet.cannonsCount}
            </span>
          </div>
          <div className="flex justify-between">
            <span>{tr.visibleMissileFactories}</span>
            <span className="font-mono-tabular text-slate-200">
              {planet.missileFactories.length}
            </span>
          </div>
          <div className="flex justify-between">
            <span>{tr.visibleMissileLaunchers}</span>
            <span className="font-mono-tabular text-slate-200">
              {planet.missileLaunchers.length} ({tr.hiddenRoster})
            </span>
          </div>
          <div className="flex justify-between">
            <span>{tr.orbitalDestroyers}</span>
            <span className="font-mono-tabular text-slate-200">
              {planet.orbitalDestroyerCount}
            </span>
          </div>
        </div>
      ) : (
        <div className="pt-3 space-y-3.5">
          {/* N Ratio Control */}
          <div data-tutorial="n-ratio">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-medium">
                {tr.sendToOrbitLabel}
              </span>
              <span className="font-mono-tabular text-sky-400 font-semibold">
                N = {planet.nRatio} ({planet.shipCounter}/{planet.nRatio})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSetN(planet.id, planet.nRatio - 1)}
                disabled={planet.nRatio <= MIN_N_RATIO}
                className="w-7 h-7 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sm font-semibold cursor-pointer"
                aria-label={tr.decreaseN}
              >
                -
              </button>
              <input
                type="range"
                min={MIN_N_RATIO}
                max={MAX_N_RATIO}
                value={planet.nRatio}
                onChange={(e) =>
                  onSetN(planet.id, parseInt(e.target.value, 10))
                }
                className="tactical-range flex-1"
                aria-label={tr.sendToOrbitLabel}
              />
              <button
                type="button"
                onClick={() => onSetN(planet.id, planet.nRatio + 1)}
                disabled={planet.nRatio >= MAX_N_RATIO}
                className="w-7 h-7 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sm font-semibold cursor-pointer"
                aria-label={tr.increaseN}
              >
                +
              </button>
            </div>
          </div>

          {/* Shop */}
          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-tutorial="buy-factory"
                onClick={() => onBuyFactory(planet.id)}
                disabled={!canAffordFactory}
                title={
                  atBuildingCap
                    ? tr.toastBuildingLimitShort(planet.maxBuildings)
                    : idlePop < FACTORY_WORKERS
                    ? tr.toastInsufficientWorkforceShort
                    : `${FACTORY_COST} ${tr.coinsLabel}`
                }
                className="flex flex-col items-start px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 disabled:opacity-45 disabled:hover:bg-slate-800/90 border border-slate-700/70 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-xs font-semibold text-white whitespace-nowrap">
                  {tr.addFactory}
                </span>
                <span className="font-mono-tabular text-[11px] text-amber-300">
                  {FACTORY_COST} · {FACTORY_WORKERS} {tr.habUnit}
                </span>
              </button>

              <button
                type="button"
                data-tutorial="buy-hangar"
                onClick={() => onBuyHangar(planet.id)}
                disabled={!canAffordHangar}
                title={
                  atBuildingCap
                    ? tr.toastBuildingLimitShort(planet.maxBuildings)
                    : idlePop < HANGAR_WORKERS
                    ? tr.toastInsufficientWorkforceShort
                    : `${HANGAR_COST} ${tr.coinsLabel}`
                }
                className="flex flex-col items-start px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 disabled:opacity-45 disabled:hover:bg-slate-800/90 border border-slate-700/70 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-xs font-semibold text-white whitespace-nowrap">
                  {tr.addHangar}
                </span>
                <span className="font-mono-tabular text-[11px] text-amber-300">
                  {HANGAR_COST} · {HANGAR_WORKERS} {tr.habUnit}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSellFactory(planet.id)}
                disabled={planet.factories.length === 0}
                className="flex items-center justify-between px-2.5 py-1 rounded-md bg-slate-900/90 hover:bg-slate-800 disabled:opacity-35 border border-slate-700/60 text-[11px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-slate-300">{tr.sellFactory}</span>
                <span className="font-mono-tabular text-emerald-400">
                  +{FACTORY_COST / 2}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSellHangar(planet.id)}
                disabled={planet.hangars.length === 0}
                className="flex items-center justify-between px-2.5 py-1 rounded-md bg-slate-900/90 hover:bg-slate-800 disabled:opacity-35 border border-slate-700/60 text-[11px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-slate-300">{tr.sellHangar}</span>
                <span className="font-mono-tabular text-emerald-400">
                  +{HANGAR_COST / 2}
                </span>
              </button>

              <button
                type="button"
                data-tutorial="buy-cannon"
                onClick={() => onBuyCannon(planet.id)}
                disabled={!canAffordCannon}
                title={
                  atBuildingCap
                    ? tr.toastBuildingLimitShort(planet.maxBuildings)
                    : `${CANNON_COST} ${tr.coinsLabel}`
                }
                className="flex flex-col items-start px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 disabled:opacity-45 disabled:hover:bg-slate-800/90 border border-slate-700/70 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-xs font-semibold text-white whitespace-nowrap">
                  {tr.addCannon}
                </span>
                <span className="font-mono-tabular text-[11px] text-amber-300">
                  {CANNON_COST} · {CANNON_WORKERS} {tr.habUnit}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSellCannon(planet.id)}
                disabled={planet.cannonsCount === 0}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 disabled:opacity-35 border border-slate-700/60 text-[11px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-slate-300">{tr.sellCannon}</span>
                <span className="font-mono-tabular text-emerald-400">
                  +{CANNON_COST / 2}
                </span>
              </button>

              <button
                type="button"
                data-tutorial="buy-missile-factory"
                onClick={() => onBuyMissileFactory(planet.id)}
                disabled={!canAffordMissileFactory}
                title={
                  atBuildingCap
                    ? tr.toastBuildingLimitShort(planet.maxBuildings)
                    : idlePop < MISSILE_FACTORY_WORKERS
                    ? tr.toastInsufficientWorkforceShort
                    : `${MISSILE_FACTORY_COST} ${tr.coinsLabel}`
                }
                className="flex flex-col items-start px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 disabled:opacity-45 border border-orange-500/35 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-xs font-semibold text-orange-200 whitespace-nowrap">
                  {tr.addMissileFactory}
                </span>
                <span className="font-mono-tabular text-[11px] text-amber-300">
                  {MISSILE_FACTORY_COST} · {MISSILE_FACTORY_WORKERS} {tr.habUnit}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onBuyMissileLauncher(planet.id)}
                disabled={!canAffordMissileLauncher}
                title={
                  atBuildingCap
                    ? tr.toastBuildingLimitShort(planet.maxBuildings)
                    : idlePop < MISSILE_LAUNCHER_WORKERS
                    ? tr.toastInsufficientWorkforceShort
                    : `${MISSILE_LAUNCHER_COST} ${tr.coinsLabel}`
                }
                className="flex flex-col items-start px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 disabled:opacity-45 border border-rose-500/35 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-xs font-semibold text-rose-200 whitespace-nowrap">
                  {tr.addMissileLauncher}
                </span>
                <span className="font-mono-tabular text-[11px] text-amber-300">
                  {MISSILE_LAUNCHER_COST} · {MISSILE_LAUNCHER_WORKERS} {tr.habUnit}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSellMissileFactory(planet.id)}
                disabled={planet.missileFactories.length === 0}
                className="flex items-center justify-between px-2.5 py-1 rounded-md bg-slate-900/90 hover:bg-slate-800 disabled:opacity-35 border border-slate-700/60 text-[11px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-slate-300">{tr.sellMissileFactory}</span>
                <span className="font-mono-tabular text-emerald-400">
                  +{MISSILE_FACTORY_COST / 2}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSellMissileLauncher(planet.id)}
                disabled={planet.missileLaunchers.length === 0}
                className="flex items-center justify-between px-2.5 py-1 rounded-md bg-slate-900/90 hover:bg-slate-800 disabled:opacity-35 border border-slate-700/60 text-[11px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="text-slate-300">{tr.sellMissileLauncher}</span>
                <span className="font-mono-tabular text-emerald-400">
                  +{MISSILE_LAUNCHER_COST / 2}
                </span>
              </button>
            </div>

            {planet.missileLaunchers.length > 0 && (
              <button
                type="button"
                onClick={() => onLaunchMissiles(planet.id)}
                disabled={totalLaunchableMissiles === 0}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-rose-950/75 hover:bg-rose-900/75 disabled:opacity-45 border border-rose-500/50 text-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="font-semibold text-rose-200">
                  {planet.missileLaunchQueueCount > 0 && totalLaunchableMissiles === 0
                    ? tr.launchingMissiles(planet.missileLaunchQueueCount)
                    : tr.launchMissilesBtn(totalLaunchableMissiles)}
                </span>
                <span className="font-mono-tabular text-[11px] text-rose-300">
                  {tr.missileStorageLabel(
                    planet.missileStorageUsed,
                    planet.missileStorageCapacity
                  )}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onBuyShield(planet.id)}
              disabled={!canBuyShield}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-sky-950/60 hover:bg-sky-900/60 disabled:opacity-45 border border-sky-500/40 text-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="font-semibold text-sky-200">
                {planet.hasShield
                  ? tr.shieldActiveLong(planet.shieldHp, planet.maxShieldHp)
                  : tr.planetaryShield}
              </span>
              <span className="font-mono-tabular text-[11px] text-amber-300">
                {PLANET_SHIELD_COST}
              </span>
            </button>
          </div>

          {/* Buildings Status */}
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2 text-slate-400">
              <span className="font-mono-tabular text-[11px] truncate">
                {tr.factoriesHeader(
                  planet.factories.length,
                  planet.hangars.length,
                  planet.cannonsCount,
                  planet.missileFactories.length,
                  planet.missileLaunchers.length,
                  planet.maxBuildings
                )}
              </span>
              {totalHangarShips > 0 && (
                <button
                  type="button"
                  onClick={() => onDeployAllHangars(planet.id)}
                  disabled={planet.anyOnStrike}
                  className="text-sky-400 hover:text-sky-300 disabled:text-slate-500 font-medium cursor-pointer disabled:cursor-not-allowed shrink-0"
                >
                  {tr.deployHangarsBtn(totalHangarShips)}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {planet.factories.map((f, i) => (
                <span
                  key={f.id}
                  className="font-mono-tabular text-[11px] text-slate-300"
                >
                  U{i + 1}:
                  {f.onStrike
                    ? tr.strikeShort
                    : f.destroyerLevel >= 0
                    ? f.destroyerLevel === 7
                      ? 'EM'
                      : f.destroyerLevel === 6
                      ? 'UD'
                      : `D${f.destroyerLevel}`
                    : `x${f.storedShips}`}
                  {i < planet.factories.length - 1 ? ' ·' : ''}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {planet.hangars.map((h, i) => (
                <span
                  key={h.id}
                  className="font-mono-tabular text-[11px] text-sky-300"
                >
                  H{i + 1}:{h.count}/{h.capacity}
                  {h.upgradedCount > 0 ? ` (+${h.upgradedCount}↑)` : ''}
                  {i < planet.hangars.length - 1 ? ' ·' : ''}
                </span>
              ))}
            </div>
            {planet.missileLaunchers.length > 0 && (
              <div className="font-mono-tabular text-[11px] text-rose-300 flex flex-wrap gap-x-2">
                <span>MB:{planet.missileCounts.MB}</span>
                <span>MA:{planet.missileCounts.MA}</span>
                <span>SM:{planet.missileCounts.SM}</span>
                <span>MN:{planet.missileCounts.MN}</span>
                <span>MH:{planet.missileCounts.MH}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
