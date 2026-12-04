import Feather from '@expo/vector-icons/Feather';
import { useLocalSearchParams } from 'expo-router';
import {
  Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { useBoardAppearance } from '@/calendar/board-appearance';
import { useCalendarFilters } from '@/calendar/calendar-header-actions';
import { useCalendarEvents } from '@/calendar/calendar-events';
import { dateKey, parseDateKey } from '@/calendar/dates';
import { memberIds, members } from '@/calendar/mock-data';
import { ScheduleGrid } from '@/calendar/schedule-grid';
import { taskCounts, tasksOn } from '@/tasks/task-progress';
import { useTasks } from '@/tasks/task-state';
import { boardScreen } from '@/ui/board-header';
import { useBoardClock, useReducedMotion } from '@/ui/board-hooks';
import { useDisplayStyles } from '@/ui/display-provider';
import { colors, fonts, navigationRailWidth } from '@/ui/theme';

const memberPadding = 8;
const memberGap = 8;

export default function CalendarScreen() {
  const { now } = useBoardClock();
  const { date, minute } = useLocalSearchParams<{ date?: string; minute?: string }>();
  const events = useCalendarEvents();
  const { completions } = useTasks();
  const { selected, selectedMembers, toggleMember, importantOnly } = useCalendarFilters();
  const reducedMotion = useReducedMotion();
  const { hasBackdrop } = useBoardAppearance();
  const { width, height } = useWindowDimensions();
  const { styles, text, control, scale } = useDisplayStyles(baseStyles);
  const compact = width / scale < 700;
  const railWidth = width >= height ? control(navigationRailWidth) : 0;
  const memberSpace = width - railWidth - (compact ? 20 : 40) - (memberIds.length - 1) * memberGap;
  const memberWidth = Math.min(control(187), Math.max(text(125), memberSpace / memberIds.length));
  const today = dateKey(now);
  const requestedDay = typeof date === 'string' && date >= today ? parseDateKey(date) : null;
  const requestedMinute = Number(minute);
  const focusMinute = requestedDay && typeof minute === 'string' && /^\d{1,4}$/.test(minute) && requestedMinute < 1440
    ? requestedMinute : undefined;
  const counts = taskCounts(tasksOn(today), new Set(completions[today]));
  const avatarSize = control(27);
  const checkSize = control(23);

  return (
    <View style={[boardScreen.page, compact && boardScreen.compact]}>
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false} style={styles.memberScroll}
        contentContainerStyle={styles.memberContent} contentInsetAdjustmentBehavior="never"
      >
        {memberIds.map((id) => {
          const member = members[id];
          const { done, total } = counts.get(id) ?? { done: 0, total: 0 };
          const memberSelected = selectedMembers.has(id);
          const complete = done >= total;
          const description = total === 0 ? 'no tasks' : complete ? 'all tasks complete' : `${done} of ${total} tasks complete`;
          return (
            <Pressable
              key={id}
              accessibilityRole="checkbox"
              accessibilityLabel={`${member.name}, ${description}`}
              accessibilityState={{ checked: memberSelected }}
              aria-checked={memberSelected}
              onPress={() => toggleMember(id)}
              style={({ pressed }) => [
                styles.member,
                { backgroundColor: complete ? member.tone : member.track, width: memberWidth, minHeight: control(41) },
                pressed && styles.pressed,
              ]}
            >
              {!complete && (
                <View
                  aria-hidden pointerEvents="none"
                  style={[styles.memberProgress, { backgroundColor: member.tone, width: memberWidth * done / total }]}
                />
              )}
              <View style={[styles.avatar, { backgroundColor: member.accent, width: avatarSize, height: avatarSize }]}>
                <Text style={styles.initial}>{member.initial}</Text>
              </View>
              <Text numberOfLines={1} style={styles.memberName}>{member.name}</Text>
              {complete ? (
                <View style={[styles.memberStatus, styles.memberCheck, { width: checkSize, height: checkSize }]} aria-hidden>
                  <Feather name="check" color="#237547" size={control(15)} />
                </View>
              ) : <Text style={[styles.memberStatus, styles.memberCount]}>{done}/{total}</Text>}
              {memberSelected && (
                <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, styles.memberSelection, { borderColor: member.accent }]} />
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <ScheduleGrid
        key={`${today}:${requestedDay ? dateKey(requestedDay) : ''}:${focusMinute ?? 'now'}`}
        events={events} focusDay={requestedDay ?? undefined} focusMinute={focusMinute}
        selected={selected} selectedMembers={selectedMembers} importantOnly={importantOnly} hasBackdrop={hasBackdrop}
        now={now} reducedMotion={reducedMotion} compact={compact}
      />
    </View>
  );
}

const baseStyles = StyleSheet.create({
  pressed: { opacity: 0.72 },
  memberScroll: { flexGrow: 0, flexShrink: 0 },
  memberContent: { gap: memberGap, paddingVertical: 1 },
  member: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: memberPadding, gap: 6, borderRadius: 999, overflow: 'hidden',
  },
  memberProgress: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  memberSelection: { borderWidth: 2, borderRadius: 999 },
  avatar: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#FFFFFF', fontFamily: fonts.bold, fontSize: 12 },
  memberName: { flex: 1, color: colors.ink, fontFamily: fonts.bold, fontSize: 13 },
  memberStatus: { marginRight: memberPadding },
  memberCount: {
    color: colors.ink, fontFamily: fonts.bold, fontSize: 12, fontVariant: ['tabular-nums'],
  },
  memberCheck: { alignItems: 'center', justifyContent: 'center' },
});
