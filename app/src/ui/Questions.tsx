import { useState } from 'react';
import { View } from 'react-native';
import { CARE, DAYS, EXPERIENCE, GOALS, TRACKS, type Option, type Profile } from '@/lib/coach';
import { useSession } from '@/lib/session';
import { signal, type Track } from '@/lib/theme';
import { Button, Choice, Field, H, IconButton, Page, T } from './kit';

export function Questions({ start, onDone, onExit }: { start: Profile | null; onDone: (p: Profile) => Promise<void> | void; onExit?: () => void }) {
  const { palette } = useSession();
  const [i, setI] = useState(0), [busy, setBusy] = useState(false);
  const [name, setName] = useState(start?.name ?? '');
  const [track, setTrack] = useState<Track | null>(start?.track ?? null);
  const [goals, setGoals] = useState<string[]>(start?.goals ?? []);
  const [experience, setExperience] = useState<Profile['experience'] | null>(start?.experience ?? null);
  const [days, setDays] = useState<number | null>(start?.days ?? null);
  const [care, setCare] = useState<string[]>(start?.care ?? []);
  const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const one = (options: Option[], value: string | null, set: (id: string) => void) => <View accessibilityRole="radiogroup">{options.map((o) => <Choice key={o.id} option={o} on={value === o.id} onPress={() => set(o.id)} />)}</View>;
  const many = (options: Option[], value: string[], set: (v: string[]) => void) => options.map((o) => <Choice key={o.id} multi option={o} on={value.includes(o.id)} onPress={() => set(flip(value, o.id))} />);

  const steps = [
    { q: 'What should we call you?', body: <Field label="First name" value={name} onChangeText={setName} autoComplete="given-name" autoFocus maxLength={40} onSubmitEditing={() => name.trim() && setI(1)} />, ok: !!name.trim() },
    { q: 'Pick your track', sub: 'This sets your plan and who you see in the films. You can switch any time.', body: one(TRACKS, track, (t) => { if (t !== track) setGoals([]); setTrack(t as Track); }), ok: !!track },
    { q: 'What do you want most?', sub: 'Pick as many as you like.', body: many(GOALS[track ?? 'general'], goals, setGoals), ok: goals.length > 0 },
    { q: 'How well do you know the gym?', body: one(EXPERIENCE, experience, (e) => setExperience(e as Profile['experience'])), ok: !!experience },
    { q: 'How many days a week?', sub: 'Two good days beat five you skip.', body: one(DAYS, days ? String(days) : null, (d) => setDays(Number(d))), ok: !!days },
    { q: 'Anything we should be careful with?', sub: 'We’ll leave these moves out of your plan and add a note when you scan one. Skip this if nothing applies.', body: many(CARE, care, setCare), ok: true },
  ];
  const step = steps[i], last = i === steps.length - 1;
  const next = async () => {
    if (!last) return setI(i + 1);
    setBusy(true);
    try { await onDone({ ...start, name: name.trim(), track: track!, goals, experience: experience!, days: days!, care, done: start && start.track === track && start.days === days ? start.done : {} }); } finally { setBusy(false); }
  };
  return (
    <Page key={i}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 44 }}>
        {(i > 0 || onExit) && <IconButton name="arrow-left" label="Back" onPress={() => (i ? setI(i - 1) : onExit?.())} />}
        <View accessible accessibilityLabel={`Question ${i + 1} of ${steps.length}`} style={{ flex: 1, flexDirection: 'row', gap: 5 }}>
          {steps.map((_, k) => <View key={k} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: k <= i ? signal.working : palette.line }} />)}
        </View>
      </View>
      <H size={40} style={{ marginTop: 28, marginBottom: 10 }}>{step.q}</H>
      {step.sub && <T color={palette.muted}>{step.sub}</T>}
      <View style={{ marginTop: 20, flex: 1 }}>{step.body}</View>
      <Button label={last ? 'See my plan' : 'Next'} disabled={!step.ok} busy={busy} onPress={next} />
    </Page>
  );
}
