import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { plan, weekKey } from '@/lib/coach';
import { byId, filmsFor } from '@/lib/machines';
import { useSession } from '@/lib/session';
import { radius, signal } from '@/lib/theme';
import { H, MachineRow, Page, T, tap } from '@/ui/kit';

export default function Scan() {
  const { profile, palette } = useSession();
  if (!profile) return null;
  const days = plan(profile), done = profile.done[weekKey()] ?? [];
  const next = days.findIndex((_, i) => !done.includes(i));
  const hero = byId(profile.track === 'women' ? 'hip-abduction' : 'chest-press')!;
  return (
    <Page>
      <H size={40}>Hi {profile.name}. Which machine are you looking at?</H>
      <Pressable accessibilityRole="button" accessibilityLabel="Take a photo of a machine" onPress={() => { tap(); router.push('/camera'); }} style={({ pressed }) => [s.hero, { backgroundColor: palette.stage, opacity: pressed ? 0.92 : 1 }]}>
        <Image source={filmsFor(hero.id, profile.track).poster} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" />
        {([[0, 0], [0, 1], [1, 0], [1, 1]] as const).map(([b, r]) => <View key={`${b}${r}`} style={[s.corner, b ? { bottom: 92, borderBottomWidth: 4 } : { top: 20, borderTopWidth: 4 }, r ? { right: 20, borderRightWidth: 4 } : { left: 20, borderLeftWidth: 4 }]} />)}
        <View style={s.cta}><Feather name="camera" size={22} color={palette.ink} /><T w="bold" size={18}>Take a photo</T></View>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => { tap(); router.push('/safety'); }} style={({ pressed }) => [s.safe, { backgroundColor: palette.card, opacity: pressed ? 0.85 : 1 }]}>
        <Feather name="alert-triangle" size={22} color="#A82A17" /><View style={{ flex: 1 }}><T w="bold" size={17}>Gym safety basics</T><T size={15} color={palette.muted}>Warning signs, and mistakes that hurt people</T></View><Feather name="chevron-right" size={20} color={palette.muted} />
      </Pressable>
      {next >= 0 ? <>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 32, marginBottom: 12 }}>
          <H size={28}>Next up: {days[next].title}</H>
        </View>
        {days[next].ids.slice(0, 3).map((id) => <MachineRow key={id} m={byId(id)!} />)}
      </> : <View style={{ marginTop: 32 }}><H size={28}>You finished this week</H><T color={palette.muted} style={{ marginTop: 6 }}>Rest well. A fresh week starts on Monday.</T></View>}
    </Page>
  );
}
const s = StyleSheet.create({
  hero: { marginTop: 20, height: 380, borderRadius: radius.lg, overflow: 'hidden', justifyContent: 'flex-end' },
  safe: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: radius.md, padding: 16, marginTop: 14 },
  corner: { position: 'absolute', width: 34, height: 34, borderColor: signal.touch, borderRadius: 4 },
  cta: { margin: 14, minHeight: 58, borderRadius: radius.md, backgroundColor: signal.touch, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
});
