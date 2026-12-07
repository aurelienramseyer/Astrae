import React from 'react';

interface HelpModalProps {
  isMobile: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isMobile, onClose }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#050814]/80 p-3 sm:p-4">
      <div className="w-full max-w-2xl rounded-xl bg-[#0F172A] border border-slate-700/70 p-4 sm:p-6 text-slate-200 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-800">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              Manuel tactique
            </h2>
            <p className="text-[11px] text-sky-400">
              {isMobile ? 'Commandes tactiles (Téléphone)' : 'Commandes PC'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
          >
            Fermer
          </button>
        </div>

        <div className="mt-3 sm:mt-4 space-y-3 sm:space-y-4 text-xs leading-relaxed text-slate-300">
          <p className="px-3 py-2 rounded-lg bg-sky-950/50 border border-sky-500/30 text-slate-200">
            <strong className="text-sky-400">Objectif de victoire :</strong>{' '}
            conquérir toutes les planètes du système et détruire tous les
            vaisseaux adverses.
          </p>
          <div>
            <h3 className="text-sm font-semibold text-sky-400 mb-1">
              Commandes
            </h3>
            {isMobile ? (
              <ul className="space-y-1">
                <li>
                  <strong className="text-white">Mode Sélection :</strong>{' '}
                  glissez le doigt pour encadrer vos vaisseaux en orbite ou en
                  transit (les hangars conservent leurs vaisseaux).
                </li>
                <li>
                  <strong className="text-white">
                    Toucher une planète ou un vaisseau ennemi :
                  </strong>{' '}
                  envoie les vaisseaux sélectionnés attaquer cette cible.
                </li>
                <li>
                  <strong className="text-white">
                    Mode Caméra (M) — 1 doigt / 2 doigts :
                  </strong>{' '}
                  glissez avec 1 doigt pour déplacer la vue, et pincez/écartez
                  avec <strong className="text-white">2 doigts</strong> pour
                  zoomer ou dézoomer.
                </li>
                <li>
                  <strong className="text-white">Déploiement rapide :</strong>{' '}
                  utilisez le bouton Déployer en bas ou double-touchez un
                  hangar.
                </li>
              </ul>
            ) : (
              <ul className="space-y-1">
                <li>
                  <strong className="text-white">
                    Mode Sélection (V, par défaut) — Cliquer-glisser gauche :
                  </strong>{' '}
                  encadre et sélectionne tous vos vaisseaux entièrement contenus
                  dans le rectangle, même à travers plusieurs de vos planètes.
                  Les vaisseaux dans les hangars y restent.
                </li>
                <li>
                  <strong className="text-white">
                    Clic gauche sur une planète ou un vaisseau ennemi :
                  </strong>{' '}
                  envoie les vaisseaux sélectionnés attaquer cette cible.
                </li>
                <li>
                  <strong className="text-white">
                    Double-clic sur un hangar :
                  </strong>{' '}
                  envoie immédiatement ses vaisseaux en espace orbital pour
                  défendre la planète.
                </li>
                <li>
                  <strong className="text-white">Déplacer la vue :</strong> clic
                  droit glissé (ou Alt + glisser) à tout moment, mode{' '}
                  <strong className="text-white">Caméra (M / Tab)</strong> pour
                  déplacer au clic gauche, ou{' '}
                  <strong className="text-white">ZQSD / Flèches</strong> ·{' '}
                  <strong className="text-white">Molette :</strong> zoom ·{' '}
                  <strong className="text-white">1–6 / H / 0 :</strong> centrer
                  sur planète / vue système.
                </li>
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-2 border-t border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-sky-400 mb-1">
                Usines, Destroyers (0–8) &amp; Étoile de la mort
              </h3>
              <p>
                À 32 vaisseaux, une usine peut forger un Destroyer (Niv. 0) et
                l&apos;améliorer : Niv. 1 régénère (+100 % / 30 s), Niv. 2
                orangé (+50 % vit., +25 % vie), Niv. 3 argenté (+100 % prod.,
                +50 % atq.), Niv. 4 doré + 1 cercle (bouclier), Niv. 5 doré + 3
                cercles (+100 % partout), Niv. 6 invisible hors combat, Niv. 7
                Usine à destroyer orbitale (ronde argentée, fixe), Niv. 8
                Étoile de la mort (ronde dorée, mobile). Double-cliquez sur
                l&apos;Étoile de la mort pour charger 30 s son tir destructeur
                de planète ; tout tir ennemi a 1/1000 chance de toucher son
                point faible (★ +400 % atq/vie et +1 upgrade à toute l&apos;équipe).
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-sky-400 mb-1">
                Hangars, Chevrons &amp; Primes
              </h3>
              <p>
                Les vaisseaux en hangar régénèrent (+100 % en 20 s) et gagnent
                +10 % à une stat toutes les 4 s (Tup). Au combat : +25 %
                d&apos;attaque par élimination (chevrons à 200/300/400 %) et
                primes de 1, 4, 10, 25 pièces (100 Destroyer, 400 Usine
                orbitale, 2000 Étoile de la mort).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-2 border-t border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-sky-400 mb-1">
                Économie, Vente &amp; Bouclier planétaire
              </h3>
              <p>
                Votre trésorerie est répartie à parts égales entre toutes vos
                planètes (perdre 1 planète sur k transfère 1/k du trésor). Toutes
                les 15 s, les habitants sans emploi augmentent de +40 % (les
                travailleurs n&apos;augmentent pas). Vous pouvez vendre usines et
                hangars à 50 % du prix et activer un bouclier planétaire (1000
                pièces, 5× la vie d&apos;un Destroyer Niv. 0) : l&apos;ennemi
                doit le détruire après l&apos;orbite pour conquérir la planète,
                et il élimine les comètes en perdant 50 % de ses PV.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-sky-400 mb-1">
                Comètes &amp; Astéroïdes
              </h3>
              <p>
                Les astéroïdes orbitent entre les planètes et détruisent les
                petits vaisseaux (ou infligent 50 % de la vie d&apos;un
                Destroyer Niv. 0 aux gros vaisseaux). Les comètes traversent le
                système en ligne droite : elles détruisent 1 bâtiment et ses
                ouvriers sur une planète non protégée, pulvérisent les petits
                vaisseaux (-10 % vitesse) et infligent 200 % d&apos;un Destroyer
                Niv. 0 aux destroyers/usines/Étoiles de la mort.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
