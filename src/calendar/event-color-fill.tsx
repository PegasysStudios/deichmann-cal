import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { members, type MemberId } from '@/calendar/mock-data';

export type EventTones = readonly [string, ...string[]];

export function eventTones([first, ...rest]: readonly [MemberId, ...MemberId[]]): EventTones {
  return [members[first].tone, ...rest.map((id) => members[id].tone)];
}

export function EventColorFill({ tones, radius }: { tones: EventTones; radius: number }) {
  const [aspectRatio, setAspectRatio] = useState(1);
  const shared = tones.length > 1;
  const bandWidth = 100 / tones.length;
  // Center each diagonal on its divider and keep every band visible at both edges.
  const halfSlant = Math.min(bandWidth * 0.45, 40 / aspectRatio);

  return (
    <View
      aria-hidden pointerEvents="none"
      onLayout={shared ? ({ nativeEvent: { layout } }) => {
        if (layout.width > 0 && layout.height > 0) setAspectRatio(layout.width / layout.height);
      } : undefined}
      style={[StyleSheet.absoluteFill, styles.clip, { backgroundColor: tones[0], borderRadius: radius }]}
    >
      {shared && (
        <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          {tones.slice(1).map((tone, index) => {
            const boundary = bandWidth * (index + 1);
            return (
              <Polygon
                key={index} fill={tone}
                points={`${boundary + halfSlant},0 100,0 100,100 ${boundary - halfSlant},100`}
              />
            );
          })}
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
});
