import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { useSession } from '@/lib/session';
import { radius } from '@/lib/theme';
import { H, T, tap } from './kit';

export function Stepper({ label, value, step, min = 0, max = 500, onChange }: { label: string; value: number; step: number; min?: number; max?: number; onChange: (v: number) => void }) {
  const { palette } = useSession();
  const go = (d: number) => { tap(); onChange(Math.min(max, Math.max(min, Math.round((value + d) * 10) / 10))); };
  const btn = (icon: 'minus' | 'plus', d: number, l: string) => <Pressable accessibilityRole="button" accessibilityLabel={`${l} ${label}`} onPress={() => go(d)} style={({ pressed }) => ({ width: 46, height: 52, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.5 : 1 })}><Feather name={icon} size={22} color={palette.ink} /></Pressable>;
  return (
    <View style={{ flex: 1 }}>
      <T size={14} color={palette.muted} style={{ marginBottom: 4 }}>{label}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderRadius: radius.md }}>{btn('minus', -step, 'Less')}<View accessible accessibilityLabel={`${label} ${value}`}><H size={30}>{value}</H></View>{btn('plus', step, 'More')}</View>
    </View>
  );
}
