import Feather from '@expo/vector-icons/Feather';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { members, type MemberId } from '@/calendar/mock-data';
import { rewards, type Reward } from '@/rewards/mock-rewards';
import { findRedemption, type RewardProgress } from '@/rewards/reward-progress';
import { useDisplayStyles } from '@/ui/display-provider';
import { colors, fonts } from '@/ui/theme';

type Props = {
  memberId: MemberId;
  width: number;
  height: number;
  balance: number;
  progress: RewardProgress;
  hideRedeemed: boolean;
  hasBackdrop: boolean;
  onSelect: (reward: Reward, alreadyRedeemed: boolean) => void;
};

export function RewardColumn({ memberId, width, height, balance, progress, hideRedeemed, hasBackdrop, onSelect }: Props) {
  const { styles, control, scale } = useDisplayStyles(baseStyles);
  const member = members[memberId];
  const compact = width / scale < 150;
  const avatarSize = Math.min(control(54), Math.round(width * 0.34));
  const controlWidth = { maxWidth: control(196) };
  const cards = rewards.filter((reward) => reward.members.includes(memberId))
    .map((reward) => ({ reward, redeemed: findRedemption(progress, memberId, reward.id) !== undefined }))
    .filter(({ redeemed }) => !hideRedeemed || !redeemed);

  return (
    <View style={[styles.column, compact && styles.compactColumn, { width, height }]}>
      <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: member.track, opacity: hasBackdrop ? 0.86 : 1 }]} />
      <View style={[styles.header, compact && styles.compactHeader]}>
        <View aria-hidden style={[styles.avatar, { width: avatarSize, height: avatarSize, backgroundColor: member.accent }]}>
          <Text style={[styles.initial, { fontSize: Math.round(avatarSize * 0.38) }]}>{member.initial}</Text>
        </View>
        <View style={styles.memberInfo}>
          <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}
            style={[styles.name, compact && styles.compactName]}>{member.name}</Text>
          <View accessible accessibilityLabel={`${balance} stars`} style={styles.balance}>
            <Text aria-hidden style={styles.star}>★</Text>
            <Text aria-hidden numberOfLines={1} style={styles.balanceText}>{balance}</Text>
          </View>
        </View>
      </View>
      <ScrollView
        nestedScrollEnabled directionalLockEnabled style={styles.scroll} contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never"
      >
        {cards.length === 0 && <Text style={styles.empty}>No rewards to show</Text>}
        {cards.map(({ reward, redeemed }) => {
          const remaining = reward.stars - balance;
          const earned = Math.max(0, Math.min(balance, reward.stars));
          const affordable = remaining <= 0;

          return (
            <View key={reward.id} style={[styles.card, compact && styles.compactCard]}>
              <Text aria-hidden style={[styles.emoji, compact && styles.compactEmoji]}>{reward.emoji}</Text>
              <Text numberOfLines={3} style={[styles.title, compact && styles.compactTitle]}>{reward.title}</Text>
              {redeemed || affordable ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={redeemed ? `View redeemed reward, ${reward.title}` : `Redeem ${reward.title} for ${reward.stars} stars`}
                  onPress={() => onSelect(reward, redeemed)}
                  style={({ pressed }) => [
                    styles.cardControl, controlWidth, styles.redeem, compact && styles.compactRedeem,
                    { backgroundColor: redeemed ? member.track : member.accent, minHeight: control(compact ? 44 : 48) },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.actionText, compact && styles.compactAction, { color: redeemed ? member.accent : colors.canvas }]}>
                    {redeemed ? 'Redeemed' : 'Redeem'}
                  </Text>
                  {redeemed ? (
                    <Feather aria-hidden name="check" color={member.accent} size={control(14)} />
                  ) : (
                    <Text aria-hidden style={[styles.actionText, compact && styles.compactAction, styles.actionCost]}>★ {reward.stars}</Text>
                  )}
                </Pressable>
              ) : (
                <View
                  accessible accessibilityRole="progressbar"
                  accessibilityLabel={reward.title}
                  accessibilityValue={{ min: 0, max: reward.stars, now: earned, text: `${remaining} more ${remaining === 1 ? 'star' : 'stars'}` }}
                  style={[styles.cardControl, controlWidth, styles.meter, { backgroundColor: member.track, minHeight: control(compact ? 28 : 34) }]}
                >
                  <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
                    <View style={{ width: `${100 * earned / reward.stars}%`, height: '100%', backgroundColor: member.tone }} />
                  </View>
                  <Text aria-hidden style={[styles.meterText, compact && styles.compactAction]}>
                    {remaining} more {remaining === 1 ? 'star' : 'stars'}
                  </Text>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const baseStyles = StyleSheet.create({
  column: { flexShrink: 0, minHeight: 0, borderRadius: 23, paddingHorizontal: 11, paddingTop: 13, gap: 12, overflow: 'hidden' },
  compactColumn: { paddingHorizontal: 5, paddingTop: 8, borderRadius: 14, gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  compactHeader: { flexDirection: 'column', alignItems: 'center', gap: 4 },
  avatar: { alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  initial: { color: colors.canvas, fontFamily: fonts.bold },
  memberInfo: { minWidth: 0, gap: 3 },
  name: { color: colors.ink, fontFamily: fonts.display, fontSize: 24 },
  compactName: { fontSize: 14 },
  balance: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: '#FFFFFF9E' },
  balanceText: { color: colors.ink, fontFamily: fonts.bold, fontSize: 12, fontVariant: ['tabular-nums'] },
  star: { color: '#98600F', fontSize: 13 },
  scroll: { flex: 1, minHeight: 0 },
  scrollContent: { gap: 9, paddingBottom: 14 },
  card: { backgroundColor: '#FFFFFFF0', borderRadius: 36, paddingHorizontal: 11, paddingVertical: 22, gap: 7 },
  compactCard: { paddingHorizontal: 5, paddingVertical: 10, borderRadius: 22, gap: 4 },
  emoji: { textAlign: 'center', fontSize: 36, lineHeight: 47 },
  compactEmoji: { fontSize: 23, lineHeight: 33 },
  title: { color: colors.ink, fontFamily: fonts.display, fontSize: 19, textAlign: 'center' },
  compactTitle: { fontSize: 12 },
  cardControl: { alignSelf: 'center', width: '90%' },
  redeem: {
    flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', alignItems: 'center', justifyContent: 'center',
    borderRadius: 999, gap: 4, paddingHorizontal: 5, paddingVertical: 4,
  },
  compactRedeem: { flexDirection: 'column', flexWrap: 'nowrap', gap: 2 },
  pressed: { opacity: 0.72 },
  actionText: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, includeFontPadding: false, flexShrink: 1, textAlign: 'center' },
  actionCost: { color: '#FFE7AB' },
  compactAction: { fontSize: 11, lineHeight: 14 },
  meter: { borderRadius: 999, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', paddingVertical: 4, paddingHorizontal: 5 },
  meterText: { color: colors.ink, fontFamily: fonts.bold, fontSize: 14, textAlign: 'center' },
  empty: { color: colors.muted, fontFamily: fonts.medium, fontSize: 13, paddingVertical: 6 },
});
