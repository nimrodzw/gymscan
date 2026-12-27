import { useSession } from '@/lib/session';
import { goBack } from '@/ui/kit';
import { Questions } from '@/ui/Questions';
export default function Edit() {
  const { profile, saveProfile } = useSession();
  return <Questions start={profile} onExit={goBack} onDone={async (p) => { await saveProfile(p); goBack(); }} />;
}
