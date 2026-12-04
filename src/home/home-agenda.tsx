import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useBoardAppearance } from '@/calendar/board-appearance';
import { useCalendarEvents, type DatedTimedEvent } from '@/calendar/calendar-events';
import { addDays, dateKey } from '@/calendar/dates';
import { EventColorFill, eventTones } from '@/calendar/event-color-fill';
import { allDayEvents, days } from '@/calendar/mock-data';
import { formatRange } from '@/calendar/time-layout';
import { useDisplayStyles } from '@/ui/display-provider';
import { calendarType, colors, fonts, pastels } from '@/ui/theme';

const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const rangeFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const millisecondsPerWeek = 7 * 86_400_000;
const eventRadius = 8;

function monday(date: Date) {
  return addDays(date, -((date.getDay() + 6) % 7));
}

const [year, month, day] = days[0].id.split('-').map(Number);
const mockStart = monday(new Date(year, month - 1, day, 12));

function eventsFor(key: string, events: readonly DatedTimedEvent[]) {
  const index = days.findIndex(({ id }) => id === key);
  return [
    ...allDayEvents.filter((event) => index >= 0 && event.firstDay <= index && event.lastDay >= index)
      .map((event) => ({ ...event, time: 'All day' })),
    ...events.filter((event) => event.date === key).sort((a, b) => a.start - b.start)
      .map((event) => ({ ...event, time: formatRange(event.start, event.end) })),
  ];
}

