import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import type { Workspace, Business } from './types';
const today = formatInTimeZone(new Date(), 'Europe/Berlin', 'yyyy-MM-dd');
const iso = (d: number, h: number, m = 0) => new Date(fromZonedTime(`${today}T00:00:00`, 'Europe/Berlin').getTime() + d * 86400000 + (h * 60 + m) * 60000).toISOString();
export const previewBusiness: Business = {
  id: '00000000-0000-4000-8000-000000000001',
  owner_id: '00000000-0000-4000-8000-000000000009',
  name: 'Salon Aurora',
  slug: 'salon-aurora',
  description: 'Friseur in Berlin-Mitte. Schneiden, Färben, Bart.',
  industry: 'hair',
  timezone: 'Europe/Berlin',
  currency: 'EUR',
  locale: 'de',
  email: 'hallo@example.com',
  phone: '030 000000',
  address: 'Musterstraße 1, 10115 Berlin',
  brand_color: '#2f7d6b',
  published: true,
  status: 'active',
  is_demo: false,
  demo_expires_at: null,
  min_notice_minutes: 120,
  max_advance_days: 60,
  slot_interval: 15,
  cancellation_hours: 24,
  auto_confirm: true,
  created_at: iso(-30, 9),
  notifications_enabled: true,
  reminder_hours: [24],
  logo_path: null,
};
const b = previewBusiness.id;
const id = (group: number, n: number) => `00000000-0000-4000-8000-0000000${group}${String(n).padStart(4, '0')}`;
const services: Workspace['services'] = (
  [
    ['Haarschnitt', 'Waschen, Schneiden, Föhnen', 45, 3500, '#2f7d6b'],
    ['Färben', 'Ansatz oder komplett', 90, 6900, '#b4472f'],
    ['Bart trimmen', '', 30, 1800, '#c08a1e'],
    ['Strähnen', 'Mit Glossing', 120, 11900, '#5a6fb0'],
    ['Waschen und Föhnen', '', 30, 2400, '#8c6a9e'],
  ] as const
).map(([name, description, duration_minutes, price_cents, color], n) => ({ id: id(1, n + 1), business_id: b, name, description, duration_minutes, price_cents, buffer_before: 0, buffer_after: 0, color, active: true }));
const staff: Workspace['staff'] = ['Lena', 'Mehmet', 'Sofie'].map((name, n) => ({ id: id(2, n + 1), business_id: b, name, user_id: null, active: true }));
const names = ['Anna Müller', 'Jonas Weber', 'Sara Klein', 'Tim Braun', 'Mia Lang', 'Paul Roth', 'Elif Kaya', 'Greta Hansen', 'Luis Ortega', 'Hannah Vogt', 'Emre Demir', 'Nora Fischer'];
const customers: Workspace['customers'] = names.map((name, n) => ({
  id: id(4, n + 1),
  business_id: b,
  name,
  email: `${name.split(' ')[0].toLowerCase()}@example.com`,
  phone: n % 3 ? `0151 000000${String(n).padStart(2, '0')}` : '',
  notes: '',
  created_at: iso(-40 + n, 9),
}));
// day, hour, minute, service, staff (0 = nobody yet), customer, status
const plan: [number, number, number, number, number, number, Workspace['bookings'][0]['status']][] = [
  [0, 9, 0, 1, 1, 1, 'confirmed'],
  [0, 9, 0, 3, 2, 2, 'confirmed'],
  [0, 9, 30, 2, 3, 3, 'confirmed'],
  [0, 10, 0, 1, 2, 9, 'confirmed'],
  [0, 10, 15, 4, 1, 8, 'confirmed'],
  [0, 11, 30, 3, 2, 11, 'confirmed'],
  [0, 14, 0, 2, 1, 10, 'confirmed'],
  [0, 14, 30, 1, 2, 4, 'pending'],
  [0, 15, 0, 5, 3, 12, 'confirmed'],
  [0, 16, 0, 1, 0, 7, 'confirmed'],
  [1, 9, 0, 2, 1, 5, 'confirmed'],
  [1, 11, 0, 1, 2, 6, 'pending'],
  [1, 14, 0, 4, 3, 8, 'confirmed'],
  [2, 10, 0, 1, 1, 12, 'confirmed'],
  [2, 13, 0, 3, 2, 2, 'confirmed'],
  [3, 9, 30, 1, 3, 3, 'confirmed'],
  [3, 15, 0, 2, 1, 7, 'confirmed'],
  [-1, 9, 0, 1, 1, 6, 'completed'],
  [-1, 11, 0, 2, 3, 10, 'completed'],
  [-1, 15, 0, 1, 2, 9, 'confirmed'],
  [-2, 10, 0, 4, 1, 8, 'completed'],
  [-2, 13, 30, 3, 2, 4, 'no_show'],
  [-3, 12, 0, 1, 3, 5, 'completed'],
];
export const previewWorkspace: Workspace = {
  business: previewBusiness,
  role: 'owner',
  services,
  staff,
  customers,
  bookings: plan.map(([d, h, m, s, who, c, status], n) => ({
    id: id(3, n + 1),
    booking_number: `SD-7K3F${String(n + 10)}`,
    business_id: b,
    staff_id: who ? id(2, who) : null,
    service_id: id(1, s),
    customer_id: id(4, c),
    starts_at: iso(d, h, m),
    ends_at: iso(d, h, m + services[s - 1].duration_minutes),
    status,
    service_name: services[s - 1].name,
    customer_name: names[c - 1],
    price_cents: services[s - 1].price_cents,
    notes: '',
    internal_notes: '',
    created_at: iso(-4, 9),
    is_sample: false,
  })),
  availability: [0, 1, 2, 3, 4, 5, 6].flatMap((weekday) =>
    staff.flatMap((s, n) => [
      { id: id(5, weekday * 10 + n), business_id: b, staff_id: s.id, weekday, starts: '09:00:00', ends: n === 1 ? '12:30:00' : '13:00:00' },
      { id: id(6, weekday * 10 + n), business_id: b, staff_id: s.id, weekday, starts: n === 1 ? '13:30:00' : '14:00:00', ends: '18:00:00' },
    ]),
  ),
  blocks: [],
  notifications: [],
  assignments: [],
  plan: 'free',
  features: ['assistant', 'chat', 'smart_slots'],
  announcements: [],
  support: false,
  stats: { total: 84, confirmed: 31, cancelled: 4, completed: 47, no_show: 2, customers: names.length, popular: [{ name: 'Haarschnitt', count: 38 }, { name: 'Färben', count: 21 }, { name: 'Bart trimmen', count: 14 }] },
};
