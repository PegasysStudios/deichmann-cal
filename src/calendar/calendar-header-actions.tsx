import Feather from '@expo/vector-icons/Feather';
import { createContext, use, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native';
import { FilterDialog } from '@/calendar/filter-dialog';
import { eventTypes, type EventType, type MemberId } from '@/calendar/mock-data';
import { colors, fonts } from '@/ui/theme';
import { boardHeaderAction } from '@/ui/board-header';
import { useDisplayStyles } from '@/ui/display-provider';

const allTypes = eventTypes.map(({ id }) => id);

function toggleFilter<T>(selection: ReadonlySet<T>, value: T) {
  const next = new Set(selection);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

const CalendarFilters = createContext<{
  selected: ReadonlySet<EventType>;
  selectedMembers: ReadonlySet<MemberId>;
  importantOnly: boolean;
  toggleType: (type: EventType) => void;
  toggleMember: (member: MemberId) => void;
  toggleImportant: () => void;
  showAll: () => void;
} | null>(null);

export function CalendarFiltersProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState(() => new Set<EventType>(allTypes));
  const [selectedMembers, setSelectedMembers] = useState(() => new Set<MemberId>());
  const [importantOnly, setImportantOnly] = useState(false);

  function showAll() {
    setSelected(new Set(allTypes));
    setImportantOnly(false);
  }

  return (
    <CalendarFilters value={{
      selected, selectedMembers, importantOnly, showAll,
      toggleType: (type) => setSelected((previous) => toggleFilter(previous, type)),
      toggleMember: (member) => setSelectedMembers((previous) => toggleFilter(previous, member)),
      toggleImportant: () => setImportantOnly((previous) => !previous),
    }}>
      {children}
    </CalendarFilters>
  );
}

export function useCalendarFilters() {
  const filters = use(CalendarFilters);
  if (!filters) throw new Error('Calendar filters are unavailable outside the app layout.');
  return filters;
}

export function CalendarHeaderActions({ light }: { light: boolean }) {
  const { width } = useWindowDimensions();
  const { styles, control, scale } = useDisplayStyles(baseStyles);
  const actionSize = { minHeight: control(44), minWidth: control(44) };
  const { selected, importantOnly, toggleType, toggleImportant, showAll } = useCalendarFilters();
  const [filterOpen, setFilterOpen] = useState(false);
  const hiddenCount = allTypes.length - selected.size;
  const activeFilterCount = hiddenCount + Number(importantOnly);
  const ink = light ? '#FFFFFF' : colors.ink;
  const filterLabel = [
    'Filter',
    hiddenCount > 0 ? `${hiddenCount} ${hiddenCount === 1 ? 'type' : 'types'} hidden` : null,
    importantOnly ? 'Important only' : null,
  ].filter(Boolean).join(', ');

  return (
    <>
      <Pressable
        accessibilityLabel={filterLabel}
        accessibilityRole="button"
        accessibilityState={{ expanded: filterOpen }}
        aria-expanded={filterOpen}
        onPress={() => setFilterOpen(true)}
        style={({ pressed }) => [
          boardHeaderAction.button, actionSize, activeFilterCount > 0 && styles.filterActive,
          light && boardHeaderAction.light, pressed && boardHeaderAction.pressed,
        ]}
      >
        <Feather name="sliders" size={control(17)} color={ink} />
        {width / scale >= 430 && <Text numberOfLines={1} style={[styles.filterText, { color: ink }]}>Filter</Text>}
        {activeFilterCount > 0 && <Text style={styles.filterCount}>{activeFilterCount}</Text>}
      </Pressable>
      <FilterDialog
        open={filterOpen} selected={selected} importantOnly={importantOnly} onToggle={toggleType}
        onToggleImportant={toggleImportant} onShowAll={showAll} onClose={() => setFilterOpen(false)}
      />
    </>
  );
}

const baseStyles = StyleSheet.create({
  filterActive: { backgroundColor: '#99BAD245' },
  filterText: { fontFamily: fonts.bold, fontSize: 14 },
  filterCount: {
    fontFamily: fonts.bold, color: '#FFFFFF', backgroundColor: colors.accent,
    paddingHorizontal: 5, borderRadius: 8, overflow: 'hidden', fontSize: 11,
  },
});
