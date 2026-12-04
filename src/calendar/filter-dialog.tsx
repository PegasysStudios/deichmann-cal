import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { eventTypes, type EventType } from '@/calendar/mock-data';
import { useDisplayStyles } from '@/ui/display-provider';
import { colors, fonts } from '@/ui/theme';

type Props = {
  open: boolean;
  selected: ReadonlySet<EventType>;
  importantOnly: boolean;
  onToggle: (type: EventType) => void;
  onToggleImportant: () => void;
  onShowAll: () => void;
  onClose: () => void;
};

function FilterOption({ label, checked, marker, onPress }: {
  label: string;
  checked: boolean;
  marker: ReactNode;
  onPress: () => void;
}) {
  const { styles, control } = useDisplayStyles(baseStyles);
  const checkSize = control(23);
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      aria-checked={checked}
      onPress={onPress}
      style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
    >
      <View style={styles.marker}>{marker}</View>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.checkbox, { width: checkSize, height: checkSize }, checked && styles.checked]}>
        {checked && <Feather name="check" size={control(16)} color="#FFFFFF" />}
      </View>
    </Pressable>
  );
}

export function FilterDialog({ open, selected, importantOnly, onToggle, onToggleImportant, onShowAll, onClose }: Props) {
  const { height } = useWindowDimensions();
  const { styles, control } = useDisplayStyles(baseStyles);
  const topInset = height < 500 ? 12 : 52;

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.overlay, { paddingTop: topInset }]} onAccessibilityEscape={onClose}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
        <View style={[styles.dialog, { maxWidth: control(344), maxHeight: height - topInset - 16 }]} accessibilityViewIsModal>
          <View style={styles.heading}>
            <Text accessibilityRole="header" style={styles.title}>Event types</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close filters"
              onPress={onClose}
              hitSlop={6}
              style={styles.close}
            >
              <Feather name="x" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <ScrollView bounces={false} keyboardShouldPersistTaps="handled" style={styles.options}>
            <FilterOption
              label="Important only"
              checked={importantOnly}
              onPress={onToggleImportant}
              marker={<Feather name="star" size={14} color={colors.accent} />}
            />
            {eventTypes.map(({ id, label, color }) => (
              <FilterOption
                key={id}
                label={label}
                checked={selected.has(id)}
                onPress={() => onToggle(id)}
                marker={<View style={[styles.dot, { backgroundColor: color }]} />}
              />
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable onPress={onShowAll} accessibilityRole="button" style={styles.showAll}>
              <Text style={styles.showAllText}>Show all</Text>
            </Pressable>
            <Pressable onPress={onClose} accessibilityRole="button" style={styles.done}>
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const baseStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(40, 52, 72, 0.15)', alignItems: 'flex-end', padding: 16 },
  dialog: {
    width: '100%', borderRadius: 23, backgroundColor: colors.canvas,
    borderWidth: 1, borderColor: colors.line, padding: 16, boxShadow: '0 12px 36px rgba(40, 52, 72, 0.18)',
  },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  title: { color: colors.ink, fontFamily: fonts.bold, fontSize: 20, flexShrink: 1 },
  close: { minWidth: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  options: { flexGrow: 0, flexShrink: 1, minHeight: 0 },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 46, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  optionPressed: { backgroundColor: colors.paper },
  marker: { width: 15, alignItems: 'center' },
  dot: { width: 11, height: 11, borderRadius: 6 },
  label: { flex: 1, color: colors.ink, fontFamily: fonts.medium, fontSize: 15 },
  checkbox: {
    borderRadius: 7, borderWidth: 1.5, borderColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  checked: { backgroundColor: colors.accent },
  footer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, gap: 12 },
  showAll: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
  showAllText: { color: colors.accent, fontFamily: fonts.bold, fontSize: 14 },
  done: { minHeight: 44, paddingHorizontal: 21, justifyContent: 'center', borderRadius: 16, backgroundColor: colors.accent },
  doneText: { color: '#FFFFFF', fontFamily: fonts.bold, fontSize: 14 },
});
