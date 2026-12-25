'use client';
import { useEffect, useState } from 'react';
import { CalendarPlus, Copy, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '../providers';
import { useWorkspace, useWorkspaceUI } from './shell';
import { api } from '@/lib/api-client';
import type { Recall } from '@/lib/planning';

type Due = Recall & { email: string; phone: string };
/** Regulars who are overdue by their own rhythm, with a ready-made message. Nothing is sent automatically. */
export function RecallList() {
  const w = useWorkspace(),
    ui = useWorkspaceUI(),
    { locale } = useI18n();
  const de = locale === 'de';
  const [list, setList] = useState<Due[]>([]);
  const [all, setAll] = useState(false);
  useEffect(() => {
    let alive = true;
    api<{ data: Due[] }>(`/api/businesses/${w.business.id}/recall`)
      .then((r) => alive && setList(r.data))
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, [w.business.id]);
  if (!list.length) return null;
  const message = (d: Due) => {
    const link = w.business.published ? ` ${location.origin}/b/${w.business.slug}` : '';
    const first = d.name.split(' ')[0];
    return w.business.locale === 'de'
      ? `Hallo ${first}, dein letzter Termin (${d.service}) ist schon eine Weile her. Hast du Lust auf einen neuen?${link ? ` Hier findest du freie Zeiten:${link}` : ''}\n${w.business.name}`
      : `Hi ${first}, it has been a while since your last appointment (${d.service}). Would you like a new one?${link ? ` Free times:${link}` : ''}\n${w.business.name}`;
  };
  return (
    <section className="recall" aria-labelledby="recall">
      <h2 id="recall">{list.length === 1 ? (de ? 'Ein Stammkunde ist überfällig' : 'One regular is overdue') : de ? `${list.length} Stammkunden sind überfällig` : `${list.length} regulars are overdue`}</h2>
      <p>{de ? 'Sie kommen sonst in festen Abständen und haben noch keinen neuen Termin.' : 'They usually come at regular intervals and have no next appointment.'}</p>
      <ul>
        {list.slice(0, all ? 30 : 3).map((d) => (
          <li key={d.customer_id}>
            <span className="grow">
              <strong>{d.name}</strong>
              <small>{de ? `${d.service}, sonst alle ${d.every_days} Tage, jetzt ${d.overdue_days} Tage drüber` : `${d.service}, usually every ${d.every_days} days, now ${d.overdue_days} days late`}</small>
            </span>
            <span className="row">
              <button
                className="btn btn-outline btn-sm"
                onClick={async () => {
                  await navigator.clipboard.writeText(message(d));
                  toast.success(de ? 'Nachricht kopiert' : 'Message copied');
                }}
              >
                <Copy size={15} />
                {de ? 'Nachricht' : 'Message'}
              </button>
              {d.email && (
                <a className="btn btn-outline btn-icon btn-sm" href={`mailto:${d.email}?subject=${encodeURIComponent(w.business.name)}&body=${encodeURIComponent(message(d))}`} aria-label={de ? `E-Mail an ${d.name}` : `Email ${d.name}`}>
                  <Mail size={15} />
                </a>
              )}
              <button className="btn btn-outline btn-icon btn-sm" onClick={() => ui.openBooking({ name: d.name, phone: d.phone || undefined, email: d.email || undefined, serviceId: d.service_id })} aria-label={de ? `Termin für ${d.name}` : `Appointment for ${d.name}`}>
                <CalendarPlus size={15} />
              </button>
            </span>
          </li>
        ))}
      </ul>
      {list.length > 3 && !all && (
        <button className="link" onClick={() => setAll(true)}>
          {de ? 'Alle anzeigen' : 'Show all'}
        </button>
      )}
      <small>{de ? 'Schreib nur Kunden an, die damit einverstanden sind. Slotdove verschickt hier nichts von selbst.' : 'Only contact customers who agreed to it. Slotdove sends nothing on its own here.'}</small>
    </section>
  );
}
