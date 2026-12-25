import { formatInTimeZone } from 'date-fns-tz';
import type { Booking, Service, Workspace } from './types';

export const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const toTime = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(Math.round(minutes % 60)).padStart(2, '0')}`;
export const dayOf = (iso: string, tz: string) => formatInTimeZone(iso, tz, 'yyyy-MM-dd');
export const weekdayOf = (date: string) => new Date(date + 'T12:00:00Z').getUTCDay();
export const shiftDate = (date: string, days: number) => {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
/** Minutes of one local day that a period covers, or null when it does not touch the day. */
export function minutesOnDay(starts: string, ends: string, date: string, tz: string): [number, number] | null {
  const s = formatInTimeZone(starts, tz, 'yyyy-MM-dd HH:mm'),
    e = formatInTimeZone(ends, tz, 'yyyy-MM-dd HH:mm');
  const from = s.slice(0, 10) < date ? 0 : s.slice(0, 10) > date ? 1440 : toMinutes(s.slice(11));
  const to = e.slice(0, 10) > date ? 1440 : e.slice(0, 10) < date ? 0 : toMinutes(e.slice(11));
  return to > from ? [from, to] : null;
}

type Plan = Pick<Workspace, 'business' | 'services' | 'staff' | 'availability' | 'bookings' | 'blocks' | 'assignments'>;
export type Gap = { staffId: string; staffName: string; from: number; to: number; service: Service };
const live = (b: Booking) => b.status !== 'cancelled' && b.status !== 'no_show';
const length = (s: Service) => s.duration_minutes + s.buffer_before + s.buffer_after;

/** Free stretches inside the working hours of one day that are long enough for a
 * service, each with the most valuable service that still fits. */
export function dayGaps(w: Plan, date: string, now = new Date()): Gap[] {
  const tz = w.business.timezone;
  const today = formatInTimeZone(now, tz, 'yyyy-MM-dd');
  if (date < today) return [];
  // The next bookable step, so a suggestion never starts at 14:07.
  const step = Math.max(5, w.business.slot_interval);
  const earliest = date === today ? Math.ceil(toMinutes(formatInTimeZone(now, tz, 'HH:mm')) / step) * step : 0;
  const out: Gap[] = [];
  for (const person of w.staff.filter((s) => s.active)) {
    const services = w.services
      .filter((s) => s.active)
      .filter((s) => {
        const assigned = w.assignments.filter((a) => a.service_id === s.id);
        return !assigned.length || assigned.some((a) => a.staff_id === person.id);
      })
      .sort((a, b) => b.price_cents - a.price_cents || length(b) - length(a));
    if (!services.length) continue;
    const busy = [
      ...w.bookings
        .filter((b) => b.staff_id === person.id && live(b))
        .map((b) => {
          const m = minutesOnDay(b.starts_at, b.ends_at, date, tz);
          const s = w.services.find((x) => x.id === b.service_id);
          return m && ([m[0] - (s?.buffer_before || 0), m[1] + (s?.buffer_after || 0)] as [number, number]);
        }),
      ...w.blocks.filter((b) => b.staff_id === person.id).map((b) => minutesOnDay(b.starts_at, b.ends_at, date, tz)),
    ]
      .filter((m): m is [number, number] => !!m)
      .sort((a, b) => a[0] - b[0]);
    for (const rule of w.availability.filter((a) => a.staff_id === person.id && a.weekday === weekdayOf(date))) {
      let cursor = Math.max(toMinutes(rule.starts), earliest);
      const end = toMinutes(rule.ends);
      const close = (to: number) => {
        const from = Math.ceil(cursor / step) * step;
        const service = services.find((s) => length(s) <= to - from);
        if (service) out.push({ staffId: person.id, staffName: person.name, from, to, service });
      };
      for (const [from, to] of busy) {
        if (to <= cursor || from >= end) continue;
        if (from > cursor) close(from);
        cursor = Math.max(cursor, to);
      }
      if (cursor < end) close(end);
    }
  }
  return out.sort((a, b) => a.from - b.from || a.staffName.localeCompare(b.staffName));
}

/** Places overlapping appointments side by side: which lane, and how many lanes. */
export function lanes<T extends { from: number; to: number }>(items: T[]): (T & { lane: number; of: number })[] {
  const sorted = [...items].sort((a, b) => a.from - b.from || b.to - a.to);
  const out: (T & { lane: number; of: number })[] = [];
  let cluster: (T & { lane: number; of: number })[] = [],
    until = -1;
  const flush = () => {
    const of = Math.max(1, ...cluster.map((c) => c.lane + 1));
    for (const c of cluster) c.of = of;
    out.push(...cluster);
    cluster = [];
  };
  for (const item of sorted) {
    if (item.from >= until) flush();
    let lane = 0;
    while (cluster.some((c) => c.lane === lane && c.to > item.from)) lane++;
    cluster.push({ ...item, lane, of: 1 });
    until = Math.max(until, item.to);
  }
  flush();
  return out;
}

/** The hours a calendar has to show: opening hours plus anything booked outside them. */
export function visibleHours(rules: { starts: string; ends: string }[], items: { from: number; to: number }[]): [number, number] {
  const from = Math.min(...rules.map((r) => toMinutes(r.starts)), ...items.map((i) => i.from), rules.length ? 1440 : 9 * 60);
  const to = Math.max(...rules.map((r) => toMinutes(r.ends)), ...items.map((i) => i.to), rules.length ? 0 : 18 * 60);
  const start = Math.max(0, Math.floor(from / 60) - 1),
    end = Math.min(24, Math.ceil(to / 60) + 1);
  return [start, Math.max(end, start + 6)];
}

export type Recall = { customer_id: string; name: string; service_id: string; service: string; last: string; every_days: number; overdue_days: number };
type Visit = Pick<Booking, 'customer_id' | 'customer_name' | 'service_id' | 'service_name' | 'starts_at' | 'status'>;
/** Regulars who stayed away longer than their own rhythm. Needs at least two visits
 * on different days and skips anyone who already has a next appointment. */
export function overdueCustomers(visits: Visit[], now = new Date()): Recall[] {
  const byCustomer = new Map<string, Visit[]>();
  for (const v of visits) byCustomer.set(v.customer_id, [...(byCustomer.get(v.customer_id) || []), v]);
  const out: Recall[] = [];
  for (const [customer_id, list] of byCustomer) {
    if (list.some((v) => Date.parse(v.starts_at) >= now.getTime() && ['pending', 'confirmed'].includes(v.status))) continue;
    const past = list.filter((v) => Date.parse(v.starts_at) < now.getTime() && ['confirmed', 'completed'].includes(v.status)).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    const days = [...new Set(past.map((v) => v.starts_at.slice(0, 10)))].map((d) => Date.parse(d) / 86400000);
    if (days.length < 2) continue;
    const steps = days.slice(1).map((d, i) => d - days[i]).sort((a, b) => a - b);
    const every = steps[Math.floor(steps.length / 2)];
    const last = past[past.length - 1];
    const since = Math.floor((now.getTime() - Date.parse(last.starts_at)) / 86400000);
    if (every < 5 || since <= every * 1.25) continue;
    out.push({ customer_id, name: last.customer_name, service_id: last.service_id, service: last.service_name, last: last.starts_at, every_days: every, overdue_days: since - every });
  }
  // Long gone is lost; the freshly overdue come back most easily.
  return out.sort((a, b) => a.overdue_days / a.every_days - b.overdue_days / b.every_days);
}
