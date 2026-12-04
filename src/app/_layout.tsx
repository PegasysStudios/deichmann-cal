import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BoardAppearanceContext, useBoardAppearance, type BoardAppearance } from '@/calendar/board-appearance';
import { CalendarFiltersProvider, CalendarHeaderActions } from '@/calendar/calendar-header-actions';
import { HomeHeaderActions } from '@/home/home-header-actions';
import { WhiteboardProvider } from '@/home/whiteboard-state';
import { TaskProvider } from '@/tasks/task-state';
import { BoardHeader } from '@/ui/board-header';
import { BoardClockProvider } from '@/ui/board-hooks';
import { DisplaySizingProvider } from '@/ui/display-provider';
import { Navigation } from '@/ui/navigation';
import { colors } from '@/ui/theme';

const boardNavigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: 'transparent' },
};

function BoardLayout() {
  const pathname = usePathname();
  const { backdrop, contrast } = useBoardAppearance();
  const calendar = pathname === '/calendar';
  const light = contrast === 'light';

  return (
    <View style={styles.content}>
      {backdrop.source && (
        <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: backdrop.fallback }]}>
          <Image source={backdrop.source} resizeMode="cover" fadeDuration={0} accessible={false} style={styles.boardImage} />
        </View>
      )}
      <BoardHeader>
        {calendar && <CalendarHeaderActions light={light} />}
        {pathname === '/' && <HomeHeaderActions light={light} />}
      </BoardHeader>
      <View style={styles.content}>
        <ThemeProvider value={boardNavigationTheme}>
          <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: styles.transparent }}>
            <Stack.Screen name="index" options={{ title: 'Deichmann Family' }} />
            <Stack.Screen name="calendar" options={{ title: 'Calendar' }} />
            <Stack.Screen name="tasks" options={{ title: 'Tasks' }} />
            <Stack.Screen name="rewards" options={{ title: 'Rewards' }} />
            <Stack.Screen name="settings" options={{ title: 'Settings' }} />
            <Stack.Screen name="[section]" />
          </Stack>
        </ThemeProvider>
      </View>
    </View>
  );
}

export default function RootLayout() {
  const { width, height } = useWindowDimensions();
  const landscape = width >= height;
  const [appearance, setAppearance] = useState<BoardAppearance>({ backdropId: 'plain' });
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
    Fraunces_600SemiBold,
  });

  if (!fontsLoaded && !fontError) {
    return <View style={styles.app} />;
  }

  return (
    <SafeAreaView style={styles.app}>
      <StatusBar style="dark" hidden={Math.min(width, height) >= 600} />
      <DisplaySizingProvider>
        <View style={[styles.app, { flexDirection: landscape ? 'row' : 'column' }]}>
          {landscape && <Navigation landscape />}
          <BoardAppearanceContext value={{ appearance, setAppearance }}>
            <BoardClockProvider>
              <WhiteboardProvider>
                <TaskProvider>
                  <CalendarFiltersProvider>
                    <BoardLayout />
                  </CalendarFiltersProvider>
                </TaskProvider>
              </WhiteboardProvider>
            </BoardClockProvider>
          </BoardAppearanceContext>
          {!landscape && <Navigation landscape={false} />}
        </View>
      </DisplaySizingProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.paper },
  content: { flex: 1, minWidth: 0, minHeight: 0 },
  transparent: { backgroundColor: 'transparent' },
  boardImage: { width: '100%', height: '100%' },
});
