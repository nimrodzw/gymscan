import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { cloud } from './cloud';
import { byId } from './machines';

export type Guess = { best: string | null; confidence: 'high' | 'medium' | 'low'; others: string[] };
/** Shrinks the photo, then asks the recognition service. Null means recognition isn't switched on yet. */
export async function identify(uri: string): Promise<Guess | null> {
  if (!cloud) return null;
  const image = await ImageManipulator.manipulate(uri).resize({ width: 1024 }).renderAsync();
  const { base64 } = await image.saveAsync({ base64: true, compress: 0.75, format: SaveFormat.JPEG });
  const { data, error } = await cloud.functions.invoke<Guess>('identify-equipment', { body: { image: base64 } });
  if (error || !data) throw new Error('identify failed');
  return { best: data.best && byId(data.best) ? data.best : null, confidence: data.confidence, others: (data.others ?? []).filter((id) => byId(id)) };
}
