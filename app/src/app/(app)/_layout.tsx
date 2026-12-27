import { Stack } from 'expo-router';
import { useSession } from '@/lib/session';
export const unstable_settings = { initialRouteName: '(tabs)' };
export default function Layout() {
  const { palette } = useSession();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.surface } }}><Stack.Screen name="(tabs)" /><Stack.Screen name="camera" options={{ animation: 'slide_from_bottom' }} /></Stack>;
}
