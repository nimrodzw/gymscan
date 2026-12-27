import { useState } from 'react';
import { useSession } from '@/lib/session';
import { Button, Field, goBack, H, IconButton, Page, Problem, T } from '@/ui/kit';

export default function Forgot() {
  const { resetPassword, finishReset, inCloud } = useSession();
  const [email, setEmail] = useState(''), [code, setCode] = useState(''), [password, setPassword] = useState('');
  const [sent, setSent] = useState(false), [busy, setBusy] = useState(false), [problem, setProblem] = useState<string | null>(null);
  const run = async (fn: () => Promise<void>) => { setProblem(null); setBusy(true); try { await fn(); } catch (e) { setProblem((e as Error).message); } finally { setBusy(false); } };
  const send = () => (/^\S+@\S+\.\S+$/.test(email.trim()) ? run(async () => { await resetPassword(email); setSent(true); }) : setProblem('Enter the email you signed up with.'));
  const finish = () => (password.length < 8 ? setProblem('Use at least 8 characters for your password.') : run(() => finishReset(email, code, password)));
  return (
    <Page>
      <IconButton name="arrow-left" label="Back" onPress={goBack} />
      <H style={{ marginTop: 20, marginBottom: 12 }} size={40}>Reset your password</H>
      {!inCloud ? <T>This account is kept on this phone only, so there’s no way to email you a reset. You can create a new account with a different email.</T> : sent ? <>
        <T style={{ marginBottom: 20 }}>If {email.trim()} has an account, a code is on its way.</T>
        <Problem text={problem} />
        <Field label="Code from the email" value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" />
        <Field label="New password" secret value={password} onChangeText={setPassword} autoCapitalize="none" autoComplete="new-password" hint="At least 8 characters" />
        <Button label="Save new password" onPress={finish} busy={busy} />
      </> : <>
        <T style={{ marginBottom: 20 }}>We’ll email you a code.</T>
        <Problem text={problem} />
        <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" onSubmitEditing={send} />
        <Button label="Email me a code" onPress={send} busy={busy} />
      </>}
    </Page>
  );
}
