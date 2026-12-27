import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { careNotes, goalNote } from '@/lib/coach';
import { byId, filmsFor, levelName, muscleName, SECONDS_PER_SETUP_STEP as SEC } from '@/lib/machines';
import { best, describe, insteadOf, toggleFav } from '@/lib/train';
import { useSession } from '@/lib/session';
import { maxWidth, radius, signal } from '@/lib/theme';
import { Film } from '@/ui/Film';
import { Button, Dangers, goBack, H, IconButton, MachineRow, T, tap } from '@/ui/kit';

export default function MachineScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { palette, profile, saveProfile } = useSession();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [mode, setMode] = useState<'setup' | 'use'>('setup');
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false), [slow, setSlow] = useState(false);
  const [step, setStep] = useState(0), [pinned, setPinned] = useState<number | null>(null);
  const m = byId(id);
  if (!m) return <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16 }}><H>We don’t have that machine</H><Button label="See all machines" onPress={() => router.replace('/library')} /></View>;
  const film = filmsFor(m.id, profile?.track), setup = mode === 'setup';
  const note = goalNote(m, profile), care = careNotes(m, profile), swap = byId(note?.swap);
  const mine = profile && best(profile, m.id), others = profile ? insteadOf(m, profile) : [], fav = !!profile?.fav?.includes(m.id);
  const stageH = Math.min(Math.min(width, maxWidth) * 1.18, height * 0.6);
  const change = (next: 'setup' | 'use') => { tap(); setMode(next); setPaused(false); setPinned(null); setStep(0); };
  const pin = (i: number) => { tap(); setPaused(false); setPinned(pinned === i ? null : i); setStep(i); };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.surface }} contentContainerStyle={{ paddingBottom: inset.bottom + 40 }}>
      <StatusBar style="light" />
      <View style={{ backgroundColor: palette.stage }}>
        <View style={{ width: '100%', maxWidth, alignSelf: 'center' }}>
          <View style={{ height: stageH }}>
            <Film key={`${m.id}-${mode}`} source={setup ? film.setup : film.use} poster={film.poster} paused={paused} slow={slow}
              segment={setup && pinned !== null ? [pinned * SEC, (pinned + 1) * SEC] : null}
              onTime={(t) => { if (setup && pinned === null) setStep(Math.min(m.setup.length - 1, Math.floor(t / SEC))); }}
              label={setup ? `Film showing how to set up the ${m.name}` : `Film showing the ${m.name} exercise, working the ${m.primary.map(muscleName).join(' and ')}`} />
            <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.35)', 'transparent', 'transparent', palette.stage]} locations={[0, 0.2, 0.78, 1]} style={StyleSheet.absoluteFill} />
            <View style={[s.bar, { top: inset.top + 10 }]}><IconButton onDark name="arrow-left" label="Back" onPress={goBack} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {profile && <IconButton onDark on={fav} name="heart" label={fav ? 'Remove from saved' : 'Save this machine'} onPress={() => saveProfile(toggleFav(profile, m.id))} />}
                <Pressable accessibilityRole="button" accessibilityLabel="Slow motion" accessibilityState={{ selected: slow }} onPress={() => { tap(); setSlow(!slow); }} style={[s.slow, { backgroundColor: slow ? signal.touch : 'rgba(0,0,0,0.38)' }]}><T w="bold" size={15} color={slow ? palette.ink : '#fff'}>Slow</T></Pressable>
                <IconButton onDark name={paused ? 'play' : 'pause'} label={paused ? 'Play' : 'Pause'} onPress={() => setPaused(!paused)} />
              </View>
            </View>
          </View>
          <View style={{ paddingHorizontal: 20, paddingBottom: 22 }}>
            {setup && <View style={s.caption}><T w="bold" size={15} color={palette.ink}>{step + 1}. {m.setup[step].title}</T></View>}
            <H size={42} color={palette.onStage}>{m.name}</H>
            <T size={15} color={palette.onStageMuted} style={{ marginTop: 4 }}>{levelName(m.level)}{mine ? `. Your best: ${describe(m, mine, profile.unit ?? 'kg')}` : ''}</T>
            <View accessibilityRole="tablist" style={[s.toggle, { backgroundColor: palette.stageSoft }]}>
              {([['setup', 'Set it up'], ['use', 'Do the exercise']] as const).map(([k, label]) => (
                <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: mode === k }} onPress={() => change(k)} style={[s.tab, mode === k && { backgroundColor: palette.onStage }]}><T w="bold" color={mode === k ? palette.ink : palette.onStage}>{label}</T></Pressable>
              ))}
            </View>
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 20, width: '100%', maxWidth, alignSelf: 'center' }}>
        {m.highRisk && <Dangers m={m} />}
        {setup ? <View style={{ marginTop: 22 }}>
          <T size={15} color={palette.muted} style={{ marginBottom: 10 }}>Yellow shows what to touch. Tap a step to repeat it.</T>
          {m.setup.map((st, i) => { const on = step === i; return (
            <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Step ${i + 1}. ${st.title}. ${st.body}`} accessibilityState={{ selected: pinned === i }} onPress={() => pin(i)} style={[s.step, { backgroundColor: on ? palette.card : 'transparent', borderColor: on ? signal.touch : 'transparent' }]}>
              <View style={[s.num, { backgroundColor: on ? signal.touch : palette.line }]}><T w="bold" size={16}>{i + 1}</T></View>
              <View style={{ flex: 1 }}><T w="bold" size={17}>{st.title}</T><T color={palette.muted}>{st.body}</T></View>
              {pinned === i && <Feather name="repeat" size={18} color={palette.ink} style={{ marginTop: 3 }} />}
            </Pressable>); })}
          <View style={{ height: 12 }} />
          <Button icon="play" label="Now do the exercise" onPress={() => change('use')} />
        </View> : <View style={{ marginTop: 24, gap: 14 }}>
          {m.use.map((u, i) => <View key={i} style={{ flexDirection: 'row', gap: 14 }}><View style={[s.num, { backgroundColor: palette.line }]}><T w="bold" size={16}>{i + 1}</T></View><T size={17} style={{ flex: 1, paddingTop: 3 }}>{u}</T></View>)}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
            <View style={[s.fact, { backgroundColor: palette.card }]}><T size={14} color={palette.muted}>{m.zone === 'Cardio' ? 'How long' : 'Sets and reps'}</T><T w="bold" size={17}>{m.sets}</T></View>
            <View style={[s.fact, { backgroundColor: palette.card }]}><T size={14} color={palette.muted}>Breathing</T><T w="medium" size={15}>{m.breath}</T></View>
          </View>
        </View>}

        {!m.highRisk && <Dangers m={m} />}
        {care.map((c) => <View key={c} style={[s.note, { backgroundColor: '#FFF0CC' }]}><Feather name="shield" size={20} color="#5E4200" style={{ marginTop: 2 }} /><T style={{ flex: 1 }} color="#4A3400">{c}</T></View>)}
        {note && <View style={[s.note, { backgroundColor: palette.stage, flexDirection: 'column', gap: 6 }]}><H size={26} color={palette.onStage}>{note.title}</H><T color={palette.onStageMuted}>{note.body}</T></View>}
        {swap && <View style={{ marginTop: 14 }}><T w="medium" style={{ marginBottom: 8 }}>For your goal, try this</T><MachineRow m={swap} onPress={() => router.push(`/machine/${swap.id}`)} /></View>}

        {others.length > 0 && <View style={{ marginTop: 18 }}><Button kind="line" icon="repeat" label="Machine busy? Try another" onPress={() => setBusy(!busy)} />{busy && <View style={{ marginTop: 10 }}>{others.map((o) => <MachineRow key={o.id} m={o} />)}</View>}</View>}

        <H size={30} style={{ marginTop: 34, marginBottom: 12 }}>What it works</H>
        <View style={{ backgroundColor: palette.stage, borderRadius: radius.lg, overflow: 'hidden' }}>
          <Image source={film.chart} style={{ width: '100%', aspectRatio: 960 / 840 }} contentFit="cover" accessibilityLabel={`Body map. Main: ${m.primary.map(muscleName).join(', ')}. Helping: ${m.secondary.map(muscleName).join(', ')}`} />
          <View style={{ padding: 18, gap: 12 }}>
            {([['Doing the work', m.primary, signal.workingBright], ['Helping', m.secondary, signal.helpingBright]] as const).map(([t, list, c]) => list.length > 0 && <View key={t} style={{ flexDirection: 'row', gap: 12 }}><View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c, marginTop: 5 }} /><View style={{ flex: 1 }}><T w="bold" color={palette.onStage}>{list.map(muscleName).join(', ')}</T><T size={14} color={palette.onStageMuted}>{t}</T></View></View>)}
          </View>
        </View>

        <H size={30} style={{ marginTop: 34, marginBottom: 12 }}>Form mistakes to avoid</H>
        {m.mistakes.map((x) => <View key={x} style={{ flexDirection: 'row', gap: 12, marginBottom: 10 }}><Feather name="x" size={20} color={signal.working} style={{ marginTop: 2 }} /><T style={{ flex: 1 }}>{x}</T></View>)}
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  caption: { alignSelf: 'flex-start', marginTop: -44, marginBottom: 10, height: 34, borderRadius: 17, justifyContent: 'center', paddingHorizontal: 14, backgroundColor: signal.touch },
  bar: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  slow: { height: 44, borderRadius: 22, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  toggle: { flexDirection: 'row', borderRadius: radius.md, padding: 4, marginTop: 16 },
  tab: { flex: 1, minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  step: { flexDirection: 'row', gap: 14, padding: 14, borderRadius: radius.md, borderWidth: 2, marginBottom: 4 },
  num: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  fact: { flex: 1, borderRadius: radius.md, padding: 14 },
  note: { flexDirection: 'row', gap: 12, borderRadius: radius.md, padding: 18, marginTop: 18 },
});
