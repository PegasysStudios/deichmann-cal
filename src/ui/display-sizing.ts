export const displayPresets = [
  { id: 'auto', label: 'Auto' },
  { id: 'standard', label: 'Standard' },
  { id: 'wall-27', label: '27-inch wall display' },
  { id: 'wall-32', label: '32-inch wall display' },
] as const;

export type DisplayPreset = (typeof displayPresets)[number]['id'];

export type PhysicalMetrics = {
  widthPixels: number;
  heightPixels: number;
  xdpi: number;
  ydpi: number;
};

export function parseDisplayPreset(value: string | null): DisplayPreset {
  return displayPresets.find(({ id }) => id === value)?.id ?? 'auto';
}

export function estimateDiagonal(metrics: PhysicalMetrics | null): number | null {
  if (!metrics) return null;
  const { widthPixels, heightPixels, xdpi, ydpi } = metrics;
  if (![widthPixels, heightPixels, xdpi, ydpi].every(Number.isFinite)) return null;
  if (widthPixels <= 0 || heightPixels <= 0 || Math.min(xdpi, ydpi) < 30) return null;
  if (Math.max(xdpi, ydpi) / Math.min(xdpi, ydpi) > 1.25) return null;
  const diagonal = Math.hypot(widthPixels / xdpi, heightPixels / ydpi);
  return diagonal >= 3 && diagonal <= 90 ? diagonal : null;
}

export function getDisplayScale(preset: DisplayPreset, diagonal: number | null): number {
  if (preset === 'standard') return 1;
  if (preset === 'wall-27') return 1.45;
  if (preset === 'wall-32') return 1.65;
  // Standard-size tablets keep the default. Round wall-display estimates to 5% steps.
  const steps = Math.max(0, Math.min(13, Math.round(((diagonal ?? 16) - 16) * 0.8)));
  return (100 + steps * 5) / 100;
}
