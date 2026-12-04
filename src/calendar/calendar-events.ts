import { useMemo } from 'react';
import { addDays, dateKey, minutesOfDay } from '@/calendar/dates';
import { days, timedEvents, type CalendarTimedEvent } from '@/calendar/mock-data';
import { rewardFor } from '@/rewards/mock-rewards';
import type { Redemption } from '@/rewards/reward-progress';
import { useRewards } from '@/tasks/task-state';

export type DatedTimedEvent = CalendarTimedEvent & { date: string };
const sampleEvents: DatedTimedEvent[] = timedEvents.map(({ day, ...event }) => ({ ...event, date: days[day].id }));
const minutesPerDay = 24 * 60;
const rewardDuration = 60;

export function calendarEvents(redemptions: readonly Redemption[]) {
  const scheduled: DatedTimedEvent[] = [];
  for (const redemption of redemptions) {
    const reward = rewardFor(redemption.rewardId);
    if (redemption.scheduledAt === undefined || !reward) continue;
    const startDate = new Date(redemption.scheduledAt);
    const start = minutesOfDay(startDate);
    const end = start + rewardDuration;
    const event: DatedTimedEvent = {
      id: `reward-${redemption.member}-${reward.id}`, title: reward.title,
      type: 'family', members: [redemption.member], date: dateKey(startDate), start, end: Math.min(end, minutesPerDay),
    };
    scheduled.push(event);
    if (end > minutesPerDay) {
      scheduled.push({
        ...event, id: `${event.id}-continued`, date: dateKey(addDays(startDate, 1)),
        start: 0, end: end - minutesPerDay,
      });
    }
  }
  return [...sampleEvents, ...scheduled];
}

export function useCalendarEvents() {
  const { progress: { redemptions } } = useRewards();
  return useMemo(() => calendarEvents(redemptions), [redemptions]);
}
