import type { MemberId } from '@/calendar/mock-data';

export type TaskSection = 'Morning' | 'Afternoon' | 'Evening' | 'Chores';

type TaskSchedule = { repeat: 'daily' } | { repeat: 'once'; date: string };

export type Task = {
  id: string;
  member: MemberId;
  title: string;
  emoji: string;
  section?: TaskSection;
  schedule: TaskSchedule;
} & ({ kind: 'normal' } | { kind: 'rewarded'; stars: number });

const daily = { repeat: 'daily' } as const;

export const tasks: readonly Task[] = [
  { id: 'dad-coffee', member: 'dad', title: 'Start the coffee', emoji: '☕', section: 'Morning', schedule: daily, kind: 'normal' },
  { id: 'dad-walk', member: 'dad', title: 'Walk the dog', emoji: '🐕', section: 'Morning', schedule: daily, kind: 'normal' },
  { id: 'dad-groceries', member: 'dad', title: 'Pick up groceries', emoji: '🛒', section: 'Afternoon', schedule: { repeat: 'once', date: '2026-12-04' }, kind: 'normal' },
  { id: 'dad-schedule', member: 'dad', title: 'Check tomorrow’s schedule', emoji: '🗓️', section: 'Evening', schedule: daily, kind: 'normal' },
  { id: 'dad-dishes', member: 'dad', title: 'Load the dishwasher', emoji: '🍽️', section: 'Chores', schedule: daily, kind: 'normal' },
  { id: 'dad-bins', member: 'dad', title: 'Take bins to the curb', emoji: '♻️', section: 'Chores', schedule: { repeat: 'once', date: '2026-12-06' }, kind: 'normal' },
  { id: 'mom-lunch', member: 'mom', title: 'Pack school lunches', emoji: '🥪', section: 'Morning', schedule: daily, kind: 'normal' },
  { id: 'mom-laundry', member: 'mom', title: 'Start the laundry', emoji: '🧺', section: 'Morning', schedule: daily, kind: 'normal' },
  { id: 'mom-library', member: 'mom', title: 'Return library books', emoji: '📚', section: 'Afternoon', schedule: { repeat: 'once', date: '2026-12-05' }, kind: 'normal' },
  { id: 'mom-dinner', member: 'mom', title: 'Prep dinner', emoji: '🍲', section: 'Afternoon', schedule: daily, kind: 'normal' },
  { id: 'mom-plan', member: 'mom', title: 'Plan tomorrow’s meals', emoji: '📝', section: 'Evening', schedule: daily, kind: 'normal' },
  { id: 'mom-counter', member: 'mom', title: 'Wipe the kitchen counters', emoji: '🧽', section: 'Chores', schedule: daily, kind: 'normal' },
  { id: 'cleo-teeth', member: 'cleo', title: 'Brush teeth', emoji: '🪥', section: 'Morning', schedule: daily, kind: 'normal' },
  { id: 'cleo-dressed', member: 'cleo', title: 'Get dressed', emoji: '👕', section: 'Morning', schedule: daily, kind: 'normal' },
  { id: 'cleo-bed', member: 'cleo', title: 'Make the bed', emoji: '🛏️', section: 'Morning', schedule: daily, kind: 'rewarded', stars: 2 },
  { id: 'cleo-piano', member: 'cleo', title: 'Pack music for piano', emoji: '🎵', section: 'Afternoon', schedule: { repeat: 'once', date: '2026-12-03' }, kind: 'normal' },
  { id: 'cleo-read', member: 'cleo', title: 'Read before bed', emoji: '📖', section: 'Evening', schedule: daily, kind: 'normal' },
  { id: 'cleo-fold', member: 'cleo', title: 'Fold and put away laundry', emoji: '🧺', section: 'Chores', schedule: daily, kind: 'rewarded', stars: 4 },
  { id: 'cleo-vacuum', member: 'cleo', title: 'Vacuum the hallway', emoji: '🧹', section: 'Chores', schedule: { repeat: 'once', date: '2026-12-05' }, kind: 'rewarded', stars: 5 },
  { id: 'dawson-teeth', member: 'dawson', title: 'Brush teeth', emoji: '🪥', section: 'Morning', schedule: daily, kind: 'normal' },
  { id: 'dawson-dressed', member: 'dawson', title: 'Get dressed', emoji: '👕', section: 'Morning', schedule: daily, kind: 'normal' },
  { id: 'dawson-bed', member: 'dawson', title: 'Make the bed', emoji: '🛏️', section: 'Morning', schedule: daily, kind: 'rewarded', stars: 2 },
  { id: 'dawson-homework', member: 'dawson', title: 'Finish homework', emoji: '✏️', section: 'Afternoon', schedule: daily, kind: 'normal' },
  { id: 'dawson-backpack', member: 'dawson', title: 'Pack tomorrow’s backpack', emoji: '🎒', section: 'Evening', schedule: daily, kind: 'normal' },
  { id: 'dawson-dog', member: 'dawson', title: 'Refill the dog’s water bowl', emoji: '🐾', section: 'Chores', schedule: daily, kind: 'rewarded', stars: 3 },
  { id: 'dawson-recycle', member: 'dawson', title: 'Sort the recycling', emoji: '♻️', section: 'Chores', schedule: { repeat: 'once', date: '2026-12-06' }, kind: 'rewarded', stars: 4 },
];

export const mockCompletions = {
  '2026-12-03': ['dad-coffee', 'dad-walk', 'mom-lunch', 'cleo-teeth', 'cleo-dressed', 'cleo-bed', 'dawson-teeth', 'dawson-dressed', 'dawson-bed'],
};
