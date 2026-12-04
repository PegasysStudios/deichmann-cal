import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useBoardAppearance } from '@/calendar/board-appearance';
import { addDays, dateKey } from '@/calendar/dates';
import { memberIds } from '@/calendar/mock-data';
import { TaskColumn } from '@/tasks/task-column';
import type { Task } from '@/tasks/mock-tasks';
import { tasksOn } from '@/tasks/task-progress';
import { useTasks } from '@/tasks/task-state';
import { boardScreen } from '@/ui/board-header';
import { useBoardClock } from '@/ui/board-hooks';
import { useDisplayStyles } from '@/ui/display-provider';
import { MemberColumns } from '@/ui/member-columns';
import { colors, fonts } from '@/ui/theme';

const dateFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const filters = [
  { id: 'all', label: 'All tasks' },
  { id: 'todo', label: 'To do' },
  { id: 'completed', label: 'Completed' },
  { id: 'rewarded', label: 'Rewarded' },
] as const;
type TaskFilter = (typeof filters)[number]['id'];

export default function TasksScreen() {
  const { now } = useBoardClock();
  const { hasBackdrop, textColor } = useBoardAppearance();
  const { completions, balances, toggle } = useTasks();
  const { width, height } = useWindowDimensions();
  const { styles, control, scale } = useDisplayStyles(baseStyles);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const date = selectedDate ?? now;
  const day = dateKey(date);
  const compact = width / scale < 700;
  const scheduled = tasksOn(day);
  const completed = new Set(completions[day]);
  const buttonSize = { minWidth: control(38), minHeight: control(38) };
  const dialogInset = height < 400 ? 12 : 46;

  function isTaskVisible(task: Task) {
    if (filter === 'todo') return !completed.has(task.id);
    if (filter === 'completed') return completed.has(task.id);
    if (filter === 'rewarded') return task.kind === 'rewarded';
    return true;
  }
  function stepDate(offset: number) {
    setSelectedDate((previous) => addDays(previous ?? now, offset));
  }

  return (
    <View style={[boardScreen.page, compact && boardScreen.compact, styles.page]}>
      <View style={styles.toolbar}>
        <Text accessibilityRole="header" style={[styles.dateLabel, { color: textColor }]}>{dateFormatter.format(date)}</Text>
        <View style={styles.controls}>
          <Pressable
            accessibilityRole="button" accessibilityLabel="Filter tasks" accessibilityState={{ expanded: filterOpen }}
            onPress={() => setFilterOpen(true)} style={[styles.control, buttonSize, filter !== 'all' && styles.filterActive]}
          >
            <Feather name="sliders" size={control(15)} color={colors.accent} />
            <Text style={styles.controlLabel}>{filter === 'all' ? 'Filter' : filters.find(({ id }) => id === filter)?.label}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous day" onPress={() => stepDate(-1)} style={[styles.control, buttonSize]}>
            <Feather name="chevron-left" size={control(18)} color={colors.ink} />
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => setSelectedDate(null)} style={[styles.control, buttonSize]}>
            <Text style={styles.controlLabel}>Today</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Next day" onPress={() => stepDate(1)} style={[styles.control, buttonSize]}>
            <Feather name="chevron-right" size={control(18)} color={colors.ink} />
          </Pressable>
        </View>
      </View>

      <View style={styles.board}>
        <MemberColumns members={memberIds} compact={compact} renderColumn={(id, size) => (
          <TaskColumn
            key={`${id}-${day}-${filter}`} memberId={id} {...size} hasBackdrop={hasBackdrop}
            tasks={scheduled.filter((task) => task.member === id)} isTaskVisible={isTaskVisible}
            balance={balances[id]} completed={completed} onToggle={(taskId) => toggle(day, taskId)}
          />
        )} />
        <Pressable
          disabled accessibilityRole="button" accessibilityLabel="Add task" accessibilityState={{ disabled: true }}
          style={[styles.add, { width: control(54), height: control(54) }]}
        >
          <Feather name="plus" size={control(24)} color={colors.canvas} />
        </Pressable>
      </View>

      <Modal visible={filterOpen} transparent animationType="fade" onRequestClose={() => setFilterOpen(false)} statusBarTranslucent>
        <View style={[styles.overlay, { paddingVertical: dialogInset }]} onAccessibilityEscape={() => setFilterOpen(false)}>
          <Pressable style={StyleSheet.absoluteFill} accessible={false} onPress={() => setFilterOpen(false)} />
          <View style={[styles.dialog, { maxWidth: control(280), maxHeight: height - 2 * dialogInset }]} accessibilityViewIsModal>
            <View style={styles.dialogHeader}>
              <Text accessibilityRole="header" style={styles.dialogTitle}>Filter tasks</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close filters" onPress={() => setFilterOpen(false)}
                style={[styles.control, buttonSize]}>
                <Feather name="x" size={control(19)} color={colors.ink} />
              </Pressable>
            </View>
            <ScrollView style={styles.filterScroll} bounces={false}>
              <View accessibilityRole="radiogroup" accessibilityLabel="Task filters">
                {filters.map(({ id, label }) => (
                  <Pressable
                    key={id} accessibilityRole="radio" accessibilityState={{ checked: filter === id }} aria-checked={filter === id}
                    onPress={() => { setFilter(id); setFilterOpen(false); }}
                    style={[styles.filterOption, filter === id && styles.filterActive]}
                  >
                    <Text style={styles.controlLabel}>{label}</Text>
                    {filter === id && <Feather name="check" size={control(16)} color={colors.accent} />}
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const baseStyles = StyleSheet.create({
  page: { gap: 8 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  dateLabel: { fontFamily: fonts.display, fontSize: 21, paddingLeft: 2 },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  control: { flexDirection: 'row', borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 7, backgroundColor: colors.canvas },
  controlLabel: { color: colors.ink, fontFamily: fonts.bold, fontSize: 13 },
  filterActive: { backgroundColor: colors.railActive },
  board: { flex: 1, minHeight: 0, minWidth: 0 },
  add: { position: 'absolute', right: 8, bottom: 8, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: '#266C9A' },
  overlay: { flex: 1, alignItems: 'flex-end', paddingHorizontal: 16, backgroundColor: 'rgba(40, 52, 72, 0.24)' },
  dialog: { width: '100%', padding: 12, borderRadius: 17, backgroundColor: colors.canvas, gap: 5 },
  dialogHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  dialogTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: 17, padding: 6, flexShrink: 1 },
  filterScroll: { flexGrow: 0, flexShrink: 1 },
  filterOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, padding: 8, borderRadius: 10 },
});
