import Feather from '@expo/vector-icons/Feather';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Animated, Easing, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type NativeScrollEvent,
  type NativeSyntheticEvent, type ViewStyle,
} from 'react-native';
import { calendarType, colors, fonts, pastels } from '@/ui/theme';
import type { DatedTimedEvent } from '@/calendar/calendar-events';
import { addDays, dateKey, daysBetween, minutesOfDay } from '@/calendar/dates';
import { EventColorFill, eventTones } from '@/calendar/event-color-fill';
import { ImportantGlow } from '@/calendar/important-glow';
import {
  allDayEvents, days as mockDays, eventTypes, members, type AllDayEvent, type CalendarTimedEvent, type EventType, type MemberId,
} from '@/calendar/mock-data';
import { formatRange, formatTime, initialTimelinePosition, positionEvents } from '@/calendar/time-layout';
import { useDisplayStyles } from '@/ui/display-provider';

const hours = Array.from({ length: 24 }, (_, index) => index);
const daysInView = 5;
const initialDayCount = 42;
const daysPerLoad = 28;
const bufferDays = 7;
const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short' });
type EventCardProps = {
  event: CalendarTimedEvent | AllDayEvent;
  visible: boolean;
  reducedMotion: boolean;
  style: ViewStyle & { height: number; width: number };
  compact?: boolean;
  roomy?: boolean;
};

