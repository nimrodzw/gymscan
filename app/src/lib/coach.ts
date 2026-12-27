import { byId, MACHINES, type Machine } from './machines';
import type { Entry } from './train';
import type { Track } from './theme';

export type Profile = {
  name: string; track: Track; goals: string[]; experience: 'new' | 'some' | 'regular'; days: number; care: string[];
  /** ISO week -> finished day numbers */
  done: Record<string, number[]>;
  fav?: string[]; log?: Entry[]; unit?: 'kg' | 'lb';
};
export type Option = { id: string; label: string; hint?: string };

export const TRACKS: Option[] = [
  { id: 'women', label: 'Women’s track', hint: 'Glutes, hips, waist and posture, shown on a woman' },
  { id: 'general', label: 'Full body track', hint: 'Balanced strength for every muscle, shown on a man' },
];
export const GOALS: Record<Track, Option[]> = {
  women: [
    { id: 'glutes', label: 'Rounder glutes' }, { id: 'hips', label: 'Fuller hips' }, { id: 'tummy', label: 'Flatter tummy' },
    { id: 'legs', label: 'Shapely legs' }, { id: 'posture', label: 'Better posture' }, { id: 'strength', label: 'All-round strength' },
  ],
  general: [
    { id: 'muscle', label: 'Build muscle' }, { id: 'strength', label: 'Get stronger' }, { id: 'fat', label: 'Lose fat' },
    { id: 'fitness', label: 'Feel fitter' }, { id: 'posture', label: 'Better posture' },
  ],
};
export const EXPERIENCE: Option[] = [
  { id: 'new', label: 'I’m new to this', hint: 'We’ll keep to beginner friendly machines' },
  { id: 'some', label: 'I’ve been a few times', hint: 'You know your way around a little' },
  { id: 'regular', label: 'I train regularly', hint: 'Free weights included' },
];
export const DAYS: Option[] = [2, 3, 4, 5].map((n) => ({ id: String(n), label: `${n} days` }));
export const CARE: Option[] = [
  { id: 'back', label: 'My back' }, { id: 'knees', label: 'My knees' }, { id: 'shoulders', label: 'My shoulders' },
  { id: 'pregnancy', label: 'Pregnant or recently gave birth' }, { id: 'heart', label: 'Heart or blood pressure' },
];

const CARE_ON: Record<string, { ids: string[]; note: string }> = {
  back: { ids: ['barbell-squat', 'dumbbell-rdl', 'back-extension', 'rower', 'ab-crunch', 'hip-thrust'], note: 'You asked us to look after your back. Start very light, keep your spine still, and stop if you feel pain.' },
  knees: { ids: ['leg-extension', 'leg-press', 'barbell-squat', 'goblet-squat', 'bike'], note: 'You asked us to look after your knees. Use a shorter range that feels comfortable, and keep the weight light.' },
  shoulders: { ids: ['shoulder-press', 'bench-press', 'lat-pulldown', 'pec-deck', 'chest-press'], note: 'You asked us to look after your shoulders. Stop before any pinching, and avoid deep stretches.' },
  pregnancy: { ids: ['ab-crunch', 'bench-press', 'back-extension', 'barbell-squat', 'hip-thrust', 'leg-press'], note: 'This one may not suit pregnancy or the months after birth. Please check with your midwife or doctor first.' },
  heart: { ids: ['barbell-squat', 'bench-press', 'leg-press', 'hip-thrust', 'rower'], note: 'Check with your doctor before heavy effort. Never hold your breath while you lift.' },
};
export const careNotes = (m: Machine, p: Profile | null) => (p?.care ?? []).filter((c) => CARE_ON[c]?.ids.includes(m.id)).map((c) => CARE_ON[c].note);

const MAX_LEVEL = { new: 1, some: 2, regular: 3 };
/** Right level for this person, and clear of anything they asked us to be careful with. */
export const suits = (id: string, p: Profile) => { const m = byId(id)!; return m.level <= MAX_LEVEL[p.experience] && careNotes(m, p).length === 0; };

