import React, { useEffect } from 'react';
import { GraduationCap, LogOut, Trophy, User } from 'lucide-react';
import { DifficultyLevel, GameConfig, Language } from '../game/types';
import { getTutorialStrings } from '../game/tutorial';
import { getTranslations } from '../i18n';
import { SettingsMenu } from './SettingsMenu';

interface TitleOverlayProps {
  config: GameConfig;
  isMobile: boolean;
  language: Language;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  tutorialHasProgress: boolean;
  tutorialDone: boolean;
  username: string | null;
  shortcutsDisabled?: boolean;
  onChangeLanguage: (lang: Language) => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onChangeConfig: (next: GameConfig) => void;
  onStart: () => void;
  onStartTutorial: () => void;
  onOpenHighscores: () => void;
  onLogout: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  config,
  isMobile,
  language,
  musicEnabled,
  sfxEnabled,
  tutorialHasProgress,
  tutorialDone,
  username,
  shortcutsDisabled = false,
  onChangeLanguage,
  onToggleMusic,
  onToggleSfx,
  onChangeConfig,
  onStart,
  onStartTutorial,
  onOpenHighscores,
  onLogout,
}) => {
  const tr = getTranslations(language);
  const tut = getTutorialStrings(language);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shortcutsDisabled) return;
      if (e.key === 'Enter' || e.key === ' ') {
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, input, [role="dialog"]')) return;
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart, shortcutsDisabled]);

  const planetCounts: (4 | 5 | 6)[] = [4, 5, 6];
  const asteroidPresets: number[] = [0, 15, 30, 50];
  const difficulties: { id: DifficultyLevel; label: string }[] = [
    { id: 'normale', label: tr.difficultyLabels.normale },
    { id: 'tactique', label: tr.difficultyLabels.tactique },
    { id: 'acharnee', label: tr.difficultyLabels.acharnee },
  ];
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto bg-gradient-to-r from-[#050814]/95 via-[#050814]/84 to-[#050814]/35 p-4 sm:p-8 md:p-12">
      {/* Top Account, Highscores & Settings Bar */}
      <div className="flex flex-wrap items-center justify-end gap-2 w-full">
        {username && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0F172A]/95 border border-slate-700/60 text-xs text-slate-200">
            <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="font-semibold truncate max-w-[140px]">
              {username}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onOpenHighscores}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0F172A]/95 hover:bg-slate-800 border border-amber-400/45 text-amber-300 text-xs font-semibold transition-colors cursor-pointer"
        >
          <Trophy className="w-3.5 h-3.5 shrink-0" />
          <span>
            {language === 'en'
              ? 'Highscores'
              : language === 'de'
              ? 'Bestenliste'
              : 'Highscores'}
          </span>
        </button>

        {username && (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F172A]/95 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-white text-xs transition-colors cursor-pointer"
            title={
              language === 'en'
                ? 'Sign out'
                : language === 'de'
                ? 'Abmelden'
                : 'Déconnexion'
            }
            aria-label={
              language === 'en'
                ? 'Sign out'
                : language === 'de'
                ? 'Abmelden'
                : 'Déconnexion'
            }
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        )}

        <div className="inline-flex items-center p-1 rounded-lg bg-[#0F172A]/95 border border-slate-700/60">
          <SettingsMenu
            language={language}
            musicEnabled={musicEnabled}
            sfxEnabled={sfxEnabled}
            onChangeLanguage={onChangeLanguage}
            onToggleMusic={onToggleMusic}
            onToggleSfx={onToggleSfx}
          />
        </div>
      </div>

      <div className="max-w-xl my-auto py-2">
        {/* Bespoke inline SVG orbital lockup */}
        <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-5">
          <svg
            width={isMobile ? 38 : 48}
            height={isMobile ? 38 : 48}
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle
              cx="24"
              cy="24"
              r="20"
              stroke="#38BDF8"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.7"
            />
            <circle
              cx="24"
              cy="24"
              r="11"
              stroke="#F59E0B"
              strokeWidth="1.5"
              opacity="0.85"
            />
            <circle cx="24" cy="24" r="5" fill="#FDE68A" />
            <polygon points="41,17 46,21 39,23" fill="#38BDF8" />
            <circle cx="14" cy="36" r="2.5" fill="#38BDF8" />
          </svg>
          <div>
            <p className="text-[11px] sm:text-xs font-medium tracking-wide text-sky-400">
              {tr.strategyTag(isMobile)}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-50 text-balance">
              Space War
            </h1>
          </div>
        </div>

        <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-4 sm:mb-6 max-w-lg">
          {tr.subtitle}
        </p>

        {/* Configuration selectors */}
        <div className="space-y-3 sm:space-y-4 mb-5 sm:mb-7">
          <div>
            <div className="text-xs font-medium text-slate-400 mb-1.5">
              {tr.planetsInSystem}
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0F172A] border border-slate-700/60">
              {planetCounts.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => onChangeConfig({ ...config, planetCount: count })}
                  className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    config.planetCount === count
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tr.planetsCountLabel(count)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-400 mb-1.5">
              {tr.enemyAi}
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0F172A] border border-slate-700/60">
              {difficulties.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onChangeConfig({ ...config, difficulty: d.id })}
                  className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    config.difficulty === d.id
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-400 mb-1.5">
              {tr.asteroidsInSystem}
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0F172A] border border-slate-700/60">
              {asteroidPresets.map((ast) => (
                <button
                  key={ast}
                  type="button"
                  onClick={() =>
                    onChangeConfig({ ...config, asteroidCount: ast })
                  }
                  className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer font-mono-tabular ${
                    config.asteroidCount === ast
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {ast}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Concise Rules Overview */}
        <div className="border-t border-slate-800/90 pt-3 sm:pt-5 mb-5 sm:mb-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 sm:gap-y-2.5 text-[11px] sm:text-xs text-slate-300 leading-relaxed">
          <div>
            <span className="text-sky-400 font-semibold">
              {tr.rulesDestroyersTitle}
            </span>{' '}
            {tr.rulesDestroyersBody}
          </div>
          <div>
            <span className="text-sky-400 font-semibold">
              {tr.rulesHangarsTitle}
            </span>{' '}
            {tr.rulesHangarsBody}
          </div>
          <div>
            <span className="text-sky-400 font-semibold">
              {tr.rulesDefenseTitle}
            </span>{' '}
            {tr.rulesDefenseBody}
          </div>
          <div>
            <span className="text-sky-400 font-semibold">
              {tr.rulesTreasuryTitle}
            </span>{' '}
            {tr.rulesTreasuryBody}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="px-6 sm:px-7 py-2.5 sm:py-3 rounded-lg bg-sky-500 hover:bg-sky-400 active:scale-[0.99] text-slate-950 font-semibold text-sm tracking-tight transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            {tr.startGame}
          </button>
          <button
            type="button"
            onClick={onStartTutorial}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 border border-amber-400/50 text-amber-300 font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>
              {tutorialHasProgress
                ? tut.btnResume
                : tutorialDone
                ? tut.btnRestart
                : tut.btnStart}
            </span>
          </button>
          {!isMobile && (
            <span className="text-xs text-slate-400">
              {tr.pressEnterOrSpace}
            </span>
          )}
        </div>
      </div>

      {/* Single flat control-hint line adapted to PC or Phone */}
      <div className="text-[11px] sm:text-xs text-slate-400 flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-3">
        {isMobile ? (
          <>
            <span>{tr.hintMobileSelect}</span>
            <span aria-hidden="true">·</span>
            <span>{tr.hintMobileTap}</span>
            <span aria-hidden="true">·</span>
            <span>{tr.hintMobileCam}</span>
          </>
        ) : (
          <>
            <span>{tr.hintPcSelect}</span>
            <span aria-hidden="true">·</span>
            <span>{tr.hintPcClick}</span>
            <span aria-hidden="true">·</span>
            <span>{tr.hintPcHangar}</span>
            <span aria-hidden="true">·</span>
            <span>{tr.hintPcView}</span>
            <span aria-hidden="true">·</span>
            <span>{tr.hintPcZoom}</span>
          </>
        )}
      </div>
    </div>
  );
};
