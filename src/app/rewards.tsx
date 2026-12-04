import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useBoardAppearance } from '@/calendar/board-appearance';
import { dateKey, minutesOfDay } from '@/calendar/dates';
import { memberIds, type MemberId } from '@/calendar/mock-data';
import { rewardFor, type Reward } from '@/rewards/mock-rewards';
import { RedemptionDialog } from '@/rewards/redemption-dialog';
import { RewardColumn } from '@/rewards/reward-column';
import { findRedemption } from '@/rewards/reward-progress';
import { useRewards } from '@/tasks/task-state';
import { boardScreen } from '@/ui/board-header';
import { useDisplayStyles } from '@/ui/display-provider';
import { MemberColumns } from '@/ui/member-columns';
import { colors, fonts } from '@/ui/theme';

type SelectedReward = { member: MemberId; rewardId: string; celebrate: boolean; scheduling: boolean };

export default function RewardsScreen() {
  const { hasBackdrop, textColor } = useBoardAppearance();
  const { progress, balances, redeem, unredeem, schedule } = useRewards();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { styles, control, scale } = useDisplayStyles(baseStyles);
  const [hideRedeemed, setHideRedeemed] = useState(false);
  const [selected, setSelected] = useState<SelectedReward | null>(null);
  const [pendingSchedule, setPendingSchedule] = useState<number | null>(null);
  const compact = width / scale < 700;
  const enabled = memberIds.filter((id) => progress.enabledMembers.includes(id));
  const selectedReward = selected && rewardFor(selected.rewardId);
  const redemption = selected && findRedemption(progress, selected.member, selected.rewardId);

  useEffect(() => {
    if (pendingSchedule === null || redemption?.scheduledAt !== pendingSchedule) return;
    const date = new Date(pendingSchedule);
    setPendingSchedule(null);
    setSelected(null);
    router.navigate({
      pathname: '/calendar', params: { date: dateKey(date), minute: String(minutesOfDay(date)) },
    });
  }, [pendingSchedule, redemption, router]);

  function selectReward(member: MemberId, reward: Reward, alreadyRedeemed: boolean) {
    if (!alreadyRedeemed) redeem(member, reward.id);
    setSelected({ member, rewardId: reward.id, celebrate: !alreadyRedeemed, scheduling: false });
  }

  return (
    <View style={[boardScreen.page, compact && boardScreen.compact]}>
      <View style={styles.toolbar}>
        <Text accessibilityRole="header" style={[styles.title, { color: textColor }]}>Rewards</Text>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: hideRedeemed }} aria-checked={hideRedeemed}
          onPress={() => setHideRedeemed((value) => !value)}
          style={[styles.filter, { minHeight: control(38) }, hideRedeemed && styles.filterActive]}>
          <Feather name={hideRedeemed ? 'eye-off' : 'eye'} size={control(16)} color={colors.accent} />
          <Text style={styles.filterLabel}>Hide redeemed</Text>
        </Pressable>
      </View>
      {enabled.length ? (
        <MemberColumns members={enabled} compact={compact} renderColumn={(id, size) => (
          <RewardColumn
            memberId={id} {...size} progress={progress} balance={balances[id]} hideRedeemed={hideRedeemed}
            hasBackdrop={hasBackdrop} onSelect={(reward, alreadyRedeemed) => selectReward(id, reward, alreadyRedeemed)}
          />
        )} />
      ) : (
        <Text style={[styles.empty, { color: textColor }]}>Enable rewards for a household member in Settings.</Text>
      )}
      {selected && selectedReward && redemption && (
        <RedemptionDialog
          reward={selectedReward} redemption={redemption} celebrate={selected.celebrate} scheduling={selected.scheduling}
          onConfirm={() => setSelected({ ...selected, celebrate: false, scheduling: true })}
          onClose={() => {
            setPendingSchedule(null);
            setSelected(selected.scheduling ? { ...selected, scheduling: false } : null);
          }}
          onUnredeem={() => { unredeem(redemption.member, redemption.rewardId); setSelected(null); }}
          onSchedule={(scheduledAt) => {
            schedule(redemption.member, redemption.rewardId, scheduledAt);
            setPendingSchedule(scheduledAt);
          }}
        />
      )}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontFamily: fonts.display, fontSize: 23, paddingLeft: 2 },
  filter: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 9, backgroundColor: colors.canvas, borderRadius: 12 },
  filterActive: { backgroundColor: colors.railActive },
  filterLabel: { color: colors.ink, fontFamily: fonts.bold, fontSize: 13 },
  empty: { fontFamily: fonts.regular, fontSize: 15, padding: 4 },
});
