import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { search, ZONES } from '@/lib/machines';
import { useSession } from '@/lib/session';
import { Button, Chip, Field, H, MachineRow, Page, T } from '@/ui/kit';

export default function Library() {
  const { palette, profile } = useSession();
  const [q, setQ] = useState(''), [zone, setZone] = useState<string | null>(null), [saved, setSaved] = useState(false);
  const found = search(q, zone).filter((m) => !saved || profile?.fav?.includes(m.id));
  return (
    <Page>
      <H size={40} style={{ marginBottom: 18 }}>Machines</H>
      <Field label="Search by name or muscle" value={q} onChangeText={setQ} autoCorrect={false} returnKeyType="search" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginBottom: 18, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        <Chip label="All" on={!zone && !saved} onPress={() => { setZone(null); setSaved(false); }} />
        <Chip label="Saved" on={saved} onPress={() => setSaved(!saved)} />
        {ZONES.map((z) => <Chip key={z} label={z} on={zone === z} onPress={() => setZone(zone === z ? null : z)} />)}
      </ScrollView>
      {found.map((m) => <MachineRow key={m.id} m={m} />)}
      {!found.length && <View style={{ gap: 16 }}><T color={palette.muted}>{saved && !profile?.fav?.length ? 'Nothing saved yet. Tap the heart on any machine to keep it here.' : 'No machine matches that. Try a muscle, like “glutes” or “back”.'}</T><Button kind="line" label="Show all machines" onPress={() => { setQ(''); setZone(null); setSaved(false); }} /></View>}
    </Page>
  );
}
