type Amr = { method?: string; timestamp?: number };
/** Reads how this session signed in. A fresh e-mail link (recovery) proves ownership;
 * every other session has to confirm the current password first. */
export function needsCurrentPassword(accessToken: string, now = Date.now()) {
  try {
    const part = accessToken.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');
    const claims = JSON.parse(atob(part)) as { amr?: Amr[] };
    return !claims.amr?.some((a) => !!a.method && ['recovery', 'otp', 'magiclink', 'email', 'invite'].includes(a.method) && !!a.timestamp && now / 1000 - a.timestamp < 3600);
  } catch {
    return true;
  }
}
