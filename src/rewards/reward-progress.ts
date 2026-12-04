import { memberIds, type MemberId } from '@/calendar/mock-data';
import { defaultRewardMembers, rewardFor } from '@/rewards/mock-rewards';

export type Redemption = {
  member: MemberId;
  rewardId: string;
  stars: number;
  redeemedAt: number;
  scheduledAt?: number;
};

export type RewardProgress = {
  enabledMembers: readonly MemberId[];
  redemptions: readonly Redemption[];
};

const initialRewardProgress: RewardProgress = { enabledMembers: defaultRewardMembers, redemptions: [] };

function isMember(value: unknown): value is MemberId {
  return memberIds.some((id) => id === value);
}

export function findRedemption(progress: RewardProgress, member: MemberId, rewardId: string) {
  return progress.redemptions.find((item) => item.member === member && item.rewardId === rewardId);
}

export function rewardBalances(earned: Record<MemberId, number>, progress: RewardProgress) {
  const balances = { ...earned };
  for (const redemption of progress.redemptions) balances[redemption.member] -= redemption.stars;
  return balances;
}

export function toggleRewardMember(progress: RewardProgress, member: MemberId): RewardProgress {
  const enabledMembers = progress.enabledMembers.includes(member)
    ? progress.enabledMembers.filter((id) => id !== member)
    : [...progress.enabledMembers, member];
  return { ...progress, enabledMembers };
}

export function redeemReward(
  progress: RewardProgress, earned: Record<MemberId, number>, member: MemberId, rewardId: string, redeemedAt: number,
): RewardProgress {
  const reward = rewardFor(rewardId);
  if (!reward?.members.includes(member) || !progress.enabledMembers.includes(member) || findRedemption(progress, member, rewardId)) return progress;
  if (rewardBalances(earned, progress)[member] < reward.stars) return progress;
  return { ...progress, redemptions: [...progress.redemptions, { member, rewardId, stars: reward.stars, redeemedAt }] };
}

export function unredeemReward(progress: RewardProgress, member: MemberId, rewardId: string): RewardProgress {
  const redemption = findRedemption(progress, member, rewardId);
  if (!redemption) return progress;
  return { ...progress, redemptions: progress.redemptions.filter((item) => item !== redemption) };
}

function isTimestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(new Date(value).getTime());
}

export function scheduleReward(
  progress: RewardProgress, member: MemberId, rewardId: string, scheduledAt: number, now: number,
): RewardProgress {
  if (!isTimestamp(scheduledAt) || scheduledAt < now) return progress;
  const redemption = findRedemption(progress, member, rewardId);
  if (!redemption || redemption.scheduledAt === scheduledAt) return progress;
  return {
    ...progress,
    redemptions: progress.redemptions.map((item) => item === redemption ? { ...item, scheduledAt } : item),
  };
}

export function restoreRewardProgress(value: unknown): RewardProgress {
  if (!value || typeof value !== 'object') return initialRewardProgress;
  const { enabledMembers, redemptions } = value as { enabledMembers?: unknown; redemptions?: unknown };
  const restored: Redemption[] = [];
  const seen = new Set<string>();
  if (Array.isArray(redemptions)) {
    for (const item of redemptions) {
      if (!item || typeof item !== 'object') continue;
      const { member, rewardId, stars, redeemedAt, scheduledAt } = item;
      if (!isMember(member) || typeof rewardId !== 'string' || !rewardFor(rewardId)?.members.includes(member)) continue;
      if (!Number.isSafeInteger(stars) || stars <= 0 || !isTimestamp(redeemedAt)) continue;
      const key = `${member}:${rewardId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      restored.push({ member, rewardId, stars, redeemedAt, scheduledAt: isTimestamp(scheduledAt) ? scheduledAt : undefined });
    }
  }
  return {
    enabledMembers: Array.isArray(enabledMembers) ? [...new Set(enabledMembers.filter(isMember))] : defaultRewardMembers,
    redemptions: restored,
  };
}
