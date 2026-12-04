import { Fragment, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { MemberId } from '@/calendar/mock-data';

const columnsInView = 4;

type Props = {
  members: readonly MemberId[];
  compact: boolean;
  renderColumn: (member: MemberId, size: { width: number; height: number }) => ReactNode;
};

export function MemberColumns({ members, compact, renderColumn }: Props) {
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const gap = compact ? 5 : 9;
  const width = (viewport.width - (columnsInView - 1) * gap) / columnsInView;

  return (
    <View
      style={styles.board}
      onLayout={({ nativeEvent: { layout } }) => {
        const { width, height } = layout;
        setViewport((previous) => previous.width === width && previous.height === height ? previous : { width, height });
      }}
    >
      {width > 0 && viewport.height > 0 && (
        <ScrollView
          horizontal nestedScrollEnabled directionalLockEnabled style={styles.scroll}
          contentContainerStyle={{ gap }}
          contentInsetAdjustmentBehavior="never"
          showsHorizontalScrollIndicator={members.length > columnsInView}
        >
          {members.map((id) => (
            <Fragment key={id}>{renderColumn(id, { width, height: viewport.height })}</Fragment>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  board: { flex: 1, minHeight: 0, minWidth: 0 },
  scroll: { flex: 1 },
});
