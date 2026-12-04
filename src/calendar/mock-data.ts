import { pastels } from '@/ui/theme';

export const eventTypes = [
  { id: 'family', label: 'Family', color: pastels.lightCoral },
  { id: 'school', label: 'School', color: pastels.lightPurple },
  { id: 'work', label: 'Work', color: pastels.lightBlue },
  { id: 'activities', label: 'Activities', color: pastels.lightGreen },
  { id: 'appointments', label: 'Appointments', color: pastels.coral },
  { id: 'errands', label: 'Errands', color: '#C6D4E6' },
] as const;

export type EventType = (typeof eventTypes)[number]['id'];

export const members = {
  dad: { name: 'Dad', initial: 'D', stars: 0, tone: pastels.lightBlue, track: '#E2F3F2', accent: '#326B69' },
  mom: { name: 'Mom', initial: 'M', stars: 0, tone: pastels.coral, track: '#FDE5E4', accent: '#8C4A44' },
  cleo: { name: 'Cleo', initial: 'C', stars: 8, tone: pastels.lightPurple, track: '#F3EDF2', accent: '#694777' },
  dawson: { name: 'Dawson', initial: 'D', stars: 6, tone: pastels.lightGreen, track: '#ECF7EE', accent: '#466745' },
} as const;

export type MemberId = keyof typeof members;
export const memberIds = Object.keys(members) as MemberId[];

export const days = [
  { id: '2026-12-02', weekday: 'Wed', date: 2 },
  { id: '2026-12-03', weekday: 'Thu', date: 3 },
  { id: '2026-12-04', weekday: 'Fri', date: 4 },
  { id: '2026-12-05', weekday: 'Sat', date: 5 },
  { id: '2026-12-06', weekday: 'Sun', date: 6 },
] as const;

export const mockWeather = { degrees: 72, icon: 'sun', description: 'Sunny' } as const;

type EventDetails = {
  id: string;
  title: string;
  type: EventType;
  members: readonly [MemberId, ...MemberId[]];
  important?: boolean;
};
export type CalendarTimedEvent = EventDetails & { start: number; end: number };
export type TimedEvent = CalendarTimedEvent & { day: number };
export type AllDayEvent = EventDetails & { firstDay: number; lastDay: number };

export const allDayEvents: AllDayEvent[] = [
  { id: 'book-fair', title: 'School book fair', type: 'school', members: ['cleo'], firstDay: 0, lastDay: 0 },
  { id: 'field-trip', title: 'Bring field trip form', type: 'school', members: ['dawson'], firstDay: 1, lastDay: 1 },
  { id: 'visitors', title: 'Grandparents visiting', type: 'family', members: ['mom', 'dad'], firstDay: 3, lastDay: 4 },
];

export const timedEvents: TimedEvent[] = [
  { id: 'swim', day: 0, title: 'Swim practice', start: 540, end: 610, type: 'activities', members: ['dawson'], important: true },
  { id: 'store', day: 0, title: 'Pick up groceries', start: 635, end: 720, type: 'errands', members: ['dad'] },
  { id: 'lunch', day: 0, title: 'Lunch with Nana', start: 755, end: 845, type: 'family', members: ['mom'] },
  { id: 'work', day: 1, title: 'Team planning', start: 565, end: 650, type: 'work', members: ['dad'] },
  { id: 'dentist', day: 1, title: 'Dentist', start: 680, end: 755, type: 'appointments', members: ['mom', 'dawson'], important: true },
  { id: 'piano', day: 1, title: 'Piano lesson', start: 930, end: 985, type: 'activities', members: ['cleo'] },
  { id: 'review', day: 2, title: 'Project review', start: 525, end: 585, type: 'work', members: ['dad'] },
  { id: 'science', day: 2, title: 'Science lab', start: 600, end: 685, type: 'school', members: ['cleo'] },
  { id: 'pickup', day: 2, title: 'Library pickup', start: 750, end: 825, type: 'errands', members: ['mom'] },
  { id: 'movie', day: 2, title: 'Family movie night', start: 1030, end: 1140, type: 'family', members: ['cleo', 'dawson', 'mom', 'dad'] },
  { id: 'match', day: 3, title: 'Soccer game', start: 570, end: 665, type: 'activities', members: ['dawson'], important: true },
  { id: 'bday', day: 3, title: 'Birthday brunch', start: 660, end: 750, type: 'family', members: ['cleo', 'mom'] },
  { id: 'cook', day: 3, title: 'Make holiday cookies', start: 790, end: 890, type: 'family', members: ['dad'] },
  { id: 'hike', day: 4, title: 'Hike at the park', start: 565, end: 685, type: 'activities', members: ['dad', 'dawson'] },
  { id: 'art', day: 4, title: 'Art class', start: 630, end: 735, type: 'activities', members: ['cleo'] },
  { id: 'dinner', day: 4, title: 'Dinner with grandparents', start: 1005, end: 1125, type: 'family', members: ['mom', 'dad', 'cleo', 'dawson'] },
];
