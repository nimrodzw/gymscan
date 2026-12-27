import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { cloud } from './cloud';
import type { Profile } from './coach';
import * as device from './deviceAccounts';
import { paletteFor, type Palette } from './theme';

type User = { id: string; email: string };
type Session = {
  ready: boolean; user: User | null; profile: Profile | null; palette: Palette; inCloud: boolean;
  signUp(email: string, password: string): Promise<'ok' | 'confirm-email'>; signIn(email: string, password: string): Promise<void>;
  resetPassword(email: string): Promise<void>; finishReset(email: string, code: string, password: string): Promise<void>; signOut(): Promise<void>; deleteAccount(): Promise<void>; saveProfile(p: Profile): Promise<void>;
};
const Ctx = createContext<Session | null>(null);
export const useSession = () => { const s = use(Ctx); if (!s) throw new Error('SessionProvider is missing'); return s; };

const profileKey = (id: string) => `gymscan.profile.${id}`;
const clean = (e: string) => e.trim().toLowerCase();
const friendly = (m: string) =>
  /invalid login/i.test(m) ? 'That email and password don’t match. Check both and try again.'
  : /already registered/i.test(m) ? 'There’s already an account with this email. Sign in instead.'
  : /not confirmed/i.test(m) ? 'Open the link we emailed you first, then sign in.'
  : /network|fetch/i.test(m) ? 'We can’t reach the server. Check your connection and try again.' : m;

async function loadProfile(id: string): Promise<Profile | null> {
  const local = await AsyncStorage.getItem(profileKey(id));
  if (cloud) {
    const { data, error } = await cloud.from('profiles').select('data').eq('id', id).maybeSingle();
    if (!error && data?.data) { await AsyncStorage.setItem(profileKey(id), JSON.stringify(data.data)); return data.data as Profile; }
  }
  return local ? JSON.parse(local) : null;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const enter = useCallback(async (u: User | null) => { const p = u ? await loadProfile(u.id) : null; setProfile(p); setUser(u); }, []);
  useEffect(() => {
    (async () => {
      try {
        if (cloud) { const { data } = await cloud.auth.getSession(); const u = data.session?.user; await enter(u ? { id: u.id, email: u.email ?? '' } : null); }
        else await enter(await device.current());
      } catch (e) { console.warn('Could not restore the session', e); } finally { setReady(true); }
    })();
    if (!cloud) return;
    const { data } = cloud.auth.onAuthStateChange((event) => { if (event === 'SIGNED_OUT') { setUser(null); setProfile(null); } });
    return () => data.subscription.unsubscribe();
  }, [enter]);

  const value = useMemo<Session>(() => ({
    ready, user, profile, palette: paletteFor(profile?.track), inCloud: !!cloud,
    async signUp(e, password) {
      if (!cloud) { await enter(await device.create(clean(e), password)); return 'ok'; }
      const { data, error } = await cloud.auth.signUp({ email: clean(e), password });
      if (error) throw new Error(friendly(error.message));
      if (!data.session || !data.user) return 'confirm-email';
      await enter({ id: data.user.id, email: clean(e) }); return 'ok';
    },
    async signIn(e, password) {
      if (!cloud) return enter(await device.open(clean(e), password));
      const { data, error } = await cloud.auth.signInWithPassword({ email: clean(e), password });
      if (error) throw new Error(friendly(error.message));
      await enter({ id: data.user.id, email: clean(e) });
    },
    async resetPassword(e) {
      if (!cloud) throw new Error('This account lives only on this phone, so a password can’t be reset by email. You can create a new account instead.');
      const { error } = await cloud.auth.resetPasswordForEmail(clean(e));
      if (error) throw new Error(friendly(error.message));
    },
    async finishReset(e, code, password) {
      if (!cloud) return;
      const { data, error } = await cloud.auth.verifyOtp({ email: clean(e), token: code.trim(), type: 'recovery' });
      if (error || !data.user) throw new Error('That code didn’t work. Check it, or ask for a new one.');
      const { error: e2 } = await cloud.auth.updateUser({ password });
      if (e2) throw new Error(friendly(e2.message));
      await enter({ id: data.user.id, email: clean(e) });
    },
    async signOut() { if (cloud) await cloud.auth.signOut(); else await device.close(); setUser(null); setProfile(null); },
    async deleteAccount() {
      if (!user) return;
      if (cloud) { const { error } = await cloud.functions.invoke('delete-account', { method: 'POST' }); if (error) throw new Error('We couldn’t delete your account. Check your connection and try again.'); await cloud.auth.signOut({ scope: 'local' }); }
      else await device.remove(user.id);
      await AsyncStorage.removeItem(profileKey(user.id)); setUser(null); setProfile(null);
    },
    async saveProfile(p) {
      if (!user) return;
      setProfile(p); await AsyncStorage.setItem(profileKey(user.id), JSON.stringify(p));
      if (cloud) { const { error } = await cloud.from('profiles').upsert({ id: user.id, data: p, updated_at: new Date().toISOString() }); if (error) console.warn('Profile will sync later', error.message); }
    },
  }), [ready, user, profile, enter]);
  return <Ctx value={value}>{children}</Ctx>;
}
