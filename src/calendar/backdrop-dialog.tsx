import Feather from '@expo/vector-icons/Feather';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { backdrops, type BoardAppearance, type HeaderContrast } from '@/calendar/board-appearance';
import { useDisplayStyles } from '@/ui/display-provider';
import { colors, fonts } from '@/ui/theme';

const contrastOptions = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
] as const;

type Props = {
  open: boolean;
  backdropId: BoardAppearance['backdropId'];
  contrast: HeaderContrast;
  onSelectBackdrop: (id: BoardAppearance['backdropId']) => void;
  onSelectContrast: (contrast: HeaderContrast) => void;
  onClose: () => void;
};

export function BackdropDialog({ open, backdropId, contrast, onSelectBackdrop, onSelectContrast, onClose }: Props) {
  const { height } = useWindowDimensions();
  const { styles, control } = useDisplayStyles(baseStyles);
  const topInset = height < 500 ? 12 : 52;

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.overlay, { paddingTop: topInset }]} onAccessibilityEscape={onClose}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
        <View style={[styles.dialog, { maxWidth: control(404), maxHeight: height - topInset - 16 }]} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>Board background</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close background picker" onPress={onClose} style={styles.close}>
              <Feather name="x" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <ScrollView bounces={false} style={styles.options} contentContainerStyle={styles.optionContent}>
            <View style={styles.previews} accessibilityRole="radiogroup" accessibilityLabel="Background image">
              {backdrops.map(({ id, label, source, fallback }) => {
                const selected = id === backdropId;
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="radio"
                    accessibilityLabel={label}
                    accessibilityState={{ checked: selected }}
                    aria-checked={selected}
                    onPress={() => onSelectBackdrop(id)}
                    style={[styles.preview, selected && styles.selectedPreview]}
                  >
                    <View style={[styles.thumbnail, { backgroundColor: fallback }]}>
                      {source && <Image source={source} resizeMode="cover" style={styles.photo} accessible={false} />}
                      {selected && (
                        <View style={styles.check}>
                          <Feather name="check" size={13} color="#FFFFFF" />
                        </View>
                      )}
                    </View>
                    <Text style={styles.previewLabel} numberOfLines={1}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.contrastGroup} accessibilityRole="radiogroup" accessibilityLabel="Header text">
              <Text style={styles.contrastLabel}>Header text</Text>
              <View style={styles.segments}>
                {contrastOptions.map(({ id, label }) => {
                  const selected = contrast === id;
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="radio"
                      accessibilityLabel={`${label} header text`}
                      accessibilityState={{ checked: selected }}
                      aria-checked={selected}
                      onPress={() => onSelectContrast(id)}
                      style={[styles.segment, selected && styles.selectedSegment]}
                    >
                      <Text style={styles.segmentLabel}>{label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          <Pressable accessibilityRole="button" onPress={onClose} style={styles.done}>
            <Text style={styles.doneLabel}>Done</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const baseStyles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'flex-end', padding: 16, backgroundColor: 'rgba(30, 40, 56, 0.34)' },
  dialog: { width: '100%', padding: 16, borderRadius: 23, backgroundColor: colors.canvas },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.ink, flexShrink: 1 },
  close: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  options: { minHeight: 0, flexGrow: 0, flexShrink: 1 },
  optionContent: { gap: 14, paddingBottom: 2 },
  previews: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  preview: { width: '48%', padding: 4, borderWidth: 2, borderColor: colors.line, borderRadius: 14 },
  selectedPreview: { borderColor: colors.accent },
  thumbnail: { height: 65, borderRadius: 8, overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  previewLabel: { fontFamily: fonts.medium, fontSize: 13, color: colors.ink, padding: 4 },
  check: { position: 'absolute', right: 4, top: 4, padding: 4, borderRadius: 11, backgroundColor: colors.accent },
  contrastGroup: { gap: 6 },
  contrastLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  segments: { flexDirection: 'row', borderRadius: 14, backgroundColor: colors.paper, padding: 3, gap: 4 },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 39, borderRadius: 11 },
  selectedSegment: { backgroundColor: colors.railActive },
  segmentLabel: { fontFamily: fonts.medium, fontSize: 14, color: colors.ink },
  done: { alignSelf: 'flex-end', justifyContent: 'center', minHeight: 44, paddingHorizontal: 20, marginTop: 12, borderRadius: 16, backgroundColor: colors.accent },
  doneLabel: { fontFamily: fonts.bold, fontSize: 14, color: '#FFFFFF' },
});
