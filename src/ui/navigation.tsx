import Feather from '@expo/vector-icons/Feather';
import { Link, usePathname } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { familyName } from '@/ui/board-header';
import { useDisplayStyles } from '@/ui/display-provider';
import { colors, fonts, navigationRailWidth } from '@/ui/theme';

type IconName = ComponentProps<typeof Feather>['name'];

export const destinations = [
  { path: '/', name: 'Home', monogram: familyName.charAt(0) },
  { path: '/calendar', name: 'Calendar', icon: 'calendar' },
  { path: '/lists', name: 'Lists', icon: 'list' },
  { path: '/tasks', name: 'Tasks', icon: 'check-square' },
  { path: '/rewards', name: 'Rewards', icon: 'award' },
  { path: '/meals', name: 'Meals', icon: 'coffee' },
  { path: '/recipes', name: 'Recipes', icon: 'book-open' },
  { path: '/photos', name: 'Photos', icon: 'image' },
  { path: '/sleep', name: 'Sleep', icon: 'moon' },
  { path: '/settings', name: 'Settings', icon: 'settings' },
] as const satisfies readonly ({ path: string; name: string } & ({ icon: IconName } | { monogram: string }))[];

const railTabs = destinations.slice(0, -2);

export function Navigation({ landscape }: { landscape: boolean }) {
  const pathname = usePathname();
  const { styles, control } = useDisplayStyles(baseStyles);
  const itemSize = landscape
    ? { minHeight: control(68), paddingVertical: control(12) }
    : { minWidth: control(61), minHeight: control(48), borderRadius: control(17) };

  function renderItem(item: (typeof destinations)[number]) {
    const selected = pathname === item.path;
    const color = selected ? colors.ink : colors.railText;

    return (
      <View key={item.path} style={landscape ? styles.railTab : item.path === '/sleep' && styles.barDivider}>
        <Link href={item.path} asChild replace>
          <Pressable
            accessibilityRole="tab" accessibilityLabel={item.name}
            accessibilityState={{ selected }} aria-selected={selected}
          >
            {({ pressed }) => (
              // Link's slot merges style objects, so keep the pressed styling on the inner view.
              <View style={[
                styles.item, landscape ? styles.railItem : styles.barItem, itemSize,
                selected && styles.selected, pressed && styles.pressed,
              ]}>
                {'monogram' in item ? (
                  <Text aria-hidden style={[styles.monogram, { color }]}>{item.monogram}</Text>
                ) : (
                  <>
                    <Feather name={item.icon} size={control(landscape ? 21 : 19)} color={color} />
                    <Text numberOfLines={1} style={[styles.label, { color }]}>{item.name}</Text>
                  </>
                )}
              </View>
            )}
          </Pressable>
        </Link>
      </View>
    );
  }

  return (
    <View accessibilityRole="tablist" accessibilityLabel="Sections"
      style={[styles.bar, landscape && { width: control(navigationRailWidth) }]}>
      <ScrollView
        horizontal={!landscape}
        style={landscape && styles.railScroll}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={landscape ? undefined : styles.barContent}
      >
        {(landscape ? railTabs : destinations).map(renderItem)}
      </ScrollView>
      {landscape && <View style={styles.railFooter}>{destinations.slice(-2).map(renderItem)}</View>}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  bar: { backgroundColor: colors.rail },
  railScroll: { flex: 1, minHeight: 0 },
  railFooter: { borderTopWidth: 1, borderTopColor: colors.outline },
  railTab: { width: '100%' },
  barContent: { flexGrow: 1, justifyContent: 'space-between', gap: 3, padding: 6 },
  item: { justifyContent: 'center', alignItems: 'center', gap: 3 },
  railItem: { width: '100%', paddingHorizontal: 8 },
  barItem: { paddingHorizontal: 4 },
  barDivider: { marginLeft: 4, paddingLeft: 4, borderLeftWidth: 1, borderLeftColor: colors.outline },
  selected: { backgroundColor: colors.railActive },
  pressed: { opacity: 0.72 },
  label: { fontFamily: fonts.medium, fontSize: 12 },
  monogram: { fontFamily: fonts.display, fontSize: 25, lineHeight: 30 },
});
