import React, { useEffect, useRef, useState } from 'react';
import { Music, Settings, Volume2, VolumeX } from 'lucide-react';
import { Language } from '../game/types';
import { getTranslations, LANGUAGE_LABELS } from '../i18n';

interface SettingsMenuProps {
  language: Language;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  compact?: boolean;
  buttonClassName?: string;
  onChangeLanguage: (lang: Language) => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
}

const LANGUAGES: Language[] = ['fr', 'de', 'en'];

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
  language,
  musicEnabled,
  sfxEnabled,
  compact = false,
  buttonClassName,
  onChangeLanguage,
  onToggleMusic,
  onToggleSfx,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tr = getTranslations(language);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={
          buttonClassName ??
          `${
            compact ? 'p-1 rounded-md' : 'p-1.5 rounded-lg'
          } transition-colors cursor-pointer ${
            open
              ? 'bg-slate-800 text-sky-400'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`
        }
        title={tr.settingsTitle}
        aria-label={tr.settingsTitle}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Settings className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={tr.settingsTitle}
          className="absolute right-0 top-full mt-2 z-50 w-56 rounded-xl bg-[#0F172A]/95 border border-slate-700/70 shadow-2xl p-3 space-y-3 text-xs backdrop-blur-sm"
        >
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
            <span className="font-semibold text-slate-100">
              {tr.settingsTitle}
            </span>
          </div>

          {/* Language selector */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-slate-400">
              {tr.languageLabel}
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0B1120] border border-slate-700/60">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onChangeLanguage(lang)}
                  className={`py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    language === lang
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {LANGUAGE_LABELS[lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Music toggle */}
          <button
            type="button"
            onClick={onToggleMusic}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#0B1120] border border-slate-700/60 hover:border-slate-600 transition-colors cursor-pointer"
            aria-pressed={musicEnabled}
          >
            <span className="flex items-center gap-2 text-slate-200 font-medium">
              <Music
                className={`w-3.5 h-3.5 ${
                  musicEnabled ? 'text-sky-400' : 'text-slate-500'
                }`}
              />
              <span>{tr.musicLabel}</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                musicEnabled
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {musicEnabled ? tr.onLabel : tr.offLabel}
            </span>
          </button>

          {/* Sound effects toggle */}
          <button
            type="button"
            onClick={onToggleSfx}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#0B1120] border border-slate-700/60 hover:border-slate-600 transition-colors cursor-pointer"
            aria-pressed={sfxEnabled}
          >
            <span className="flex items-center gap-2 text-slate-200 font-medium">
              {sfxEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-sky-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
              )}
              <span>{tr.soundLabel}</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                sfxEnabled
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {sfxEnabled ? tr.onLabel : tr.offLabel}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
