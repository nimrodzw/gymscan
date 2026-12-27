import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { identify, type Guess } from '@/lib/identify';
import { byId, filmsFor, MACHINES, type Machine } from '@/lib/machines';
import { useSession } from '@/lib/session';
import { radius } from '@/lib/theme';
import { Button, CareTag, Chip, goBack, H, IconButton, Page, T } from '@/ui/kit';

const POSITIONS = [['sit', 'Sit'], ['stand', 'Stand'], ['lie', 'Lie or lean back']] as const;
export default function Result() {
  const { uri } = useLocalSearchParams<{ uri: string }>();
  const { palette } = useSession();
  const [state, setState] = useState<{ kind: 'looking' | 'pick' | 'failed' } | { kind: 'found'; guess: Guess }>({ kind: 'looking' });
  const [pos, setPos] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    identify(uri).then((g) => { if (alive) setState(g?.best ? { kind: 'found', guess: g } : { kind: 'pick' }); }).catch(() => { if (alive) setState({ kind: 'failed' }); });
    return () => { alive = false; };
  }, [uri]);
  const best = state.kind === 'found' ? byId(state.guess.best!) : undefined;
  const list = best && state.kind === 'found' ? state.guess.others.map((id) => byId(id)!).filter((m) => m.id !== best.id) : MACHINES.filter((m) => !pos || m.position === pos);
  return (
    <Page>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><IconButton name="arrow-left" label="Back" onPress={goBack} /><IconButton name="camera" label="Take another photo" onPress={() => router.replace('/camera')} /></View>
      <Image source={{ uri }} style={{ height: best ? 170 : 210, borderRadius: radius.lg, marginVertical: 18, backgroundColor: palette.stage }} contentFit="cover" accessibilityLabel="Your photo" />
      {state.kind === 'looking' && <View style={{ alignItems: 'center', gap: 14, paddingTop: 30 }}><ActivityIndicator size="large" color={palette.ink} /><T w="medium">Working out what this is</T></View>}
      {best && state.kind === 'found' && <>
        <H size={38}>{state.guess.confidence === 'high' ? `This is a ${best.name.toLowerCase()}` : `This looks like a ${best.name.toLowerCase()}`}</H>
        <T color={palette.muted} style={{ marginTop: 6, marginBottom: 18 }}>{best.look}.</T>
        {best.highRisk && <View style={{ backgroundColor: '#FBDDD6', borderRadius: radius.md, padding: 14, marginBottom: 14 }}><CareTag /><T color="#4F1109">{best.highRisk} Read the safety notes before you lift.</T></View>}
        <Button icon="play" label="Show me how" onPress={() => router.push(`/machine/${best.id}`)} />
        {list.length > 0 && <H size={26} style={{ marginTop: 32, marginBottom: 12 }}>Not quite? It could be</H>}
      </>}
      {(state.kind === 'pick' || state.kind === 'failed') && <>
        <H size={34}>Which one looks like yours?</H>
        <T color={palette.muted} style={{ marginTop: 6 }}>{state.kind === 'failed' ? 'We couldn’t check your photo just now. ' : ''}How do you use it?</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 14 }}>{POSITIONS.map(([id, l]) => <Chip key={id} label={l} on={pos === id} onPress={() => setPos(pos === id ? null : id)} />)}</View>
      </>}
      {state.kind !== 'looking' && <View style={s.grid}>{list.map((m) => <Tile key={m.id} m={m} />)}</View>}
      {best && <Button kind="line" label="Show every machine" onPress={() => setState({ kind: 'pick' })} />}
    </Page>
  );
}
function Tile({ m }: { m: Machine }) {
  const { palette, profile } = useSession();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${m.name}. ${m.look}`} onPress={() => router.push(`/machine/${m.id}`)} style={({ pressed }) => [s.tile, { backgroundColor: palette.card, opacity: pressed ? 0.85 : 1 }]}>
      <Image source={filmsFor(m.id, profile?.track).poster} style={{ width: '100%', aspectRatio: 0.92, backgroundColor: palette.stage }} contentFit="cover" />
      <View style={{ padding: 12 }}><T w="bold" style={{ lineHeight: 20 }}>{m.name}</T>{m.highRisk && <CareTag />}<T size={14} color={palette.muted}>{m.look}</T></View>
    </Pressable>
  );
}
const s = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginBottom: 16 }, tile: { width: '48.3%', borderRadius: radius.md, overflow: 'hidden' } });
