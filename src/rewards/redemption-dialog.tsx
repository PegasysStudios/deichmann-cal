import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { members } from '@/calendar/mock-data';
import type { Reward } from '@/rewards/mock-rewards';
import type { Redemption } from '@/rewards/reward-progress';
import { RewardScheduleForm } from '@/rewards/reward-schedule-form';
import { useReducedMotion } from '@/ui/board-hooks';
import { useDisplayStyles } from '@/ui/display-provider';
import { colors, fonts, pastels } from '@/ui/theme';

const starColors = ['#FFCA46', '#FFE794', '#FFA64F', pastels.coral, '#BDA0EC', pastels.lightBlue, pastels.lightGreen];
const starPoints = Array.from({ length: 10 }, (_, index) => {
  const angle = index * Math.PI / 5 - Math.PI / 2;
  const radius = index % 2 === 0 ? 23 : 10;
  return `${24 + radius * Math.cos(angle)},${24 + radius * Math.sin(angle)}`;
}).join(' ');
const stars = Array.from({ length: 46 }, (_, index) => ({
  x: 0.25 + (index * 37 + 11) % 51 / 100,
  y: 0.29 + (index * 59 + 17) % 29 / 100,
  direction: index % 2 ? 1 : -1,
  drift: 0.15 + (index * 7) % 27 / 100,
  lift: 0.16 + (index * 9) % 29 / 100,
  delay: (index % 6) * 0.024,
  size: 20 + (index * 7) % 24,
  color: starColors[index % starColors.length],
}));
const dateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const scheduledFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

type Props = {
  reward: Reward;
  redemption: Redemption;
  celebrate: boolean;
  scheduling: boolean;
  onConfirm: () => void;
  onClose: () => void;
  onUnredeem: () => void;
  onSchedule: (scheduledAt: number) => void;
};

export function RedemptionDialog({ reward, redemption, celebrate, scheduling, onConfirm, onClose, onUnredeem, onSchedule }: Props) {
  const reducedMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const { width, height } = useWindowDimensions();
  const { styles, control } = useDisplayStyles(baseStyles);
  const animate = celebrate && !scheduling && !reducedMotion;
  const member = members[redemption.member];

  useEffect(() => {
    if (!animate) return;
    progress.setValue(0);
    const motion = Animated.timing(progress, {
      toValue: 1,
      duration: 2400,
      easing: Easing.linear,
      useNativeDriver: process.env.EXPO_OS !== 'web',
    });
    motion.start();
    return () => motion.stop();
  }, [animate, progress]);

  const panelScale = animate ? progress.interpolate({ inputRange: [0, 0.17, 0.3, 1], outputRange: [0.92, 1.015, 1, 1] }) : 1;

  return (
    <Modal visible transparent presentationStyle="overFullScreen" animationType="none"
      statusBarTranslucent onRequestClose={onClose}
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']}
    >
      <KeyboardAvoidingView style={styles.overlay} behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}
        accessibilityViewIsModal onAccessibilityEscape={onClose}>
        {animate && (
          <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
            {stars.map((star, index) => (
              <Animated.View key={index} style={[
                styles.particle,
                {
                  left: star.x * width,
                  top: star.y * height,
                  opacity: progress.interpolate({ inputRange: [0, star.delay + 0.04, star.delay + 0.12, 0.72, 1], outputRange: [0, 0, 1, 1, 0] }),
                  transform: [
                    { translateX: progress.interpolate({
                      inputRange: [0, star.delay + 0.3, 1], outputRange: [0, star.direction * star.drift * width * 0.72, star.direction * star.drift * width],
                    }) },
                    { translateY: progress.interpolate({ inputRange: [0, star.delay + 0.27, 1], outputRange: [0, -star.lift * height, 0.63 * height] }) },
                    { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${star.direction * (180 + star.size * 7)}deg`] }) },
                  ],
                },
              ]}>
                <Svg width={control(star.size)} height={control(star.size)} viewBox="0 0 48 48">
                  <Polygon points={starPoints} fill={star.color} stroke="#FFF4CD" strokeWidth={1.25} />
                </Svg>
              </Animated.View>
            ))}
          </View>
        )}
        <Animated.View style={[styles.dialog, { maxWidth: control(scheduling ? 410 : 360), transform: [{ scale: panelScale }] }]}>
          {!scheduling && (
            <Pressable accessibilityRole="button" accessibilityLabel="Close reward" onPress={onClose}
              style={[styles.close, { width: control(44), height: control(44) }]}>
              <Feather name="x" color={colors.muted} size={control(20)} />
            </Pressable>
          )}
          <ScrollView key={scheduling ? 'schedule' : 'receipt'} bounces={false} style={styles.dialogScroll}
            contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {scheduling ? (
              <RewardScheduleForm title={reward.title} scheduledAt={redemption.scheduledAt} onSchedule={onSchedule} onCancel={onClose} />
            ) : (
              <>
                <View aria-hidden style={[styles.emojiTile, { width: control(84), height: control(84), backgroundColor: member.track }]}>
                  <Text style={styles.emoji}>{reward.emoji}</Text>
                </View>
                <Text accessibilityRole="header" style={styles.title}>{reward.title}</Text>
                <Text style={styles.detail}>
                  {member.name} redeemed this for {redemption.stars} stars on {dateFormatter.format(redemption.redeemedAt)}.
                </Text>
                {redemption.scheduledAt !== undefined && (
                  <Text style={styles.detail}>Scheduled for {scheduledFormatter.format(redemption.scheduledAt)}.</Text>
                )}
                <Pressable accessibilityRole="button" onPress={onConfirm} style={[styles.confirm, { minHeight: control(48) }]}>
                  <Text style={styles.confirmLabel}>{redemption.scheduledAt === undefined ? 'Confirm' : 'Reschedule'}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={onUnredeem} style={[styles.unredeem, { minHeight: control(44) }]}>
                  <Text style={styles.unredeemLabel}>Unredeem</Text>
                </Pressable>
              </>
            )}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const baseStyles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: 'rgba(37, 48, 69, 0.43)' },
  particle: { position: 'absolute' },
  dialog: {
    width: '100%', maxHeight: '100%', backgroundColor: colors.canvas, borderRadius: 24, overflow: 'hidden',
    boxShadow: '0 16px 36px rgba(37, 48, 69, 0.29)',
  },
  dialogScroll: { flexGrow: 0, flexShrink: 1 },
  content: { padding: 19, gap: 9 },
  close: { position: 'absolute', top: 8, right: 8, zIndex: 1, alignItems: 'center', justifyContent: 'center' },
  emojiTile: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', borderRadius: 22, marginBottom: 3 },
  emoji: { fontSize: 50 },
  title: { fontFamily: fonts.display, color: colors.ink, fontSize: 27, textAlign: 'center' },
  detail: { fontFamily: fonts.regular, color: colors.muted, fontSize: 14, marginBottom: 6, textAlign: 'center' },
  confirm: { backgroundColor: '#266C9A', borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  confirmLabel: { fontFamily: fonts.bold, color: colors.canvas, fontSize: 14 },
  unredeem: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  unredeemLabel: { fontFamily: fonts.bold, color: colors.accent, fontSize: 13 },
});
