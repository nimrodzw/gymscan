import { useEventListener } from 'expo';
import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useEffectEvent, useState } from 'react';
import { StyleSheet, View } from 'react-native';

/** Plays one looping film. `segment` pins playback to a slice of it, in seconds. */
export function Film({ source, poster, paused = false, slow = false, segment, onTime, label }: {
  source: number; poster: number; paused?: boolean; slow?: boolean; segment?: [number, number] | null; onTime?: (t: number) => void; label: string;
}) {
  const focused = useIsFocused();
  const [ready, setReady] = useState(false);
  const player = useVideoPlayer(source, (p) => { p.loop = true; p.muted = true; p.audioMixingMode = 'mixWithOthers'; p.timeUpdateEventInterval = 0.1; });
  useEffect(() => { if (paused || !focused) player.pause(); else player.play(); }, [player, paused, focused]);
  // eslint-disable-next-line react-hooks/immutability -- the player is a native object, set through its properties
  useEffect(() => { player.playbackRate = slow ? 0.5 : 1; }, [player, slow]);
  const start = segment?.[0];
  // eslint-disable-next-line react-hooks/immutability
  useEffect(() => { if (start !== undefined) player.currentTime = start + 0.02; }, [player, start]);
  const tick = useEffectEvent((t: number) => {
    // eslint-disable-next-line react-hooks/immutability
    if (segment && (t >= segment[1] - 0.12 || t < segment[0] - 0.2)) player.currentTime = segment[0] + 0.02;
    onTime?.(t);
  });
  useEffect(() => { const sub = player.addListener('timeUpdate', (e) => tick(e.currentTime)); return () => sub.remove(); }, [player]);
  useEventListener(player, 'statusChange', ({ status }) => { if (status === 'readyToPlay') setReady(true); });
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} accessible accessibilityRole="image" accessibilityLabel={label}>
      <VideoView player={player} style={{ width: '100%', height: '100%' }} nativeControls={false} contentFit="cover" onFirstFrameRender={() => setReady(true)} />
      {!ready && <Image source={poster} style={StyleSheet.absoluteFill} contentFit="cover" />}
    </View>
  );
}
