import { createContext, use, type Dispatch, type SetStateAction } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { colors } from '@/ui/theme';

export type HeaderContrast = 'light' | 'dark';

export const backdrops = [
  { id: 'plain', label: 'Plain', source: undefined, fallback: colors.paper, contrast: 'dark' },
  { id: 'morning-clouds', label: 'Morning clouds', source: require('../../assets/backdrops/morning-clouds.jpg'), fallback: '#E8DFED', contrast: 'dark' },
  { id: 'quiet-coast', label: 'Quiet coast', source: require('../../assets/backdrops/quiet-coast.jpg'), fallback: '#263B50', contrast: 'light' },
  { id: 'sage-hills', label: 'Sage hills', source: require('../../assets/backdrops/sage-hills.jpg'), fallback: '#DDE7D2', contrast: 'dark' },
] as const satisfies readonly {
  id: string;
  label: string;
  source: ImageSourcePropType | undefined;
  fallback: string;
  contrast: HeaderContrast;
}[];

export type BoardAppearance = {
  backdropId: (typeof backdrops)[number]['id'];
  headerContrast?: HeaderContrast;
};

export const BoardAppearanceContext = createContext<{
  appearance: BoardAppearance;
  setAppearance: Dispatch<SetStateAction<BoardAppearance>>;
} | null>(null);

export function useBoardAppearance() {
  const context = use(BoardAppearanceContext);
  if (!context) throw new Error('Board appearance is unavailable outside the app layout.');
  const backdrop = backdrops.find(({ id }) => id === context.appearance.backdropId) ?? backdrops[0];
  const contrast = context.appearance.headerContrast ?? backdrop.contrast;
  return {
    ...context, backdrop, contrast,
    hasBackdrop: backdrop.source !== undefined,
    textColor: contrast === 'light' ? colors.canvas : colors.ink,
  };
}
