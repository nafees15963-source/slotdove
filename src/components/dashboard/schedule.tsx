'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { useWorkspace, useWorkspaceUI } from './shell';
import { useI18n } from '../providers';
import { Button } from '../ui/button';
import { BookingTable } from './common';
import { BookingDetail } from './forms';
import { HourGrid, type GridColumn, type GridEvent } from './hour-grid';
import { api, friendlyError } from '@/lib/api-client';
import { dayOf, minutesOnDay, shiftDate, toMinutes, toTime, visibleHours, weekdayOf } from '@/lib/planning';
import type { Booking } from '@/lib/types';

type View = 'day' | 'week' | 'month' | 'list';
const monthStart = (d: string) => d.slice(0, 7) + '-01';
const monthShift = (d: string, n: number) => {
  const [y, m] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10);
};
const weekStart = (d: string) => shiftDate(d, -((weekdayOf(d) + 6) % 7));
export function Schedule({ listOnly = false }: { listOnly?: boolean }) {
  const w = useWorkspace(),
    ui = useWorkspaceUI(),
    router = useRouter(),
    { t, locale } = useI18n();
  const de = locale === 'de';
  const tz = w.business.timezone;
  const manage = w.role !== 'staff';
  const [clock, setClock] = useState(() => new Date().toISOString());
  const today = dayOf(clock, tz);
  const [date, setDate] = useState(today),
    [view, setView] = useState<View>(listOnly ? 'list' : 'week'),
    [staff, setStaff] = useState(''),
    [status, setStatus] = useState(''),
    [query, setQuery] = useState(''),
    [service, setService] = useState(''),
    [filters, setFilters] = useState(false),
    [detail, setDetail] = useState<Booking | null>(null),
    [remote, setRemote] = useState<Booking[] | null>(null),
    [moved, setMoved] = useState<Record<string, Partial<Booking>>>({}),
    [loading, setLoading] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setClock(new Date().toISOString()), 60000);
    if (!listOnly) {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem('slotdove-view');
      } catch {
        /* private mode */
      }
      if (window.innerWidth < 760) setView('day');
      else if (saved === 'day' || saved === 'week' || saved === 'month' || saved === 'list') setView(saved);
    }
    return () => clearInterval(timer);
  }, [listOnly]);
  const pickView = (v: View) => {
    setView(v);
    try {
      localStorage.setItem('slotdove-view', v);
    } catch {
      /* private mode */
    }
  };
  const month = monthStart(date);
  useEffect(() => {
    let alive = true;
    const from = fromZonedTime(weekStart(month) + 'T00:00:00', tz),
      to = fromZonedTime(shiftDate(weekStart(shiftDate(monthShift(month, 1), -1)), 7) + 'T00:00:00', tz);
    setLoading(true);
    api<{ data: Booking[] }>(`/api/businesses/${w.business.id}/bookings?from=${from.toISOString()}&to=${to.toISOString()}`)
      .then((r) => {
        if (!alive) return;
        setRemote(r.data);
        setMoved({});
      })
      .catch((e) => {
        if (alive) toast.error(friendlyError(e, locale));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [month, w.business.id, tz, w.bookings, locale]);
  const all = useMemo(() => (remote ?? w.bookings).map((b) => (moved[b.id] ? { ...b, ...moved[b.id] } : b)), [remote, w.bookings, moved]);
  const needle = query.trim().toLowerCase();
  const bookings = all.filter(
    (b) =>
      (!staff || (staff === 'none' ? !b.staff_id : b.staff_id === staff)) &&
      (!status || b.status === status) &&
      (!service || b.service_id === service) &&
      (!needle || `${b.booking_number} ${b.customer_name}`.toLowerCase().includes(needle)),
  );
  const shown = status ? bookings : bookings.filter((b) => b.status !== 'cancelled');
  const color = (b: Booking) => w.services.find((s) => s.id === b.service_id)?.color || '#8a817a';
  const active = w.staff.filter((s) => s.active);
  const eventsOn = (day: string, list: Booking[], withStaff: boolean): GridEvent[] =>
    list.flatMap((b) => {
      const m = minutesOnDay(b.starts_at, b.ends_at, day, tz);
      return m ? [{ booking: b, from: m[0], to: m[1], color: color(b), staff: withStaff ? w.staff.find((s) => s.id === b.staff_id)?.name : undefined }] : [];
    });
  const openOn = (day: string, staffId?: string): [number, number][] =>
    w.availability.filter((a) => a.weekday === weekdayOf(day) && (!staffId || a.staff_id === staffId)).map((a) => [toMinutes(a.starts), toMinutes(a.ends)]);
  const blocksOn = (day: string, staffId: string) =>
    w.blocks.flatMap((b) => {
      const m = b.staff_id === staffId ? minutesOnDay(b.starts_at, b.ends_at, day, tz) : null;
      return m ? [{ from: m[0], to: m[1], reason: b.reason || (de ? 'Abwesend' : 'Away') }] : [];
    });
  const fmt = (day: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: 'UTC' }).format(new Date(day + 'T12:00:00Z'));
  let columns: GridColumn[] = [];
  if (view === 'day') {
    const onDay = shown.filter((b) => dayOf(b.starts_at, tz) === date || dayOf(b.ends_at, tz) === date);
    columns = active
      .filter((s) => !staff || s.id === staff)
      .map((s) => ({ key: s.id, date, staffId: s.id, title: s.name, open: openOn(date, s.id), blocks: blocksOn(date, s.id), events: eventsOn(date, onDay.filter((b) => b.staff_id === s.id), false) }));
    const loose = onDay.filter((b) => !columns.some((c) => c.staffId === b.staff_id));
    if (loose.length || !columns.length) columns.push({ key: 'none', date, staffId: null, title: de ? 'Ohne Mitarbeiter' : 'Unassigned', open: openOn(date), blocks: [], events: eventsOn(date, loose, false) });
  } else if (view === 'week') {
    const one = staff && staff !== 'none' ? staff : active.length === 1 ? active[0].id : undefined;
    columns = Array.from({ length: 7 }, (_, i) => shiftDate(weekStart(date), i)).map((d) => ({
      key: d,
      date: d,
      title: fmt(d, { day: 'numeric' }),
      sub: fmt(d, { weekday: 'short' }),
      today: d === today,
      open: openOn(d, one),
      blocks: one ? blocksOn(d, one) : [],
      events: eventsOn(d, shown, !one && active.length > 1),
    }));
  }
  const hours = visibleHours(
    w.availability,
    columns.flatMap((c) => c.events),
  );
  async function move(b: Booking, column: GridColumn, minute: number) {
    const starts_at = fromZonedTime(`${column.date}T${toTime(minute)}:00`, tz).toISOString();
    const span = Date.parse(b.ends_at) - Date.parse(b.starts_at);
    const patch: Partial<Booking> = { starts_at };
    if (column.staffId !== undefined && column.staffId !== b.staff_id) patch.staff_id = column.staffId;
    if (starts_at === new Date(b.starts_at).toISOString()) delete patch.starts_at;
    if (!Object.keys(patch).length) return;
    const send = (p: Partial<Booking>) => api(`/api/businesses/${w.business.id}/booking-status`, 'POST', { id: b.id, ...p });
    setMoved((m) => ({ ...m, [b.id]: { ...patch, ...(patch.starts_at ? { ends_at: new Date(Date.parse(starts_at) + span).toISOString() } : {}) } }));
    const revert = () =>
      setMoved((m) => {
        const next = { ...m };
        delete next[b.id];
        return next;
      });
    try {
      await send(patch);
      router.refresh();
      toast.success(de ? `${b.customer_name}: jetzt ${fmt(column.date, { weekday: 'short', day: 'numeric', month: 'short' })}, ${toTime(minute)} Uhr` : `${b.customer_name}: now ${fmt(column.date, { weekday: 'short', day: 'numeric', month: 'short' })}, ${toTime(minute)}`, {
        action: {
          label: de ? 'Rückgängig' : 'Undo',
          onClick: async () => {
            try {
              await send({ ...(patch.starts_at ? { starts_at: new Date(b.starts_at).toISOString() } : {}), ...('staff_id' in patch ? { staff_id: b.staff_id } : {}) });
              revert();
              router.refresh();
            } catch (e) {
              toast.error(friendlyError(e, locale));
            }
          },
        },
      });
    } catch (e) {
      revert();
      toast.error(friendlyError(e, locale));
    }
  }
  const step = Math.max(5, Math.min(30, w.business.slot_interval));
  const go = (n: number) => setDate((d) => (view === 'month' || view === 'list' ? monthShift(d, n) : shiftDate(d, view === 'week' ? 7 * n : n)));
  const weekEnd = shiftDate(weekStart(date), 6);
  const title =
    view === 'day'
      ? fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })
      : view === 'week'
        ? weekStart(date).slice(0, 7) === weekEnd.slice(0, 7)
          ? fmt(date, { month: 'long', year: 'numeric' })
          : `${fmt(weekStart(date), { month: 'short' })} – ${fmt(weekEnd, { month: 'short', year: 'numeric' })}`
        : fmt(date, { month: 'long', year: 'numeric' });
  const filtered = [staff, service, status].filter(Boolean).length;
  const monthDays = Array.from({ length: 42 }, (_, i) => shiftDate(weekStart(month), i)).filter((d, i) => i < 35 || d < monthShift(month, 1));
  const list = (listOnly || view === 'list' ? bookings : []).filter((b) => dayOf(b.starts_at, tz).slice(0, 7) === date.slice(0, 7));
  return (
    <>
      <div className="cal-bar">
        <h1>{listOnly ? (de ? `Termine im ${title}` : `Appointments, ${title}`) : title}</h1>
        <div className="row">
          <Button variant="outline" size="sm" onClick={() => setDate(today)} disabled={date === today}>
            {t.today}
          </Button>
          <div className="pair">
            <Button variant="outline" size="icon" onClick={() => go(-1)} aria-label={de ? 'Zurück blättern' : 'Previous'}>
              <ChevronLeft size={18} />
            </Button>
            <Button variant="outline" size="icon" onClick={() => go(1)} aria-label={de ? 'Weiter blättern' : 'Next'}>
              <ChevronRight size={18} />
            </Button>
          </div>
          {loading && <span className="spinner muted" />}
        </div>
        <div className="cal-tools">
          {!listOnly && (
            <div className="tabs" data-tour="views">
              {(['day', 'week', 'month', 'list'] as const).map((v) => (
                <button className={`tab ${view === v ? 'active' : ''}`} aria-pressed={view === v} key={v} onClick={() => pickView(v)}>
                  {t[v]}
                </button>
              ))}
            </div>
          )}
          <Button variant="outline" size="sm" onClick={() => setFilters(!filters)} aria-expanded={filters} data-tour="filters">
            <SlidersHorizontal size={15} />
            {de ? 'Filter' : 'Filters'}
            {filtered > 0 && ` (${filtered})`}
          </Button>
        </div>
      </div>
      {(filters || listOnly) && (
        <div className="cal-filters">
          <div className="search-field">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={de ? 'Name oder Buchungsnummer' : 'Name or booking number'} aria-label={de ? 'Nach Name oder Buchungsnummer suchen' : 'Search name or booking number'} />
          </div>
          <select aria-label={t.employee} value={staff} onChange={(e) => setStaff(e.target.value)}>
            <option value="">{de ? 'Ganzes Team' : 'Whole team'}</option>
            {w.staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
            <option value="none">{de ? 'Ohne Mitarbeiter' : 'Unassigned'}</option>
          </select>
          <select aria-label={t.service} value={service} onChange={(e) => setService(e.target.value)}>
            <option value="">{de ? 'Alle Leistungen' : 'All services'}</option>
            {w.services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select aria-label={t.status} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">{de ? 'Jeder Status' : 'Any status'}</option>
            {(['pending', 'confirmed', 'completed', 'cancelled', 'no_show'] as const).map((s) => (
              <option key={s} value={s}>
                {t[s]}
              </option>
            ))}
          </select>
        </div>
      )}
      {view === 'list' ? (
        <div className="panel">
          <BookingTable bookings={list} onSelect={setDetail} />
        </div>
      ) : view === 'month' ? (
        <div className="month">
          {monthDays.slice(0, 7).map((d) => (
            <div className="month-head" key={d}>
              {fmt(d, { weekday: 'short' })}
            </div>
          ))}
          {monthDays.map((d) => {
            const items = shown.filter((b) => dayOf(b.starts_at, tz) === d).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
            return (
              <div key={d} className={`month-day ${d.slice(0, 7) === month.slice(0, 7) ? '' : 'other'}`}>
                <button
                  className={d === today ? 'today' : ''}
                  onClick={() => {
                    setDate(d);
                    setView('day');
                  }}
                  aria-label={`${fmt(d, { dateStyle: 'full' })}, ${items.length} ${t.appointments}`}
                >
                  {Number(d.slice(8))}
                </button>
                {items.slice(0, 3).map((b) => (
                  <button key={b.id} className={`month-ev ${b.status}`} style={{ '--c': color(b) } as React.CSSProperties} onClick={() => setDetail(b)}>
                    <time>{formatInTimeZone(b.starts_at, tz, 'HH:mm')}</time> {b.customer_name}
                  </button>
                ))}
                {items.length > 3 && (
                  <button
                    className="month-more"
                    onClick={() => {
                      setDate(d);
                      setView('day');
                    }}
                  >
                    {de ? `${items.length - 3} weitere` : `${items.length - 3} more`}
                  </button>
                )}
                {items.length > 0 && <span className="month-count">{items.length}</span>}
              </div>
            );
          })}
        </div>
      ) : (
        <HourGrid
          key={view}
          columns={columns}
          hours={hours}
          step={step}
          now={(view === 'day' ? date === today : columns.some((c) => c.today)) ? toMinutes(formatInTimeZone(clock, tz, 'HH:mm')) : null}
          labels={{ free: de ? 'eintragen' : 'add', grid: title }}
          onOpen={setDetail}
          onPick={manage ? (c, m) => ui.openBooking({ date: c.date, time: toTime(m), staffId: c.staffId || (staff && staff !== 'none' ? staff : undefined) }) : undefined}
          onMove={manage ? move : undefined}
          onHead={
            view === 'week'
              ? (c) => {
                  setDate(c.date);
                  setView('day');
                }
              : undefined
          }
        />
      )}
      <p className="cal-note">
        {view === 'day' || view === 'week' ? (manage ? (de ? 'Klick auf eine freie Stelle, um einen Termin einzutragen. Mit der Maus lassen sich Termine verschieben. ' : 'Click a free spot to add an appointment. Drag appointments with the mouse to move them. ') : '') : ''}
        {de ? `Zeiten in ${tz.replace('_', ' ')}.` : `Times in ${tz.replace('_', ' ')}.`}
        {(remote?.length || 0) >= 500 && (de ? ' Es werden höchstens 500 Termine je Monat gezeigt.' : ' At most 500 appointments per month are shown.')}
      </p>
      <BookingDetail booking={detail} onClose={() => setDetail(null)} />
    </>
  );
}
