import React from 'react';
import { Language } from '../game/types';
import { getTranslations } from '../i18n';

interface HelpModalProps {
  isMobile: boolean;
  language: Language;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({
  isMobile,
  language,
  onClose,
}) => {
  const tr = getTranslations(language);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#050814]/80 p-3 sm:p-4">
      <div className="w-full max-w-2xl rounded-xl bg-[#0F172A] border border-slate-700/70 p-4 sm:p-6 text-slate-200 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-800">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              {tr.helpHeader}
            </h2>
            <p className="text-[11px] text-sky-400">
              {isMobile ? tr.helpDeviceMobile : tr.helpDevicePc}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
          >
            {tr.closeBtn}
          </button>
        </div>

        <div className="mt-3 sm:mt-4 space-y-3 sm:space-y-4 text-xs leading-relaxed text-slate-300">
          <p className="px-3 py-2 rounded-lg bg-sky-950/50 border border-sky-500/30 text-slate-200">
            <strong className="text-sky-400">{tr.helpObjectiveTitle}</strong>{' '}
            {tr.helpObjectiveBody}
          </p>
          <div>
            <h3 className="text-sm font-semibold text-sky-400 mb-1">
              {tr.helpCommandsTitle}
            </h3>
            {isMobile ? (
              <ul className="space-y-1">
                <li>
                  <strong className="text-white">{tr.helpMobileCmd1Title}</strong>{' '}
                  {tr.helpMobileCmd1Body}
                </li>
                <li>
                  <strong className="text-white">{tr.helpMobileCmd2Title}</strong>{' '}
                  {tr.helpMobileCmd2Body}
                </li>
                <li>
                  <strong className="text-white">{tr.helpMobileCmd3Title}</strong>{' '}
                  {tr.helpMobileCmd3Body}
                </li>
                <li>
                  <strong className="text-white">{tr.helpMobileCmd4Title}</strong>{' '}
                  {tr.helpMobileCmd4Body}
                </li>
              </ul>
            ) : (
              <ul className="space-y-1">
                <li>
                  <strong className="text-white">{tr.helpPcCmd1Title}</strong>{' '}
                  {tr.helpPcCmd1Body}
                </li>
                <li>
                  <strong className="text-white">{tr.helpPcCmd2Title}</strong>{' '}
                  {tr.helpPcCmd2Body}
                </li>
                <li>
                  <strong className="text-white">{tr.helpPcCmd3Title}</strong>{' '}
                  {tr.helpPcCmd3Body}
                </li>
                <li>
                  <strong className="text-white">{tr.helpPcCmd4Title}</strong>{' '}
                  {tr.helpPcCmd4Body}
                </li>
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-2 border-t border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-sky-400 mb-1">
                {tr.helpDestroyersTitle}
              </h3>
              <p>{tr.helpDestroyersBody}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-sky-400 mb-1">
                {tr.helpHangarsTitle}
              </h3>
              <p>{tr.helpHangarsBody}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-2 border-t border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-sky-400 mb-1">
                {tr.helpEconomyTitle}
              </h3>
              <p>{tr.helpEconomyBody}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-sky-400 mb-1">
                {tr.helpCometsTitle}
              </h3>
              <p>{tr.helpCometsBody}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
