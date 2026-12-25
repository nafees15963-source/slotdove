import { AuthForm } from '@/components/auth-form';
import { passwordConfirmationNeeded } from '@/lib/reauth';
import { supabaseServer } from '@/lib/supabase/server';
export default async function Page() {
  const askCurrent = await passwordConfirmationNeeded(await supabaseServer()).catch(() => true);
  return <AuthForm mode="update" askCurrent={askCurrent} />;
}
