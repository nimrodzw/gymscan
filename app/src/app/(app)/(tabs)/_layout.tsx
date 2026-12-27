import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import type { IconName } from '@/ui/kit';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '@/lib/session';
import { font } from '@/lib/theme';
export default function Layout() {
  const { palette } = useSession();
  const inset = useSafeAreaInsets();
  const tab = (title: string, icon: IconName) => ({ title, tabBarIcon: ({ color }: { color: unknown }) => <Feather name={icon} size={22} color={color as string} /> });
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: palette.ink, tabBarInactiveTintColor: palette.muted, tabBarLabelStyle: { fontFamily: font.bold, fontSize: 12, lineHeight: 16 }, tabBarStyle: { height: 70 + inset.bottom, paddingTop: 6, paddingBottom: inset.bottom + 6, backgroundColor: palette.card, borderTopColor: palette.line }, sceneStyle: { backgroundColor: palette.surface } }}>
      <Tabs.Screen name="index" options={tab('Scan', 'camera')} />
      <Tabs.Screen name="plan" options={tab('My plan', 'calendar')} />
      <Tabs.Screen name="library" options={tab('Machines', 'grid')} />
      <Tabs.Screen name="profile" options={tab('Me', 'user')} />
    </Tabs>
  );
}
