import raw from '@/data/machines.json';
import { FILMS } from '@/data/films';
import type { Track } from './theme';

export type Step = { title: string; body: string; part?: string };
export type Machine = {
  id: string; name: string; aka: string; zone: string; kind: string; primary: string[]; secondary: string[]; look: string;
  setup: Step[]; use: string[]; mistakes: string[]; breath: string; sets: string; level: number; position: 'sit' | 'stand' | 'lie';
  /** Why this one needs extra care, or null. */
  highRisk: string | null; dangers: { title: string; body: string }[];
};
export const MACHINES = raw as Machine[];
export const ZONES = ['Glutes', 'Legs', 'Back', 'Chest', 'Shoulders', 'Arms', 'Core', 'Cardio'];
export const byId = (id: string | undefined) => MACHINES.find((m) => m.id === id);
export const filmsFor = (id: string, track: Track | undefined) => FILMS[`${id}-${track === 'women' ? 'f' : 'm'}`];
export const SECONDS_PER_SETUP_STEP = 3;

const MUSCLE: Record<string, string> = {
  chest: 'Chest', frontDelts: 'Front shoulders', sideDelts: 'Side shoulders', rearDelts: 'Rear shoulders', biceps: 'Biceps', triceps: 'Triceps',
  forearms: 'Forearms', traps: 'Upper back', midBack: 'Mid back', lats: 'Lats', lowerBack: 'Lower back', abs: 'Abs', obliques: 'Side abs',
  glutes: 'Glutes', sideGlutes: 'Side glutes', hipFlexors: 'Hip flexors', quads: 'Front thighs', hamstrings: 'Back thighs', adductors: 'Inner thighs', calves: 'Calves',
};
export const muscleName = (k: string) => MUSCLE[k] ?? k;
export const levelName = (n: number) => ['', 'Beginner friendly', 'Some practice needed', 'Learn with a coach first'][n];

export function search(q: string, zone: string | null) {
  const s = q.trim().toLowerCase();
  return MACHINES.filter((m) => (!zone || m.zone === zone) && (!s || `${m.name} ${m.aka} ${m.zone} ${[...m.primary, ...m.secondary].map(muscleName).join(' ')}`.toLowerCase().includes(s)));
}
