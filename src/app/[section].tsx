import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { destinations } from '@/ui/navigation';

export default function PlaceholderScreen() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const destination = destinations.find(({ path }) => path === '/' + section);

  if (!destination) return <Redirect href="/" />;

  return (
    <View style={{ flex: 1 }} accessibilityLabel={destination.name}>
      <Stack.Screen options={{ title: destination.name }} />
    </View>
  );
}
