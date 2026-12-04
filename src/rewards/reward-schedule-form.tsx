import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { addDays, dateKey } from '@/calendar/dates';
import { useBoardClock } from '@/ui/board-hooks';
import { useDisplayStyles } from '@/ui/display-provider';
import { colors, fonts } from '@/ui/theme';

const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const dayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const quarterHour = 15 * 60_000;

type Props = {
  title: string;
  scheduledAt?: number;
  onSchedule: (scheduledAt: number) => void;
  onCancel: () => void;
};

export function selectedRewardTime(day: Date, hour: string, minute: string, period: 'AM' | 'PM') {
  if (!/^\d{1,2}$/.test(hour) || !/^\d{1,2}$/.test(minute)) return null;
  const hourNumber = Number(hour);
  const minuteNumber = Number(minute);
  if (hourNumber < 1 || hourNumber > 12 || minuteNumber > 59) return null;
  const hour24 = hourNumber % 12 + (period === 'PM' ? 12 : 0);
  const time = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour24, minuteNumber);
  return dateKey(time) === dateKey(day) && time.getHours() === hour24 && time.getMinutes() === minuteNumber
    ? time.getTime()
    : null;
}

export function RewardScheduleForm({ title, scheduledAt, onSchedule, onCancel }: Props) {
  const { now } = useBoardClock();
  const { styles, control } = useDisplayStyles(baseStyles);
  const [day, setDay] = useState(() => new Date(
    scheduledAt !== undefined && scheduledAt >= now.getTime() ? scheduledAt : (Math.floor(now.getTime() / quarterHour) + 1) * quarterHour,
  ));
  const [month, setMonth] = useState(() => new Date(day.getFullYear(), day.getMonth(), 1, 12));
  const [hour, setHour] = useState(() => String(day.getHours() % 12 || 12));
  const [minute, setMinute] = useState(() => String(day.getMinutes()).padStart(2, '0'));
  const [period, setPeriod] = useState<'AM' | 'PM'>(() => day.getHours() < 12 ? 'AM' : 'PM');
  const [expired, setExpired] = useState(false);
  const firstCell = addDays(month, -month.getDay());
  const cells = Array.from({ length: 42 }, (_, index) => addDays(firstCell, index));
  const todayKey = dateKey(now);
  const selectedKey = dateKey(day);
  const candidate = selectedRewardTime(day, hour, minute, period);
  const isPast = candidate !== null && candidate < now.getTime();
  const canGoBack = month.getFullYear() > now.getFullYear()
    || (month.getFullYear() === now.getFullYear() && month.getMonth() > now.getMonth());
  const buttonHeight = control(42);

  function stepMonth(offset: number) {
    setMonth((previous) => new Date(previous.getFullYear(), previous.getMonth() + offset, 1, 12));
  }

  function save() {
    if (candidate === null) return;
    if (candidate < Date.now()) {
      setExpired(true);
      return;
    }
    onSchedule(candidate);
  }

  return (
    <>
      <Text accessibilityRole="header" style={styles.heading}>Schedule reward</Text>
      <Text style={styles.rewardTitle}>{title}</Text>
      <View style={styles.monthRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month" disabled={!canGoBack}
          onPress={() => stepMonth(-1)} style={[styles.arrow, { width: buttonHeight, height: buttonHeight }, !canGoBack && styles.disabled]}>
          <Feather name="chevron-left" color={colors.ink} size={control(19)} />
        </Pressable>
        <Text accessibilityLiveRegion="polite" style={styles.month}>{monthFormatter.format(month)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => stepMonth(1)}
          style={[styles.arrow, { width: buttonHeight, height: buttonHeight }]}>
          <Feather name="chevron-right" color={colors.ink} size={control(19)} />
        </Pressable>
      </View>
      <View style={styles.weekRow}>
        {weekdays.map((label) => <Text aria-hidden key={label} style={styles.weekday}>{label}</Text>)}
      </View>
      {Array.from({ length: 6 }, (_, row) => (
        <View key={row} style={styles.weekRow}>
          {cells.slice(row * 7, row * 7 + 7).map((date) => {
            const key = dateKey(date);
            const inMonth = date.getMonth() === month.getMonth();
            const selected = key === selectedKey;
            const disabled = !inMonth || key < todayKey;
            return (
              <Pressable
                key={key} accessibilityRole="button" accessibilityLabel={dayFormatter.format(date)}
                disabled={disabled} aria-hidden={!inMonth} accessibilityState={{ disabled, selected }}
                onPress={() => { setDay(date); setExpired(false); }}
                style={[styles.day, { minHeight: control(34) }, inMonth && selected && styles.selectedDay]}
              >
                {inMonth && (
                  <Text style={[styles.dayText, disabled && styles.disabled, selected && styles.selectedDayText]}>{date.getDate()}</Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
      <View style={styles.timeRow}>
        <Text accessibilityRole="header" style={styles.timeLabel}>Time</Text>
        <View style={styles.timeFields}>
          <TextInput
            accessibilityLabel="Hour" value={hour} selectTextOnFocus maxLength={2} keyboardType="number-pad"
            onChangeText={(value) => { setHour(value.replace(/\D/g, '')); setExpired(false); }}
            style={[styles.timeInput, { minHeight: buttonHeight, width: control(42) }]}
          />
          <Text aria-hidden style={styles.timeLabel}>:</Text>
          <TextInput
            accessibilityLabel="Minute" value={minute} selectTextOnFocus maxLength={2} keyboardType="number-pad"
            onChangeText={(value) => { setMinute(value.replace(/\D/g, '')); setExpired(false); }}
            style={[styles.timeInput, { minHeight: buttonHeight, width: control(42) }]}
          />
          <View style={styles.period}>
            {(['AM', 'PM'] as const).map((value) => (
              <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: period === value }}
                onPress={() => { setPeriod(value); setExpired(false); }}
                style={[styles.periodButton, { minHeight: buttonHeight }, period === value && styles.selectedPeriod]}>
                <Text style={styles.periodText}>{value}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
      {(isPast || expired) && <Text accessibilityLiveRegion="polite" style={styles.error}>Choose a time in the future.</Text>}
      <Pressable accessibilityRole="button" disabled={candidate === null || isPast}
        onPress={save} style={[styles.save, { minHeight: control(48) }, (candidate === null || isPast) && styles.disabled]}>
        <Text style={styles.saveLabel}>Add to Calendar</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onCancel} style={[styles.cancel, { minHeight: buttonHeight }]}>
        <Text style={styles.cancelLabel}>Cancel</Text>
      </Pressable>
    </>
  );
}

const baseStyles = StyleSheet.create({
  heading: { fontFamily: fonts.display, color: colors.ink, fontSize: 25, textAlign: 'center' },
  rewardTitle: { fontFamily: fonts.medium, color: colors.muted, fontSize: 14, textAlign: 'center', marginBottom: 3 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 4 },
  arrow: { alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: colors.paper },
  month: { fontFamily: fonts.bold, color: colors.ink, fontSize: 15, textAlign: 'center', flexShrink: 1 },
  weekRow: { flexDirection: 'row', gap: 3 },
  weekday: { flex: 1, minWidth: 0, textAlign: 'center', fontFamily: fonts.medium, color: colors.muted, fontSize: 11 },
  day: { flex: 1, minWidth: 0, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontFamily: fonts.bold, color: colors.ink, fontSize: 14 },
  selectedDay: { backgroundColor: colors.accent },
  selectedDayText: { color: colors.canvas },
  disabled: { opacity: 0.4 },
  timeRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 7 },
  timeFields: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
  timeLabel: { fontFamily: fonts.bold, color: colors.ink, fontSize: 14 },
  timeInput: { fontFamily: fonts.bold, color: colors.ink, fontSize: 15, padding: 4, borderRadius: 10, backgroundColor: colors.paper, textAlign: 'center' },
  period: { flexDirection: 'row', borderRadius: 10, backgroundColor: colors.paper, overflow: 'hidden' },
  periodButton: { justifyContent: 'center', paddingHorizontal: 6 },
  selectedPeriod: { backgroundColor: colors.railActive },
  periodText: { fontFamily: fonts.bold, color: colors.ink, fontSize: 12 },
  error: { fontFamily: fonts.medium, color: colors.now, fontSize: 13 },
  save: { backgroundColor: '#266C9A', borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  saveLabel: { fontFamily: fonts.bold, color: colors.canvas, fontSize: 14, textAlign: 'center' },
  cancel: { alignItems: 'center', justifyContent: 'center' },
  cancelLabel: { fontFamily: fonts.bold, color: colors.accent, fontSize: 13 },
});
