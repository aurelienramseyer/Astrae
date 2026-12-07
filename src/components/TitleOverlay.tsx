import React, { useEffect } from 'react';
import { DifficultyLevel, GameConfig } from '../game/types';

interface TitleOverlayProps {
  config: GameConfig;
  isMobile: boolean;
  onChangeConfig: (next: GameConfig) => void;
  onStart: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  config,
  isMobile,
  onChangeConfig,
  onStart,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  const planetCounts: (4 | 5 | 6)[] = [4, 5, 6];
  const asteroidPresets: number[] = [0, 15, 30, 50];
  const difficulties: { id: DifficultyLevel; label: string }[] = [
    { id: 'normale', label: 'Normale' },
    { id: 'tactique', label: 'Tactique' },
    { id: 'acharnee', label: 'Acharnée' },
  ];

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto bg-gradient-to-r from-[#050814]/95 via-[#050814]/84 to-[#050814]/35 p-4 sm:p-8 md:p-12">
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
              Stratégie spatiale · {isMobile ? 'Mode Téléphone' : 'Mode PC'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-50 text-balance">
              Astraea
            </h1>
          </div>
        </div>

        <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-4 sm:mb-6 max-w-lg">
          Dirigez une planète en guerre ouverte. Gérez usines, hangars,
          boucliers et flottes orbitales pour conquérir toutes les planètes et
          détruire tous les vaisseaux adverses.
        </p>

        {/* Configuration selectors */}
        <div className="space-y-3 sm:space-y-4 mb-5 sm:mb-7">
          <div>
            <div className="text-xs font-medium text-slate-400 mb-1.5">
              Planètes dans le système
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
                  {count} planètes
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-400 mb-1.5">
              Intelligence artificielle adverse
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
              Astéroïdes dans le système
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
            <span className="text-sky-400 font-semibold">Destroyers :</span>{' '}
            évoluent jusqu&apos;au Niv. 8 (Usine orbitale &amp; Étoile de la mort).
          </div>
          <div>
            <span className="text-sky-400 font-semibold">Hangars :</span>{' '}
            régénèrent (+100%/20s) et améliorent (+10 % / Tup 4s).
          </div>
          <div>
            <span className="text-sky-400 font-semibold">Défense &amp; Risques :</span>{' '}
            bouclier planétaire (1000p), comètes et astéroïdes.
          </div>
          <div>
            <span className="text-sky-400 font-semibold">Trésorerie :</span>{' '}
            partagée également entre vos planètes ; vente à 50 %.
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onStart}
            className="px-6 sm:px-7 py-2.5 sm:py-3 rounded-lg bg-sky-500 hover:bg-sky-400 active:scale-[0.99] text-slate-950 font-semibold text-sm tracking-tight transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            Lancer la partie
          </button>
          {!isMobile && (
            <span className="text-xs text-slate-400">
              Appuyez sur Entrée ou Espace
            </span>
          )}
        </div>
      </div>

      {/* Single flat control-hint line adapted to PC or Phone */}
      <div className="text-[11px] sm:text-xs text-slate-400 flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-3">
        {isMobile ? (
          <>
            <span>Glisser : Encadrer les vaisseaux</span>
            <span aria-hidden="true">·</span>
            <span>Toucher planète : Attaquer</span>
            <span aria-hidden="true">·</span>
            <span>Mode Caméra (M) : Glisser vue &amp; pincer 2 doigts pour zoomer</span>
          </>
        ) : (
          <>
            <span>Glisser : Encadrer les vaisseaux (V)</span>
            <span aria-hidden="true">·</span>
            <span>Clic gauche planète : Attaquer</span>
            <span aria-hidden="true">·</span>
            <span>Double-clic hangar : Déployer</span>
            <span aria-hidden="true">·</span>
            <span>Clic droit glissé / Mode Caméra (M) / ZQSD : Vue</span>
            <span aria-hidden="true">·</span>
            <span>Molette : Zoom</span>
          </>
        )}
      </div>
    </div>
  );
};
