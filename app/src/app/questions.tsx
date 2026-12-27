import { useSession } from '@/lib/session';
import { Questions } from '@/ui/Questions';
export default function Start() {
  const { saveProfile, signOut } = useSession();
  return <Questions start={null} onDone={saveProfile} onExit={signOut} />;
}
