'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Sun,
  CalendarDays,
  CalendarCheck2,
  Users,
  Scissors,
  UserRound,
  Clock3,
  Globe2,
  BarChart3,
  Bell,
  Plug,
  Settings2,
  CreditCard,
  ChevronsUpDown,
  Menu,
  LogOut,
  ShieldCheck,
  MessageCircle,
  CircleHelp,
  Plus,
  LifeBuoy,
  Lightbulb,
  Search,
  X,
  Megaphone,
} from 'lucide-react';
import { Brand } from '../brand';
import { Preferences } from '../preferences';
import { useI18n } from '../providers';
import { api } from '@/lib/api-client';
import type { Business, Workspace } from '@/lib/types';
import { toast } from 'sonner';
import { NavigationFeedback } from '../navigation-feedback';
import { TutorialProvider, useTutorial } from '../tutorial';
import { BookingDialog, type BookingPrefill } from './booking-dialog';
import { AssistantPanel } from './assistant';
import { CommandPalette } from './command';

const WorkspaceContext = createContext<Workspace | null>(null);
export function useWorkspace() {
  const w = useContext(WorkspaceContext);
  if (!w) throw new Error('Workspace missing');
  return w;
}
type UI = { openBooking: (prefill?: BookingPrefill) => void; openAssistant: (question?: string) => void; openCommand: () => void; userId: string };
const UIContext = createContext<UI>({ openBooking: () => {}, openAssistant: () => {}, openCommand: () => {}, userId: '' });
export const useWorkspaceUI = () => useContext(UIContext);

