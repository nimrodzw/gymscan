import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { filmsFor } from '@/lib/machines';
import { useSession } from '@/lib/session';
import { maxWidth } from '@/lib/theme';
import { Film } from '@/ui/Film';
import { Button, H, T } from '@/ui/kit';

export default function Welcome() {
  const { palette } = useSession();
  const inset = useSafeAreaInsets();
  const film = filmsFor('lat-pulldown', 'general');
  return (
    <View style={{ flex: 1, backgroundColor: palette.stage }}>
      <StatusBar style="light" />
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '72%' }}><Film source={film.use} poster={film.poster} label="A figure using a lat pulldown machine with the back muscles glowing" /></View>
      <LinearGradient colors={['transparent', palette.stage]} locations={[0.35, 0.68]} style={StyleSheet.absoluteFill} />
      <View style={{ flex: 1, justifyContent: 'flex-end', paddingHorizontal: 24, paddingBottom: inset.bottom + 24, width: '100%', maxWidth, alignSelf: 'center' }}>
        <H size={52} color={palette.onStage}>Point at any machine. See how it works.</H>
        <T size={17} color={palette.onStageMuted} style={{ marginTop: 12, marginBottom: 26 }}>Watch how to set it up, how to move, and which muscle it trains.</T>
        <Button onDark label="Create account" onPress={() => router.push('/sign-up')} />
        <View style={{ height: 8 }} />
        <Button onDark kind="quiet" label="I have an account" onPress={() => router.push('/sign-in')} />
      </View>
    </View>
  );
}
