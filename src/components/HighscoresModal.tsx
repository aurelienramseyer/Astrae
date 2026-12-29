import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Trophy, X } from 'lucide-react';
import { DifficultyLevel, Language } from '../game/types';
import { getTranslations } from '../i18n';
import { fetchHighscores, HighscoreEntry } from '../services/authScores';

interface HighscoresModalProps {
  language: Language;
  currentUid: string | null;
  onClose: () => void;
}

function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const COPY = {
  fr: {
    title: 'Classement (Highscores)',
    subtitle: 'Classé par durée pour gagner (meilleur temps en premier).',
    colRank: '#',
    colWho: 'Joueur',
    colDuration: 'Durée',
    colDifficulty: 'Difficulté',
    colStartPlanet: 'Planète départ',
    colPlanets: 'Planètes',
    filterAll: 'Toutes',
    filterMine: 'Mes scores',
    empty: 'Aucune victoire enregistrée pour ces critères.',
    loading: 'Chargement du classement...',
    error: 'Impossible de charger le classement.',
    refresh: 'Actualiser',
    close: 'Fermer',
  },
  en: {
    title: 'Leaderboard (Highscores)',
    subtitle: 'Sorted by time to win (fastest victory first).',
    colRank: '#',
    colWho: 'Player',
    colDuration: 'Duration',
    colDifficulty: 'Difficulty',
    colStartPlanet: 'Start planet',
    colPlanets: 'Planets',
    filterAll: 'All',
    filterMine: 'My scores',
    empty: 'No victories recorded for these filters.',
    loading: 'Loading leaderboard...',
    error: 'Failed to load leaderboard.',
    refresh: 'Refresh',
    close: 'Close',
  },
  de: {
    title: 'Bestenliste (Highscores)',
    subtitle: 'Sortiert nach Siegzeit (schnellster Sieg zuerst).',
    colRank: '#',
    colWho: 'Spieler',
    colDuration: 'Dauer',
    colDifficulty: 'Schwierigkeit',
    colStartPlanet: 'Startplanet',
    colPlanets: 'Planeten',
    filterAll: 'Alle',
    filterMine: 'Meine',
    empty: 'Keine Siege für diese Filter gespeichert.',
    loading: 'Lade Bestenliste...',
    error: 'Bestenliste konnte nicht geladen werden.',
    refresh: 'Aktualisieren',
    close: 'Schließen',
  },
};

export const HighscoresModal: React.FC<HighscoresModalProps> = ({
  language,
  currentUid,
  onClose,
}) => {
  const t = COPY[language] ?? COPY.fr;
  const tr = getTranslations(language);

  const [entries, setEntries] = useState<HighscoreEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<
    'all' | DifficultyLevel
  >('all');
  const [planetFilter, setPlanetFilter] = useState<'all' | 4 | 5 | 6>('all');
  const [onlyMine, setOnlyMine] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHighscores(100);
      setEntries(data);
    } catch (err) {
      let detail = '';
      if (err instanceof Error && err.message) {
        try {
          const parsed = JSON.parse(err.message) as { error?: string };
          if (parsed?.error) detail = parsed.error;
        } catch {
          detail = err.message;
        }
      }
      setError(detail ? `${t.error} (${detail})` : t.error);
    } finally {
      setLoading(false);
    }
  }, [t.error]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = entries.filter((e) => {
    if (difficultyFilter !== 'all' && e.difficulty !== difficultyFilter) {
      return false;
    }
    if (planetFilter !== 'all' && e.planetCount !== planetFilter) {
      return false;
    }
    if (onlyMine && currentUid && e.uid !== currentUid) {
      return false;
    }
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/82 backdrop-blur-sm p-3 sm:p-4"
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-xl bg-[#0F172A] border border-slate-700/70 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
                {t.title}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                {t.subtitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={load}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              title={t.refresh}
              aria-label={t.refresh}
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 px-4 sm:px-6 py-2.5 border-b border-slate-800 bg-[#0B1120]/60 text-[11px]">
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#0B1120] border border-slate-700/60">
            {(['all', 'normale', 'tactique', 'acharnee'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficultyFilter(d)}
                className={`px-2 py-1 rounded-md font-medium cursor-pointer whitespace-nowrap ${
                  difficultyFilter === d
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {d === 'all' ? t.filterAll : tr.difficultyLabels[d]}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#0B1120] border border-slate-700/60 font-mono-tabular">
            {(['all', 4, 5, 6] as const).map((p) => (
              <button
                key={String(p)}
                type="button"
                onClick={() => setPlanetFilter(p)}
                className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                  planetFilter === p
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {p === 'all' ? t.filterAll : `${p}P`}
              </button>
            ))}
          </div>

          {currentUid && (
            <button
              type="button"
              onClick={() => setOnlyMine((v) => !v)}
              className={`px-2.5 py-1 rounded-lg border font-medium cursor-pointer whitespace-nowrap ${
                onlyMine
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                  : 'bg-[#0B1120] border-slate-700/60 text-slate-300 hover:text-white'
              }`}
            >
              {t.filterMine}
            </button>
          )}
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto px-3 sm:px-6 py-3">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">
              {t.loading}
            </div>
          ) : error ? (
            <div className="py-10 text-center text-xs text-rose-300">
              {error}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              {t.empty}
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-[11px] text-slate-400 border-b border-slate-800">
                  <th className="py-2 pr-2 font-medium">{t.colRank}</th>
                  <th className="py-2 pr-2 font-medium">{t.colWho}</th>
                  <th className="py-2 pr-2 font-medium">{t.colDuration}</th>
                  <th className="py-2 pr-2 font-medium">{t.colDifficulty}</th>
                  <th className="py-2 pr-2 font-medium">{t.colStartPlanet}</th>
                  <th className="py-2 font-medium text-right">
                    {t.colPlanets}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry, idx) => {
                  const isMe = currentUid !== null && entry.uid === currentUid;
                  const rankColor =
                    idx === 0
                      ? 'text-amber-300 font-bold'
                      : idx === 1
                      ? 'text-slate-200 font-bold'
                      : idx === 2
                      ? 'text-orange-300 font-bold'
                      : 'text-slate-400';
                  return (
                    <tr
                      key={entry.id}
                      className={`border-b border-slate-800/70 ${
                        isMe ? 'bg-sky-500/10' : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <td className={`py-2 pr-2 font-mono-tabular ${rankColor}`}>
                        {idx + 1}
                      </td>
                      <td className="py-2 pr-2 font-semibold text-white whitespace-nowrap">
                        {entry.username}
                      </td>
                      <td className="py-2 pr-2 font-mono-tabular font-bold text-amber-300 whitespace-nowrap">
                        {formatDuration(entry.durationSeconds)}
                      </td>
                      <td className="py-2 pr-2 text-slate-300 whitespace-nowrap">
                        {tr.difficultyLabels[entry.difficulty]}
                      </td>
                      <td className="py-2 pr-2 text-slate-300 whitespace-nowrap">
                        {entry.startingPlanet}
                      </td>
                      <td className="py-2 font-mono-tabular text-slate-200 text-right">
                        {entry.planetCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
