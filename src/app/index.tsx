import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { HomeAgenda } from '@/home/home-agenda';
import { WhiteboardWidget } from '@/home/whiteboard-widget';
import { boardScreen } from '@/ui/board-header';
import { useBoardClock } from '@/ui/board-hooks';
import { useDisplaySizing } from '@/ui/display-provider';

export default function HomeScreen() {
  const { now } = useBoardClock();
  const [interactingWithWhiteboard, setInteractingWithWhiteboard] = useState(false);
  const { width, height } = useWindowDimensions();
  const { scale } = useDisplaySizing();
  const wide = width >= 920 && width >= height;

  const sections = (
    <>
      <View style={wide && styles.calendarSection}>
        <HomeAgenda now={now} wide={wide} />
      </View>
      <View style={wide ? styles.widgetSection : [styles.stackedWidget, { height: Math.max(390, Math.min(660, height * 0.7)) }]}>
        <WhiteboardWidget onInteractionChange={setInteractingWithWhiteboard} />
      </View>
    </>
  );

  return (
    <View style={[boardScreen.page, width / scale < 700 && boardScreen.compact]}>
      <ScrollView
        style={styles.scroll} contentContainerStyle={wide ? styles.body : styles.stacked}
        scrollEnabled={!wide && !interactingWithWhiteboard} canCancelContentTouches={false} showsVerticalScrollIndicator={false}
      >
        {sections}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, minHeight: 0, flexDirection: 'row', gap: 10 },
  calendarSection: { flex: 3, minWidth: 0 },
  widgetSection: { flex: 2, minWidth: 0 },
  scroll: { flex: 1 },
  stacked: { gap: 10, paddingBottom: 2 },
  stackedWidget: { minWidth: 0 },
});
