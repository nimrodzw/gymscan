import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { CARE, EXPERIENCE, GOALS, TRACKS } from '@/lib/coach';
import { streak } from '@/lib/train';
import { useSession } from '@/lib/session';
import { radius } from '@/lib/theme';
import { Button, Chip, H, Page, Problem, T } from '@/ui/kit';

export default function Me() {
  const { profile, user, palette, inCloud, signOut, deleteAccount, saveProfile } = useSession();
  const [sure, setSure] = useState(false), [busy, setBusy] = useState(false), [problem, setProblem] = useState<string | null>(null);
  if (!profile || !user) return null;
  const labels = (all: { id: string; label: string }[], ids: string[]) => all.filter((o) => ids.includes(o.id)).map((o) => o.label).join(', ');
  const rows = [['Track', labels(TRACKS, [profile.track])], ['Goals', labels(GOALS[profile.track], profile.goals)], ['Experience', labels(EXPERIENCE, [profile.experience])], ['Days a week', String(profile.days)], ['Careful with', labels(CARE, profile.care) || 'Nothing']];
  return (
    <Page>
      <H size={40}>{profile.name}</H>
      <T color={palette.muted} style={{ marginTop: 4 }}>{user.email}</T>
      <View style={{ backgroundColor: palette.stage, borderRadius: radius.lg, padding: 18, marginTop: 20, gap: 14 }}>
        <View style={{ flexDirection: 'row' }}>{([[streak(profile), 'week', 's in a row', ' in a row'], [Object.values(profile.done).flat().length, 'workout', 's done', ' done'], [new Set((profile.log ?? []).map((e) => e.id)).size, 'machine', 's tried', ' tried']] as const).map(([n, l, many, one]) => <View key={l} style={{ flex: 1 }}><H size={44} color={palette.onStage}>{n}</H><T size={14} color={palette.onStageMuted}>{l}{n === 1 ? one : many}</T></View>)}</View>
        <Button onDark kind="line" label="See my progress" onPress={() => router.push('/progress')} />
      </View>
      <View style={{ backgroundColor: palette.card, borderRadius: radius.lg, paddingHorizontal: 18, marginTop: 22, marginBottom: 14 }}>
        {rows.map(([k, v], i) => <View key={k} style={{ paddingVertical: 14, borderTopWidth: i ? 1 : 0, borderColor: palette.line }}><T size={14} color={palette.muted}>{k}</T><T w="medium">{v}</T></View>)}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}><T w="medium" style={{ flex: 1 }}>Weights in</T>{(['kg', 'lb'] as const).map((u) => <Chip key={u} label={u} on={(profile.unit ?? 'kg') === u} onPress={() => { if ((profile.unit ?? 'kg') !== u) saveProfile({ ...profile, unit: u, log: profile.log?.map((e) => ({ ...e, sets: e.sets.map(([w, r]) => [Math.round((u === 'lb' ? w * 2.20462 : w / 2.20462) * 2) / 2, r]) })) }); }} />)}</View>
      <Button label="Change my answers" onPress={() => router.push('/edit')} />
      <View style={{ height: 10 }} />
      <Button kind="line" label="Sign out" onPress={signOut} />
      <View style={{ height: 34 }} />
      <T size={14} color={palette.muted}>{inCloud ? 'Your plan is saved to your account.' : 'Your account and plan are saved on this phone only.'}</T>
      <Problem text={problem} />
      {sure ? <View style={{ gap: 10, marginTop: 12 }}>
        <T w="medium">Delete your account and plan for good? This can’t be undone.</T>
        <Button label="Delete my account" busy={busy} onPress={async () => { setBusy(true); try { await deleteAccount(); } catch (e) { setProblem((e as Error).message); setBusy(false); } }} />
        <Button kind="line" label="Keep it" onPress={() => setSure(false)} />
      </View> : <Button kind="quiet" label="Delete account" onPress={() => setSure(true)} />}
    </Page>
  );
}
