/** Local password rules on top of the 12-character minimum. Nothing is sent anywhere. */
const common = ['passwort', 'password', 'qwertz', 'qwerty', 'asdfgh', 'letmein', 'willkommen', 'welcome', 'slotdove', 'iloveyou', 'admin'];
export function weakPassword(password: string, context: (string | null | undefined)[] = []): boolean {
  const p = password.toLowerCase();
  if (new Set(p).size < 5) return true;
  // What is left after removing well-known words, the own name or address and digit runs must still be a password.
  let rest = p;
  const words = [...common, ...context.flatMap((c) => (c || '').toLowerCase().split(/[^\p{L}\p{N}]+/u)).filter((w) => w.length >= 4)];
  for (const word of words) rest = rest.replaceAll(word, '');
  rest = rest.replace(/0?1234567890?|123456|12345|1234|987654|654321|(19|20)\d\d/g, '').replace(/(.)\1{2,}/g, '$1');
  return rest.length < 6;
}
