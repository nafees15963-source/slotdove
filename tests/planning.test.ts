import { describe, expect, it } from 'vitest';
import { dayGaps, lanes, minutesOnDay, overdueCustomers, visibleHours } from '../src/lib/planning';

const service = (id: string, minutes: number, price: number, after = 0) => ({ id, business_id: 'b', name: id, description: '', duration_minutes: minutes, price_cents: price, buffer_before: 0, buffer_after: after, color: '#000', active: true });
const booking = (from: string, to: string, more = {}) => ({ id: from, booking_number: '', business_id: 'b', staff_id: 'lena', service_id: 'cut', customer_id: 'c', starts_at: from, ends_at: to, status: 'confirmed', service_name: 'cut', customer_name: 'Anna', price_cents: 0, notes: '', internal_notes: '', created_at: '', is_sample: false, ...more });
const plan = (over = {}) =>
  ({
    business: { timezone: 'Europe/Berlin', slot_interval: 15 },
    services: [service('cut', 45, 3500, 10), service('colour', 120, 9000)],
    staff: [{ id: 'lena', business_id: 'b', name: 'Lena', user_id: null, active: true }],
    availability: [{ id: 'a', business_id: 'b', staff_id: 'lena', weekday: 1, starts: '09:00:00', ends: '17:00:00' }],
    bookings: [],
    blocks: [],
    assignments: [],
    ...over,
  }) as never;
const monday = '2027-01-18';
const before = new Date('2027-01-15T10:00:00Z');

describe('gaps in a day', () => {
  it('finds the stretches between appointments and the best service for each', () => {
    // 10:00–14:00 and 15:00–16:30 local time (UTC+1), plus ten minutes of clean-up each
    const gaps = dayGaps(plan({ bookings: [booking('2027-01-18T09:00:00Z', '2027-01-18T13:00:00Z'), booking('2027-01-18T14:00:00Z', '2027-01-18T15:30:00Z')] }), monday, before);
    expect(gaps.map((g) => [g.from, g.to, g.service.id])).toEqual([[9 * 60, 10 * 60, 'cut']]);
  });
  it('offers the more valuable service when there is room', () => {
    expect(dayGaps(plan(), monday, before)[0].service.id).toBe('colour');
  });
  it('ignores the past, closed days and cancelled appointments', () => {
    expect(dayGaps(plan(), '2027-01-11', before)).toEqual([]);
    expect(dayGaps(plan(), '2027-01-19', before)).toEqual([]);
    expect(dayGaps(plan({ bookings: [booking('2027-01-18T08:00:00Z', '2027-01-18T16:00:00Z', { status: 'cancelled' })] }), monday, before)).toHaveLength(1);
  });
  it('starts at the next bookable step today', () => {
    expect(dayGaps(plan(), monday, new Date('2027-01-18T11:07:00Z'))[0].from).toBe(12 * 60 + 15);
  });
  it('respects who may do a service', () => {
    expect(dayGaps(plan({ assignments: [{ service_id: 'cut', staff_id: 'x' }, { service_id: 'colour', staff_id: 'x' }] }), monday, before)).toEqual([]);
  });
});
describe('calendar layout', () => {
  it('puts overlapping appointments side by side', () => {
    const r = lanes([{ from: 60, to: 120 }, { from: 90, to: 150 }, { from: 150, to: 200 }]);
    expect(r.map((x) => [x.lane, x.of])).toEqual([[0, 2], [1, 2], [0, 1]]);
  });
  it('clips periods to the day', () => {
    expect(minutesOnDay('2027-01-17T12:00:00Z', '2027-01-18T09:00:00Z', monday, 'Europe/Berlin')).toEqual([0, 600]);
    expect(minutesOnDay('2027-01-17T12:00:00Z', '2027-01-17T13:00:00Z', monday, 'Europe/Berlin')).toBeNull();
  });
  it('shows an hour around the opening times', () => {
    expect(visibleHours([{ starts: '09:00:00', ends: '18:00:00' }], [{ from: 7 * 60, to: 8 * 60 }])).toEqual([6, 19]);
  });
});
describe('customers to invite back', () => {
  const visit = (id: string, day: string, status = 'completed') => ({ customer_id: id, customer_name: id, service_id: 's', service_name: 'cut', starts_at: `${day}T10:00:00Z`, status }) as never;
  const now = new Date('2027-01-20T12:00:00Z');
  it('compares each customer with their own rhythm', () => {
    const r = overdueCustomers([visit('late', '2026-10-01'), visit('late', '2026-10-29'), visit('late', '2026-11-26'), visit('fine', '2026-12-10'), visit('fine', '2027-01-07'), visit('once', '2026-08-01')], now);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ customer_id: 'late', every_days: 28, overdue_days: 27 });
  });
  it('leaves customers with a next appointment alone', () => {
    expect(overdueCustomers([visit('a', '2026-10-01'), visit('a', '2026-10-29'), visit('a', '2027-02-01', 'confirmed')], now)).toEqual([]);
  });
});
