import { requireOptionalNativeModule } from 'expo';
import { createContext, use, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import { readDisplayPreference, writeDisplayPreference } from '@/ui/display-preference';
import { estimateDiagonal, getDisplayScale, parseDisplayPreset, type DisplayPreset, type PhysicalMetrics } from '@/ui/display-sizing';

type DisplaySizing = {
  preset: DisplayPreset;
  setPreset: (preset: DisplayPreset) => void;
  diagonal: number | null;
  scale: number;
  text: (size: number) => number;
  control: (size: number) => number;
  storageError: boolean;
};

const DisplaySizingContext = createContext<DisplaySizing | null>(null);

function loadPreset() {
  try {
    return parseDisplayPreset(readDisplayPreference());
  } catch {
    return 'auto';
  }
}

function detectDiagonal() {
  if (Platform.OS !== 'android') return null;
  try {
    const display = requireOptionalNativeModule<{ getPhysicalMetrics(): PhysicalMetrics | null }>('BoardDisplayMetrics');
    return estimateDiagonal(display?.getPhysicalMetrics() ?? null);
  } catch {
    return null;
  }
}

export function DisplaySizingProvider({ children }: { children: ReactNode }) {
  const [preset, setPreset] = useState<DisplayPreset>(loadPreset);
  const [diagonal] = useState(detectDiagonal);
  const [storageError, setStorageError] = useState(false);
  const pendingWrite = useRef(Promise.resolve());
  const scale = getDisplayScale(preset, diagonal);
  const sizes = useMemo(() => ({
    text: (size: number) => Math.round(size * scale),
    control: (size: number) => Math.round(size * (1 + (scale - 1) * 0.65)),
  }), [scale]);

  function selectPreset(next: DisplayPreset) {
    setPreset(next);
    pendingWrite.current = pendingWrite.current.then(async () => {
      try {
        await writeDisplayPreference(next);
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
    });
  }

  return (
    <DisplaySizingContext value={{ preset, setPreset: selectPreset, diagonal, scale, storageError, ...sizes }}>
      {children}
    </DisplaySizingContext>
  );
}

export function useDisplaySizing() {
  const sizing = use(DisplaySizingContext);
  if (!sizing) throw new Error('Display sizing is unavailable outside the app layout.');
  return sizing;
}

type Styles = Record<string, ViewStyle | TextStyle | ImageStyle>;

// Only typography scales here. Components opt in to larger controls where their layout has room.
export function useDisplayStyles<T extends Styles>(source: T) {
  const sizing = useDisplaySizing();
  const { text, scale } = sizing;
  const styles = useMemo(() => {
    if (scale === 1) return source;
    return StyleSheet.create(Object.fromEntries(
      Object.entries(source).map(([id, style]) => {
        const scaled = { ...style } as { fontSize?: number; lineHeight?: number };
        if (scaled.fontSize !== undefined) scaled.fontSize = text(scaled.fontSize);
        if (scaled.lineHeight !== undefined) scaled.lineHeight = text(scaled.lineHeight);
        return [id, scaled];
      }),
    )) as T;
  }, [source, text, scale]);
  return { styles, ...sizing };
}
