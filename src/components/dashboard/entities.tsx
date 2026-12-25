'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Download,
  Pencil,
  UserPlus,
  Trash2,
  KeyRound,
  Flag,
} from 'lucide-react';
import { toast } from 'sonner';
import { useWorkspace } from './shell';
import { useI18n } from '../providers';
import { Heading, AddButton, Empty } from './common';
import { TeamAccess } from './team-access';
import { RecallList } from './recall';
import { ServiceImage, StaffAccountDialog, ReportDialog } from './trust-dialogs';
import { EntityForm } from './forms';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { api, friendlyError } from '@/lib/api-client';
import { money, dateLabel } from '@/lib/utils';
import type { Service, Customer, Staff } from '@/lib/types';
export function Entities({ kind }: { kind: 'services' | 'customers' | 'staff' }) {
  const w = useWorkspace(),
    { t, locale } = useI18n(),
    router = useRouter();
  const de = locale === 'de';
  const [search, setSearch] = useState(''),
    [edit, setEdit] = useState<Service | Customer | Staff | undefined>(),
    [open, setOpen] = useState(false),
    [invite, setInvite] = useState(false),
    [inviteStaff, setInviteStaff] = useState<string | undefined>(),
    [account, setAccount] = useState<{ staffId?: string } | null>(null),
    [report, setReport] = useState<{ customer_id?: string; name: string } | null>(null),
    [assign, setAssign] = useState<Service | null>(null),
    [history, setHistory] = useState<Customer | null>(null),
    [customers, setCustomers] = useState<Customer[]>(w.customers),
    [page, setPage] = useState(0),
    [more, setMore] = useState(w.customers.length === 100),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (kind !== 'customers') return;
    let active = true;
    const timer = setTimeout(() => {
      setBusy(true);
      api<{ data: Customer[]; count: number }>(
        `/api/businesses/${w.business.id}/customers?page=0&search=${encodeURIComponent(search)}`,
      )
        .then((r) => {
          if (active) {
            setCustomers(r.data);
            setPage(0);
            setMore(r.count > 100);
          }
        })
        .catch((e) => {
          if (active) toast.error(friendlyError(e, locale));
        })
        .finally(() => {
          if (active) setBusy(false);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [kind, w.business.id, search, locale]);
  const items = kind === 'services' ? w.services : kind === 'staff' ? w.staff : customers;
  const filtered = items.filter((i) =>
    `${i.name} ${'email' in i ? i.email : ''}`.toLowerCase().includes(search.toLowerCase()),
  );
  const create = () => {
    setEdit(undefined);
    setOpen(true);
  };
  const onEdit = (item: Service | Customer | Staff) => {
    setEdit(item);
    setOpen(true);
  };
  async function remove(id: string) {
    if (!confirm(t.deleteConfirm)) return;
    try {
      await api(`/api/businesses/${w.business.id}/${kind}?item=${id}`, 'DELETE');
      toast.success(t.saved);
      if (kind === 'customers') setCustomers((c) => c.filter((v) => v.id !== id));
      router.refresh();
    } catch (e) {
      toast.error(friendlyError(e, locale));
    }
  }
  async function loadMore() {
    setBusy(true);
    try {
      const r = await api<{ data: Customer[]; count: number }>(
        `/api/businesses/${w.business.id}/customers?page=${page + 1}&search=${encodeURIComponent(search)}`,
      );
      setCustomers((c) => [...c, ...r.data.filter((x) => !c.some((y) => y.id === x.id))]);
      setPage(page + 1);
      setMore((page + 2) * 100 < r.count);
    } catch (e) {
      toast.error(friendlyError(e, locale));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading
        title={t[kind]}
        description={
          kind === 'services'
            ? de
              ? 'Was du anbietest, wie lange es dauert und was es kostet.'
              : 'What you offer, how long it takes and what it costs.'
            : kind === 'staff'
              ? de
                ? 'Alle, die Termine übernehmen. Ein eigener Zugang ist freiwillig.'
                : 'Everyone who takes appointments. Their own login is optional.'
              : de
                ? 'Wer bucht, steht automatisch hier.'
                : 'Everyone who books appears here automatically.'
        }
        action={
          <>
            {kind === 'customers' && (
              <Button variant="outline" asChild>
                <a href={`/api/businesses/${w.business.id}/export`}>
                  <Download size={14} />
                  {t.export}
                </a>
              </Button>
            )}
            {kind === 'staff' && w.role === 'owner' && (
              <Button
                variant="outline"
                onClick={() => {
                  setInviteStaff(undefined);
                  setInvite(true);
                }}
              >
                <UserPlus size={14} />
                {t.invitation}
              </Button>
            )}
            {kind === 'staff' && ['owner', 'admin'].includes(w.role) && (
              <Button variant="outline" onClick={() => setAccount({})}>
                <KeyRound size={14} />
                {locale === 'de' ? 'Zugang erstellen' : 'Create login'}
              </Button>
            )}
            <AddButton onClick={create}>
              {kind === 'services'
                ? t.newService
                : kind === 'customers'
                  ? t.newCustomer
                  : t.newStaff}
            </AddButton>
          </>
        }
      />
      <div className="toolbar">
        <div className="search-field">
          <Search size={15} />
          <input
            aria-label={t.search}
            placeholder={t.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <small>{kind === 'customers' && !search && w.stats?.customers > filtered.length ? w.stats.customers : filtered.length} {t[kind]}</small>
      </div>
      {kind === 'customers' && !search && w.role !== 'staff' && <RecallList />}
      {!filtered.length ? (
        <div className="panel">
          <Empty
            title={search ? t.noResults : undefined}
            action={!search && <AddButton onClick={create}>{t.add}</AddButton>}
          />
        </div>
      ) : kind === 'services' ? (
        <ul className="panel items">
          {(filtered as Service[]).map((s) => {
            const who = w.assignments.filter((a) => a.service_id === s.id).map((a) => w.staff.find((x) => x.id === a.staff_id)?.name).filter(Boolean);
            return (
              <li key={s.id} className={s.active ? '' : 'off'}>
                <ServiceImage service={s} />
                <button className="item-main" onClick={() => onEdit(s)}>
                  <strong>{s.name}</strong>
                  <small>{s.description || (who.length ? who.join(', ') : de ? 'Macht jeder im Team' : 'Anyone on the team')}</small>
                </button>
                {!s.active && <span className="badge">{t.archive}</span>}
                <span className="item-num">
                  {s.duration_minutes} {t.minutes}
                </span>
                <strong className="item-num">{money(s.price_cents, w.business.currency, locale)}</strong>
                <span className="item-actions">
                  <Button size="sm" variant="ghost" onClick={() => setAssign(s)}>
                    {t.assign}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => onEdit(s)} aria-label={`${t.edit}: ${s.name}`} title={t.edit}>
                    <Pencil size={16} />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => remove(s.id)} aria-label={`${t.delete}: ${s.name}`} title={t.delete}>
                    <Trash2 size={16} />
                  </Button>
                </span>
              </li>
            );
          })}
        </ul>
      ) : kind === 'staff' ? (
        <ul className="panel items">
          {(filtered as Staff[]).map((s) => {
            const days = [...new Set(w.availability.filter((a) => a.staff_id === s.id).map((a) => a.weekday))].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
            return (
              <li key={s.id} className={s.active ? '' : 'off'}>
                <span className="avatar">{s.name.slice(0, 2).toUpperCase()}</span>
                <button className="item-main" onClick={() => onEdit(s)}>
                  <strong>{s.name}</strong>
                  <small>
                    {days.length ? days.map((d) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2026, 10, 1 + d))).join(', ') : de ? 'Noch keine Arbeitszeiten' : 'No working hours yet'}
                    {s.user_id ? (de ? '. Hat einen eigenen Zugang' : '. Has their own login') : ''}
                  </small>
                </button>
                {!s.active && <span className="badge">{t.archive}</span>}
                <span className="item-actions">
                  {!s.user_id && s.active && w.role === 'owner' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setInviteStaff(s.id);
                        setInvite(true);
                      }}
                    >
                      {t.invitation}
                    </Button>
                  )}
                  {!s.user_id && s.active && ['owner', 'admin'].includes(w.role) && (
                    <Button variant="ghost" size="sm" onClick={() => setAccount({ staffId: s.id })}>
                      {de ? 'Zugang' : 'Login'}
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => onEdit(s)} aria-label={`${t.edit}: ${s.name}`} title={t.edit}>
                    <Pencil size={16} />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => remove(s.id)} aria-label={`${t.delete}: ${s.name}`} title={t.delete}>
                    <Trash2 size={16} />
                  </Button>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t.customer}</th>
                <th>{t.email}</th>
                <th>{t.phone}</th>
                <th>{t.appointments}</th>
                <th>{t.edit}</th>
              </tr>
            </thead>
            <tbody>
              {(filtered as Customer[]).map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="row">
                      <span className="avatar">{c.name.slice(0, 2).toUpperCase()}</span>
                      {c.name}
                      {c.booking_blocked && <span className="badge badge-red">{locale === 'de' ? 'gesperrt' : 'blocked'}</span>}
                    </div>
                  </td>
                  <td>{c.email}</td>
                  <td>{c.phone || '—'}</td>
                  <td>
                    <Button variant="ghost" size="sm" onClick={() => setHistory(c)}>
                      {t.view}
                    </Button>
                  </td>
                  <td>
                    <div className="row">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(c)}
                        aria-label={t.edit}
                      >
                        <Pencil size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setReport({ customer_id: c.id, name: c.name })}
                        aria-label={locale === 'de' ? 'Kunde melden' : 'Report customer'}
                        title={locale === 'de' ? 'Kunde melden / sperren' : 'Report / block customer'}
                      >
                        <Flag size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(c.id)}
                        aria-label={t.delete}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {more && (
            <div className="panel-body">
              <Button variant="outline" onClick={loadMore} disabled={busy}>
                {busy ? t.loading : locale === 'de' ? 'Weitere laden' : 'Load more'}
              </Button>
            </div>
          )}
        </div>
      )}
      {kind === 'staff' && <TeamAccess refreshKey={invite || !!account} />}
      {account && <StaffAccountDialog open staffId={account.staffId} onClose={() => setAccount(null)} />}
      <ReportDialog target={report} onClose={() => setReport(null)} />
      {open && (
        <EntityForm
          kind={kind === 'services' ? 'service' : kind === 'staff' ? 'staff' : 'customer'}
          open
          onClose={() => {
            setOpen(false);
            if (kind === 'customers')
              api<{ data: Customer[]; count: number }>(
                `/api/businesses/${w.business.id}/customers?page=0&search=${encodeURIComponent(search)}`,
              )
                .then((r) => {
                  setCustomers(r.data);
                  setPage(0);
                  setMore(r.count > 100);
                })
                .catch(() => {});
          }}
          initial={edit}
        />
      )}
      {invite && (
        <EntityForm
          kind="invite"
          open
          inviteStaffId={inviteStaff}
          onClose={() => setInvite(false)}
        />
      )}
      <Dialog open={!!assign} onOpenChange={(v) => !v && setAssign(null)} title={t.assign}>
        {assign && (
          <div className="stack">
            <p className="notice">
              {locale === 'de'
                ? 'Optional: Ohne Zuteilung ist die Leistung trotzdem buchbar, dann übernimmt jeder freie Mitarbeiter. Hakst du jemanden an, bekommen nur die Angehakten Online-Buchungen. Termine kannst du jederzeit umverteilen.'
                : 'Optional: without assignment the service is still bookable by any free team member. Ticking people limits online bookings to them.'}
            </p>
            {w.staff
              .filter((s) => s.active)
              .map((s) => {
                const checked = w.assignments.some(
                  (a) => a.staff_id === s.id && a.service_id === assign.id,
                );
                return (
                  <label key={s.id} className="check-label">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={async (e) => {
                        try {
                          await api(`/api/businesses/${w.business.id}/assignments`, 'POST', {
                            service_id: assign.id,
                            staff_id: s.id,
                            assigned: e.target.checked,
                          });
                          router.refresh();
                        } catch (e) {
                          toast.error(friendlyError(e, locale));
                        }
                      }}
                    />
                    {s.name}
                  </label>
                );
              })}
            {!w.staff.some((s) => s.active) && <p>{t.noStaff}</p>}
          </div>
        )}
      </Dialog>
      <Dialog
        open={!!history}
        onOpenChange={(v) => !v && setHistory(null)}
        title={history?.name || t.customer}
      >
        {history && (
          <div className="stack">
            <p>{history.notes || t.internalNotes + ': —'}</p>
            {history.booking_blocked && (
              <div className="notice notice-warn">
                {locale === 'de' ? 'Dieser Kunde kann aktuell nicht online buchen.' : 'This customer cannot book online.'}{' '}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    try {
                      await api(`/api/businesses/${w.business.id}/customers`, 'POST', {
                        id: history.id,
                        name: history.name,
                        email: history.email || '',
                        phone: history.phone,
                        notes: history.notes,
                        booking_blocked: false,
                      });
                      setCustomers((list) => list.map((c) => (c.id === history.id ? { ...c, booking_blocked: false } : c)));
                      setHistory({ ...history, booking_blocked: false });
                      toast.success(t.saved);
                    } catch (e) {
                      toast.error(friendlyError(e, locale));
                    }
                  }}
                >
                  {locale === 'de' ? 'Entsperren' : 'Unblock'}
                </Button>
              </div>
            )}
            <div className="row wrap">
              <Button variant="outline" size="sm" asChild>
                <a href={`/api/businesses/${w.business.id}/customer-export?item=${history.id}`}>
                  <Download size={13} />
                  {t.privacyExport}
                </a>
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={async () => {
                  if (
                    !confirm(
                      locale === 'de'
                        ? 'Persönliche Daten dieses Kunden und seiner Termine unwiderruflich anonymisieren? Geplante E-Mails werden unterdrückt und Verwaltungslinks ungültig.'
                        : 'Permanently anonymize personal information for this customer and their appointments? Scheduled email will be suppressed and private links revoked.',
                    )
                  )
                    return;
                  try {
                    await api(`/api/businesses/${w.business.id}/anonymize-customer`, 'POST', {
                      id: history.id,
                      confirm: true,
                    });
                    setCustomers((list) =>
                      list.map((c) =>
                        c.id === history.id
                          ? {
                              ...c,
                              name: 'Deleted customer',
                              email: `deleted-${c.id}@example.invalid`,
                              phone: '',
                              notes: '',
                            }
                          : c,
                      ),
                    );
                    setHistory(null);
                    toast.success(t.saved);
                    router.refresh();
                  } catch (e) {
                    toast.error(friendlyError(e, locale));
                  }
                }}
              >
                {locale === 'de' ? 'Daten anonymisieren' : 'Anonymize data'}
              </Button>
            </div>
            <small>
              {locale === 'de'
                ? 'Termine im geladenen Zeitraum'
                : 'Appointments in the loaded period'}
            </small>
            {w.bookings
              .filter((b) => b.customer_id === history.id)
              .map((b) => (
                <div key={b.id} className="notice">
                  <strong>{b.service_name}</strong>
                  <p>
                    {dateLabel(b.starts_at, w.business.timezone, locale)}, {t[b.status]}
                  </p>
                </div>
              ))}
            {!w.bookings.some((b) => b.customer_id === history.id) && <p>{t.noAppointmentsSub}</p>}
          </div>
        )}
      </Dialog>
    </>
  );
}