function ScheduleEventCard({ event, visible, reducedMotion, style, compact, roomy }: EventCardProps) {
  const [opacity] = useState(() => new Animated.Value(visible ? 1 : 0));
  const { styles, text, control } = useDisplayStyles(baseStyles);

  useEffect(() => {
    if (reducedMotion) {
      opacity.setValue(visible ? 1 : 0);
      return;
    }
    const animation = Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: visible ? 175 : 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: process.env.EXPO_OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [opacity, reducedMotion, visible]);

  const tones = useMemo(() => eventTones(event.members), [event.members]);
  const time = 'start' in event ? formatRange(event.start, event.end) : 'All day';
  const narrow = style.width < text(116) && style.height >= text(80);
  const typeName = eventTypes.find((type) => type.id === event.type)?.label;
  const memberNames = event.members.map((member) => members[member].name).join(', ');
  const radius = compact ? 13 : 16;
  const avatarSize = control(19);

  return (
    <Animated.View
      accessible={visible}
      aria-hidden={!visible}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'yes' : 'no-hide-descendants'}
      accessibilityLabel={`${event.title}, ${event.important ? 'Important, ' : ''}${time}, ${typeName}, ${memberNames}`}
      pointerEvents="none"
      style={[styles.event, style, { opacity }]}
    >
      {event.important && (
        <ImportantGlow
          width={style.width} height={style.height} radius={radius}
          tones={tones}
        />
      )}
      <EventColorFill tones={tones} radius={radius} />
      <View style={[styles.eventContent, compact && styles.compactEvent, { borderRadius: radius }]}>
        <View style={styles.eventHeading}>
          {event.important && <Feather name="star" size={control(compact ? 11 : 13)} color={colors.ink} />}
          <Text numberOfLines={narrow && !compact ? 2 : 1} style={[styles.eventTitle, roomy && styles.roomyTitle, compact && styles.compactTitle]}>
            {event.title}
          </Text>
        </View>
        {!compact && (
          <Text numberOfLines={narrow ? 2 : 1} style={[styles.eventTime, roomy && styles.roomyTime]}>
            {narrow ? time.replace(' – ', '\n– ') : time}
          </Text>
        )}
        {!compact && style.height >= text(66) && (
          <View style={styles.eventFooter}>
            {event.important && style.width >= text(128) && <Text style={styles.importantLabel}>Important</Text>}
            <View style={styles.avatars}>
              {event.members.slice(0, 3).map((id) => (
                <View key={id} style={[styles.eventAvatar, { backgroundColor: members[id].accent, width: avatarSize, height: avatarSize }]}>
                  <Text style={styles.eventInitial}>{members[id].initial}</Text>
                </View>
              ))}
              {event.members.length > 3 && (
                <Text style={styles.avatarOverflow}>+{event.members.length - 3}</Text>
              )}
            </View>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

type GridProps = {
  selected: ReadonlySet<EventType>;
  selectedMembers: ReadonlySet<MemberId>;
  importantOnly: boolean;
  hasBackdrop: boolean;
  now: Date;
  reducedMotion: boolean;
  compact: boolean;
  events: readonly DatedTimedEvent[];
  focusDay?: Date;
  focusMinute?: number;
};

export function ScheduleGrid({
  selected, selectedMembers, importantOnly, hasBackdrop, now, reducedMotion, compact, events, focusDay, focusMinute,
}: GridProps) {
  const { styles, text, control } = useDisplayStyles(baseStyles);
  const [{ width, height }, setViewport] = useState({ width: 0, height: 0 });
  const [firstDay] = useState(() => addDays(now, 0));
  const [{ firstVisibleDay, dayCount }, setDateWindow] = useState(() => {
    const firstVisibleDay = focusDay ? Math.max(0, daysBetween(firstDay, focusDay)) : 0;
    return { firstVisibleDay, dayCount: firstVisibleDay + initialDayCount };
  });
  const [initialMinutes] = useState(() => focusMinute ?? minutesOfDay(now));
  const [timelineViewport, setTimelineViewport] = useState(0);
  const dateScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const datesPositioned = useRef(false);
  const timeline = useRef<ComponentRef<typeof ScrollView>>(null);
  const centered = useRef(false);
  const [contentHeight, setContentHeight] = useState(0);
  const [timelineOffset] = useState(() => new Animated.Value(0));
  const railOffset = useMemo(() => Animated.multiply(timelineOffset, -1), [timelineOffset]);
  const trackTimeline = useMemo(() => Animated.event([{ nativeEvent: { contentOffset: { y: timelineOffset } } }], {
    useNativeDriver: process.env.EXPO_OS !== 'web',
  }), [timelineOffset]);
  const gutter = control(compact ? 57 : 76);
  const dayHeaderHeight = control(59);
  const allDayHeight = control(37);
  const allDayCardHeight = control(26);
  const columnWidth = Math.max(control(compact ? 148 : 150), (width - gutter - 2) / daysInView);
  const previousColumnWidth = useRef(columnWidth);
  const canvasWidth = columnWidth * dayCount;
  const canvasHeight = height - 2;
  const hourHeight = Math.max(text(72), Math.min(text(133), (height - dayHeaderHeight - allDayHeight - 6) / (compact ? 7.2 : 6.6)));
  const timelineHeight = hourHeight * hours.length + 1;
  const initialPosition = initialTimelinePosition(
    initialMinutes, hourHeight, timelineViewport || Math.max(0, canvasHeight - dayHeaderHeight - allDayHeight),
  );
  // Keep the scrollable width stable while mounting only nearby dates.
  const renderStart = Math.max(0, firstVisibleDay - bufferDays);
  const renderEnd = Math.min(dayCount, firstVisibleDay + daysInView + bufferDays * 2);
  const calendarDays = Array.from({ length: renderEnd - renderStart }, (_, index) => {
    const column = renderStart + index;
    const date = addDays(firstDay, column);
    return { id: dateKey(date), date, column, weekend: date.getDay() === 0 || date.getDay() === 6 };
  });
  const visibleDate = addDays(firstDay, firstVisibleDay);
  const today = dateKey(now);
  const todayColumn = calendarDays.find(({ id }) => id === today)?.column;
  const nowMinutes = minutesOfDay(now);
  const timedByDay = useMemo(() => {
    const grouped = new Map<string, DatedTimedEvent[]>();
    for (const event of events) {
      const day = grouped.get(event.date);
      if (day) day.push(event);
      else grouped.set(event.date, [event]);
    }
    return new Map(Array.from(grouped, ([day, items]) => [day, positionEvents(items)]));
  }, [events]);
  const weekend = hasBackdrop ? styles.weekendOverBackdrop : styles.weekend;

  useLayoutEffect(() => {
    if (columnWidth === previousColumnWidth.current) return;
    previousColumnWidth.current = columnWidth;
    if (datesPositioned.current) {
      dateScroll.current?.scrollTo({ x: firstVisibleDay * columnWidth, animated: false });
    }
  }, [columnWidth, firstVisibleDay]);

  useEffect(() => {
    const requiredHeight = timelineHeight + initialPosition.paddingTop + initialPosition.paddingBottom;
    if (!centered.current && timeline.current && timelineViewport > 0 && contentHeight >= requiredHeight - 1) {
      timelineOffset.setValue(initialPosition.offset);
      timeline.current.scrollTo({ y: initialPosition.offset, animated: false });
      centered.current = true;
    }
  }, [contentHeight, timelineOffset, timelineViewport, timelineHeight, initialPosition.paddingTop, initialPosition.paddingBottom, initialPosition.offset]);

  function positionDates(contentWidth: number) {
    if (datesPositioned.current || !dateScroll.current || contentWidth < canvasWidth - 1) return;
    datesPositioned.current = true;
    if (firstVisibleDay > 0) dateScroll.current.scrollTo({ x: firstVisibleDay * columnWidth, animated: false });
  }

  function scrollDates({ nativeEvent: { contentOffset } }: NativeSyntheticEvent<NativeScrollEvent>) {
    const column = Math.max(0, Math.floor((contentOffset.x + 0.5) / columnWidth));
    setDateWindow((previous) => {
      const firstVisibleDay = Math.min(column, previous.dayCount - 1);
      const dayCount = firstVisibleDay + daysInView + bufferDays >= previous.dayCount
        ? previous.dayCount + daysPerLoad : previous.dayCount;
      return firstVisibleDay === previous.firstVisibleDay && dayCount === previous.dayCount
        ? previous : { firstVisibleDay, dayCount };
    });
  }

  function isVisible(event: CalendarTimedEvent | AllDayEvent) {
    return selected.has(event.type)
      && (!importantOnly || event.important === true)
      && (selectedMembers.size === 0 || event.members.some((member) => selectedMembers.has(member)));
  }

  function measure(event: LayoutChangeEvent) {
    const next = event.nativeEvent.layout;
    setViewport((previous) => previous.width === next.width && previous.height === next.height
      ? previous
      : { width: next.width, height: next.height });
  }

  return (
    <View style={[styles.gridFrame, hasBackdrop && styles.gridOverBackdrop]} onLayout={measure}>
      {width > 0 && canvasHeight > 0 && (
        <>
          <View style={{ width: gutter, height: canvasHeight }}>
            <View style={[styles.month, hasBackdrop && styles.monthOverBackdrop, { height: dayHeaderHeight }]}>
              <Text style={styles.monthLabel}>{monthFormatter.format(visibleDate).toUpperCase()}</Text>
              <Text style={styles.year}>{visibleDate.getFullYear()}</Text>
            </View>
            <View style={[styles.allDayLabel, { height: allDayHeight }]}>
              <Text style={styles.allDayText}>All day</Text>
            </View>
            <View pointerEvents="none" style={styles.hourRail}>
              <Animated.View style={{ paddingTop: initialPosition.paddingTop, transform: [{ translateY: railOffset }] }}>
                <View style={{ height: timelineHeight }}>
                  {hours.map((hour) => (
                    <Text key={hour} style={[styles.hourLabel, { top: hour * hourHeight }]}>
                      {formatTime(hour * 60).replace(':00', '')}
                    </Text>
                  ))}
                </View>
              </Animated.View>
            </View>
          </View>
          <ScrollView
            ref={dateScroll} horizontal nestedScrollEnabled directionalLockEnabled contentInsetAdjustmentBehavior="never"
            accessibilityLabel="Calendar dates" onContentSizeChange={positionDates} onScroll={scrollDates} scrollEventThrottle={16}
            style={styles.scroll} showsHorizontalScrollIndicator
          >
            <View style={{ width: canvasWidth, height: canvasHeight }}>
              <View style={[styles.days, { height: dayHeaderHeight }]}>
                {calendarDays.map((day) => (
                  <View key={day.id} style={[
                    styles.dayHeader, { left: day.column * columnWidth, width: columnWidth },
                    day.weekend && weekend, day.column === todayColumn && (hasBackdrop ? styles.todayHeaderOverBackdrop : styles.todayHeader),
                  ]}>
                    <Text style={styles.weekday}>
                      {weekdayFormatter.format(day.date)}
                      {day.column > 0 && day.date.getDate() === 1 ? ` ${monthFormatter.format(day.date)}` : ''}
                    </Text>
                    <Text style={[styles.date, day.column === todayColumn && [styles.todayDate, { minWidth: control(30) }]]}>{day.date.getDate()}</Text>
                  </View>
                ))}
              </View>
              <View style={[styles.allDayBand, { height: allDayHeight }]}>
                {calendarDays.map((day) => (
                  <View
                    key={day.id}
                    style={[styles.columnRule, { left: day.column * columnWidth, width: columnWidth }, day.weekend && weekend]}
                  />
                ))}
                {allDayEvents.map((event) => {
                  const firstDate = mockDays[event.firstDay].id;
                  const lastDate = mockDays[event.lastDay].id;
                  const firstColumn = calendarDays.find(({ id }) => id >= firstDate && id <= lastDate)?.column;
                  if (firstColumn === undefined) return null;
                  const afterLastColumn = calendarDays.find(({ id }) => id > lastDate)?.column ?? renderEnd;
                  const span = afterLastColumn - firstColumn;

                  return (
                    <ScheduleEventCard
                      key={event.id} event={event} visible={isVisible(event)} reducedMotion={reducedMotion} compact
                      style={{
                        left: firstColumn * columnWidth + 5,
                        width: span * columnWidth - 10,
                        top: (allDayHeight - allDayCardHeight - 1) / 2, height: allDayCardHeight,
                      }}
                    />
                  );
                })}
              </View>
              <Animated.ScrollView
                ref={timeline} nestedScrollEnabled directionalLockEnabled contentInsetAdjustmentBehavior="never"
                accessibilityLabel="Calendar hours" onScroll={trackTimeline} scrollEventThrottle={16}
                onLayout={({ nativeEvent }) => setTimelineViewport(nativeEvent.layout.height)}
                onContentSizeChange={(_, measuredHeight) => setContentHeight(measuredHeight)}
                contentContainerStyle={{
                  paddingTop: initialPosition.paddingTop,
                  paddingBottom: initialPosition.paddingBottom,
                }}
                style={styles.scroll} showsVerticalScrollIndicator
              >
                <View style={{ height: timelineHeight }}>
                  {calendarDays.map((day) => (
                    <View key={day.id} style={[
                      styles.columnRule, { left: day.column * columnWidth, width: columnWidth },
                      day.weekend && weekend, day.column === todayColumn && (hasBackdrop ? styles.todayColumnOverBackdrop : styles.todayColumn),
                    ]} />
                  ))}
                  {hours.map((hour) => (
                    <View key={hour} style={[styles.hourRule, { top: hour * hourHeight }]} pointerEvents="none" />
                  ))}
                  {calendarDays.map((day) => timedByDay.get(day.id)?.map(({ event, lane, laneCount }) => {
                    const laneWidth = (columnWidth - 8) / laneCount;

                    return (
                      <ScheduleEventCard
                        key={event.id} event={event} visible={isVisible(event)} reducedMotion={reducedMotion}
                        roomy={columnWidth >= 260}
                        style={{
                          left: day.column * columnWidth + 5 + lane * laneWidth,
                          top: Math.min(timelineHeight - 16, event.start / 60 * hourHeight + 2),
                          width: laneWidth - 3,
                          height: Math.max(16, (event.end - event.start) / 60 * hourHeight - 3),
                        }}
                      />
                    );
                  }))}
                  {todayColumn !== undefined && (
                    <View pointerEvents="none" aria-hidden style={[
                      styles.nowLine,
                      { top: nowMinutes / 60 * hourHeight, left: todayColumn * columnWidth, width: columnWidth },
                    ]}>
                      <View style={styles.nowDot} />
                    </View>
                  )}
                </View>
              </Animated.ScrollView>
            </View>
          </ScrollView>
        </>
      )}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  gridFrame: { flex: 1, flexDirection: 'row', minHeight: 0, backgroundColor: colors.canvas, borderWidth: 1, borderColor: colors.line, borderRadius: 20, overflow: 'hidden' },
  gridOverBackdrop: { backgroundColor: colors.canvasOverBackdrop },
  scroll: { flex: 1 },
  days: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.line },
  month: { justifyContent: 'center', alignItems: 'center', gap: 1, backgroundColor: colors.rail, borderBottomWidth: 1, borderColor: colors.line },
  monthOverBackdrop: { backgroundColor: 'rgba(233, 240, 248, 0.65)' },
  monthLabel: { color: colors.ink, fontFamily: fonts.bold, fontSize: 12 },
  year: { color: colors.muted, fontFamily: fonts.medium, fontSize: 11, fontVariant: ['tabular-nums'] },
  dayHeader: { position: 'absolute', top: 0, bottom: 0, borderLeftWidth: 1, borderColor: colors.line, paddingHorizontal: 11, justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 7 },
  weekend: { backgroundColor: colors.paper },
  weekendOverBackdrop: { backgroundColor: 'rgba(248, 250, 253, 0.32)' },
  todayHeader: { backgroundColor: '#EAF6EE' },
  todayHeaderOverBackdrop: { backgroundColor: 'rgba(208, 236, 213, 0.65)' },
  todayColumn: { backgroundColor: '#F7FBF8' },
  todayColumnOverBackdrop: { backgroundColor: 'rgba(208, 236, 213, 0.28)' },
  weekday: { color: colors.muted, fontFamily: fonts.bold, fontSize: calendarType.weekday },
  date: { color: colors.ink, fontFamily: fonts.bold, fontSize: calendarType.date, lineHeight: 29, fontVariant: ['tabular-nums'] },
  todayDate: { paddingHorizontal: 7, textAlign: 'center', backgroundColor: pastels.coral, borderRadius: 16, overflow: 'hidden' },
  allDayBand: { position: 'relative', borderBottomWidth: 1, borderBottomColor: colors.line },
  allDayLabel: { alignItems: 'center', justifyContent: 'center', borderBottomWidth: 1, borderColor: colors.line },
  allDayText: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12 },
  columnRule: { position: 'absolute', top: 0, bottom: 0, borderLeftWidth: 1, borderColor: colors.line },
  hourRail: { flex: 1, overflow: 'hidden' },
  hourLabel: { position: 'absolute', right: 10, color: colors.muted, fontFamily: fonts.medium, fontSize: 12, fontVariant: ['tabular-nums'], paddingTop: 4 },
  hourRule: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderColor: colors.line },
  event: { position: 'absolute' },
  eventContent: { flex: 1, paddingHorizontal: 9, paddingTop: 7, gap: 2, overflow: 'hidden' },
  compactEvent: { paddingVertical: 0, justifyContent: 'center' },
  eventHeading: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  eventTitle: { flexShrink: 1, color: colors.ink, fontFamily: fonts.bold, fontSize: calendarType.eventTitle, lineHeight: 17 },
  roomyTitle: { fontSize: calendarType.roomyEventTitle, lineHeight: 21 },
  compactTitle: { fontSize: 12, lineHeight: 16 },
  eventTime: { color: colors.ink, fontFamily: fonts.regular, opacity: 0.88, fontSize: calendarType.eventTime, lineHeight: 15, fontVariant: ['tabular-nums'] },
  roomyTime: { fontSize: calendarType.roomyEventTime, lineHeight: 17 },
  eventFooter: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 'auto', marginBottom: 7 },
  importantLabel: { fontFamily: fonts.bold, fontSize: 10, color: colors.ink },
  avatars: { flexDirection: 'row', alignItems: 'center', gap: 3, marginLeft: 'auto' },
  eventAvatar: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  eventInitial: { fontFamily: fonts.bold, fontSize: 10, color: '#FFFFFF' },
  avatarOverflow: { color: colors.ink, fontFamily: fonts.bold, fontSize: 10 },
  nowLine: { position: 'absolute', borderTopWidth: 2, borderColor: colors.now },
  nowDot: { width: 8, height: 8, borderRadius: 4, position: 'absolute', top: -5, left: 0, backgroundColor: colors.now },
});
