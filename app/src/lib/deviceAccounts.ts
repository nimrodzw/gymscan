import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** Accounts that live only on this phone. Passwords are salted and stretched, never stored as typed. */
type Account = { id: string; email: string; salt: string; hash: string; rounds: number };
const KEY = 'gymscan.accounts', SESSION = 'gymscan.session';
const web = Platform.OS === 'web';
const get = (k: string) => (web ? AsyncStorage.getItem(k) : SecureStore.getItemAsync(k));
const set = (k: string, v: string) => (web ? AsyncStorage.setItem(k, v) : SecureStore.setItemAsync(k, v));
const del = (k: string) => (web ? AsyncStorage.removeItem(k) : SecureStore.deleteItemAsync(k));

const all = async (): Promise<Account[]> => JSON.parse((await get(KEY)) ?? '[]');
async function stretch(password: string, salt: string, rounds: number) {
  let h = `${salt}:${password}`;
  for (let i = 0; i < rounds; i++) h = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${h}`);
  return h;
}
export async function create(email: string, password: string) {
  const list = await all();
  if (list.some((a) => a.email === email)) throw new Error('There’s already an account with this email. Sign in instead.');
  const salt = Array.from(await Crypto.getRandomBytesAsync(16), (b) => b.toString(16).padStart(2, '0')).join('');
  const a: Account = { id: Crypto.randomUUID(), email, salt, rounds: 600, hash: await stretch(password, salt, 600) };
  await set(KEY, JSON.stringify([...list, a]));
  await set(SESSION, a.id);
  return { id: a.id, email };
}
export async function open(email: string, password: string) {
  const a = (await all()).find((x) => x.email === email);
  const hash = await stretch(password, a?.salt ?? 'none', a?.rounds ?? 600);
  if (!a || hash !== a.hash) throw new Error('That email and password don’t match. Check both and try again.');
  await set(SESSION, a.id);
  return { id: a.id, email };
}
export async function current() {
  const id = await get(SESSION);
  const a = id ? (await all()).find((x) => x.id === id) : undefined;
  return a ? { id: a.id, email: a.email } : null;
}
export const close = () => del(SESSION);
export async function remove(id: string) {
  await set(KEY, JSON.stringify((await all()).filter((a) => a.id !== id)));
  await del(SESSION);
}