const labels: Record<string, [string, string]> = {
  overview: ['Heute', 'Today'],
  calendar: ['Kalender', 'Calendar'],
  appointments: ['Terminliste', 'Appointments'],
  customers: ['Kunden', 'Customers'],
  chat: ['Nachrichten', 'Messages'],
  services: ['Leistungen', 'Services'],
  staff: ['Team', 'Team'],
  availability: ['Arbeitszeiten', 'Working hours'],
  booking: ['Buchungsseite', 'Booking page'],
  analytics: ['Auswertungen', 'Analytics'],
  notifications: ['Erinnerungen', 'Reminders'],
  integrations: ['Website & Kalender', 'Website & calendar'],
  settings: ['Einstellungen', 'Settings'],
  billing: ['Tarif', 'Plan'],
  support: ['Hilfe & Support', 'Help & support'],
  wishes: ['Wünsche & Ideen', 'Wishes & ideas'],
};
export const sections = [
  ['overview', Sun],
  ['calendar', CalendarDays],
  ['appointments', CalendarCheck2],
  ['customers', Users],
  ['chat', MessageCircle],
  ['services', Scissors],
  ['staff', UserRound],
  ['availability', Clock3],
  ['booking', Globe2],
  ['analytics', BarChart3],
  ['notifications', Bell],
  ['integrations', Plug],
  ['settings', Settings2],
  ['billing', CreditCard],
  ['support', LifeBuoy],
  ['wishes', Lightbulb],
] as const;
const groups: { title?: [string, string]; keys: string[] }[] = [
  { keys: ['overview', 'calendar', 'customers', 'chat'] },
  { title: ['Dein Angebot', 'What you offer'], keys: ['services', 'staff', 'availability', 'booking'] },
  { title: ['Betrieb', 'Business'], keys: ['analytics', 'settings', 'wishes', 'support'] },
];
export const staffSections = ['overview', 'calendar', 'appointments', 'chat', 'support', 'wishes'];
export function sectionLabel(key: string, locale: string) {
  return (labels[key] || labels.overview)[locale === 'de' ? 0 : 1];
}
export function DashboardShell(props: {
  workspace: Workspace;
  businesses: Business[];
  user: { id: string; email: string };
  isAdmin: boolean;
  tutorialsOff?: boolean;
  mustChangePassword?: boolean;
  children: React.ReactNode;
}) {
  const section = usePathname().split('/')[2] || 'overview';
  return (
    <WorkspaceContext.Provider value={props.workspace}>
      <TutorialProvider page={section}>
        <ShellInner {...props} section={section} />
      </TutorialProvider>
    </WorkspaceContext.Provider>
  );
}
function ShellInner({
  workspace,
  businesses,
  user,
  isAdmin,
  children,
  section,
}: {
  workspace: Workspace;
  businesses: Business[];
  user: { id: string; email: string };
  isAdmin: boolean;
  children: React.ReactNode;
  section: string;
}) {
  const { t, locale } = useI18n(),
    router = useRouter(),
    tutorial = useTutorial();
  const de = locale === 'de';
  const [open, setOpen] = useState(false);
  const [booking, setBooking] = useState<{ prefill?: BookingPrefill } | null>(null);
  const [assistant, setAssistant] = useState<{ question?: string } | null>(null);
  const [command, setCommand] = useState(false);
  const [mac, setMac] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const canManage = workspace.role !== 'staff';
  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform));
    try {
      setDismissed(JSON.parse(localStorage.getItem('slotdove-dismissed') || '[]'));
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.('input,textarea,select,[contenteditable],[role=dialog]');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommand(true);
      } else if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing && canManage) {
        e.preventDefault();
        setBooking({});
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canManage]);
  async function logout() {
    try {
      await api('/api/auth', 'POST', { action: 'logout' });
      router.push('/login');
      router.refresh();
    } catch {
      toast.error(t.error);
    }
  }
  const announcements = workspace.announcements.filter((a) => !dismissed.includes(a.id));
  const ui = useMemo<UI>(
    () => ({
      openBooking: (prefill) => setBooking({ prefill }),
      openAssistant: (question) => setAssistant({ question }),
      openCommand: () => setCommand(true),
      userId: user.id,
    }),
    [user.id],
  );
  const isCurrent = (key: string) =>
    section === key || (key === 'settings' && ['notifications', 'integrations', 'billing'].includes(section)) || (key === 'calendar' && section === 'appointments');
  const href = (key: string) => (key === 'overview' ? '/dashboard' : `/dashboard/${key}`);
  const link = (key: string) => {
    const Icon = sections.find(([k]) => k === key)![1];
    return (
      <Link key={key} prefetch aria-current={isCurrent(key) ? 'page' : undefined} className="nav-link" href={href(key)} onClick={() => setOpen(false)}>
        <Icon size={18} strokeWidth={1.7} />
        {sectionLabel(key, locale)}
        <NavigationFeedback />
      </Link>
    );
  };
  return (
    <UIContext.Provider value={ui}>
      <a className="skip-link" href="#inhalt">
        {de ? 'Zum Inhalt' : 'Skip to content'}
      </a>
      <div className="app">
        {open && <button className="app-scrim" aria-label={t.close} onClick={() => setOpen(false)} />}
        <aside className={`app-side ${open ? 'open' : ''}`}>
          <div className="app-side-head">
            <Brand href="/dashboard" />
            <button className="btn btn-ghost btn-icon app-side-close" onClick={() => setOpen(false)} aria-label={t.close}>
              <X size={18} />
            </button>
          </div>
          {businesses.length > 1 ? (
            <div className="app-business">
              <select
                aria-label={t.businessName}
                value={workspace.business.id}
                onChange={(e) => {
                  document.cookie = `slotdove-business=${e.target.value};path=/;SameSite=Lax`;
                  router.refresh();
                }}
              >
                {businesses.map((b) => (
                  <option value={b.id} key={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <ChevronsUpDown size={14} />
            </div>
          ) : (
            <div className="app-business single">{workspace.business.name}</div>
          )}
          <nav className="side-nav" aria-label={de ? 'Bereiche' : 'Sections'}>
            {groups.map((g) => {
              const keys = g.keys.filter((k) => canManage || staffSections.includes(k));
              if (!keys.length) return null;
              return (
                <div key={g.keys[0]} className="nav-group">
                  {g.title && <div className="nav-label">{g.title[de ? 0 : 1]}</div>}
                  {keys.map(link)}
                </div>
              );
            })}
            {isAdmin && (
              <div className="nav-group">
                <Link className="nav-link" href="/admin">
                  <ShieldCheck size={18} strokeWidth={1.7} />
                  {de ? 'Admin-Konsole' : 'Admin console'}
                </Link>
              </div>
            )}
          </nav>
          <div className="app-user">
            <div className="grow">
              <div className="ellipsis">{user.email.split('@')[0]}</div>
              <small>{workspace.support ? 'Support' : t[workspace.role === 'owner' ? 'owner' : workspace.role === 'admin' ? 'adminRole' : 'staffRole']}</small>
            </div>
            <Preferences />
            <button onClick={logout} className="btn btn-ghost btn-icon btn-sm" aria-label={t.logout} title={t.logout}>
              <LogOut size={16} />
            </button>
          </div>
        </aside>
        <main className="app-main" id="inhalt">
          <header className="app-top">
            <button onClick={() => setOpen(true)} className="btn btn-ghost btn-icon app-menu" aria-label={de ? 'Menü' : 'Menu'}>
              <Menu size={20} />
            </button>
            <button className="app-search" onClick={() => setCommand(true)}>
              <Search size={16} />
              <span>{canManage ? (de ? 'Suchen oder Termin eintippen' : 'Search or type an appointment') : de ? 'Suchen' : 'Search'}</span>
              <kbd>{mac ? '⌘ K' : 'Strg K'}</kbd>
            </button>
            <div className="app-top-actions">
              {workspace.business.is_demo && <span className="badge badge-amber">{t.demo}</span>}
              {workspace.features.some((f) => ['insights_pro', 'new_calendar'].includes(f)) && (
                <span className="badge hide-sm" title={de ? 'Du testest Beta-Funktionen' : 'You are testing beta features'}>
                  Beta
                </span>
              )}
              <button className="btn btn-ghost" onClick={() => tutorial.start(section)} data-tour="help" aria-label={de ? 'Anleitung für diese Seite' : 'Guide for this page'}>
                <CircleHelp size={18} />
                <span className="hide-sm">{de ? 'Anleitung' : 'Guide'}</span>
              </button>
              {canManage && (
                <button className="btn btn-primary app-new" onClick={() => setBooking({})} data-tour="new-booking-side" title={de ? 'Taste N' : 'Press N'}>
                  <Plus size={17} />
                  {de ? 'Neuer Termin' : 'New appointment'}
                </button>
              )}
            </div>
          </header>
          {workspace.support && (
            <div className="app-band">
              <ShieldCheck size={17} />
              <span className="grow">
                {de ? `Supportmodus: Du bearbeitest „${workspace.business.name}“ als Plattform-Admin. Alle Änderungen werden protokolliert.` : `Support mode: you are editing “${workspace.business.name}” as platform admin. All changes are logged.`}
              </span>
              <Link href="/admin" className="btn btn-sm btn-outline">
                {de ? 'Zurück zur Konsole' : 'Back to console'}
              </Link>
            </div>
          )}
          {announcements.map((a) => (
            <div className={`app-band ${a.level}`} key={a.id}>
              <Megaphone size={17} />
              <span className="grow">
                <strong>{a.title}</strong> {a.body}
              </span>
              <button
                className="btn btn-ghost btn-icon btn-sm"
                aria-label={t.close}
                onClick={() => {
                  const next = [...dismissed, a.id];
                  setDismissed(next);
                  try {
                    localStorage.setItem('slotdove-dismissed', JSON.stringify(next));
                  } catch {
                    /* ignore */
                  }
                }}
              >
                <X size={15} />
              </button>
            </div>
          ))}
          <div className="app-content fade-in" key={section}>
            {children}
          </div>
        </main>
        <nav className="app-tabs" aria-label={de ? 'Schnellzugriff' : 'Quick access'}>
          {(['overview', 'calendar'] as const).map((k) => (
            <TabLink key={k} k={k} current={isCurrent(k)} href={href(k)} label={sectionLabel(k, locale)} />
          ))}
          {canManage && (
            <button className="app-tab-new" onClick={() => setBooking({})} aria-label={de ? 'Neuer Termin' : 'New appointment'}>
              <Plus size={22} />
            </button>
          )}
          <TabLink k={canManage ? 'customers' : 'chat'} current={isCurrent(canManage ? 'customers' : 'chat')} href={href(canManage ? 'customers' : 'chat')} label={sectionLabel(canManage ? 'customers' : 'chat', locale)} />
          <button onClick={() => setOpen(true)}>
            <Menu size={20} strokeWidth={1.7} />
            {de ? 'Mehr' : 'More'}
          </button>
        </nav>
      </div>
      {booking && <BookingDialog open onClose={() => setBooking(null)} prefill={booking.prefill} />}
      <CommandPalette open={command} onClose={() => setCommand(false)} />
      {assistant && <AssistantPanel open question={assistant.question} onClose={() => setAssistant(null)} />}
    </UIContext.Provider>
  );
}
function TabLink({ k, current, href, label }: { k: string; current: boolean; href: string; label: string }) {
  const Icon = sections.find(([key]) => key === k)![1];
  return (
    <Link href={href} aria-current={current ? 'page' : undefined}>
      <Icon size={20} strokeWidth={1.7} />
      {label}
    </Link>
  );
}
