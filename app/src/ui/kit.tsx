import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Option } from '@/lib/coach';
import { filmsFor, muscleName, type Machine } from '@/lib/machines';
import { useSession } from '@/lib/session';
import { font, maxWidth, radius, signal } from '@/lib/theme';

export type IconName = keyof typeof Feather.glyphMap;
export const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };

export function H({ children, size = 34, color, style }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  const { palette } = useSession();
  return <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={[{ fontFamily: font.display, fontSize: size, lineHeight: size * 1.04, color: color ?? palette.ink }, style]}>{children}</Text>;
}
export function T({ children, size = 16, w = 'body', color, style, lines }: { children: ReactNode; size?: number; w?: 'body' | 'medium' | 'bold'; color?: string; style?: StyleProp<TextStyle>; lines?: number }) {
  const { palette } = useSession();
  return <Text numberOfLines={lines} style={[{ fontFamily: font[w], fontSize: size, lineHeight: size * 1.42, color: color ?? palette.ink }, style]}>{children}</Text>;
}
export function Page({ children, dark, bottom = 32, top = true }: { children: ReactNode; dark?: boolean; bottom?: number; top?: boolean }) {
  const { palette } = useSession();
  const inset = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: dark ? palette.stage : palette.surface }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingTop: top ? inset.top + 16 : 0, paddingBottom: inset.bottom + bottom, paddingHorizontal: 20, width: '100%', maxWidth, alignSelf: 'center' }}>{children}</ScrollView>
    </KeyboardAvoidingView>
  );
}
export function Button({ label, onPress, kind = 'main', busy, disabled, icon, onDark }: { label: string; onPress: () => void; kind?: 'main' | 'quiet' | 'line'; busy?: boolean; disabled?: boolean; icon?: IconName; onDark?: boolean }) {
  const { palette } = useSession();
  const bg = kind === 'main' ? (onDark ? signal.touch : palette.ink) : 'transparent';
  const fg = kind === 'main' ? (onDark ? palette.ink : '#fff') : onDark ? palette.onStage : palette.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }} disabled={disabled || busy} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [s.button, { backgroundColor: bg, borderColor: kind === 'line' ? (onDark ? palette.stageSoft : palette.line) : 'transparent', opacity: disabled ? 0.4 : pressed ? 0.8 : 1 }]}>
      {busy ? <ActivityIndicator color={fg} /> : <>{icon && <Feather name={icon} size={19} color={fg} />}<T w="bold" size={17} color={fg}>{label}</T></>}
    </Pressable>
  );
}
export function IconButton({ name, label, onPress, onDark, on }: { name: IconName; label: string; onPress: () => void; onDark?: boolean; on?: boolean }) {
  const { palette } = useSession();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={() => { tap(); onPress(); }} hitSlop={6}
      style={({ pressed }) => [s.icon, { backgroundColor: on ? signal.touch : onDark ? 'rgba(0,0,0,0.38)' : palette.card, opacity: pressed ? 0.7 : 1 }]}>
      <Feather name={name} size={21} color={on ? palette.ink : onDark ? '#fff' : palette.ink} />
    </Pressable>
  );
}
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function Field({ label, hint, secret, ...rest }: TextInputProps & { label: string; hint?: string; secret?: boolean }) {
  const { palette } = useSession();
  const [show, setShow] = useState(false);
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: 18 }}>
      <T w="medium" size={15} style={{ marginBottom: 6 }}>{label}</T>
      <View style={[s.field, { borderColor: focus ? palette.ink : palette.line, backgroundColor: palette.card }]}>
        <TextInput accessibilityLabel={label} placeholderTextColor={palette.muted} secureTextEntry={secret && !show} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={[{ flex: 1, minWidth: 0, fontFamily: font.body, fontSize: 17, color: palette.ink, paddingVertical: 14 }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]} {...rest} />
        {secret && <Pressable accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'} onPress={() => setShow(!show)} hitSlop={12}><Feather name={show ? 'eye-off' : 'eye'} size={20} color={palette.muted} /></Pressable>}
      </View>
      {hint && <T size={14} color={palette.muted} style={{ marginTop: 6 }}>{hint}</T>}
    </View>
  );
}
export function Problem({ text }: { text: string | null }) {
  if (!text) return null;
  return <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={s.problem}><Feather name="alert-circle" size={18} color="#8E2415" style={{ marginTop: 2 }} /><T size={15} color="#8E2415" style={{ flex: 1 }}>{text}</T></View>;
}
export function Choice({ option, on, onPress, multi }: { option: Option; on: boolean; onPress: () => void; multi?: boolean }) {
  const { palette } = useSession();
  return (
    <Pressable accessibilityRole={multi ? 'checkbox' : 'radio'} accessibilityState={{ checked: on }} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [s.choice, { backgroundColor: on ? palette.ink : palette.card, borderColor: on ? palette.ink : palette.line, opacity: pressed ? 0.85 : 1 }]}>
      <View style={{ flex: 1 }}>
        <T w="bold" size={17} color={on ? '#fff' : palette.ink}>{option.label}</T>
        {option.hint && <T size={15} color={on ? palette.onStageMuted : palette.muted}>{option.hint}</T>}
      </View>
      <View style={[s.mark, { borderRadius: multi ? 7 : 12, borderColor: on ? signal.touch : palette.line, backgroundColor: on ? signal.touch : 'transparent' }]}>{on && <Feather name="check" size={16} color={palette.ink} />}</View>
    </Pressable>
  );
}
export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const { palette } = useSession();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { tap(); onPress(); }} style={[s.chip, { backgroundColor: on ? palette.ink : palette.card, borderColor: on ? palette.ink : palette.line }]}>
      <T w="medium" size={15} color={on ? '#fff' : palette.ink}>{label}</T>
    </Pressable>
  );
}
export function MachineRow({ m, right, onPress, note }: { m: Machine; right?: ReactNode; onPress?: () => void; note?: string }) {
  const { palette, profile } = useSession();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${m.name}. Works ${m.primary.map(muscleName).join(' and ')}`} onPress={onPress ?? (() => { tap(); router.push(`/machine/${m.id}`); })} style={({ pressed }) => [s.row, { backgroundColor: palette.card, opacity: pressed ? 0.85 : 1 }]}>
      <Image source={filmsFor(m.id, profile?.track).poster} style={[s.thumb, { backgroundColor: palette.stage }]} contentFit="cover" />
      <View style={{ flex: 1, minWidth: 0, paddingVertical: 10 }}>
        <T w="bold" size={17} style={{ lineHeight: 22 }}>{m.name}</T>
        {m.highRisk && <CareTag />}
        <T size={15} color={palette.muted}>{note ?? m.primary.map(muscleName).join(', ')}</T>
      </View>
      {right ?? <Feather name="chevron-right" size={20} color={palette.muted} style={{ marginRight: 14 }} />}
    </Pressable>
  );
}
export function CareTag() {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Feather name="alert-triangle" size={14} color="#A82A17" /><T w="bold" size={14} color="#A82A17">Extra care</T></View>;
}
/** What can go wrong here. Louder when a single mistake could cause a serious injury. */
export function Dangers({ m }: { m: Machine }) {
  const { palette } = useSession();
  const [open, setOpen] = useState(!m.highRisk);
  const high = !!m.highRisk, ink = high ? '#4F1109' : palette.ink;
  return (
    <View style={{ backgroundColor: high ? '#FBDDD6' : palette.card, borderRadius: radius.lg, padding: 18, marginTop: 24, gap: 14 }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}><Feather name="alert-triangle" size={24} color="#A82A17" /><H size={28} color={ink} style={{ flex: 1 }}>{high ? 'High risk. Read this first' : 'Stay safe'}</H></View>
      {high && <T w="bold" size={17} color={ink}>{m.highRisk}</T>}
      {m.dangers.map((x) => <View key={x.title} style={{ flexDirection: 'row', gap: 10 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#A82A17', marginTop: 8 }} /><View style={{ flex: 1 }}><T w="bold" color={ink}>{x.title}</T>{open && <T size={15} color={high ? '#6B2419' : palette.muted}>{x.body}</T>}</View></View>)}
      {high && <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => { tap(); setOpen(!open); }} style={{ minHeight: 44, borderRadius: 12, borderWidth: 1.5, borderColor: '#A82A17', alignItems: 'center', justifyContent: 'center' }}><T w="bold" color="#8E2415">{open ? 'Show less' : 'Why, and how to stay safe'}</T></Pressable>}
      <Pressable accessibilityRole="link" onPress={() => { tap(); router.push('/safety'); }} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 }}><T w="bold" size={15} color={ink}>Gym safety basics</T><Feather name="chevron-right" size={18} color={ink} /></Pressable>
    </View>
  );
}
const s = StyleSheet.create({
  button: { minHeight: 54, borderRadius: radius.md, borderWidth: 1.5, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: 14 },
  problem: { flexDirection: 'row', gap: 10, backgroundColor: '#FBE4DF', borderRadius: radius.sm, padding: 12, marginBottom: 16 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 14, minHeight: 58, marginBottom: 10 },
  mark: { width: 24, height: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  chip: { minHeight: 44, borderRadius: radius.pill, borderWidth: 1.5, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: radius.md, overflow: 'hidden', marginBottom: 10 },
  thumb: { width: 84, height: 96 },
});
