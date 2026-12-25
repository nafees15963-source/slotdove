'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as D from '@radix-ui/react-dialog';
import { CalendarPlus, CircleHelp, CornerDownLeft, MessageCircleQuestion, Search, UserRound, type LucideIcon } from 'lucide-react';
import { formatInTimeZone } from 'date-fns-tz';
import { useI18n } from '../providers';
import { useTutorial } from '../tutorial';
import { parseBookingText } from '@/lib/ai/parse';
import { sectionLabel, sections, staffSections, useWorkspace, useWorkspaceUI } from './shell';

type Item = { id: string; icon: LucideIcon; label: string; hint?: string; run: () => void };
const words: Record<string, string> = {
  availability: 'öffnungszeiten pause urlaub feiertage geschlossen opening hours holiday',
  booking: 'link teilen qr code veröffentlichen webseite share publish',
  services: 'preis preise dauer angebot price',
  staff: 'mitarbeiter kollegen einladen zugang employee invite',
  notifications: 'e-mail mail reminder',
  integrations: 'website einbetten google kalender ical embed',
  analytics: 'umsatz zahlen statistik revenue numbers',
  billing: 'kosten preis abo cost',
  settings: 'logo adresse name löschen address',
  customers: 'kundenkartei export stammkunden regulars',
};
/** One field for everything: jump to a page, find a customer, write an appointment as a sentence, ask a question. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { locale } = useI18n();
  const de = locale === 'de';
  return (
    <D.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <D.Portal>
        <D.Overlay className="dialog-overlay" />
        <D.Content className="cmd" aria-describedby={undefined}>
          <D.Title className="sr-only">{de ? 'Suchen, eintragen, fragen' : 'Search, add, ask'}</D.Title>
          <Palette onClose={onClose} />
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
function Palette({ onClose }: { onClose: () => void }) {
  const w = useWorkspace(),
    ui = useWorkspaceUI(),
    tutorial = useTutorial(),
    router = useRouter(),
    { locale } = useI18n();
  const de = locale === 'de';
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const manage = w.role !== 'staff';
  const items = useMemo<Item[]>(() => {
    const out: Item[] = [];
    const text = q.trim();
    const low = text.toLowerCase();
    if (manage && text) {
      const p = parseBookingText(text, {
        today: formatInTimeZone(new Date(), w.business.timezone, 'yyyy-MM-dd'),
        services: w.services.filter((s) => s.active),
        staff: w.staff.filter((s) => s.active),
      });
      if (p.time || (p.date && (p.serviceId || p.name))) {
        const day = p.date && new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(p.date + 'T12:00:00Z'));
        const found = [day, p.time, w.services.find((s) => s.id === p.serviceId)?.name, p.name].filter(Boolean).join(', ');
        out.push({ id: 'book', icon: CalendarPlus, label: de ? 'Termin eintragen' : 'Add appointment', hint: found, run: () => ui.openBooking({ text, smart: true }) });
      }
    }
    if (text.length > 1)
      for (const c of w.customers.filter((c) => c.name.toLowerCase().includes(low) || c.phone.replace(/\s/g, '').includes(low.replace(/\s/g, ''))).slice(0, 4))
        out.push({
          id: c.id,
          icon: UserRound,
          label: c.name,
          hint: de ? 'Termin für diesen Kunden' : 'Appointment for this customer',
          run: () => (manage ? ui.openBooking({ name: c.name, phone: c.phone || undefined, email: c.email || undefined }) : router.push('/dashboard/calendar')),
        });
    for (const [key, Icon] of sections) {
      if (!manage && !staffSections.includes(key)) continue;
      const label = sectionLabel(key, locale);
      if (text && !`${label} ${words[key] || ''}`.toLowerCase().includes(low)) continue;
      out.push({ id: key, icon: Icon, label, run: () => router.push(key === 'overview' ? '/dashboard' : `/dashboard/${key}`) });
    }
    if (manage && !text) out.unshift({ id: 'new', icon: CalendarPlus, label: de ? 'Neuer Termin' : 'New appointment', run: () => ui.openBooking() });
    if (text.length > 2 && w.features.includes('assistant'))
      out.push({ id: 'ask', icon: MessageCircleQuestion, label: de ? 'Assistent fragen' : 'Ask the assistant', hint: `„${text}“`, run: () => ui.openAssistant(text) });
    if (!text) out.push({ id: 'guide', icon: CircleHelp, label: de ? 'Anleitung zu dieser Seite' : 'Guide for this page', run: () => tutorial.start(tutorial.page) });
    return out;
  }, [q, w, de, locale, manage, router, ui, tutorial]);
  useEffect(() => setAt(0), [q]);
  const go = (i?: Item) => {
    if (!i) return;
    onClose();
    i.run();
  };
  const active = items[Math.min(at, items.length - 1)];
  return (
    <>
      <div className="cmd-input">
        <Search size={18} />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={manage ? (de ? 'Kunde, Seite oder „morgen 14 Uhr Anna“' : 'Customer, page or “tomorrow 2pm Anna”') : de ? 'Seite suchen' : 'Find a page'}
          role="combobox"
          aria-expanded
          aria-controls="cmd-list"
          aria-activedescendant={active ? `cmd-${active.id}` : undefined}
          aria-label={de ? 'Suchen, eintragen, fragen' : 'Search, add, ask'}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setAt((n) => Math.min(n + 1, items.length - 1));
            else if (e.key === 'ArrowUp') setAt((n) => Math.max(n - 1, 0));
            else if (e.key === 'Enter') go(active);
            else return;
            e.preventDefault();
          }}
        />
        <kbd>Esc</kbd>
      </div>
      <ul className="cmd-list" id="cmd-list" role="listbox">
        {items.map((i, n) => (
          <li key={i.id} id={`cmd-${i.id}`} role="option" aria-selected={i === active} className={i === active ? 'on' : ''} onMouseMove={() => setAt(n)} onClick={() => go(i)} ref={(el) => void (i === active && el?.scrollIntoView({ block: 'nearest' }))}>
            <i.icon size={17} />
            <span>{i.label}</span>
            {i.hint && <small>{i.hint}</small>}
            {i === active && <CornerDownLeft size={14} className="cmd-enter" />}
          </li>
        ))}
        {!items.length && <li className="cmd-none">{de ? 'Nichts gefunden. Versuch es mit einem Namen oder einer Uhrzeit.' : 'Nothing found. Try a name or a time.'}</li>}
      </ul>
    </>
  );
}
