import type { CalendarTimedEvent } from './mock-data';

type PositionedEvent = { event: CalendarTimedEvent; lane: number; laneCount: number };

export function initialTimelinePosition(minutes: number, hourHeight: number, viewportHeight: number) {
  const timeY = (minutes / 60) * hourHeight;
  const center = viewportHeight / 2;
  const paddingTop = Math.max(0, center - timeY);
  const paddingBottom = Math.max(0, center - (24 * hourHeight - timeY));
  return { paddingTop, paddingBottom, offset: Math.max(0, timeY + paddingTop - center) };
}

export function positionEvents(events: CalendarTimedEvent[]): PositionedEvent[] {
  const sorted = [...events].sort((a, b) => a.start - b.start || b.end - a.end);
  const positioned: PositionedEvent[] = [];
  let group: { event: CalendarTimedEvent; lane: number }[] = [];
  let laneEnds: number[] = [];
  let groupEnd = 0;

  function finishGroup() {
    const laneCount = laneEnds.length;
    positioned.push(...group.map((item) => ({ ...item, laneCount })));
    group = [];
    laneEnds = [];
  }

  for (const event of sorted) {
    if (event.start >= groupEnd) finishGroup();
    const freeLane = laneEnds.findIndex((end) => end <= event.start);
    const lane = freeLane === -1 ? laneEnds.length : freeLane;
    laneEnds[lane] = event.end;
    group.push({ event, lane });
    groupEnd = Math.max(groupEnd, event.end);
  }

  finishGroup();
  return positioned;
}

export function formatTime(minutes: number, includePeriod = true) {
  const hour = Math.floor(minutes / 60) % 24;
  const remainder = minutes % 60;
  const time = `${hour % 12 || 12}:${String(remainder).padStart(2, '0')}`;
  return includePeriod ? `${time} ${hour < 12 ? 'AM' : 'PM'}` : time;
}

export function formatRange(start: number, end: number) {
  const samePeriod = (start % 1440 < 720) === (end % 1440 < 720);
  return `${formatTime(start, !samePeriod)} – ${formatTime(end)}`;
}
