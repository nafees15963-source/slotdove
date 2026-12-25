'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Brand } from './brand';
import { Preferences } from './preferences';
import { useI18n } from './providers';
import { Button } from './ui/button';
import { api, friendlyError } from '@/lib/api-client';
export function AuthForm({
  mode,
  admin = false,
  askCurrent = false,
}: {
  mode: 'login' | 'signup' | 'reset' | 'update';
  admin?: boolean;
  /** The session is older than a few minutes, so the current password is required. */
  askCurrent?: boolean;
}) {
  const { t, locale } = useI18n(),
    router = useRouter();
  const [busy, setBusy] = useState(false),
    [showPassword, setShowPassword] = useState(false),
    [needCurrent, setNeedCurrent] = useState(false),
    [error, setError] = useState(''),
    [success, setSuccess] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const f = new FormData(e.currentTarget);
    try {
      await api('/api/auth', 'POST', {
        action: mode,
        portal: admin ? 'admin' : 'business',
        email: f.get('email') || undefined,
        password: f.get('password') || undefined,
        current_password: f.get('current_password') || undefined,
        name: f.get('name') || undefined,
        legal: mode === 'signup' ? f.get('legal') === 'on' : undefined,
        invite: mode === 'signup' ? new URLSearchParams(location.hash.slice(1)).get('invite') || undefined : undefined,
      });
      if (mode === 'update' && new URLSearchParams(location.search).get('first')) {
        router.push('/dashboard');
        router.refresh();
      } else if (mode === 'login') {
        router.push(admin ? '/admin' : '/dashboard');
        router.refresh();
      } else
        setSuccess(mode === 'signup' ? t.checkEmail : mode === 'reset' ? t.resetSent : t.saved);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'CURRENT_PASSWORD_REQUIRED') setNeedCurrent(true);
      setError(
        code === 'INVALID_CREDENTIALS'
          ? locale === 'de'
            ? 'E-Mail oder Passwort stimmen nicht.'
            : 'Email or password is incorrect.'
          : friendlyError(err, locale),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-layout">
      <main className="auth-form-side">
        <div className="auth-top">
          <Brand />
          <Preferences />
        </div>
        <div className="auth-form">
          <h1>
            {admin
              ? locale === 'de'
                ? 'Plattform-Admin anmelden'
                : 'Platform administrator sign in'
              : mode === 'login'
                ? t.loginTitle
                : mode === 'signup'
                  ? t.signupTitle
                  : mode === 'reset'
                    ? t.reset
                    : t.changePassword}
          </h1>
          <p>
            {mode === 'login'
              ? admin
                ? locale === 'de'
                  ? 'Nur für freigeschaltete Plattform-Administratoren. Kein Unternehmens-Onboarding erforderlich.'
                  : 'For authorized platform administrators. No business onboarding required.'
                : t.authSub
              : mode === 'signup'
                ? t.setupText
                : locale === 'de'
                  ? 'Sicher zurück in deinen Arbeitsbereich.'
                  : 'Securely return to your workspace.'}
          </p>
          {success ? (
            <div className="stack">
              <div className="notice">{success}</div>
              <Button variant="outline" asChild>
                <Link href="/login">{t.login}</Link>
              </Button>
            </div>
          ) : (
            <form className="stack" onSubmit={submit}>
              {mode === 'signup' && (
                <div className="field">
                  <label htmlFor="name">{t.accountName}</label>
                  <input
                    id="name"
                    name="name"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                  />
                </div>
              )}
              {mode !== 'update' && (
                <div className="field">
                  <label htmlFor="email">{t.email}</label>
                  <input id="email" name="email" type="email" required autoComplete="email" />
                </div>
              )}
              {mode === 'update' && (askCurrent || needCurrent) && (
                <div className="field">
                  <label htmlFor="current_password">{locale === 'de' ? 'Aktuelles Passwort' : 'Current password'}</label>
                  <input id="current_password" name="current_password" type="password" required maxLength={128} autoComplete="current-password" />
                </div>
              )}
              {mode !== 'reset' && (
                <div className="field">
                  <div className="spread">
                    <label htmlFor="password">
                      {mode === 'update' ? t.newPassword : t.password}
                    </label>
                    {mode === 'login' && (
                      <Link href="/forgot-password" className="link">
                        {t.forgot}
                      </Link>
                    )}
                  </div>
                  <div className="password-input">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={12}
                      maxLength={128}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      aria-label={
                        locale === 'de'
                          ? showPassword
                            ? 'Passwort verbergen'
                            : 'Passwort anzeigen'
                          : showPassword
                            ? 'Hide password'
                            : 'Show password'
                      }
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {mode !== 'login' && (
                    <small>
                      {locale === 'de' ? 'Mindestens 12 Zeichen.' : 'At least 12 characters.'}
                    </small>
                  )}
                </div>
              )}
              {mode === 'signup' && (
                <label className="check-label">
                  <input type="checkbox" name="legal" required />
                  <span>
                    {locale === 'de' ? (
                      <>
                        Ich handle als Unternehmer (§ 14 BGB) und akzeptiere die <Link href="/agb" target="_blank">AGB</Link> sowie den{' '}
                        <Link href="/avv" target="_blank">Auftragsverarbeitungsvertrag</Link>. Die <Link href="/datenschutz" target="_blank">Datenschutzerklärung</Link> habe ich zur Kenntnis genommen.
                      </>
                    ) : (
                      <>
                        I act as a business and accept the <Link href="/agb" target="_blank">terms</Link> and the <Link href="/avv" target="_blank">data processing agreement</Link>. I have read the{' '}
                        <Link href="/datenschutz" target="_blank">privacy policy</Link>.
                      </>
                    )}
                  </span>
                </label>
              )}
              {mode === 'update' && <FirstLoginNotice locale={locale} />}
              {mode === 'signup' && <InviteNotice locale={locale} />}
              {error && (
                <p className="notice notice-error" role="alert">
                  {error}
                </p>
              )}
              <Button type="submit" size="lg" disabled={busy}>
                {busy ? (
                  <span className="spinner" />
                ) : mode === 'login' ? (
                  t.login
                ) : mode === 'signup' ? (
                  t.signUp
                ) : mode === 'reset' ? (
                  t.reset
                ) : (
                  t.changePassword
                )}
              </Button>
            </form>
          )}
          {!admin && (
            <div className="auth-foot">
              {mode === 'login' ? t.noAccount : t.hasAccount}{' '}
              <Link href={mode === 'login' ? '/signup' : '/login'}>
                {mode === 'login' ? t.signUp : t.login}
              </Link>
            </div>
          )}
          <div className="auth-foot">
            <Link href="/datenschutz">{t.privacy}</Link> <Link href="/agb">{t.terms}</Link>
          </div>
        </div>
      </main>
      <aside className="auth-story">
        <div>
          <h2>{admin ? (locale === 'de' ? 'Plattformverwaltung' : 'Platform administration') : locale === 'de' ? 'Ohne Suchen loslegen' : 'Start without searching'}</h2>
          {admin ? (
            <p>{locale === 'de' ? 'Betriebe, Zugänge und Betrieb der Plattform. Jede Änderung wird protokolliert.' : 'Businesses, access and platform operations. Every change is logged.'}</p>
          ) : (
            <dl>
              {(locale === 'de'
                ? [
                    ['Strg K', 'Kunden suchen, Seiten öffnen oder einen Termin eintippen'],
                    ['N', 'Neuer Termin, von jeder Seite aus'],
                    ['Ziehen', 'Termin im Kalender auf eine andere Zeit oder Person schieben'],
                  ]
                : [
                    ['Ctrl K', 'Find customers, open pages or type an appointment'],
                    ['N', 'New appointment from any page'],
                    ['Drag', 'Move an appointment to another time or person'],
                  ]
              ).map(([k, v]) => (
                <div key={k}>
                  <dt>
                    <kbd>{k}</kbd>
                  </dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </aside>
    </div>
  );
}

function FirstLoginNotice({ locale }: { locale: string }) {
  const [first, setFirst] = useState(false);
  useEffect(() => setFirst(new URLSearchParams(window.location.search).has('first')), []);
  if (!first) return null;
  return (
    <p className="notice">
      {locale === 'de'
        ? 'Dein Zugang wurde von deinem Betrieb angelegt. Bitte vergib aus Sicherheitsgründen jetzt ein eigenes Passwort.'
        : 'Your account was created by your business. Please choose your own password now.'}
    </p>
  );
}

function InviteNotice({ locale }: { locale: string }) {
  // The link's secret sits in the hash, which the server never sees. Start hidden so both renders match.
  const [invited, setInvited] = useState(true);
  useEffect(() => setInvited(new URLSearchParams(window.location.hash.slice(1)).has('invite')), []);
  if (invited) return null;
  return (
    <p className="notice">
      {locale === 'de' ? (
        <>
          In der Startphase ist die Registrierung nur mit einem persönlichen Link oder einer Team-Einladung möglich. Noch nichts davon? <Link href="/#warteliste">Hier kostenlos voranmelden</Link>.
        </>
      ) : (
        <>
          During the launch phase you need a personal link to sign up. <Link href="/#warteliste">Pre-register here</Link>.
        </>
      )}
    </p>
  );
}
