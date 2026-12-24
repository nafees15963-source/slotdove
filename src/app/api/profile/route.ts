import { z } from 'zod';
import { line } from '@/lib/sanitize';
import { body, failure, json, requireUser, sameOrigin, softRateLimit } from '@/lib/http';
export async function GET() {
  try {
    const { db, user } = await requireUser();
    const { data, error } = await db
      .from('profiles')
      .select('name,locale')
      .eq('id', user.id)
      .maybeSingle();
    if (error) throw error;
    return json({ name: data?.name || '', locale: data?.locale || 'en', email: user.email });
  } catch (e) {
    return failure(e);
  }
}
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const { db, user } = await requireUser();
    await softRateLimit(request, `profile:${user.id}`, 60);
    const fields = z
      .object({ name: line(2, 100), locale: z.enum(['en', 'de']) })
      .parse(await body(request));
    const { error } = await db.from('profiles').upsert({ id: user.id, ...fields });
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    return failure(e);
  }
}

/** Small preference updates (currently: automatic tutorials on/off). */
export async function PATCH(request: Request) {
  try {
    sameOrigin(request);
    const { db, user } = await requireUser();
    await softRateLimit(request, `profile:${user.id}`, 60);
    const fields = z.object({ tutorials_off: z.boolean() }).parse(await body(request));
    const { error } = await db.from('profiles').upsert({ id: user.id, ...fields });
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    return failure(e);
  }
}
