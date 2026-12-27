import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { plan, weekKey, type Profile } from '@/lib/coach';
import { byId, filmsFor, type Machine } from '@/lib/machines';
import { useSession } from '@/lib/session';
import { radius, signal } from '@/lib/theme';
import { addSet, beats, best, describe, entryToday, firstReps, insteadOf, isCardio, lastTime, restEnds, setCount, streak, topSet, undoSet } from '@/lib/train';
import { Button, goBack, H, IconButton, MachineRow, Page, T, tap } from '@/ui/kit';
import { Stepper } from '@/ui/Stepper';

export default function Workout() {
  useKeepAwake();
  const { day } = useLocalSearchParams<{ day: string }>();
  const { profile, palette, saveProfile } = useSession();
  const index = Number(day);
  const [ids, setIds] = useState<string[]>(() => (profile ? plan(profile)[index]?.ids ?? [] : []));
  const [at, setAt] = useState(0), [finished, setFinished] = useState(false), [rest, setRest] = useState<number | null>(null), [bests, setBests] = useState<string[]>([]);
  if (!profile) return null;
  const m = byId(ids[at]);
  if (!m) return <Page><H>We can’t find that workout</H><View style={{ height: 16 }} /><Button label="Back to my plan" onPress={() => router.replace('/plan')} /></Page>;

  if (finished) return <Finish ids={ids} bests={bests} profile={profile} />;
  const last = at === ids.length - 1;
  const next = async () => {
    setRest(null);
    if (!last) return setAt(at + 1);
    const week = weekKey(), done = profile.done[week] ?? [];
    if (!done.includes(index) && ids.some((id) => entryToday(profile, id))) await saveProfile({ ...profile, done: { ...profile.done, [week]: [...done, index] } });
    setFinished(true);
  };
  return (
    <Page key={m.id}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <IconButton name="x" label="Leave workout. Your sets are saved" onPress={goBack} />
        <View accessible accessibilityLabel={`Exercise ${at + 1} of ${ids.length}`} style={{ flex: 1, flexDirection: 'row', gap: 5 }}>{ids.map((id, i) => <View key={id} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= at ? signal.working : palette.line }} />)}</View>
      </View>
      <Move m={m} onSet={(set) => { if (beats(set, best(profile, m.id)) && lastTime(profile, m.id) && !bests.includes(m.id)) setBests([...bests, m.id]); saveProfile(addSet(profile, m.id, set)); const doneNow = (entryToday(profile, m.id)?.sets.length ?? 0) + 1; if (!isCardio(m) && doneNow < setCount(m)) setRest(restEnds(m)); }}
        onUndo={() => { setRest(null); saveProfile(undoSet(profile, m.id)); }} others={insteadOf(m, profile, ids)} onSwap={(id) => { setRest(null); setIds(ids.map((x) => (x === m.id ? id : x))); }} />
      {rest && <Rest until={rest} onMore={() => setRest(rest + 15000)} onEnd={() => setRest(null)} />}
      <View style={{ flex: 1, minHeight: 18 }} />
      {at > 0 && <Button kind="quiet" label="Previous exercise" onPress={() => { setRest(null); setAt(at - 1); }} />}
      <Button kind={(entryToday(profile, m.id)?.sets.length ?? 0) >= setCount(m) ? 'main' : 'line'} label={last ? 'Finish workout' : 'Next exercise'} onPress={next} />
    </Page>
  );
}

