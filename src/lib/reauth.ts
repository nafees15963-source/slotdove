import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { needsCurrentPassword } from './session-claims';
import type { supabaseServer } from './supabase/server';

type Db = Awaited<ReturnType<typeof supabaseServer>>;
/** True when the person must type the current password before setting a new one. */
export async function passwordConfirmationNeeded(db: Db) {
  // getUser() asks the auth server, so the session read afterwards belongs to a verified user.
  const { data } = await db.auth.getUser();
  if (!data.user) return true;
  if (data.user.app_metadata?.must_change_password) return false;
  const { data: s } = await db.auth.getSession();
  return needsCurrentPassword(s.session?.access_token || '');
}
/** Checks a password without touching the current browser session. */
export async function passwordMatches(email: string, password: string) {
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) return false;
  await client.auth.signOut({ scope: 'local' });
  return true;
}
