import Feather from '@expo/vector-icons/Feather';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { memberIds, members } from '@/calendar/mock-data';
import { useRewards } from '@/tasks/task-state';
import { useDisplayStyles } from '@/ui/display-provider';
import { displayPresets, getDisplayScale } from '@/ui/display-sizing';
import { colors, fonts } from '@/ui/theme';

export default function SettingsScreen() {
  const { styles, preset, setPreset, diagonal, scale, control, storageError } = useDisplayStyles(baseStyles);
  const { progress, toggleMember } = useRewards();
  const autoSize = diagonal === null
    ? 'Standard size'
    : `About ${Math.round(diagonal)} inches detected`;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="never">
      <Text accessibilityRole="header" style={styles.title}>Settings</Text>
      <View style={[styles.panel, { maxWidth: control(580) }]}>
        <Text accessibilityRole="header" style={styles.heading}>Display size</Text>
        <Text style={styles.description}>Adjust text and navigation size on this device.</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Display size" style={styles.options}>
          {displayPresets.map(({ id, label }) => {
            const checked = preset === id;
            const percent = Math.round(getDisplayScale(id, diagonal) * 100);
            return (
              <Pressable
                key={id} accessibilityRole="radio" accessibilityState={{ checked }} aria-checked={checked}
                accessibilityLabel={id === 'auto' ? `${label}, ${autoSize}, ${percent} percent` : `${label}, ${percent} percent`}
                onPress={() => setPreset(id)}
                style={({ pressed }) => [
                  styles.option, { minHeight: control(49) }, checked && styles.selected, pressed && styles.pressed,
                ]}
              >
                <View style={[styles.indicator, { width: control(22), height: control(22) }, checked && styles.indicatorSelected]}>
                  {checked && <Feather name="check" size={control(14)} color={colors.canvas} />}
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionLabel}>{label}</Text>
                  {id === 'auto' && <Text style={styles.description}>{autoSize}</Text>}
                </View>
                <Text style={styles.description}>{percent}%</Text>
              </Pressable>
            );
          })}
        </View>
        <Text accessibilityLiveRegion="polite" style={styles.description}>
          {storageError ? 'Display size applied for this session. The setting could not be saved.' : `Current text size is ${Math.round(scale * 100)}%.`}
        </Text>
      </View>
      <View style={[styles.panel, { maxWidth: control(580) }]}>
        <Text accessibilityRole="header" style={styles.heading}>Rewards</Text>
        <Text style={styles.description}>Choose who appears on the Rewards tab.</Text>
        <View style={styles.options}>
          {memberIds.map((id) => (
            <View key={id} style={[styles.rewardOption, { minHeight: control(44) }]}>
              <Text style={styles.optionLabel}>{members[id].name}</Text>
              <Switch accessibilityLabel={`Rewards for ${members[id].name}`}
                value={progress.enabledMembers.includes(id)} onValueChange={() => toggleMember(id)}
                trackColor={{ true: colors.accent, false: colors.outline }} />
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const baseStyles = StyleSheet.create({
  page: { flex: 1 },
  content: { padding: 20, gap: 12 },
  title: { color: colors.ink, fontFamily: fonts.display, fontSize: 25 },
  panel: { width: '100%', borderRadius: 21, backgroundColor: colors.canvas, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 8 },
  heading: { color: colors.ink, fontFamily: fonts.bold, fontSize: 18 },
  description: { color: colors.muted, fontFamily: fonts.medium, fontSize: 13 },
  options: { gap: 5, marginVertical: 5 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 12, padding: 9, borderWidth: 1, borderColor: colors.line },
  selected: { borderColor: colors.outline, backgroundColor: colors.railActive },
  pressed: { opacity: 0.75 },
  indicator: { borderWidth: 1, borderColor: colors.accent, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  indicatorSelected: { backgroundColor: colors.accent },
  optionText: { flex: 1, minWidth: 0, gap: 2 },
  optionLabel: { color: colors.ink, fontFamily: fonts.bold, fontSize: 15 },
  rewardOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingHorizontal: 8 },
});
