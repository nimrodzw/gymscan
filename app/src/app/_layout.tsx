import { BigShoulders_800ExtraBold } from '@expo-google-fonts/big-shoulders/800ExtraBold';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans/400Regular';
import { InstrumentSans_500Medium } from '@expo-google-fonts/instrument-sans/500Medium';
import { InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/lib/session';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Root() {
  const [loaded, error] = useFonts({ BigShoulders_800ExtraBold, InstrumentSans_400Regular, InstrumentSans_500Medium, InstrumentSans_600SemiBold });
  if (!loaded && !error) return null;
  return <SafeAreaProvider><SessionProvider><Routes /></SessionProvider></SafeAreaProvider>;
}
function Routes() {
  const { ready, user, profile, palette } = useSession();
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  if (!ready) return null;
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.surface } }}>
        <Stack.Protected guard={!user}><Stack.Screen name="(auth)" /></Stack.Protected>
        <Stack.Protected guard={!!user && !profile}><Stack.Screen name="questions" /></Stack.Protected>
        <Stack.Protected guard={!!user && !!profile}><Stack.Screen name="(app)" /></Stack.Protected>
      </Stack>
    </>
  );
}
