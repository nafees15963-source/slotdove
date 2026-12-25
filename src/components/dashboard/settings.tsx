'use client';
import { supabaseBrowser } from '@/lib/supabase/client';
import { dateDe, RELEASE_DEFAULT, safeSupportUrl, SUPPORT_DEFAULT, type Release, type Support } from '@/lib/release';
import { SupportCard } from '../support-card';
import { AccountPrivacy, HistoryPanel } from './trust-dialogs';
import { InfoTip } from '../tutorial';
import { industries, industryById } from '@/lib/industries';
import { computeInsights } from '@/lib/ai/insights';
import { Rich } from './assistant';
import { useEffect, useState } from 'react';
import { fromZonedTime } from 'date-fns-tz';
import { LogoUpload } from '../logo-upload';
import { ProfileForm } from '../profile-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Copy,
  ArrowUpRight,
  Mail,
  Download,
} from 'lucide-react';
import { useWorkspace } from './shell';
import { useI18n } from '../providers';
import { Heading, Empty } from './common';
import { Button } from '../ui/button';
import { api, friendlyError } from '@/lib/api-client';
import { dateLabel } from '@/lib/utils';
import { ActivityChart } from './overview';
import { ShareLink } from './share-link';
export function Settings({ bookingOnly = false }: { bookingOnly?: boolean }) {
  const w = useWorkspace(),
    b = w.business,
    { t, locale } = useI18n(),
    router = useRouter();
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await api(`/api/businesses/${b.id}/settings`, 'POST', {
        ...b,
        ...f,
        auto_confirm: f.auto_confirm === 'on',
        published: f.published === 'on',
        notifications_enabled: bookingOnly
          ? b.notifications_enabled
          : f.notifications_enabled === 'on',
        reminder_hours: bookingOnly
          ? b.reminder_hours
          : [...(f.reminder_2 === 'on' ? [2] : []), ...(f.reminder_24 === 'on' ? [24] : [])],
      });
      toast.success(t.saved);
      router.refresh();
    } catch (e) {
      toast.error(friendlyError(e, locale));
    } finally {
      setBusy(false);
    }
  }
  const de = locale === 'de';
  const tips: Record<string, [string]> = {
    min_notice_minutes: [de ? 'Wie kurzfristig Kunden online buchen dürfen. 120 = frühestens 2 Stunden vorher. Du selbst kannst intern jederzeit Termine eintragen.' : 'How short-notice customers may book online. 120 = at least 2 hours ahead. You can always add appointments internally.'],
    max_advance_days: [de ? 'Wie weit im Voraus online gebucht werden kann, z. B. 60 Tage.' : 'How far ahead customers can book, e.g. 60 days.'],
    slot_interval: [de ? 'Abstand der angebotenen Uhrzeiten. 15 = 9:00, 9:15, 9:30 … Für deine eigenen Einträge gilt das nicht.' : 'Spacing of offered times. 15 = 9:00, 9:15, 9:30 … Does not apply to your own entries.'],
    cancellation_hours: [de ? 'Bis wie viele Stunden vorher Kunden selbst absagen oder verschieben dürfen.' : 'Until how many hours before customers can cancel or move themselves.'],
  };
  const field = (name: string, label: string, type: string, value: string | number) => (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {tips[name] && <InfoTip text={tips[name][0]} />}
      </label>
      <input
        name={name}
        id={name}
        type={type}
        defaultValue={value}
        required={name !== 'phone'}
        min={type === 'number' ? 0 : undefined}
      />
    </div>
  );
  return (
    <>
      <Heading
        title={bookingOnly ? t.booking : t.settings}
        description={bookingOnly ? (de ? 'Das sehen deine Kunden, wenn sie online buchen.' : 'What your customers see when they book online.') : de ? 'Angaben zum Betrieb, Buchungsregeln und Erinnerungen.' : 'Business details, booking rules and reminders.'}
        action={
          bookingOnly && (
            <Button variant="outline" asChild>
              <Link href={`/b/${b.slug}`} target="_blank">
                {t.viewPage}
                <ArrowUpRight size={14} />
              </Link>
            </Button>
          )
        }
      />
      {bookingOnly && <ShareLink />}
      <LogoUpload />
      <form onSubmit={save}>
        <div className="split-settings">
          <div className="panel settings-section">
            <h3>{de ? 'Dein Betrieb' : 'Your business'}</h3>
            <div className="form-grid">
              {field('name', t.businessName, 'text', b.name)}
              {field('brand_color', t.brandColor, 'color', b.brand_color)}
              <div className="field full">
                <label htmlFor="description">{t.description}</label>
                <textarea
                  name="description"
                  id="description"
                  maxLength={1000}
                  defaultValue={b.description}
                />
              </div>
              {field('email', t.email, 'email', b.email)}
              {field('phone', t.phone, 'tel', b.phone)}
              <div className="field full">
                <label htmlFor="address">{t.address}</label>
                <input id="address" name="address" defaultValue={b.address} />
              </div>
              <div className="field">
                <label htmlFor="industry">{de ? 'Branche' : 'Industry'}</label>
                <select id="industry" name="industry" defaultValue={industryById(b.industry).id}>
                  {industries.map((i) => (
                    <option key={i.id} value={i.id}>
                      {de ? i.de : i.en}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="locale">{t.language}</label>
                <select id="locale" name="locale" defaultValue={b.locale}>
                  <option value="de">Deutsch</option>
                  <option value="en">English</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="currency">{t.currency}</label>
                <select id="currency" name="currency" defaultValue={b.currency}>
                  {['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AUD', 'INR'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="stack" style={{ alignContent: 'start' }}>
            <div className="panel settings-section">
              <h3>{t.bookingSettings}</h3>
              <div className="form-grid">
                {!bookingOnly && (
                  <div className="field full">
                    <label htmlFor="timezone">{t.timezone}</label>
                    <select name="timezone" id="timezone" defaultValue={b.timezone}>
                      {['UTC', ...Intl.supportedValuesOf('timeZone')].map((z) => (
                        <option key={z}>{z}</option>
                      ))}
                    </select>
                  </div>
                )}
                {(
                  <>
                    {field('min_notice_minutes', t.minNotice, 'number', b.min_notice_minutes)}
                    {field('max_advance_days', t.maxAdvance, 'number', b.max_advance_days)}
                    {field('slot_interval', t.interval, 'number', b.slot_interval)}
                    {field('cancellation_hours', t.cancellation, 'number', b.cancellation_hours)}
                    <label className="check-label full">
                      <input name="auto_confirm" type="checkbox" defaultChecked={b.auto_confirm} />
                      {t.autoConfirm}
                      <InfoTip text={de ? 'An: Online-Buchungen sind sofort fest. Aus: Du bestätigst jede Anfrage selbst.' : 'On: online bookings are confirmed instantly. Off: you confirm every request.'} />
                    </label>
                  </>
                )}
                <label className="check-label full">
                  <input name="published" type="checkbox" defaultChecked={b.published} />
                  {t.publish}
                </label>
              </div>
            </div>
            {!bookingOnly && (
              <div className="panel settings-section">
                <h3>{t.notifications}</h3>
                <div className="stack">
                  <label className="check-label">
                    <input
                      type="checkbox"
                      name="notifications_enabled"
                      defaultChecked={b.notifications_enabled}
                    />
                    {locale === 'de' ? 'Termin-E-Mails aktivieren' : 'Enable appointment emails'}
                  </label>
                  {[24, 2].map((h) => (
                    <label className="check-label" key={h}>
                      <input
                        type="checkbox"
                        name={`reminder_${h}`}
                        defaultChecked={b.reminder_hours.includes(h)}
                      />
                      {locale === 'de'
                        ? `${h} Stunden vorher erinnern`
                        : `Remind ${h} hours before`}
                    </label>
                  ))}
                  <small>
                    {locale === 'de'
                      ? 'Änderungen gelten für neue oder verschobene Termine. Versand erfordert einen eingerichteten Absender.'
                      : 'Changes apply to new or rescheduled appointments. Sending requires a configured sender.'}
                  </small>
                </div>
              </div>
            )}
            {bookingOnly && (
              <div className="panel settings-section">
                <h3>{locale === 'de' ? 'Auf deiner Website teilen' : 'Share on your website'}</h3>
                <p className="muted" style={{ marginBottom: 16 }}>
                  {locale === 'de'
                    ? 'Füge diesen Buchungsbutton in deine Website ein. Er öffnet deine geschützte Buchungsseite in einem neuen Tab.'
                    : 'Add this booking button to your website. It opens your booking page in a new tab.'}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard.writeText(
                      `<a href="${location.origin}/b/${b.slug}" target="_blank" rel="noopener">${locale === 'de' ? 'Termin buchen' : 'Book an appointment'}</a>`,
                    );
                    toast.success(t.copied);
                  }}
                >
                  <Copy size={14} />
                  {locale === 'de' ? 'HTML kopieren' : 'Copy HTML'}
                </Button>
              </div>
            )}
          </div>
        </div>
        <div className="save-bar loose">
          <Button disabled={busy}>{busy ? t.loading : t.save}</Button>
        </div>
      </form>
      {!bookingOnly && (
        <section className="account">
          <h2>{de ? 'Dein Konto' : 'Your account'}</h2>
          <div className="split-settings">
            <ProfileForm />
            <div className="stack" style={{ alignContent: 'start' }}>
              <div className="panel settings-section">
                <h3>{de ? 'Sicherheit und Daten' : 'Security and data'}</h3>
                <div className="stack">
                  <Button variant="outline" asChild>
                    <Link href="/account/password">{t.changePassword}</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href={`/api/businesses/${b.id}/export`}>
                      <Download size={16} />
                      {t.privacyExport}
                    </a>
                  </Button>
                  <AccountPrivacy />
                  <small>{t.deleteCustomerHelp}</small>
                </div>
              </div>
              {['owner', 'admin'].includes(w.role) && <HistoryPanel />}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
export function Analytics() {
  const w = useWorkspace(),
    { t, locale } = useI18n();
  const [stats, setStats] = useState(w.stats),
    [busy, setBusy] = useState(false),
    [explaining, setExplaining] = useState(false),
    [explanation, setExplanation] = useState('');
  return (
    <>
      <Heading title={t.analytics} description={t.thisMonth} />
      <form
        className="toolbar"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          setBusy(true);
          try {
            const from = fromZonedTime(
                String(f.get('from')) + 'T00:00:00',
                w.business.timezone,
              ).toISOString(),
              to = fromZonedTime(
                String(f.get('to')) + 'T23:59:59',
                w.business.timezone,
              ).toISOString();
            setStats(await api(`/api/businesses/${w.business.id}/analytics?from=${from}&to=${to}`));
          } catch (e) {
            toast.error(friendlyError(e, locale));
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="row wrap">
          <div className="field">
            <label htmlFor="analytics-from">{t.from}</label>
            <input id="analytics-from" name="from" type="date" required />
          </div>
          <div className="field">
            <label htmlFor="analytics-to">{t.to}</label>
            <input id="analytics-to" name="to" type="date" required />
          </div>
          <Button disabled={busy} variant="outline" style={{ alignSelf: 'end' }}>
            {t.view}
          </Button>
        </div>
        <small>
          {locale === 'de' ? 'Maximal 93 Tage je Auswertung' : 'Up to 93 days per report'}
        </small>
      </form>
      <dl className="figures">
        {[
          { label: t.total, n: stats?.total },
          { label: t.completed, n: stats?.completed },
          { label: t.cancelled, n: stats?.cancelled },
          { label: t.no_show, n: stats?.no_show },
        ].map((v) => (
          <div key={v.label}>
            <dt>{v.label}</dt>
            <dd>{v.n ?? 0}</dd>
          </div>
        ))}
      </dl>
      {w.features.includes('assistant') && (
        <div className="panel panel-body insights-card" style={{ marginTop: 24 }}>
          <div className="spread wrap">
            <h3 className="panel-title">{locale === 'de' ? 'Was die Zahlen sagen' : 'What the numbers say'}</h3>
            <Button
              size="sm"
              variant="outline"
              disabled={explaining}
              onClick={async () => {
                setExplaining(true);
                try {
                  const r = await api<{ text?: string; fallback?: boolean }>('/api/ai', 'POST', {
                    business: w.business.id,
                    locale,
                    messages: [
                      {
                        role: 'user',
                        content:
                          locale === 'de'
                            ? 'Analysiere meine Zahlen: Vergleiche die letzten 30 Tage mit den 30 Tagen davor (Termine, Umsatz, No-Shows, beliebte Leistungen, starke und schwache Wochentage/Uhrzeiten) und gib mir 3 konkrete, umsetzbare Empfehlungen.'
                            : 'Analyse my numbers: compare the last 30 days with the 30 days before (appointments, revenue, no-shows, popular services, strong and weak weekdays/hours) and give me 3 concrete, actionable recommendations.',
                      },
                    ],
                  });
                  setExplanation(r.fallback || !r.text ? (locale === 'de' ? 'Die KI ist gerade nicht erreichbar. Unten siehst du die Offline-Einschätzung.' : 'AI is unavailable right now. See the offline assessment below.') : r.text);
                } catch {
                  setExplanation(locale === 'de' ? 'Die KI ist gerade nicht erreichbar.' : 'AI is unavailable right now.');
                } finally {
                  setExplaining(false);
                }
              }}
            >
              {explaining && <span className="spinner" />} {locale === 'de' ? 'Von der KI erklären lassen' : 'Explain with AI'}
            </Button>
          </div>
          {explanation && (
            <div className="ai-explain fade-in">
              <Rich text={explanation} />
            </div>
          )}
          <div className="insight-list">
            {computeInsights(w).map((i) => (
              <div key={i.id} className={`insight ${i.tone}`}>
                <span>{locale === 'de' ? i.de : i.en}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="split-settings" style={{ marginTop: 24 }}>
        <div className="panel">
          <div className="panel-head">
            <h2 className="panel-title">{t.appointments}</h2>
          </div>
          <div className="panel-body">
            <ActivityChart />
            <small style={{ display: 'block', marginTop: 15 }}>
              {locale === 'de'
                ? 'Termine je Wochentag im geladenen Zeitraum'
                : 'Appointments by weekday in the loaded period'}
            </small>
          </div>
        </div>
        <div className="panel">
          <div className="panel-head">
            <h2 className="panel-title">{t.popular}</h2>
          </div>
          {stats?.popular?.length ? (
            <div className="panel-body stack">
              {stats.popular.map((p) => (
                <div key={p.name}>
                  <div className="spread" style={{ fontSize: 12, marginBottom: 10 }}>
                    <span>{p.name}</span>
                    <span>{p.count}</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${(p.count / Math.max(stats.total, 1)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty />
          )}
        </div>
      </div>
    </>
  );
}
export function Notifications() {
  const w = useWorkspace(),
    { t, locale } = useI18n();
  return (
    <>
      <Heading title={t.notifications} description={t.notificationState} />
      <div className="notice" style={{ marginBottom: 22 }}>
        <div className="row">
          <Mail size={15} />
          {locale === 'de'
            ? 'Versand benötigt einen verifizierten Absender und einen aktiven Zeitplan. „Accepted“ bedeutet vom Anbieter angenommen, nicht nachgewiesen zugestellt.'
            : 'Delivery requires a verified sender and an active schedule. “Accepted” means provider acceptance, not confirmed delivery.'}
        </div>
      </div>
      <div className="panel table-wrap">
        {w.notifications.length ? (
          <table>
            <thead>
              <tr>
                <th>{locale === 'de' ? 'Ereignis' : 'Event'}</th>
                <th>{t.date}</th>
                <th>{t.status}</th>
                <th>{locale === 'de' ? 'Versuche' : 'Attempts'}</th>
              </tr>
            </thead>
            <tbody>
              {w.notifications.map((n) => (
                <tr key={n.id}>
                  <td>{n.kind}</td>
                  <td>{dateLabel(n.scheduled_at, w.business.timezone, locale)}</td>
                  <td>
                    <span
                      className={`badge ${n.status === 'accepted' ? 'badge-green' : n.status === 'failed' ? 'badge-red' : ''}`}
                    >
                      {n.status}
                    </span>
                    {n.last_error && <small style={{ display: 'block' }}>{n.last_error}</small>}
                  </td>
                  <td>{n.attempts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty description={t.noNotifications} />
        )}
      </div>
    </>
  );
}
export function Integrations() {
  const { business: b } = useWorkspace(),
    { t, locale } = useI18n();
  const de = locale === 'de';
  const rows = [
    {
      name: de ? 'Buchungsknopf für deine Website' : 'Booking button for your website',
      text: de ? 'Ein kurzer HTML-Schnipsel. Er öffnet deine Buchungsseite in einem neuen Tab.' : 'A short piece of HTML. It opens your booking page in a new tab.',
      action: (
        <Button
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(`<a href="${location.origin}/b/${b.slug}" target="_blank" rel="noopener">${de ? 'Termin buchen' : 'Book an appointment'}</a>`);
            toast.success(t.copied);
          }}
        >
          <Copy size={16} />
          {de ? 'HTML kopieren' : 'Copy HTML'}
        </Button>
      ),
    },
    {
      name: t.calendarExport,
      text: de ? 'Öffne einen Termin und lade ihn als .ics-Datei für Google, Apple oder Outlook.' : 'Open an appointment and download it as an .ics file for Google, Apple or Outlook.',
      action: (
        <Button variant="outline" asChild>
          <Link href="/dashboard/appointments">{t.appointments}</Link>
        </Button>
      ),
    },
    ...['Google Calendar', 'Microsoft Outlook'].map((name) => ({
      name,
      text: de ? 'Automatischer Abgleich in beide Richtungen ist noch nicht verfügbar.' : 'Automatic two-way sync is not available yet.',
      action: <span className="badge">{t.notConnected}</span>,
    })),
  ];
  return (
    <>
      <Heading title={t.integrations} description={de ? 'So kommt Slotdove auf deine Website und ein Termin in deinen Kalender.' : 'How Slotdove gets onto your website and an appointment into your calendar.'} />
      <ul className="panel items">
        {rows.map((r) => (
          <li key={r.name}>
            <span className="item-main">
              <strong>{r.name}</strong>
              <small>{r.text}</small>
            </span>
            {r.action}
          </li>
        ))}
      </ul>
    </>
  );
}
export function Billing() {
  const w = useWorkspace(),
    { locale } = useI18n();
  const de = locale === 'de';
  const [cfg, setCfg] = useState<{ release: Release; support: Support }>({ release: RELEASE_DEFAULT, support: SUPPORT_DEFAULT });
  useEffect(() => {
    // Without a configured database the built-in defaults stay visible.
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    supabaseBrowser()
      .from('platform_settings')
      .select('key,value')
      .in('key', ['release', 'support'])
      .then(({ data }) => {
        const next = { release: RELEASE_DEFAULT, support: SUPPORT_DEFAULT };
        for (const row of data || []) {
          if (row.key === 'release') next.release = { ...RELEASE_DEFAULT, ...(row.value as Partial<Release>) };
          if (row.key === 'support') {
            const sp = { ...SUPPORT_DEFAULT, ...(row.value as Partial<Support>) };
            sp.url = safeSupportUrl(sp.url);
            sp.enabled = sp.enabled && !!sp.url;
            next.support = sp;
          }
        }
        setCfg(next);
      });
  }, []);
  const ownUntil = w.business.free_until && w.business.free_until > cfg.release.free_until ? w.business.free_until : cfg.release.free_until;
  const from = dateDe(cfg.release.free_from),
    until = dateDe(ownUntil),
    after = String(Number(cfg.release.free_until.slice(0, 4)) + 1);
  const plans = [
    { id: 'free', name: 'Starter', price: 5, items: de ? ['1 Kalender', 'Online-Buchungsseite', 'E-Mail-Erinnerungen', 'Chat'] : ['1 calendar', 'Online booking page', 'Email reminders', 'Chat'] },
    { id: 'pro', name: 'Pro', price: 15, items: de ? ['Bis 5 Teammitglieder', 'Assistent', 'Auswertungen', 'alles aus Starter'] : ['Up to 5 team members', 'Assistant', 'Analytics', 'Everything in Starter'] },
    { id: 'business', name: 'Business', price: 25, items: de ? ['Bis 50 Teammitglieder', 'Mehrere Standorte', 'Bevorzugter Support', 'alles aus Pro'] : ['Up to 50 team members', 'Multiple locations', 'Priority support', 'Everything in Pro'] },
  ];
  return (
    <>
      <Heading title={de ? 'Dein Tarif' : 'Your plan'} description={de ? `Kostenlos vom ${from} bis ${until}.` : `Free from ${from} to ${until}.`} />
      <div className="free-banner" style={{ maxWidth: 'none' }}>
        <strong>0 €</strong>
        <span>
          {de ? `Alle Funktionen kostenlos, ${from} bis ${until}` : `All features free, ${from} to ${until}`}
          <small>{de ? 'Slotdove ist ein privates, nicht-kommerzielles Testprojekt: Es wird kein Geld verlangt, es gibt kein Abo und nichts zu kündigen. Bereitstellung ohne Gewähr.' : 'Slotdove is a private, non-commercial test project: no money is requested, no subscription. Provided without warranty.'}</small>
        </span>
      </div>
      {w.business.early_adopter && (
        <p className="notice" style={{ marginBottom: 12 }}>
          {de ? 'Du bist von Anfang an dabei. Danke dafür.' : 'You have been here from the start. Thank you.'}
        </p>
      )}
      <SupportCard support={cfg.support} de={de} compact />
      <h2 className="panel-title" style={{ margin: '32px 0 4px' }}>{de ? `Was es ab ${after} kosten könnte` : `What it might cost from ${after}`}</h2>
      <p className="muted" style={{ marginBottom: 12 }}>
        {de ? 'Unverbindliche Beispiele. Sie gelten nur, wenn du später ausdrücklich zustimmst.' : 'Non-binding examples. They only apply if you explicitly agree later.'}
      </p>
      <ul className="panel items">
        {plans.map((p) => (
          <li key={p.id}>
            <span className="grow">
              <strong>{p.name}</strong>
              <small>{p.items.join(', ')}</small>
            </span>
            <span>
              {p.price} € {de ? 'im Monat' : 'a month'}
            </span>
          </li>
        ))}
      </ul>
      <p className="muted" style={{ marginTop: 18 }}>
        {de ? `Aktuell zugeordnet: ${w.plan === 'free' ? 'Starter' : w.plan === 'pro' ? 'Pro' : 'Business'}. In der Gratis-Phase sind trotzdem alle Funktionen frei.` : 'All features are free during the launch phase.'}
      </p>
    </>
  );
}
