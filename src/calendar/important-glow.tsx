import { memo, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, FeGaussianBlur, Filter, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { EventTones } from '@/calendar/event-color-fill';
import { pastels } from '@/ui/theme';

type Props = {
  width: number;
  height: number;
  radius: number;
  tones: EventTones;
};

const spread = 40;
const edge = 1.5;
// Slightly stronger tones keep the glow visible against the light calendar.
const glowTones: Record<string, string> = {
  [pastels.lightGreen]: '#4BD882',
  [pastels.lightBlue]: '#31C9D5',
  [pastels.coral]: '#FC837D',
  [pastels.lightCoral]: '#FF9A99',
  [pastels.lightPurple]: '#C88BCB',
};

export const ImportantGlow = memo(function ImportantGlow({ width, height, radius, tones }: Props) {
  const id = 'event-glow-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const svgWidth = width + spread * 2;
  const svgHeight = height + spread * 2;
  const frame = {
    x: spread - edge, y: spread - edge,
    width: width + edge * 2, height: height + edge * 2, rx: radius + edge,
  };
  const filterBounds = { x: 0, y: 0, width: svgWidth, height: svgHeight, filterUnits: 'userSpaceOnUse' } as const;
  const [primary] = tones;
  const shared = tones.length > 1;
  const fill = shared ? `url(#${id}-gradient)` : glowTones[primary] ?? primary;

  return (
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
      <Svg width={svgWidth} height={svgHeight} style={styles.canvas}>
        <Defs>
          {shared && (
            <LinearGradient id={`${id}-gradient`} x1="0%" y1="0%" x2="100%" y2="0%">
              {tones.map((color, index) => (
                <Stop key={index} offset={index / (tones.length - 1)} stopColor={glowTones[color] ?? color} />
              ))}
            </LinearGradient>
          )}
          <Filter id={`${id}-near`} {...filterBounds}>
            <FeGaussianBlur stdDeviation={7} />
          </Filter>
          <Filter id={`${id}-far`} {...filterBounds}>
            <FeGaussianBlur stdDeviation={14} />
          </Filter>
        </Defs>
        <Rect {...frame} fill={fill} opacity={0.62} filter={`url(#${id}-far)`} />
        <Rect {...frame} fill={fill} opacity={0.84} filter={`url(#${id}-near)`} />
        <Rect {...frame} fill={fill} />
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  canvas: { position: 'absolute', left: -spread, top: -spread },
});
