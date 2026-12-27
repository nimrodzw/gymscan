import { router } from 'expo-router';
import { View } from 'react-native';
import { useSession } from '@/lib/session';
import { radius, signal } from '@/lib/theme';
import { describe, isCardio, progress } from '@/lib/train';
import { Button, goBack, H, IconButton, Page, T } from '@/ui/kit';

export default function Progress() {
  const { profile, palette } = useSession();
  if (!profile) return null;
  const rows = progress(profile), unit = profile.unit ?? 'kg';
  return (
    <Page>
      <IconButton name="arrow-left" label="Back" onPress={goBack} />
      <H size={40} style={{ marginTop: 20, marginBottom: 16 }}>Your progress</H>
      {!rows.length && <View style={{ gap: 16 }}><T color={palette.muted}>Save your sets in a workout and your weights will build up here.</T><Button label="Go to my plan" onPress={() => router.replace('/plan')} /></View>}
      {rows.map(({ m, tops, first, best }) => { const v = (s: [number, number]) => (isCardio(m) || !best[0] ? s[1] : s[0]), max = Math.max(...tops.map(v), 1); return (
        <View key={m.id} style={{ backgroundColor: palette.card, borderRadius: radius.lg, padding: 18, marginBottom: 12, flexDirection: 'row', alignItems: 'flex-end', gap: 16 }}>
          <View style={{ flex: 1 }}><T w="bold" size={17}>{m.name}</T><H size={28} style={{ marginTop: 4 }}>{describe(m, best, unit)}</H><T size={14} color={palette.muted}>{tops.length > 1 ? `Best so far. Started at ${describe(m, first, unit)}` : 'First time logged'}</T></View>
          <View accessible accessibilityLabel={`Last ${tops.length} sessions`} style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 60 }}>{tops.map((s, i) => <View key={i} style={{ width: 9, borderRadius: 4, height: Math.max(6, (v(s) / max) * 60), backgroundColor: i === tops.length - 1 ? signal.working : palette.line }} />)}</View>
        </View>); })}
    </Page>
  );
}
