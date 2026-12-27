import { Feather } from '@expo/vector-icons';
import { View } from 'react-native';
import basics from '@/data/basics.json';
import { MACHINES } from '@/lib/machines';
import { useSession } from '@/lib/session';
import { radius } from '@/lib/theme';
import { goBack, H, IconButton, MachineRow, Page, T } from '@/ui/kit';

type Section = { title: string; items: string[]; foot?: string; tone?: string };
export default function Safety() {
  const { palette } = useSession();
  return (
    <Page>
      <IconButton name="arrow-left" label="Back" onPress={goBack} />
      <H size={40} style={{ marginTop: 20 }}>Gym safety basics</H>
      {(basics as Section[]).map((b) => { const stop = b.tone === 'stop', ink = stop ? '#4F1109' : palette.ink; return (
        <View key={b.title} style={{ backgroundColor: stop ? '#FBDDD6' : palette.card, borderRadius: radius.lg, padding: 18, marginTop: 16, gap: 10 }}>
          <H size={27} color={ink}>{b.title}</H>
          {b.items.map((x) => <View key={x} style={{ flexDirection: 'row', gap: 12 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: stop ? '#A82A17' : palette.muted, marginTop: 8 }} /><T style={{ flex: 1 }} color={ink}>{x}</T></View>)}
          {b.foot && <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>{stop && <Feather name="phone-call" size={18} color="#A82A17" style={{ marginTop: 3 }} />}<T w="bold" size={15} style={{ flex: 1 }} color={ink}>{b.foot}</T></View>}
        </View>); })}
      <H size={30} style={{ marginTop: 32, marginBottom: 6 }}>Equipment that needs extra care</H>
      <T color={palette.muted} style={{ marginBottom: 14 }}>If you’re new, ask staff to watch your first set on these.</T>
      {MACHINES.filter((m) => m.highRisk).map((m) => <MachineRow key={m.id} m={m} note={m.highRisk!} />)}
      <T size={14} color={palette.muted} style={{ marginTop: 12 }}>This is general guidance and doesn’t replace a doctor or a qualified trainer.</T>
    </Page>
  );
}