const SHAPE = ['glutes', 'hips', 'tummy', 'legs'];
const UPPER_BUILDERS: Record<string, string> = {
  'bench-press': 'chest, shoulders and arms', 'chest-press': 'chest, shoulders and arms', 'pec-deck': 'chest', 'shoulder-press': 'shoulders and arms',
  'dumbbell-curl': 'arms', 'triceps-pushdown': 'arms',
};
export type Note = { title: string; body: string; swap?: string };
/** Gentle steering, based on what she told us she wants. Never says a lift is off limits. */
export function goalNote(m: Machine, p: Profile | null): Note | null {
  if (!p || p.track !== 'women') return null;
  const first = (ids: string[]) => ids.find((id) => suits(id, p));
  const care = careNotes(m, p).length > 0;
  const shape = p.goals.some((g) => SHAPE.includes(g));
  if (UPPER_BUILDERS[m.id] && shape && !p.goals.includes('strength')) {
    const swap = first([...(p.goals.includes('glutes') || p.goals.includes('hips') ? ['hip-thrust', 'hip-abduction', 'cable-kickback'] : []), ...(p.goals.includes('tummy') ? ['treadmill'] : []), 'goblet-squat', 'leg-curl', 'hip-abduction']);
    return { title: 'A little goes a long way here', body: `This one builds the ${UPPER_BUILDERS[m.id]}, for a broader upper body look. Muscle grows slowly, so you won’t bulk up by accident. For the shape you chose, two light sets of 15 are plenty. Save your energy for the moves that get you there.`, swap };
  }
  if (m.id === 'barbell-squat' && shape && p.experience !== 'regular' && suits('goblet-squat', p)) return { title: 'There’s an easier way in', body: 'Heavy barbell squats build the whole thigh and take practice. A goblet squat gives your glutes similar work with far less to learn.', swap: 'goblet-squat' };
  if (m.zone === 'Core' && p.goals.includes('tummy')) return { title: 'What this does for your tummy', body: 'It makes your middle stronger and firmer. It can’t choose where fat comes off, no exercise can. Pair it with incline walks, bigger lifts and steady eating.', swap: first(['treadmill']) };
  if (care) return null;
  if (m.id === 'hip-abduction' && p.goals.includes('hips')) return { title: 'Great pick for your hips', body: 'Hip width is mostly bone. This works the muscle on the side of your hips, which adds a fuller curve over time.' };
  if (m.primary.includes('glutes') && p.goals.includes('glutes')) return { title: 'Great pick for your glutes', body: 'Add a little weight every week or two while your form stays clean. Most people need 8 to 12 weeks to see a change.' };
  return null;
}

type Day = { title: string; ids: string[] };
const WOMEN: Day[] = [
  { title: 'Glutes and hips', ids: ['hip-thrust', 'hip-abduction', 'cable-kickback', 'goblet-squat', 'treadmill'] },
  { title: 'Back of legs and posture', ids: ['dumbbell-rdl', 'leg-curl', 'seated-row', 'lat-pulldown', 'back-extension'] },
  { title: 'Waist and steps', ids: ['treadmill', 'ab-crunch', 'goblet-squat', 'hip-abduction', 'bike'] },
  { title: 'Glutes and legs', ids: ['leg-press', 'hip-thrust', 'leg-curl', 'cable-kickback'] },
  { title: 'Easy cardio', ids: ['rower', 'treadmill', 'back-extension'] },
];
const GENERAL: Day[] = [
  { title: 'Chest, shoulders and arms', ids: ['bench-press', 'shoulder-press', 'pec-deck', 'triceps-pushdown'] },
  { title: 'Legs', ids: ['barbell-squat', 'dumbbell-rdl', 'leg-extension', 'leg-curl', 'hip-abduction'] },
  { title: 'Back and biceps', ids: ['lat-pulldown', 'seated-row', 'back-extension', 'dumbbell-curl', 'ab-crunch'] },
  { title: 'Whole body', ids: ['leg-press', 'chest-press', 'seated-row', 'goblet-squat', 'rower'] },
  { title: 'Cardio and core', ids: ['treadmill', 'bike', 'ab-crunch', 'back-extension'] },
];
/** Gentler stand-ins, tried in order. */
const EASIER: Record<string, string[]> = {
  'barbell-squat': ['goblet-squat', 'leg-press', 'leg-curl', 'hip-abduction'], 'bench-press': ['chest-press', 'seated-row'], 'hip-thrust': ['goblet-squat', 'cable-kickback', 'hip-abduction'],
  'dumbbell-rdl': ['leg-curl', 'cable-kickback'], 'goblet-squat': ['cable-kickback', 'hip-abduction'], 'leg-press': ['leg-curl', 'hip-abduction'], 'leg-extension': ['leg-curl', 'hip-abduction'],
  'ab-crunch': ['treadmill', 'bike'], 'back-extension': ['seated-row', 'cable-kickback'], 'shoulder-press': ['seated-row', 'triceps-pushdown'], 'pec-deck': ['seated-row', 'dumbbell-curl'],
  'lat-pulldown': ['seated-row'], 'chest-press': ['seated-row', 'triceps-pushdown'], rower: ['treadmill', 'bike'], bike: ['treadmill'],
};
export function plan(p: Profile): Day[] {
  const ok = (id: string) => suits(id, p);
  const order = p.track === 'women' ? (p.goals.includes('tummy') && !p.goals.includes('glutes') ? [2, 0, 1, 3, 4] : [0, 1, 2, 3, 4]) : p.days === 2 ? [3, 2, 1, 0, 4] : [0, 1, 2, 3, 4];
  const base = p.track === 'women' ? WOMEN : GENERAL;
  return order.slice(0, p.days).map((i) => {
    const out: string[] = [];
    for (const id of base[i].ids) { const pick = ok(id) ? id : EASIER[id]?.find((e) => ok(e) && !base[i].ids.includes(e) && !out.includes(e)); if (pick && !out.includes(pick)) out.push(pick); }
    if (out.length < 2) for (const m of MACHINES) if (out.length < 3 && ok(m.id) && !out.includes(m.id) && base[i].ids.some((b) => byId(b)!.zone === m.zone)) out.push(m.id);
    return { title: base[i].title, ids: out };
  });
}

export function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const start = Date.UTC(t.getUTCFullYear(), 0, 1);
  return `${t.getUTCFullYear()}-W${String(Math.ceil(((t.getTime() - start) / 864e5 + 1) / 7)).padStart(2, '0')}`;
}
