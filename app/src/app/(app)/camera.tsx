import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '@/lib/session';
import { signal } from '@/lib/theme';
import { Button, goBack, H, IconButton, Problem, T, tap } from '@/ui/kit';

export default function Camera() {
  const { palette } = useSession();
  const inset = useSafeAreaInsets();
  const focused = useIsFocused();
  const camera = useRef<CameraView>(null);
  const [permission, ask] = useCameraPermissions();
  const [torch, setTorch] = useState(false), [busy, setBusy] = useState(false), [live, setLive] = useState(false), [problem, setProblem] = useState<string | null>(null);
  const done = (uri: string) => router.replace({ pathname: '/result', params: { uri } });
  const shoot = async () => {
    tap(); setBusy(true); setProblem(null);
    try { const p = await camera.current?.takePictureAsync({ quality: 0.8 }); if (p) return done(p.uri); } catch { setProblem('The photo didn’t save. Try once more.'); }
    setBusy(false);
  };
  const choose = async () => { try { const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 }); if (!r.canceled) done(r.assets[0].uri); } catch { setProblem('We couldn’t open your photos.'); } };
  const allowed = permission?.granted;
  return (
    <View style={{ flex: 1, backgroundColor: palette.stage }}>
      <StatusBar style="light" />
      {allowed && focused && <CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" enableTorch={torch} onCameraReady={() => setLive(true)} onMountError={() => setProblem('The camera isn’t available. Pick a photo or find the machine by name.')} />}
      <View style={[s.top, { top: inset.top + 12 }]}>
        <IconButton onDark name="x" label="Close camera" onPress={goBack} />
        {allowed && <IconButton onDark on={torch} name="zap" label={torch ? 'Turn light off' : 'Turn light on'} onPress={() => setTorch(!torch)} />}
      </View>
      {allowed ? <View pointerEvents="none" style={s.frame}>{([[0, 0], [0, 1], [1, 0], [1, 1]] as const).map(([b, r]) => <View key={`${b}${r}`} style={[s.corner, b ? { bottom: 0, borderBottomWidth: 4 } : { top: 0, borderTopWidth: 4 }, r ? { right: 0, borderRightWidth: 4 } : { left: 0, borderLeftWidth: 4 }]} />)}</View>
      : <View style={{ flex: 1, justifyContent: 'center', padding: 28, gap: 14 }}>
          {permission && <><H color={palette.onStage} size={38}>Let GymScan use your camera</H>
          <T color={palette.onStageMuted}>We only use it when you take a photo of a machine.</T>
          <Button onDark label={permission.canAskAgain ? 'Allow camera' : 'Open settings'} onPress={() => (permission.canAskAgain ? ask() : Linking.openSettings())} /></>}
        </View>}
      <View style={[s.bottom, { paddingBottom: inset.bottom + 20 }]}>
        <Problem text={problem} />
        {allowed && <T w="medium" color="#fff" style={{ textAlign: 'center', marginBottom: 16 }}>Step back so the whole machine fits</T>}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={s.side}><IconButton onDark name="image" label="Choose from photos" onPress={choose} /><T size={14} color="#fff">Photos</T></View>
          {allowed && <Pressable accessibilityRole="button" accessibilityLabel="Take photo" disabled={!live || busy} onPress={shoot} style={({ pressed }) => [s.shutter, { opacity: !live || busy ? 0.5 : 1, transform: [{ scale: pressed ? 0.94 : 1 }] }]}><View style={s.inner} /></Pressable>}
          <View style={s.side}><IconButton onDark name="search" label="Find by name" onPress={() => router.replace('/library')} /><T size={14} color="#fff">By name</T></View>
        </View>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  top: { position: 'absolute', left: 20, right: 20, zIndex: 2, flexDirection: 'row', justifyContent: 'space-between' },
  frame: { flex: 1, marginHorizontal: 34, marginTop: 130, marginBottom: 30 },
  corner: { position: 'absolute', width: 44, height: 44, borderColor: signal.touch, borderRadius: 6 },
  bottom: { padding: 24, backgroundColor: 'rgba(0,0,0,0.45)' },
  side: { width: 74, alignItems: 'center', gap: 4 },
  shutter: { width: 80, height: 80, borderRadius: 40, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  inner: { width: 62, height: 62, borderRadius: 31, backgroundColor: signal.touch },
});
