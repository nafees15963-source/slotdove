import { notFound } from 'next/navigation';
import Link from 'next/link';
import { MarketingNav, MarketingFooter } from '@/components/marketing';
import { getLocale } from '@/lib/i18n/server';
import { industries as templates } from '@/lib/industries';
import { money } from '@/lib/utils';
const pages: Record<string, { template: string; de: [string, string]; en: [string, string] }> = {
  beauty: {
    template: 'hair',
    de: ['Termine für Friseure und Kosmetik', 'Jede Leistung hat ihre eigene Dauer und Zeit zum Aufräumen danach. Kunden wählen, zu wem sie möchten.'],
    en: ['Appointments for hair and beauty', 'Every service has its own length and time to clean up afterwards. Customers choose who they want to see.'],
  },
  consultants: {
    template: 'consulting',
    de: ['Termine für Beratung', 'Klienten buchen Erstgespräche und Sitzungen in deinen freien Zeiten. Die Historie steht beim Kunden.'],
    en: ['Appointments for consulting', 'Clients book first calls and sessions in your free times. The history sits with the customer.'],
  },
  coaches: {
    template: 'consulting',
    de: ['Termine für Coaching', 'Lege verschiedene Sitzungen an und bestimme, wie kurzfristig gebucht werden darf.'],
    en: ['Appointments for coaching', 'Create different sessions and decide how short-notice people may book.'],
  },
  fitness: {
    template: 'fitness',
    de: ['Termine für Personal Training', 'Einzeltermine mit eigenen Zeiten je Trainer und Puffer dazwischen. Gruppenkurse gehen noch nicht.'],
    en: ['Appointments for personal training', 'One-to-one sessions with separate hours per trainer and buffers in between. Group classes are not supported yet.'],
  },
  tutors: {
    template: 'tutoring',
    de: ['Termine für Nachhilfe', 'Schüler oder Eltern buchen Einzelstunden selbst. Zeit zur Vorbereitung bleibt frei.'],
    en: ['Appointments for tutoring', 'Students or parents book lessons themselves. Preparation time stays free.'],
  },
  freelancers: {
    template: 'photo',
    de: ['Termine für Selbstständige', 'Ein Link für Besprechungen und Aufträge. Du bestimmst, wann du erreichbar bist.'],
    en: ['Appointments for freelancers', 'One link for meetings and jobs. You decide when you are available.'],
  },
};
export default async function Page({ params }: { params: Promise<{ industry: string }> }) {
  const { industry } = await params;
  const page = Object.hasOwn(pages, industry) ? pages[industry] : null;
  if (!page) notFound();
  const locale = await getLocale(),
    de = locale === 'de',
    [title, text] = page[locale];
  const template = templates.find((t) => t.id === page.template);
  return (
    <>
      <MarketingNav />
      <main className="site solution">
        <section>
          <h1>{title}</h1>
          <p>{text}</p>
          <Link className="btn btn-primary btn-lg" href="/#warteliste">
            {de ? 'Kostenlos voranmelden' : 'Pre-register for free'}
          </Link>
        </section>
        {template && (
          <section>
            <h2>{de ? 'Damit startest du' : 'What you start with'}</h2>
            <p>{de ? `Vorlage „${template.de}“. Namen, Dauer und Preise änderst du mit einem Klick.` : `Template “${template.en}”. Change names, length and prices with a click.`}</p>
            <ul>
              {template.services.map((s) => (
                <li key={s.de}>
                  <strong>{s[locale]}</strong>
                  <span>
                    {s.minutes} {de ? 'Min.' : 'min'}
                  </span>
                  <b>{money(s.price, 'EUR', locale)}</b>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <MarketingFooter />
    </>
  );
}
