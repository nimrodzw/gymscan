import { byId, MACHINES, type Machine } from './machines';
import { suits, weekKey, type Profile } from './coach';

/** One machine on one day. Each set is [weight, reps]; cardio stores [0, minutes]. */
export type Entry = { id: string; day: string; sets: [number, number][] };
const KEEP = 600;

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const isCardio = (m: Machine) => m.zone === 'Cardio';
export const setCount = (m: Machine) => (isCardio(m) ? 1 : 3);
export const firstReps = (m: Machine) => Number(m.sets.match(isCardio(m) ? /^(\d+)/ : /×\s*(\d+)/)?.[1] ?? 10);
/** Harder lifts need longer to recover from. */
export const restSeconds = (m: Machine) => (m.highRisk && !isCardio(m) ? 120 : m.level > 1 ? 90 : 60);

export const entryToday = (p: Profile, id: string) => (p.log ?? []).find((e) => e.id === id && e.day === today());
export const lastTime = (p: Profile, id: string) => (p.log ?? []).filter((e) => e.id === id && e.day !== today()).at(-1);
export const topSet = (sets: [number, number][]) => sets.reduce<[number, number] | null>((a, s) => (!a || s[0] > a[0] || (s[0] === a[0] && s[1] > a[1]) ? s : a), null);
export const best = (p: Profile, id: string) => topSet((p.log ?? []).filter((e) => e.id === id).flatMap((e) => e.sets));
export const beats = (a: [number, number], b: [number, number] | null) => !b || a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);

export function addSet(p: Profile, id: string, set: [number, number]): Profile {
  const log = p.log ?? [], now = entryToday(p, id);
  return { ...p, log: (now ? log.map((e) => (e === now ? { ...e, sets: [...e.sets, set] } : e)) : [...log, { id, day: today(), sets: [set] }]).slice(-KEEP) };
}
export function undoSet(p: Profile, id: string): Profile {
  const now = entryToday(p, id);
  return { ...p, log: (p.log ?? []).flatMap((e) => (e !== now ? [e] : e.sets.length > 1 ? [{ ...e, sets: e.sets.slice(0, -1) }] : [])) };
}
export const describe = (m: Machine, [w, r]: [number, number], unit: string) => (isCardio(m) ? `${r} min` : w ? `${w} ${unit} × ${r}` : `${r} reps`);

/** Weeks in a row with at least one finished day. This week only counts once there is one, but doesn't break the run. */
export function streak(p: Profile) {
  const hit = (back: number) => (p.done[weekKey(new Date(Date.now() - back * 7 * 864e5))] ?? []).length > 0;
  let n = hit(0) ? 1 : 0;
  for (let back = 1; hit(back); back++) n++;
  return n;
}
export const toggleFav = (p: Profile, id: string): Profile => ({ ...p, fav: p.fav?.includes(id) ? p.fav.filter((x) => x !== id) : [...(p.fav ?? []), id] });

/** Other ways to train the same muscle, at this person's level and clear of anything they need to be careful with. */
export function insteadOf(m: Machine, p: Profile, skip: string[] = []) {
  const score = (o: Machine) => o.primary.filter((x) => m.primary.includes(x)).length * 3 + o.primary.filter((x) => m.secondary.includes(x)).length + o.secondary.filter((x) => m.primary.includes(x)).length;
  return MACHINES.filter((o) => o.id !== m.id && !skip.includes(o.id) && isCardio(o) === isCardio(m) && suits(o.id, p) && (isCardio(m) || score(o) > 0)).sort((a, b) => score(b) - score(a)).slice(0, 3);
}
/** Each lift with its first and best weight, most recent first. */
export function progress(p: Profile) {
  const ids = [...new Set((p.log ?? []).map((e) => e.id).reverse())];
  return ids.flatMap((id) => { const m = byId(id); if (!m) return []; const all = (p.log ?? []).filter((e) => e.id === id); return [{ m, tops: all.map((e) => topSet(e.sets)!).slice(-8), first: topSet(all[0].sets)!, best: best(p, id)! }]; });
}
export const restEnds = (m: Machine) => Date.now() + restSeconds(m) * 1000;
