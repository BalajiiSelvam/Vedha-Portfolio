import { useEffect, useState } from 'react';

const MOBILE_UA_REGEX =
  /Android.+Mobile|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Windows Phone|webOS|Mobile Safari/i;

const MOBILE_MAX_WIDTH = 768;

interface NavigatorWithUAData extends Navigator {
  userAgentData?: {
    mobile?: boolean;
  };
}

export function detectMobileDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  const nav = navigator as NavigatorWithUAData;
  if (nav.userAgentData?.mobile === true) {
    return true;
  }

  if (MOBILE_UA_REGEX.test(navigator.userAgent)) {
    return true;
  }

  const width = window.innerWidth;
  const height = window.innerHeight;

  // Narrow mobile viewport (phones in portrait or responsive mobile preview)
  if (width < MOBILE_MAX_WIDTH) {
    return true;
  }

  // Touch-primary handheld devices rotated into landscape
  const isCoarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  if (isCoarsePointer && Math.min(width, height) < 560) {
    return true;
  }

  return false;
}

export function useIsMobileDevice(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => detectMobileDevice());

  useEffect(() => {
    const handleViewportChange = () => {
      setIsMobile(detectMobileDevice());
    };

    window.addEventListener('resize', handleViewportChange, { passive: true });
    window.addEventListener('orientationchange', handleViewportChange, {
      passive: true,
    });

    return () => {
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('orientationchange', handleViewportChange);
    };
  }, []);

  return isMobile;
}
