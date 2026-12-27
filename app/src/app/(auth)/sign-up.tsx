import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSession } from '@/lib/session';
import { Button, Field, goBack, H, IconButton, Page, Problem, T } from '@/ui/kit';

export default function SignUp() {
  const { signUp, inCloud, palette } = useSession();
  const [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState<string | null>(null), [sent, setSent] = useState(false);
  const go = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setProblem('Enter a full email address, like name@example.com.');
    if (password.length < 8) return setProblem('Use at least 8 characters for your password.');
    setProblem(null); setBusy(true);
    try { if ((await signUp(email, password)) === 'confirm-email') setSent(true); } catch (e) { setProblem((e as Error).message); } finally { setBusy(false); }
  };
  if (sent) return (
    <Page><H>Check your email</H><T style={{ marginVertical: 14 }}>We sent a link to {email.trim()}. Open it, then come back and sign in.</T><Button label="Sign in" onPress={() => router.replace('/sign-in')} /></Page>
  );
  return (
    <Page>
      <IconButton name="arrow-left" label="Back" onPress={goBack} />
      <H style={{ marginTop: 20, marginBottom: 24 }} size={40}>Create your account</H>
      <Problem text={problem} />
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
      <Field label="Password" secret value={password} onChangeText={setPassword} autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" hint="At least 8 characters" onSubmitEditing={go} />
      <Button label="Create account" onPress={go} busy={busy} />
      <T size={14} color={palette.muted} style={{ marginTop: 16 }}>{inCloud ? 'GymScan is for people aged 16 and over.' : 'Your account is kept on this phone only. GymScan is for people aged 16 and over.'}</T>
      <View style={{ flex: 1 }} />
      <Button kind="quiet" label="I already have an account" onPress={() => router.replace('/sign-in')} />
    </Page>
  );
}
