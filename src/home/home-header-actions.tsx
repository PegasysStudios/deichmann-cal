import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { BackdropDialog } from '@/calendar/backdrop-dialog';
import { useBoardAppearance } from '@/calendar/board-appearance';
import { boardHeaderAction } from '@/ui/board-header';
import { colors, fonts } from '@/ui/theme';
import { useDisplayStyles } from '@/ui/display-provider';

const actions = [
  { name: 'Timer', icon: 'clock' },
  { name: 'Customize', icon: 'grid' },
] as const;

export function HomeHeaderActions({ light }: { light: boolean }) {
  const { width } = useWindowDimensions();
  const { styles, control, scale } = useDisplayStyles(baseStyles);
  const { appearance, setAppearance, contrast, textColor } = useBoardAppearance();
  const [backdropOpen, setBackdropOpen] = useState(false);
  const actionSize = { minHeight: control(44), minWidth: control(44) };
  const showLabels = width / scale >= 520;

  return (
    <>
      {actions.map(({ name, icon }) => (
        <View key={name} accessibilityRole="button" accessibilityLabel={name}
          accessibilityState={{ disabled: true }} style={[styles.action, actionSize, light && styles.lightAction]}>
          <Feather name={icon} color={light ? textColor : colors.accent} size={control(16)} />
          {showLabels && <Text numberOfLines={1} style={[styles.label, { color: textColor }]}>{name}</Text>}
        </View>
      ))}
      <Pressable
        accessibilityLabel="Change board background"
        accessibilityRole="button"
        accessibilityState={{ expanded: backdropOpen }}
        aria-expanded={backdropOpen}
        onPress={() => setBackdropOpen(true)}
        style={({ pressed }) => [
          boardHeaderAction.button, actionSize, light && boardHeaderAction.light, pressed && boardHeaderAction.pressed,
        ]}
      >
        <Feather name="image" size={control(18)} color={textColor} />
      </Pressable>
      <BackdropDialog
        open={backdropOpen} backdropId={appearance.backdropId} contrast={contrast}
        onSelectBackdrop={(backdropId) => setAppearance((previous) => ({ ...previous, backdropId }))}
        onSelectContrast={(headerContrast) => setAppearance((previous) => ({ ...previous, headerContrast }))}
        onClose={() => setBackdropOpen(false)}
      />
    </>
  );
}

const baseStyles = StyleSheet.create({
  action: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    flexShrink: 1, paddingHorizontal: 10, borderRadius: 13, borderWidth: 1, borderColor: colors.line,
  },
  label: { flexShrink: 1, fontFamily: fonts.medium, fontSize: 13 },
  lightAction: { borderColor: '#FFFFFF83' },
});
