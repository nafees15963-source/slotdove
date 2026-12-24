import { describe, expect, it } from 'vitest';
import { weakPassword } from '../src/lib/password';
import { needsCurrentPassword } from '../src/lib/session-claims';
import { pagePolicy } from '../src/lib/csp';

const token = (claims: unknown) => `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`;
const now = Date.parse('2026-12-25T12:00:00Z');

describe('password rules', () => {
  it('refuses names, addresses, sequences and well-known words', () => {
    expect(weakPassword('aaaaaaaaaaaaaa')).toBe(true);
    expect(weakPassword('Passwort123456')).toBe(true);
    expect(weakPassword('salonlena2026!', ['salonlena@example.test'])).toBe(true);
    expect(weakPassword('Lena Hoffmann 1', ['lena@example.test', 'Lena Hoffmann'])).toBe(true);
  });
  it('accepts phrases and generated passwords', () => {
    expect(weakPassword('kiesel lampe orange fluss', ['lena@example.test'])).toBe(false);
    expect(weakPassword('x7!Rt-9pQz#mW2')).toBe(false);
  });
});
describe('changing a password', () => {
  it('asks for the current one in a normal session', () => {
    expect(needsCurrentPassword(token({ amr: [{ method: 'password', timestamp: now / 1000 - 5 }] }), now)).toBe(true);
    expect(needsCurrentPassword(token({}), now)).toBe(true);
    expect(needsCurrentPassword('broken', now)).toBe(true);
  });
  it('accepts a fresh recovery link, but not an old one', () => {
    expect(needsCurrentPassword(token({ amr: [{ method: 'recovery', timestamp: now / 1000 - 60 }] }), now)).toBe(false);
    expect(needsCurrentPassword(token({ amr: [{ method: 'otp', timestamp: now / 1000 - 7200 }] }), now)).toBe(true);
  });
});
describe('content security policy', () => {
  it('never allows inline scripts in production', () => {
    const script = pagePolicy('abc', 'https://x.supabase.co/', false).split('; ').find((d) => d.startsWith('script-src '))!;
    expect(script).toContain("'nonce-abc'");
    expect(script).not.toContain('unsafe');
  });
});
