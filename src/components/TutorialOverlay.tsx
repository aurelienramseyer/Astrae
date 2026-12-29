import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, GraduationCap, X } from 'lucide-react';
import {
  getTutorialStrings,
  TUTORIAL_STEPS,
} from '../game/tutorial';
import { Language } from '../game/types';

interface TutorialOverlayProps {
  stepIndex: number;
  language: Language;
  isMobile: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSkip: () => void;
  onFinish: () => void;
}

type ArrowDirection = 'up' | 'down' | 'left' | 'right';

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({
  stepIndex,
  language,
  isMobile,
  onPrev,
  onNext,
  onSkip,
  onFinish,
}) => {
  const safeIndex = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, stepIndex));
  const step = TUTORIAL_STEPS[safeIndex];
  const tr = getTutorialStrings(language);
  const isLast = safeIndex === TUTORIAL_STEPS.length - 1;

  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [redirectedToMobileOpen, setRedirectedToMobileOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const measure = () => {
      let el = document.querySelector<HTMLElement>(
        `[data-tutorial="${step.target}"]`
      );
      let redirected = false;
      if (!el && isMobile && step.needsInspectorOpen) {
        el = document.querySelector<HTMLElement>(
          '[data-tutorial="mobile-manage"]'
        );
        redirected = Boolean(el);
      }

      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          setTargetRect((prev) =>
            prev &&
            Math.abs(prev.top - r.top) < 0.5 &&
            Math.abs(prev.left - r.left) < 0.5 &&
            Math.abs(prev.width - r.width) < 0.5 &&
            Math.abs(prev.height - r.height) < 0.5
              ? prev
              : {
                  top: r.top,
                  left: r.left,
                  width: r.width,
                  height: r.height,
                }
          );
        } else {
          setTargetRect((prev) => (prev === null ? prev : null));
        }
      } else {
        setTargetRect((prev) => (prev === null ? prev : null));
      }
      setRedirectedToMobileOpen((prev) =>
        prev === redirected ? prev : redirected
      );
      rafId = requestAnimationFrame(measure);
    };

    rafId = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(rafId);
  }, [step.target, step.needsInspectorOpen, isMobile]);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;

  const cardWidth = isMobile ? Math.min(vw - 16, 360) : 300;
  const estimatedCardHeight = isMobile ? 168 : 196;
  const pad = 12;
  const arrowSize = 44;

  // Decide arrow direction & position of both arrow and instruction card
  let arrowDir: ArrowDirection = 'down';
  let arrowStyle: React.CSSProperties | null = null;
  let cardStyle: React.CSSProperties = {
    width: `${cardWidth}px`,
    left: `${clamp((vw - cardWidth) / 2, pad, vw - cardWidth - pad)}px`,
    top: `${clamp((vh - estimatedCardHeight) / 2, pad, vh - estimatedCardHeight - pad)}px`,
  };

  if (targetRect) {
    const cx = targetRect.left + targetRect.width / 2;
    const cy = targetRect.top + targetRect.height / 2;
    const spaceTop = targetRect.top;
    const spaceBottom = vh - (targetRect.top + targetRect.height);
    const spaceLeft = targetRect.left;
    const spaceRight = vw - (targetRect.left + targetRect.width);

    let side: 'top' | 'bottom' | 'left' | 'right' = step.preferredSide;
    if (isMobile) {
      side = spaceTop > spaceBottom ? 'top' : 'bottom';
    } else if (side === 'left' && spaceLeft < cardWidth + arrowSize + 24) {
      side = spaceRight >= cardWidth + arrowSize + 24 ? 'right' : spaceTop > spaceBottom ? 'top' : 'bottom';
    } else if (side === 'bottom' && spaceBottom < estimatedCardHeight + arrowSize + 20) {
      side = 'top';
    } else if (side === 'top' && spaceTop < estimatedCardHeight + arrowSize + 20) {
      side = 'bottom';
    }

    const gap = arrowSize + 10;

    if (side === 'bottom') {
      // Card below target, arrow points UP toward target
      arrowDir = 'up';
      const arrowLeft = clamp(cx - arrowSize / 2, pad, vw - arrowSize - pad);
      const arrowTop = clamp(
        targetRect.top + targetRect.height + 6,
        pad,
        vh - arrowSize - pad
      );
      arrowStyle = {
        left: `${arrowLeft}px`,
        top: `${arrowTop}px`,
      };
      cardStyle = {
        width: `${cardWidth}px`,
        left: `${clamp(cx - cardWidth / 2, pad, vw - cardWidth - pad)}px`,
        top: `${clamp(
          targetRect.top + targetRect.height + gap,
          pad,
          vh - estimatedCardHeight - pad
        )}px`,
      };
    } else if (side === 'top') {
      // Card above target, arrow points DOWN toward target
      arrowDir = 'down';
      const arrowLeft = clamp(cx - arrowSize / 2, pad, vw - arrowSize - pad);
      const arrowTop = clamp(
        targetRect.top - arrowSize - 6,
        pad,
        vh - arrowSize - pad
      );
      arrowStyle = {
        left: `${arrowLeft}px`,
        top: `${arrowTop}px`,
      };
      cardStyle = {
        width: `${cardWidth}px`,
        left: `${clamp(cx - cardWidth / 2, pad, vw - cardWidth - pad)}px`,
        top: `${clamp(
          targetRect.top - gap - estimatedCardHeight,
          pad,
          vh - estimatedCardHeight - pad
        )}px`,
      };
    } else if (side === 'left') {
      // Card to the left of target, arrow points RIGHT toward target
      arrowDir = 'right';
      const arrowLeft = clamp(
        targetRect.left - arrowSize - 6,
        pad,
        vw - arrowSize - pad
      );
      const arrowTop = clamp(cy - arrowSize / 2, pad, vh - arrowSize - pad);
      arrowStyle = {
        left: `${arrowLeft}px`,
        top: `${arrowTop}px`,
      };
      cardStyle = {
        width: `${cardWidth}px`,
        left: `${clamp(
          targetRect.left - gap - cardWidth,
          pad,
          vw - cardWidth - pad
        )}px`,
        top: `${clamp(
          cy - estimatedCardHeight / 2,
          pad,
          vh - estimatedCardHeight - pad
        )}px`,
      };
    } else {
      // Card to the right of target, arrow points LEFT toward target
      arrowDir = 'left';
      const arrowLeft = clamp(
        targetRect.left + targetRect.width + 6,
        pad,
        vw - arrowSize - pad
      );
      const arrowTop = clamp(cy - arrowSize / 2, pad, vh - arrowSize - pad);
      arrowStyle = {
        left: `${arrowLeft}px`,
        top: `${arrowTop}px`,
      };
      cardStyle = {
        width: `${cardWidth}px`,
        left: `${clamp(
          targetRect.left + targetRect.width + gap,
          pad,
          vw - cardWidth - pad
        )}px`,
        top: `${clamp(
          cy - estimatedCardHeight / 2,
          pad,
          vh - estimatedCardHeight - pad
        )}px`,
      };
    }
  }

  const stepText = redirectedToMobileOpen
    ? {
        title: tr.mobileOpenTitle,
        body: tr.mobileOpenBody,
        actionHint: undefined,
      }
    : tr.steps[step.id];

  const arrowRotation =
    arrowDir === 'up'
      ? -90
      : arrowDir === 'down'
      ? 90
      : arrowDir === 'left'
      ? 180
      : 0;

  const arrowBounceClass =
    arrowDir === 'up'
      ? 'tutorial-arrow-up'
      : arrowDir === 'down'
      ? 'tutorial-arrow-down'
      : arrowDir === 'left'
      ? 'tutorial-arrow-left'
      : 'tutorial-arrow-right';

  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      {/* Pulsing spotlight frame around the real interactive element */}
      {targetRect && (
        <div
          className="tutorial-spotlight fixed rounded-lg pointer-events-none border-2 border-amber-400"
          style={{
            top: `${targetRect.top - 4}px`,
            left: `${targetRect.left - 4}px`,
            width: `${targetRect.width + 8}px`,
            height: `${targetRect.height + 8}px`,
          }}
        />
      )}

      {/* Animated bouncing SVG pointer arrow */}
      {arrowStyle && (
        <div
          className="fixed pointer-events-none z-50"
          style={{
            ...arrowStyle,
            width: `${arrowSize}px`,
            height: `${arrowSize}px`,
          }}
          aria-hidden="true"
        >
          <div className={`w-full h-full flex items-center justify-center ${arrowBounceClass}`}>
            <svg
              width={arrowSize}
              height={arrowSize}
              viewBox="0 0 44 44"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                transform: `rotate(${arrowRotation}deg)`,
                filter: 'drop-shadow(0 2px 8px rgba(251, 191, 36, 0.75))',
              }}
            >
              <path
                d="M6 17H24V8L40 22L24 36V27H6V17Z"
                fill="#FBBF24"
                stroke="#0F172A"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      )}

      {/* Compact floating instruction card */}
      <div
        role="dialog"
        aria-label={stepText.title}
        className="pointer-events-auto fixed z-50 rounded-xl bg-[#0F172A]/95 border border-amber-400/70 shadow-2xl p-3.5 text-slate-100 backdrop-blur-sm"
        style={cardStyle}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span>{tr.stepCounter(safeIndex + 1, TUTORIAL_STEPS.length)}</span>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="p-0.5 rounded text-slate-400 hover:text-white cursor-pointer"
            aria-label={tr.skip}
            title={tr.skip}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <h3 className="font-display text-sm font-bold text-white leading-snug">
          {stepText.title}
        </h3>
        <p className="text-[11.5px] sm:text-xs text-slate-300 leading-relaxed mt-1">
          {stepText.body}
        </p>
        {stepText.actionHint && (
          <p className="text-[11px] font-medium text-sky-300 mt-1.5">
            {stepText.actionHint}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-800">
          <button
            type="button"
            onClick={onSkip}
            className="text-[11px] font-medium text-slate-400 hover:text-white cursor-pointer"
          >
            {tr.skip}
          </button>

          <div className="flex items-center gap-1.5">
            {safeIndex > 0 && (
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer"
              >
                <ChevronLeft className="w-3 h-3" />
                <span>{tr.prev}</span>
              </button>
            )}
            <button
              type="button"
              onClick={isLast ? onFinish : onNext}
              className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-md bg-sky-500 hover:bg-sky-400 text-slate-950 text-[11px] font-semibold cursor-pointer"
            >
              <span>{isLast ? tr.finish : tr.next}</span>
              {!isLast && <ChevronRight className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
