import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { plan, weekKey } from '@/lib/coach';
import { byId } from '@/lib/machines';
import { streak } from '@/lib/train';
import { useSession } from '@/lib/session';
import { radius, signal } from '@/lib/theme';
import { Button, H, MachineRow, Page, T, tap } from '@/ui/kit';

const TRUTHS = [
  { on: 'glutes', title: 'Rounder glutes', body: 'Glutes grow when you push against real weight, then rest and eat enough protein. Hip thrusts, squats and kickbacks do most of the work.' },
  { on: 'hips', title: 'Fuller hips', body: 'Bone sets most of your hip width. Training the muscle on the side of your hips adds a softer, fuller curve on top.' },
  { on: 'tummy', title: 'Flatter tummy', body: 'Sit-ups firm the muscle but can’t burn fat from one spot. Bigger lifts, regular walking and steady eating bring your waist down over time.' },
];
export default function Plan() {
  const { profile, palette, saveProfile } = useSession();
  if (!profile) return null;
  const week = weekKey(), done = profile.done[week] ?? [], days = plan(profile);
  const flip = (i: number) => { tap(); saveProfile({ ...profile, done: { ...profile.done, [week]: done.includes(i) ? done.filter((d) => d !== i) : [...done, i] } }); };
  const truths = profile.track === 'women' ? TRUTHS.filter((t) => profile.goals.includes(t.on)) : [];
  return (
    <Page>
      <H size={40}>{profile.track === 'women' ? 'Your women’s plan' : 'Your full body plan'}</H>
      <T color={palette.muted} style={{ marginTop: 8 }}>{done.length} of {days.length} days done this week{streak(profile) > 1 ? `, ${streak(profile)} weeks in a row` : ''}. Leave a rest day between hard sessions when you can.</T>
      {truths.length > 0 && <View style={{ backgroundColor: palette.stage, borderRadius: radius.lg, padding: 20, marginTop: 22, gap: 18 }}>
        {truths.map((t) => <View key={t.on}><H size={26} color={palette.onStage}>{t.title}</H><T color={palette.onStageMuted} style={{ marginTop: 4 }}>{t.body}</T></View>)}
        <T size={15} color={signal.helpingBright}>Lifting won’t make you bulky by accident. That takes years of heavy training and eating for it.</T>
      </View>}
      {days.map((d, i) => { const ok = done.includes(i); return (
        <View key={i} style={{ marginTop: 30 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <View style={{ flex: 1 }}><T w="medium" size={15} color={palette.muted}>Day {i + 1}</T><H size={28}>{d.title}</H></View>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: ok }} accessibilityLabel={`Day ${i + 1} done`} onPress={() => flip(i)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 22, paddingHorizontal: 16, borderWidth: 1.5, borderColor: palette.ink, backgroundColor: ok ? palette.ink : 'transparent' }}>
              {ok && <Feather name="check" size={17} color="#fff" />}<T w="bold" size={15} color={ok ? '#fff' : palette.ink}>{ok ? 'Done' : 'Mark done'}</T>
            </Pressable>
          </View>
          {d.ids.map((id) => <MachineRow key={id} m={byId(id)!} note={byId(id)!.sets} />)}
          {!ok && <Button icon="play" label="Start this workout" onPress={() => router.push(`/workout?day=${i}`)} />}
        </View>); })}
      <T size={14} color={palette.muted} style={{ marginTop: 20 }}>This is general guidance, not medical advice. If something hurts, stop.</T>
    </Page>
  );
}