export function HomeAgenda({ now, wide }: { now: Date; wide: boolean }) {
  const { styles, scale, text, control } = useDisplayStyles(baseStyles);
  const calendarEvents = useCalendarEvents();
  const [offset, setOffset] = useState(0);
  const [view, setView] = useState<'Week' | 'List'>('Week');
  const [gridWidth, setGridWidth] = useState(0);
  const { hasBackdrop } = useBoardAppearance();
  const { width } = useWindowDimensions();
  const weekGrid = view === 'Week';
  const stretchGrid = wide && weekGrid;
  const roomyText = width >= 1500;
  const start = addDays(mockStart, offset * 7);
  const week = Array.from({ length: 7 }, (_, index) => addDays(start, index));
  const today = dateKey(now);
  const preferredColumns = wide || gridWidth >= 440 ? 4 : 2;
  const columns = scale > 1 && gridWidth > 0
    ? Math.min(preferredColumns, Math.max(2, Math.floor((gridWidth + 8) / (control(102) + 8))))
    : preferredColumns;
  const eventLines = scale > 1 ? 2 : 1;
  const dayLabelStyle = [styles.dayLabel, weekGrid && styles.gridDayLabel];
  const range = `${rangeFormatter.format(start)} – ${rangeFormatter.format(week[6])}`;

  const dayTiles = week.map((date) => {
    const key = dateKey(date);
    const events = eventsFor(key, calendarEvents);
    const current = today === key;

    return (
      <View key={key} style={[
        styles.day,
        weekGrid ? [styles.gridDay, { minHeight: control(210) }] : styles.listDay,
        hasBackdrop && styles.dayOverBackdrop,
        current && (hasBackdrop ? styles.currentDayOverBackdrop : styles.currentDay),
      ]}>
        <View style={[styles.dayHeader, !weekGrid && { width: control(78) }]}>
          <View style={styles.dayTitle}>
            <Text style={dayLabelStyle}>{weekdayFormatter.format(date)}</Text>
            <Text style={[dayLabelStyle, styles.dayNumber, { minWidth: text(weekGrid ? 29 : 24) }, current && styles.todayNumber]}>
              {date.getDate()}
            </Text>
          </View>
          <Text style={[styles.count, weekGrid && styles.gridCount]}>{events.length ? `${events.length} ${events.length === 1 ? 'event' : 'events'}` : 'No events'}</Text>
        </View>
        {events.length > 0 && (
          <View style={[styles.events, weekGrid ? styles.gridEvents : styles.listEvents]}>
            {events.map((event) => (
              <View key={event.id} style={[styles.event, weekGrid && styles.gridEvent, { minHeight: control(weekGrid ? 44 : 34) }]}>
                <EventColorFill tones={eventTones(event.members)} radius={eventRadius} />
                <View style={styles.eventText}>
                  <Text style={[styles.eventName, weekGrid && { fontSize: text(roomyText ? calendarType.roomyEventTitle : calendarType.eventTitle) }]} numberOfLines={eventLines}>{event.title}</Text>
                  <Text style={[styles.eventTime, weekGrid && { fontSize: text(roomyText ? calendarType.roomyEventTime : calendarType.eventTime) }]} numberOfLines={eventLines}>{event.time}</Text>
                </View>
                {event.important && <Feather name="star" size={control(12)} color={colors.accent} accessibilityLabel="Important" />}
              </View>
            ))}
          </View>
        )}
      </View>
    );
  });
  const agenda = (
    <View style={[styles.agenda, stretchGrid && styles.fillGrid]} onLayout={({ nativeEvent }) => setGridWidth(nativeEvent.layout.width)}>
      {weekGrid ? Array.from({ length: Math.ceil(dayTiles.length / columns) }, (_, index) => (
        <View key={index} style={[styles.row, stretchGrid && styles.fillGrid]}>{dayTiles.slice(index * columns, (index + 1) * columns)}</View>
      )) : dayTiles}
    </View>
  );

  return (
    <View style={[styles.panel, hasBackdrop && styles.panelOverBackdrop, wide && styles.wide]}>
      <View style={styles.toolbar}>
        <View style={styles.titleGroup}>
          <Feather name="calendar" color={colors.accent} size={control(16)} />
          <Text accessibilityRole="header" style={styles.title}>Calendar</Text>
          <Text style={styles.range}>{range}</Text>
        </View>
        <View style={styles.controls}>
          <View style={styles.segment} accessibilityRole="tablist" accessibilityLabel="Calendar overview layout">
            {(['Week', 'List'] as const).map((option) => (
              <Pressable key={option} accessibilityRole="tab" accessibilityState={{ selected: view === option }}
                aria-selected={view === option} onPress={() => setView(option)}
                style={[styles.control, view === option && styles.selected]}>
                <Text style={styles.controlText}>{option}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous week" style={styles.arrow} onPress={() => setOffset(offset - 1)}>
            <Feather name="chevron-left" color={colors.ink} size={control(17)} />
          </Pressable>
          <Pressable accessibilityRole="button" style={styles.control}
            onPress={() => setOffset(Math.round((monday(now).valueOf() - mockStart.valueOf()) / millisecondsPerWeek))}>
            <Text style={styles.controlText}>Today</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Next week" style={styles.arrow} onPress={() => setOffset(offset + 1)}>
            <Feather name="chevron-right" color={colors.ink} size={control(17)} />
          </Pressable>
        </View>
      </View>
      {wide ? (
        <ScrollView
          nestedScrollEnabled showsVerticalScrollIndicator={false} style={styles.scroll}
          contentContainerStyle={stretchGrid ? styles.fillGrid : undefined}
        >
          {agenda}
        </ScrollView>
      ) : agenda}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  panel: { borderRadius: 21, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.canvas, padding: 11, minWidth: 0, gap: 9 },
  panelOverBackdrop: { backgroundColor: colors.canvasOverBackdrop },
  wide: { flex: 1, minHeight: 0 },
  scroll: { flex: 1 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 5 },
  titleGroup: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, paddingLeft: 4 },
  title: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  range: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  segment: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: colors.paper, padding: 2, borderRadius: 12, marginRight: 4 },
  control: { justifyContent: 'center', alignItems: 'center', minHeight: 34, paddingHorizontal: 8, borderRadius: 9 },
  controlText: { fontFamily: fonts.medium, color: colors.ink, fontSize: 12 },
  selected: { backgroundColor: colors.railActive },
  arrow: { justifyContent: 'center', alignItems: 'center', width: 34, height: 36 },
  agenda: { gap: 8 },
  fillGrid: { flexGrow: 1, flexShrink: 0 },
  row: { flexDirection: 'row', gap: 8 },
  day: { minHeight: 161, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 13, padding: 7, gap: 6 },
  dayOverBackdrop: { backgroundColor: 'rgba(248, 250, 253, 0.25)' },
  gridDay: { flex: 1, minWidth: 0, padding: 10, gap: 8 },
  currentDay: { borderColor: '#C9DBEE', backgroundColor: '#F0F6FD' },
  currentDayOverBackdrop: { borderColor: '#C9DBEE', backgroundColor: 'rgba(228, 239, 252, 0.45)' },
  dayHeader: { gap: 2 },
  dayTitle: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
  dayLabel: { fontFamily: fonts.display, fontSize: 17, color: colors.ink },
  gridDayLabel: { fontSize: calendarType.date },
  dayNumber: { textAlign: 'center', paddingHorizontal: 3, borderRadius: 999, overflow: 'hidden' },
  todayNumber: { backgroundColor: pastels.coral },
  count: { color: colors.muted, fontFamily: fonts.medium, fontSize: 11, paddingLeft: 1 },
  gridCount: { fontSize: calendarType.eventTime },
  events: { gap: 5 },
  gridEvents: { gap: 7 },
  event: { paddingVertical: 4, paddingHorizontal: 6, flexDirection: 'row', alignItems: 'center', gap: 3 },
  gridEvent: { paddingVertical: 5, paddingHorizontal: 7 },
  eventText: { flex: 1, minWidth: 0 },
  eventName: { fontFamily: fonts.bold, color: colors.ink, fontSize: 11 },
  eventTime: { fontFamily: fonts.regular, color: colors.ink, fontSize: 10 },
  listDay: { width: '100%', minHeight: 0, flexDirection: 'row', alignItems: 'flex-start', padding: 9, gap: 9 },
  listEvents: { flex: 1 },
});
