import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (mounted) setReduced(!!v);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
      setReduced(!!v);
    });

    // Web: also listen to matchMedia
    let mql: MediaQueryList | null = null;
    let onChange: ((e: MediaQueryListEvent) => void) | null = null;
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia) {
      mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mql.matches) setReduced(true);
      onChange = (e) => setReduced(e.matches);
      mql.addEventListener?.('change', onChange);
    }

    return () => {
      mounted = false;
      // RN subscription cleanup
      // @ts-ignore
      if (typeof sub?.remove === 'function') sub.remove();
      // @ts-ignore
      else if (typeof sub === 'function') sub();
      if (mql && onChange) mql.removeEventListener?.('change', onChange);
    };
  }, []);

  return reduced;
}
