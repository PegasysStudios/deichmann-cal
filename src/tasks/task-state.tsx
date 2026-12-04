import { createContext, use, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { MemberId } from '@/calendar/mock-data';
import {
  redeemReward, restoreRewardProgress, rewardBalances, scheduleReward, toggleRewardMember, unredeemReward, type RewardProgress,
} from '@/rewards/reward-progress';
import { readTaskCompletions, starBalances, toggleTask, type TaskCompletions } from '@/tasks/task-progress';
import { readTaskProgress, writeTaskProgress } from '@/tasks/task-storage';

const TaskContext = createContext<{
  completions: TaskCompletions;
  balances: Record<MemberId, number>;
  toggle: (day: string, id: string) => void;
} | null>(null);

const RewardsContext = createContext<{
  progress: RewardProgress;
  balances: Record<MemberId, number>;
  toggleMember: (member: MemberId) => void;
  redeem: (member: MemberId, rewardId: string) => void;
  schedule: (member: MemberId, rewardId: string, scheduledAt: number) => void;
  unredeem: (member: MemberId, rewardId: string) => void;
} | null>(null);

type HouseholdProgress = { completions: TaskCompletions; rewards: RewardProgress };

function loadProgress(): HouseholdProgress {
  try {
    const saved: unknown = JSON.parse(readTaskProgress() ?? 'null');
    if (saved && typeof saved === 'object' && 'completions' in saved) {
      return {
        completions: readTaskCompletions(saved.completions),
        rewards: restoreRewardProgress('rewards' in saved ? saved.rewards : null),
      };
    }
    return { completions: readTaskCompletions(saved), rewards: restoreRewardProgress(null) };
  } catch {
    return { completions: readTaskCompletions(null), rewards: restoreRewardProgress(null) };
  }
}

export function TaskProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(loadProgress);
  const { completions, rewards } = progress;
  const balances = useMemo(() => rewardBalances(starBalances(completions), rewards), [completions, rewards]);
  const pendingWrite = useRef(Promise.resolve());
  const savedProgress = useRef(progress);

  useEffect(() => {
    if (savedProgress.current === progress) return;
    savedProgress.current = progress;
    const snapshot = JSON.stringify(progress);
    pendingWrite.current = pendingWrite.current.then(() => writeTaskProgress(snapshot)).catch(() => {
      // Keep the current session usable when local storage is unavailable.
    });
  }, [progress]);

  function redeem(member: MemberId, rewardId: string) {
    const redeemedAt = Date.now();
    setProgress((previous) => {
      const next = redeemReward(previous.rewards, starBalances(previous.completions), member, rewardId, redeemedAt);
      return next === previous.rewards ? previous : { ...previous, rewards: next };
    });
  }

  return <TaskContext value={{
    completions, balances,
    toggle: (day, id) => setProgress((previous) => {
      const next = toggleTask(previous.completions, day, id);
      return next === previous.completions ? previous : { ...previous, completions: next };
    }),
  }}>
    <RewardsContext value={{
      progress: rewards, balances, redeem,
      schedule: (member, rewardId, scheduledAt) => {
        const now = Date.now();
        setProgress((previous) => {
          const next = scheduleReward(previous.rewards, member, rewardId, scheduledAt, now);
          return next === previous.rewards ? previous : { ...previous, rewards: next };
        });
      },
      toggleMember: (member) => setProgress((previous) => ({ ...previous, rewards: toggleRewardMember(previous.rewards, member) })),
      unredeem: (member, rewardId) => setProgress((previous) => {
        const next = unredeemReward(previous.rewards, member, rewardId);
        return next === previous.rewards ? previous : { ...previous, rewards: next };
      }),
    }}>{children}</RewardsContext>
  </TaskContext>;
}

export function useRewards() {
  const state = use(RewardsContext);
  if (!state) throw new Error('Rewards are unavailable outside the app layout.');
  return state;
}

export function useTasks() {
  const state = use(TaskContext);
  if (!state) throw new Error('Task progress is unavailable outside the app layout.');
  return state;
}
