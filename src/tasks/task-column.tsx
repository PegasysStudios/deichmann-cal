import Feather from '@expo/vector-icons/Feather';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { members, type MemberId } from '@/calendar/mock-data';
import type { Task } from '@/tasks/mock-tasks';
import { useDisplayStyles } from '@/ui/display-provider';
import { colors, fonts } from '@/ui/theme';

const sections = [
  { name: 'Morning', icon: 'sunrise' },
  { name: 'Afternoon', icon: 'sun' },
  { name: 'Evening', icon: 'moon' },
  { name: 'Chores', icon: 'check-square' },
] as const;
const ringRadius = 21;
const ringLength = 2 * Math.PI * ringRadius;
const taskStatusScale = 1.2;

type Props = {
  memberId: MemberId;
  width: number;
  height: number;
  hasBackdrop: boolean;
  tasks: readonly Task[];
  completed: ReadonlySet<string>;
  isTaskVisible: (task: Task) => boolean;
  balance: number;
  onToggle: (id: string) => void;
};

export function TaskColumn({ memberId, width, height, hasBackdrop, tasks, completed, isTaskVisible, balance, onToggle }: Props) {
  const { styles, text, control, scale } = useDisplayStyles(baseStyles);
  const member = members[memberId];
  const narrow = width / scale < 135;
  const columnPadding = narrow ? styles.narrowColumn.paddingHorizontal : styles.column.paddingHorizontal;
  const contentWidth = Math.max(0, width - 2 * columnPadding);
  const compactHeader = contentWidth / scale < 138;
  const avatarSize = Math.min(control(compactHeader ? 52 : 62), Math.round(contentWidth * (compactHeader ? 0.34 : 0.36)));
  const ringsPerRow = narrow ? 2 : 4;
  const ringGap = narrow ? styles.narrowSections.gap : styles.sections.gap;
  const ringSlot = Math.max(0, Math.floor((contentWidth - (ringsPerRow - 1) * ringGap) / ringsPerRow));
  const ringSize = Math.min(control(narrow ? 43 : 58), ringSlot);
  const checkSize = control(20 * taskStatusScale);
  const nameType = compactHeader && { fontSize: Math.min(text(14), avatarSize * 0.48), lineHeight: avatarSize * 0.55 };
  const summaryType = [
    styles.summaryText,
    compactHeader && { flexShrink: 1, fontSize: Math.min(text(9), avatarSize * 0.31), lineHeight: avatarSize * 0.35 },
  ];
  const groups = sections.map((section) => {
    const scheduled = tasks.filter((task) => task.section === section.name);
    return {
      ...section,
      total: scheduled.length,
      done: scheduled.filter((task) => completed.has(task.id)).length,
      visibleTasks: scheduled.filter(isTaskVisible),
    };
  });
  const uncategorized = tasks.filter((task) => task.section === undefined && isTaskVisible(task));
  const visibleGroups = [...groups, { name: 'Other tasks', visibleTasks: uncategorized }]
    .filter(({ visibleTasks }) => visibleTasks.length > 0);
  const done = tasks.filter((task) => completed.has(task.id)).length;
  const allDone = tasks.length > 0 && done === tasks.length;
  const progress = tasks.length ? 100 * done / tasks.length : 0;

  return (
    <View style={[styles.column, narrow && styles.narrowColumn, { width, height }]}>
      <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: member.track, opacity: hasBackdrop ? 0.86 : 1 }]} />
      <View style={[styles.memberHeader, compactHeader && styles.compactHeader]}>
        <View aria-hidden style={[styles.avatar, { backgroundColor: member.accent, width: avatarSize, height: avatarSize }]}>
          <Text style={[styles.initial, { fontSize: Math.round(avatarSize * 0.37) }]}>{member.initial}</Text>
        </View>
        <View style={styles.memberDetails}>
          <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.65}
            style={[styles.memberName, nameType]}>
            {member.name}
          </Text>
          <View style={[styles.summaries, compactHeader && styles.compactSummaries]}>
            <View
              accessible accessibilityLabel={`${done} of ${tasks.length} tasks complete`}
              style={[styles.progress, compactHeader && styles.compactBadge, allDone && { backgroundColor: member.tone }]}
            >
              {!allDone && done > 0 && (
                <View aria-hidden pointerEvents="none" style={[styles.progressFill, { backgroundColor: member.tone, width: `${progress}%` }]} />
              )}
              {!compactHeader && <Feather aria-hidden name="check" size={control(12)} color={member.accent} />}
              <Text aria-hidden numberOfLines={1} style={summaryType}>{done}/{tasks.length}</Text>
            </View>
            <View accessible accessibilityLabel={`${balance} stars`} style={[styles.balance, compactHeader && styles.compactBadge]}>
              <Text aria-hidden style={[summaryType, styles.star]}>★</Text>
              <Text aria-hidden numberOfLines={1} style={summaryType}>{balance}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.sections, narrow && styles.narrowSections]}>
        {groups.map(({ name, icon, done, total }) => {
          const complete = total > 0 && done === total;
          return (
            <View
              key={name} accessible accessibilityRole="progressbar" accessibilityLabel={`${member.name} · ${name}`}
              accessibilityValue={{
                min: 0, max: total || 1, now: done,
                text: total ? `${done} of ${total} tasks complete` : 'No tasks scheduled',
              }}
              style={[styles.section, narrow && { flex: 0, width: ringSlot }]}
            >
              <View aria-hidden style={[styles.ring, { width: ringSize, height: ringSize }, total === 0 && styles.emptyRing]}>
                <Svg width="100%" height="100%" viewBox="0 0 48 48" style={StyleSheet.absoluteFill}>
                  <Circle cx={24} cy={24} r={ringRadius} fill={complete ? member.tone : '#FFFFFFA6'} stroke={member.tone} strokeWidth={3} />
                  {complete ? (
                    <Circle cx={24} cy={24} r={ringRadius} fill="none" stroke={member.accent} strokeWidth={3} />
                  ) : done > 0 && (
                    <Circle
                      cx={24} cy={24} r={ringRadius} fill="none" stroke={member.accent} strokeWidth={3}
                      strokeDasharray={[ringLength, ringLength]} strokeDashoffset={ringLength * (1 - done / total)}
                      strokeLinecap="round" rotation={-90} originX={24} originY={24}
                    />
                  )}
                </Svg>
                <Feather name={complete ? 'check' : icon} size={Math.round(ringSize * 0.43)} color={total ? member.accent : colors.muted} />
              </View>
              {!narrow && <Text aria-hidden numberOfLines={1} style={[styles.sectionLabel, complete && { color: member.accent }]}>{name}</Text>}
            </View>
          );
        })}
      </View>

      <ScrollView
        nestedScrollEnabled directionalLockEnabled style={styles.taskScroll}
        contentContainerStyle={[styles.taskContent, { paddingBottom: control(60) }]}
        showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never"
      >
        {!visibleGroups.length && <Text style={styles.empty}>No tasks</Text>}
        {visibleGroups.map((group) => (
          <View key={group.name} style={styles.group}>
            <Text accessibilityRole="header" style={[styles.groupTitle, narrow && styles.narrowGroupTitle]}>{group.name}</Text>
            {group.visibleTasks.map((task) => {
              const checked = completed.has(task.id);
              const reward = task.kind === 'rewarded' ? `, ${task.stars} ${task.stars === 1 ? 'star' : 'stars'}` : '';
              return (
                <Pressable
                  key={task.id} accessibilityRole="checkbox" accessibilityLabel={task.title + reward}
                  accessibilityState={{ checked }} aria-checked={checked} onPress={() => onToggle(task.id)}
                  style={({ pressed }) => [
                    styles.card, narrow && styles.narrowCard, { minHeight: control(narrow ? 82 : 104) },
                    checked && { backgroundColor: member.tone }, pressed && styles.pressed,
                  ]}
                >
                  {task.kind === 'rewarded' && (
                    <View aria-hidden style={styles.reward}>
                      <Text style={[styles.rewardText, styles.star]}>★</Text>
                      <Text style={styles.rewardText}>{task.stars}</Text>
                    </View>
                  )}
                  <Text aria-hidden style={[styles.emoji, narrow && styles.narrowEmoji]}>{task.emoji}</Text>
                  <View style={styles.cardFooter}>
                    <Text numberOfLines={2} style={[styles.taskTitle, narrow && styles.narrowTaskTitle]}>{task.title}</Text>
                    <View aria-hidden style={[
                      styles.check,
                      { width: checkSize, height: checkSize, borderColor: member.accent },
                      checked && { backgroundColor: member.accent },
                    ]}>
                      {checked && <Feather name="check" size={control(12 * taskStatusScale)} color={colors.canvas} />}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const baseStyles = StyleSheet.create({
  column: { flexShrink: 0, minHeight: 0, borderRadius: 46, paddingHorizontal: 22, paddingTop: 24, gap: 12, overflow: 'hidden' },
  narrowColumn: { borderRadius: 30, paddingHorizontal: 10, paddingTop: 16, gap: 8 },
  memberHeader: { flexDirection: 'row', alignItems: 'stretch', gap: 11 },
  compactHeader: { gap: 5 },
  avatar: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  initial: { color: colors.canvas, fontFamily: fonts.bold },
  memberDetails: { flex: 1, minWidth: 0, justifyContent: 'space-between' },
  memberName: { color: colors.ink, fontFamily: fonts.display, fontSize: 25, includeFontPadding: false },
  summaries: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  compactSummaries: { gap: 2 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingVertical: 3, paddingHorizontal: 6, borderRadius: 999, backgroundColor: '#FFFFFFA6', overflow: 'hidden' },
  progressFill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  balance: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 6, backgroundColor: '#FFFFFFA6' },
  summaryText: { color: colors.ink, fontFamily: fonts.bold, fontSize: 11, fontVariant: ['tabular-nums'], includeFontPadding: false },
  compactBadge: { paddingHorizontal: 2, paddingVertical: 1, gap: 1, flexShrink: 1 },
  star: { color: '#98600F' },
  sections: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  narrowSections: { flexWrap: 'wrap', gap: 4 },
  section: { flex: 1, minWidth: 0, alignItems: 'center', gap: 5 },
  ring: { alignItems: 'center', justifyContent: 'center' },
  emptyRing: { opacity: 0.45 },
  sectionLabel: { color: colors.muted, fontFamily: fonts.medium, fontSize: 11 },
  taskScroll: { flex: 1, minHeight: 0 },
  taskContent: { gap: 13 },
  group: { gap: 7 },
  groupTitle: { color: colors.ink, fontFamily: fonts.display, fontSize: 19, marginBottom: 1 },
  narrowGroupTitle: { fontSize: 13 },
  card: { backgroundColor: '#FFFFFF70', borderRadius: 17, paddingHorizontal: 10, paddingVertical: 7, gap: 3 },
  narrowCard: { borderRadius: 10, paddingHorizontal: 5, paddingVertical: 5 },
  pressed: { opacity: 0.7 },
  emoji: { textAlign: 'center', fontSize: 34, lineHeight: 49 },
  narrowEmoji: { fontSize: 22, lineHeight: 32 },
  taskTitle: { flex: 1, minWidth: 0, color: colors.ink, fontFamily: fonts.bold, fontSize: 14, includeFontPadding: false },
  narrowTaskTitle: { fontSize: 11 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 'auto' },
  reward: {
    alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: 3 * taskStatusScale,
    paddingHorizontal: 5 * taskStatusScale, paddingVertical: 2 * taskStatusScale,
    borderRadius: 999, backgroundColor: '#FFF7E7',
  },
  rewardText: { color: colors.ink, fontFamily: fonts.bold, fontSize: 11 * taskStatusScale },
  check: { flexShrink: 0, borderWidth: taskStatusScale, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.canvas },
  empty: { color: colors.muted, fontFamily: fonts.medium, fontSize: 13, paddingVertical: 8 },
});
