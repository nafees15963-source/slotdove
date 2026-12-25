'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Copy, ExternalLink, X } from 'lucide-react';
import { formatInTimeZone } from 'date-fns-tz';
import { toast } from 'sonner';
import { useWorkspace, useWorkspaceUI } from './shell';
import { useI18n } from '../providers';
import { BookingDetail } from './forms';
import { Status } from './common';
import type { Booking } from '@/lib/types';
import { computeInsights, noShowRisk } from '@/lib/ai/insights';
import { dayGaps, toMinutes, toTime } from '@/lib/planning';
import { api, friendlyError } from '@/lib/api-client';

export function Overview() {
  const w = useWorkspace(),
    ui = useWorkspaceUI(),
    router = useRouter(),
    { locale } = useI18n();
  const de = locale === 'de';
  const tz = w.business.timezone;
  const manage = w.role !== 'staff';
  const [selected, setSelected] = useState<Booking | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [nowIso] = useState(() => new Date().toISOString());
  const today = formatInTimeZone(nowIso, tz, 'yyyy-MM-dd');
  const nowMin = toMinutes(formatInTimeZone(nowIso, tz, 'HH:mm'));
  const hhmm = (iso: string) => formatInTimeZone(iso, tz, 'HH:mm');
  const who = (id: string | null) => w.staff.find((s) => s.id === id)?.name;
  const money = (c: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: w.business.currency, maximumFractionDigits: 0 }).format(c / 100);

  const todays = w.bookings.filter((b) => formatInTimeZone(b.starts_at, tz, 'yyyy-MM-dd') === today && b.status !== 'cancelled').sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const gaps = useMemo(() => (manage ? dayGaps(w, today, new Date(nowIso)) : []), [w, today, nowIso, manage]);
  const rows = [
    ...todays.map((b) => ({ at: toMinutes(hhmm(b.starts_at)), booking: b, gap: null })),
    ...gaps.map((g) => ({ at: g.from, booking: null, gap: g })),
  ].sort((a, b) => a.at - b.at);
  const nowIndex = rows.findIndex((r) => r.at > nowMin);
  const upcoming = w.bookings.filter((b) => b.starts_at > nowIso && ['confirmed', 'pending'].includes(b.status) && formatInTimeZone(b.starts_at, tz, 'yyyy-MM-dd') !== today).slice(0, 5);
  const revenue = todays.reduce((s, b) => s + (b.status === 'no_show' ? 0 : b.price_cents), 0);

  const pending = w.bookings.filter((b) => b.status === 'pending' && b.starts_at > nowIso);
  const unassigned = w.bookings.filter((b) => !b.staff_id && b.starts_at > nowIso && ['pending', 'confirmed'].includes(b.status));
  const unfinished = w.bookings.filter((b) => b.status === 'confirmed' && b.ends_at < nowIso).slice(-6).reverse();
  const insights = useMemo(() => computeInsights(w).filter((i) => !['pending', 'unassigned', 'publish', 'revenue'].includes(i.id)), [w]);

  const steps = [
    { label: de ? 'Leistung anlegen' : 'Add a service', hint: de ? 'Name, Dauer und Preis genügen.' : 'Name, duration and price are enough.', done: w.services.some((s) => s.active), href: '/dashboard/services' },
    { label: de ? 'Arbeitszeiten festlegen' : 'Set working hours', hint: de ? 'Daraus berechnet Slotdove die freien Zeiten.' : 'Slotdove works out the free times from them.', done: w.availability.length > 0, href: '/dashboard/availability' },
    { label: de ? 'Buchungsseite veröffentlichen' : 'Publish booking page', hint: de ? 'Ab dann können Kunden selbst buchen.' : 'From then on customers can book themselves.', done: w.business.published, href: '/dashboard/booking' },
    { label: de ? 'Ersten Termin eintragen' : 'Add the first appointment', hint: de ? 'Tippe ihn einfach als Satz.' : 'Just type it as a sentence.', done: w.bookings.length > 0, href: '/dashboard/calendar' },
  ];
  const open = steps.filter((s) => !s.done).length;
  const next = steps.find((s) => !s.done);

  async function mark(b: Booking, status: Booking['status']) {
    setBusy(b.id);
    try {
      await api(`/api/businesses/${w.business.id}/booking-status`, 'POST', { id: b.id, status });
      router.refresh();
    } catch (e) {
      toast.error(friendlyError(e, locale));
    } finally {
      setBusy(null);
    }
  }
  const summary = [
    todays.length === 1 ? (de ? '1 Termin' : '1 appointment') : de ? `${todays.length} Termine` : `${todays.length} appointments`,
    manage && revenue ? (de ? `${money(revenue)} gebucht` : `${money(revenue)} booked`) : '',
    manage && gaps.length ? (gaps.length === 1 ? (de ? '1 freie Lücke' : '1 free gap') : de ? `${gaps.length} freie Lücken` : `${gaps.length} free gaps`) : '',
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(new Date(nowIso))}</h1>
          <p>{todays.length || gaps.length ? summary : de ? 'Heute steht nichts im Kalender' : 'Nothing in the calendar today'}</p>
        </div>
      </div>
      {manage && (
        <form
          className="say"
          onSubmit={(e) => {
            e.preventDefault();
            ui.openBooking({ text, smart: !!text.trim() });
            setText('');
          }}
        >
          <label htmlFor="say">{de ? 'Termin als Satz eintragen' : 'Add an appointment as a sentence'}</label>
          <div>
            <input id="say" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" placeholder={de ? 'Morgen 14 Uhr Haarschnitt Anna' : 'Tomorrow 2pm haircut Anna'} />
            <button className="btn btn-primary">{de ? 'Weiter' : 'Next'}</button>
          </div>
        </form>
      )}
      {next && manage && (
        <section className="setup" aria-labelledby="setup">
          <div>
            <h2 id="setup">{open === 1 ? (de ? 'Noch ein Schritt bis zur ersten Online-Buchung' : 'One step to your first online booking') : de ? `Noch ${open} Schritte bis zur ersten Online-Buchung` : `${open} steps to your first online booking`}</h2>
            <p>{next.hint}</p>
            <Link className="btn btn-primary" href={next.href}>
              {next.label}
            </Link>
          </div>
          <ol>
            {steps.map((s) => (
              <li key={s.label} className={s.done ? 'done' : s === next ? 'next' : ''}>
                <Link href={s.href}>
                  <span className="tick">{s.done && <Check size={13} strokeWidth={2.5} />}</span>
                  {s.label}
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
      <div className="today">
        <section data-tour="today" aria-labelledby="ablauf">
          <div className="sec-head">
            <h2 id="ablauf">{de ? 'Tagesablauf' : 'Your day'}</h2>
            <Link className="link" href="/dashboard/calendar">
              {de ? 'Im Kalender' : 'Open calendar'}
            </Link>
          </div>
          {rows.length ? (
            <ol className="day">
              {rows.map((r, n) => {
                const line = n === nowIndex && n > 0 && <li className="day-now" key={`now-${n}`}><time>{toTime(nowMin)}</time><span>{de ? 'jetzt' : 'now'}</span></li>;
                if (r.gap) {
                  const g = r.gap;
                  return [
                    line,
                    <li key={`${g.staffId}-${g.from}`} className="day-gap">
                      <time>{toTime(g.from)}</time>
                      <button onClick={() => ui.openBooking({ date: today, time: toTime(g.from + g.service.buffer_before), staffId: g.staffId, serviceId: g.service.id })}>
                        <span className="grow">
                          {de ? `Frei bis ${toTime(g.to)}` : `Free until ${toTime(g.to)}`}
                          {w.staff.length > 1 && (de ? ` bei ${g.staffName}` : ` with ${g.staffName}`)}
                          <small>{de ? `Passt: ${g.service.name}, ${money(g.service.price_cents)}` : `Fits: ${g.service.name}, ${money(g.service.price_cents)}`}</small>
                        </span>
                        <span className="link">{de ? 'Eintragen' : 'Fill'}</span>
                      </button>
                    </li>,
                  ];
                }
                const b = r.booking!;
                const past = b.ends_at < nowIso,
                  running = b.starts_at <= nowIso && !past;
                return [
                  line,
                  <li key={b.id} className={past ? 'past' : running ? 'running' : ''}>
                    <time>
                      {hhmm(b.starts_at)}
                      <small>{hhmm(b.ends_at)}</small>
                    </time>
                    <button className="day-card" style={{ '--c': w.services.find((s) => s.id === b.service_id)?.color } as React.CSSProperties} onClick={() => setSelected(b)}>
                      <span className="grow">
                        <strong>{b.customer_name}</strong>
                        <small>
                          {b.service_name}
                          {b.staff_id ? `, ${who(b.staff_id)}` : ''}
                        </small>
                      </span>
                      {!b.staff_id && <span className="badge badge-amber">{de ? 'ohne Mitarbeiter' : 'unassigned'}</span>}
                      {manage && !past && noShowRisk(w, b.customer_id) >= 0.4 && <span className="badge badge-amber">{de ? 'oft nicht erschienen' : 'often no-show'}</span>}
                      {running ? <span className="badge badge-purple">{de ? 'läuft gerade' : 'in progress'}</span> : b.status !== 'confirmed' && <Status status={b.status} />}
                    </button>
                  </li>,
                ];
              })}
            </ol>
          ) : (
            <div className="panel empty">
              <h3>{de ? 'Heute ist frei' : 'Nothing planned'}</h3>
              <p>{manage ? (de ? 'Neue Termine erscheinen hier, sobald jemand bucht oder du einen einträgst.' : 'Appointments appear here as soon as someone books or you add one.') : de ? 'Dir ist heute kein Termin zugeordnet.' : 'You have no appointments today.'}</p>
            </div>
          )}
        </section>
        <aside>
          {(pending.length > 0 || unfinished.length > 0 || (manage && unassigned.length > 0) || insights.length > 0) && (
            <section data-tour="insights" aria-labelledby="todo">
              <h2 id="todo">{de ? 'Zu erledigen' : 'To do'}</h2>
              <ul className="todo">
                {pending.slice(0, 4).map((b) => (
                  <li key={b.id}>
                    <button className="grow todo-text" onClick={() => setSelected(b)}>
                      <strong>{b.customer_name}</strong> {de ? 'fragt an' : 'requests'}
                      <small>
                        {b.service_name}, {new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date(b.starts_at))}
                      </small>
                    </button>
                    <button className="btn btn-outline btn-sm" disabled={busy === b.id} onClick={() => mark(b, 'confirmed')}>
                      {de ? 'Bestätigen' : 'Confirm'}
                    </button>
                  </li>
                ))}
                {unfinished.map((b) => (
                  <li key={b.id}>
                    <button className="grow todo-text" onClick={() => setSelected(b)}>
                      {de ? 'War' : 'Did'} <strong>{b.customer_name}</strong> {de ? 'da?' : 'show up?'}
                      <small>
                        {b.service_name}, {new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: tz }).format(new Date(b.starts_at))}
                      </small>
                    </button>
                    <button className="btn btn-outline btn-icon btn-sm" disabled={busy === b.id} onClick={() => mark(b, 'completed')} aria-label={de ? 'Ja, war da' : 'Yes, showed up'} title={de ? 'Ja, war da' : 'Yes, showed up'}>
                      <Check size={16} />
                    </button>
                    <button className="btn btn-outline btn-icon btn-sm" disabled={busy === b.id} onClick={() => mark(b, 'no_show')} aria-label={de ? 'Nein, nicht erschienen' : 'No, did not show up'} title={de ? 'Nein, nicht erschienen' : 'No, did not show up'}>
                      <X size={16} />
                    </button>
                  </li>
                ))}
                {manage && unassigned.length > 0 && (
                  <li>
                    <Link className="grow todo-text" href="/dashboard/calendar">
                      {unassigned.length === 1 ? (de ? '1 Termin ohne Mitarbeiter' : '1 appointment without staff') : de ? `${unassigned.length} Termine ohne Mitarbeiter` : `${unassigned.length} appointments without staff`}
                      <small>{de ? 'Im Kalender zuordnen' : 'Assign in the calendar'}</small>
                    </Link>
                    <ArrowRight size={16} className="muted" />
                  </li>
                )}
                {manage &&
                  insights.slice(0, 2).map((i) => (
                    <li key={i.id} className="tip">
                      {i.href ? (
                        <Link className="grow todo-text" href={i.href}>
                          {de ? i.de : i.en}
                        </Link>
                      ) : (
                        <span className="grow todo-text">{de ? i.de : i.en}</span>
                      )}
                      {i.href && <ArrowRight size={16} className="muted" />}
                    </li>
                  ))}
              </ul>
            </section>
          )}
          {upcoming.length > 0 && (
            <section aria-labelledby="bald">
              <div className="sec-head">
                <h2 id="bald">{de ? 'Nächste Tage' : 'Coming up'}</h2>
                <Link className="link" href="/dashboard/appointments">
                  {de ? 'Alle' : 'All'}
                </Link>
              </div>
              <ul className="soon">
                {upcoming.map((b) => (
                  <li key={b.id}>
                    <button onClick={() => setSelected(b)}>
                      <time>{new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', timeZone: tz }).format(new Date(b.starts_at))}</time>
                      <span className="grow">
                        {b.customer_name}
                        <small>{b.service_name}</small>
                      </span>
                      <span>{hhmm(b.starts_at)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {manage && (
            <section aria-labelledby="monat">
              <h2 id="monat">{de ? 'Dieser Monat' : 'This month'}</h2>
              <dl className="facts">
                <div>
                  <dt>{de ? 'Termine' : 'Appointments'}</dt>
                  <dd>{w.stats?.total ?? 0}</dd>
                </div>
                <div>
                  <dt>{de ? 'Davon bestätigt' : 'Confirmed'}</dt>
                  <dd>{w.stats?.confirmed ?? 0}</dd>
                </div>
                <div>
                  <dt>{de ? 'Kunden insgesamt' : 'Customers in total'}</dt>
                  <dd>{w.stats?.customers ?? w.customers.length}</dd>
                </div>
              </dl>
              <div className="page-link">
                <span className="grow">
                  <strong>{de ? 'Buchungsseite' : 'Booking page'}</strong>
                  <small>{w.business.published ? `/b/${w.business.slug}` : de ? 'Noch nicht veröffentlicht' : 'Not published yet'}</small>
                </span>
                <button
                  className="btn btn-ghost btn-icon"
                  aria-label={de ? 'Link kopieren' : 'Copy link'}
                  title={de ? 'Link kopieren' : 'Copy link'}
                  onClick={async () => {
                    await navigator.clipboard.writeText(`${location.origin}/b/${w.business.slug}`);
                    toast.success(de ? 'Link kopiert' : 'Link copied');
                  }}
                >
                  <Copy size={17} />
                </button>
                <Link className="btn btn-ghost btn-icon" href="/dashboard/booking" aria-label={de ? 'Buchungsseite einstellen' : 'Configure booking page'} title={de ? 'Einstellen' : 'Configure'}>
                  <ExternalLink size={17} />
                </Link>
              </div>
            </section>
          )}
        </aside>
      </div>
      <BookingDetail booking={selected} onClose={() => setSelected(null)} />
    </>
  );
}
export function ActivityChart() {
  const w = useWorkspace(),
    { locale } = useI18n();
  const values = Array.from(
    { length: 7 },
    (_, d) => w.bookings.filter((b) => Number(formatInTimeZone(b.starts_at, w.business.timezone, 'i')) === d + 1 && b.status !== 'cancelled').length,
  );
  const max = Math.max(...values, 1);
  const top = values.indexOf(Math.max(...values));
  return (
    <div className="bar-chart" role="img" aria-label={values.join(', ')}>
      {values.map((v, i) => (
        <div className="chart-column" key={i}>
          <span>{v}</span>
          <div className={`chart-bar ${i === top ? 'top' : ''}`} style={{ height: `${Math.max(3, (v / max) * 100)}px` }} />
          <small>{new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2026, 10, 2 + i))}</small>
        </div>
      ))}
    </div>
  );
}
