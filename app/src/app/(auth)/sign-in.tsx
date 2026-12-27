import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSession } from '@/lib/session';
import { Button, Field, goBack, H, IconButton, Page, Problem } from '@/ui/kit';

export default function SignIn() {
  const { signIn } = useSession();
  const [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState<string | null>(null);
  const go = async () => {
    if (!email.trim() || !password) return setProblem('Enter your email and password.');
    setProblem(null); setBusy(true);
    try { await signIn(email, password); } catch (e) { setProblem((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Page>
      <IconButton name="arrow-left" label="Back" onPress={goBack} />
      <H style={{ marginTop: 20, marginBottom: 24 }} size={40}>Welcome back</H>
      <Problem text={problem} />
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="username" />
      <Field label="Password" secret value={password} onChangeText={setPassword} autoCapitalize="none" autoComplete="current-password" textContentType="password" onSubmitEditing={go} />
      <Button label="Sign in" onPress={go} busy={busy} />
      <View style={{ height: 6 }} />
      <Button kind="quiet" label="Forgot password" onPress={() => router.push('/forgot')} />
      <View style={{ flex: 1 }} />
      <Button kind="quiet" label="Create an account" onPress={() => router.replace('/sign-up')} />
    </Page>
  );
}
