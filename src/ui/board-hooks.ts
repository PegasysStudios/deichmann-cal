import { createContext, createElement, use, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';

const timeFormatter = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
const BoardClock = createContext<Date | null>(null);

export function BoardClockProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const clock = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(clock);
  }, []);

  return createElement(BoardClock, { value: now }, children);
}

export function useBoardClock() {
  const now = use(BoardClock);
  if (!now) throw new Error('Board clock is unavailable outside the app layout.');
  return { now, time: timeFormatter.format(now) };
}

export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (process.env.EXPO_OS === 'web') {
      const preference = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(preference.matches);
      const update = ({ matches }: MediaQueryListEvent) => setReducedMotion(matches);
      preference.addEventListener('change', update);
      return () => preference.removeEventListener('change', update);
    }

    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReducedMotion(value);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reducedMotion;
}
