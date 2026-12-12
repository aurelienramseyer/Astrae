import { useEffect, useState } from 'react';

export type DevicePlatform = 'mobile' | 'desktop';

function detectIsMobile(): boolean {
  if (typeof window === 'undefined') return false;

  const isIPadOS =
    /Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  const uaMobile =
    isIPadOS ||
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const noHover = window.matchMedia('(hover: none)').matches;
  const hasTouch =
    'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const narrowViewport = window.innerWidth < 768;

  if (narrowViewport) return true;
  if (uaMobile && window.innerWidth < 1024) return true;
  if (coarsePointer && noHover && hasTouch && window.innerWidth < 1024) {
    return true;
  }
  return false;
}

export function useDevicePlatform(): {
  platform: DevicePlatform;
  isMobile: boolean;
} {
  const [isMobile, setIsMobile] = useState<boolean>(() => detectIsMobile());

  useEffect(() => {
    const update = () => {
      setIsMobile(detectIsMobile());
    };

    const mqlCoarse = window.matchMedia('(pointer: coarse)');
    const mqlHover = window.matchMedia('(hover: none)');

    window.addEventListener('resize', update);
    mqlCoarse.addEventListener('change', update);
    mqlHover.addEventListener('change', update);

    return () => {
      window.removeEventListener('resize', update);
      mqlCoarse.removeEventListener('change', update);
      mqlHover.removeEventListener('change', update);
    };
  }, []);

  return {
    platform: isMobile ? 'mobile' : 'desktop',
    isMobile,
  };
}
