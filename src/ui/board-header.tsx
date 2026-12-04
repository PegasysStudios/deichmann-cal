import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useBoardAppearance } from '@/calendar/board-appearance';
import { mockWeather } from '@/calendar/mock-data';
import { useBoardClock } from '@/ui/board-hooks';
import { useDisplayStyles } from '@/ui/display-provider';
import { colors, fonts } from '@/ui/theme';

export const familyName = 'Deichmann Family';

export const boardScreen = StyleSheet.create({
  page: { flex: 1, minHeight: 0, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 14, gap: 12 },
  compact: { paddingHorizontal: 10, paddingTop: 9, paddingBottom: 10, gap: 9 },
});

export const boardHeaderAction = StyleSheet.create({
  button: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    paddingHorizontal: 11, borderWidth: 1, borderColor: colors.outline, borderRadius: 16,
  },
  light: { borderColor: '#FFFFFF83' },
  pressed: { opacity: 0.72 },
});

export function BoardHeader({ children }: { children?: ReactNode }) {
  const { time } = useBoardClock();
  const { contrast, textColor } = useBoardAppearance();
  const { width, fontScale } = useWindowDimensions();
  const { styles, text, control, scale } = useDisplayStyles(baseStyles);
  const layoutWidth = width / scale;
  const compact = layoutWidth < 700;
  const light = contrast === 'light';
  const ink = { color: textColor };

  return (
    <View style={[styles.inset, compact && styles.compactInset]}>
      <View style={[
        styles.header,
        { height: text((compact ? 67 : 56) + Math.max(0, fontScale - 1) * (compact ? 44 : 36)) },
      ]}>
        <View style={[styles.family, compact && styles.compactFamily]}>
          <Text accessibilityRole="header" numberOfLines={1} style={[
            styles.title, compact && styles.compactTitle, layoutWidth < 465 && styles.narrowTitle, ink,
          ]}>
            {familyName}
          </Text>
          <View style={[styles.status, !compact && styles.statusDivider, light && styles.lightStatusDivider]}>
            <Text style={[styles.time, ink]}>{time}</Text>
            <View style={styles.weather} accessible accessibilityLabel={`${mockWeather.description}, ${mockWeather.degrees} degrees Fahrenheit`}>
              <Feather name={mockWeather.icon} size={control(compact ? 17 : 21)} color={light ? '#FFE2A1' : '#926216'} />
              <Text style={[styles.time, ink]}>{mockWeather.degrees}°</Text>
            </View>
          </View>
        </View>
        <View style={[styles.actions, { width: text(layoutWidth < 520 ? 144 : 252) }]}>{children}</View>
      </View>
    </View>
  );
}

const baseStyles = StyleSheet.create({
  inset: { paddingHorizontal: 20, paddingTop: 14 },
  compactInset: { paddingHorizontal: 10, paddingTop: 10 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8,
    paddingHorizontal: 7, paddingVertical: 4, borderRadius: 15,
  },
  family: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 13 },
  compactFamily: { flexDirection: 'column', alignItems: 'flex-start', gap: 3 },
  title: { fontFamily: fonts.display, fontSize: 35, lineHeight: 42, flexShrink: 1, maxWidth: '100%' },
  compactTitle: { fontSize: 25, lineHeight: 30 },
  narrowTitle: { fontSize: 21, lineHeight: 26 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusDivider: { paddingLeft: 13, borderLeftWidth: 1, borderLeftColor: colors.line },
  lightStatusDivider: { borderLeftColor: '#FFFFFF70' },
  time: { fontFamily: fonts.medium, fontSize: 15, fontVariant: ['tabular-nums'] },
  weather: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  actions: { maxWidth: '52%', flexShrink: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
});