function Move({ m, onSet, onUndo, others, onSwap }: { m: Machine; onSet: (s: [number, number]) => void; onUndo: () => void; others: Machine[]; onSwap: (id: string) => void }) {
  const { profile, palette } = useSession();
  const p = profile!, unit = p.unit ?? 'kg', cardio = isCardio(m), sets = entryToday(p, m.id)?.sets ?? [], before = lastTime(p, m.id);
  const start = sets.at(-1) ?? (before ? topSet(before.sets) : null);
  const [weight, setWeight] = useState(start?.[0] ?? 0), [reps, setReps] = useState(start?.[1] ?? firstReps(m)), [busy, setBusy] = useState(false);
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={`Watch how to do the ${m.name}`} onPress={() => { tap(); router.push(`/machine/${m.id}`); }} style={{ height: 230, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: palette.stage, marginTop: 18 }}>
      <Image source={filmsFor(m.id, p.track).poster} style={{ flex: 1 }} contentFit="cover" />
      <View style={{ position: 'absolute', bottom: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: signal.touch, borderRadius: 22, height: 44, paddingHorizontal: 16 }}><Feather name="play" size={17} color={palette.ink} /><T w="bold" size={15}>Watch how</T></View>
    </Pressable>
    <H size={36} style={{ marginTop: 18 }}>{m.name}</H>
    <T color={palette.muted}>{m.sets}{before ? `. Last time ${describe(m, topSet(before.sets)!, unit)}` : ''}</T>
    {m.highRisk && !sets.length && <View style={{ backgroundColor: '#FBDDD6', borderRadius: radius.md, padding: 16, marginTop: 14, gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Feather name="alert-triangle" size={18} color="#A82A17" /><T w="bold" color="#4F1109">Check before you start</T></View>
      {m.dangers.slice(0, 3).map((d) => <T key={d.title} size={15} color="#4F1109">{d.title}</T>)}
    </View>}
    <View style={{ backgroundColor: palette.card, borderRadius: radius.lg, padding: 16, marginTop: 16, gap: 14 }}>
      {sets.map((s, i) => <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Feather name="check-circle" size={20} color={palette.ink} /><T w="medium" style={{ flex: 1 }}>{cardio ? 'Done' : `Set ${i + 1}`}</T><T w="bold">{describe(m, s, unit)}</T>{i === sets.length - 1 && <Pressable accessibilityRole="button" accessibilityLabel="Undo last set" hitSlop={12} onPress={onUndo}><Feather name="rotate-ccw" size={18} color={palette.muted} /></Pressable>}</View>)}
      {(!cardio || !sets.length) && <>
        <View style={{ flexDirection: 'row', gap: 12 }}>{!cardio && <Stepper label={`Weight (${unit})`} value={weight} step={unit === 'kg' ? 2.5 : 5} onChange={setWeight} />}<Stepper label={cardio ? 'Minutes' : 'Reps'} value={reps} step={1} min={1} max={200} onChange={setReps} /></View>
        <Button label={cardio ? 'Save' : sets.length >= setCount(m) ? 'Save an extra set' : `Save set ${sets.length + 1} of ${setCount(m)}`} onPress={() => onSet([cardio ? 0 : weight, reps])} />
      </>}
    </View>
    {others.length > 0 && !sets.length && <View style={{ marginTop: 6 }}><Button kind="quiet" icon="repeat" label="Machine busy?" onPress={() => setBusy(!busy)} />{busy && others.map((o) => <MachineRow key={o.id} m={o} onPress={() => { tap(); onSwap(o.id); }} right={<T w="bold" size={15} style={{ marginRight: 16 }}>Swap</T>} />)}</View>}
  </>;
}

function Rest({ until, onMore, onEnd }: { until: number; onMore: () => void; onEnd: () => void }) {
  const { palette } = useSession();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  const left = Math.max(0, Math.ceil((until - now) / 1000)), over = left === 0;
  useEffect(() => { if (over && Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }, [over]);
  return (
    <View style={{ backgroundColor: palette.stage, borderRadius: radius.lg, padding: 18, marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}><T size={15} color={palette.onStageMuted}>{over ? 'Rest is over' : 'Rest'}</T><H size={46} color={over ? signal.touch : palette.onStage}>{over ? 'Go' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</H></View>
      {!over && <Button onDark kind="line" label="+15 s" onPress={onMore} />}<Button onDark label={over ? 'Ready' : 'Skip'} onPress={onEnd} />
    </View>
  );
}

function Finish({ ids, bests, profile }: { ids: string[]; bests: string[]; profile: Profile }) {
  const { palette } = useSession();
  const done = ids.filter((id) => entryToday(profile, id)), weeks = streak(profile), unit = profile.unit ?? 'kg';
  return (
    <Page dark>
      <H size={56} color={palette.onStage} style={{ marginTop: 40 }}>{done.length ? 'That’s a workout.' : 'Nothing saved this time'}</H>
      <T size={17} color={palette.onStageMuted} style={{ marginTop: 10, marginBottom: 26 }}>{done.length ? `${done.length} ${done.length === 1 ? 'exercise' : 'exercises'} done. ${weeks > 1 ? `${weeks} weeks in a row now.` : 'Your first week counts from today.'}` : 'Save a set next time and it will show up here.'}</T>
      {done.map((id) => { const m = byId(id)!, top = topSet(entryToday(profile, id)!.sets)!; return (
        <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderTopWidth: 1, borderColor: palette.stageSoft }}>
          <View style={{ flex: 1 }}><T w="bold" color={palette.onStage}>{m.name}</T>{bests.includes(id) && <T w="bold" size={14} color={signal.touch}>New best</T>}</View><T color={palette.onStage}>{describe(m, top, unit)}</T>
        </View>); })}
      <View style={{ flex: 1, minHeight: 30 }} />
      <Button onDark label="Back to my plan" onPress={() => router.replace('/plan')} />
    </Page>
  );
}
