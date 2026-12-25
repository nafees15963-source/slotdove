import Link from 'next/link';
import Image from 'next/image';
import { formatInTimeZone } from 'date-fns-tz';
import { Check, Minus } from 'lucide-react';
import { MarketingNav, MarketingFooter } from './marketing';
import { BookDemo } from './book-demo';
import { WaitlistForm } from './waitlist-form';
import { SupportCard } from './support-card';
import { getLocale } from '@/lib/i18n/server';
import { PLAN_DEFAULTS } from '@/lib/billing';
import { dateDe, publicSettings } from '@/lib/release';

function Shot({ name, alt, width, height }: { name: string; alt: string; width: number; height: number }) {
  return (
    <>
      <Image className="shot only-light" src={`/site/${name}-light.webp`} alt={alt} width={width} height={height} />
      <Image className="shot only-dark" src={`/site/${name}-dark.webp`} alt="" width={width} height={height} />
    </>
  );
}
export async function Landing() {
  const de = (await getLocale()) === 'de';
  const { release, support } = await publicSettings();
  const from = dateDe(release.free_from),
    until = dateDe(release.free_until),
    year = release.free_from.slice(0, 4),
    after = String(Number(release.free_until.slice(0, 4)) + 1);
  const helps = de
    ? [
        ['Lücken füllen', 'Zeigt freie Stunden zwischen zwei Terminen und welche Leistung hineinpasst.'],
        ['Stammkunden zurückholen', 'Merkt, wer länger als sonst nicht da war, und legt dir die Nachricht hin.'],
        ['Erinnern', 'Bestätigung und Erinnerung gehen per E-Mail raus, 24 oder 2 Stunden vorher.'],
        ['Verschieben', 'Termin mit der Maus auf eine andere Zeit oder Person ziehen. Mit Rückgängig.'],
        ['Aushang drucken', 'QR-Code für Schaufenster und Tresen, fertig als A4-Seite.'],
        ['Freie Tage', 'Feiertage deines Bundeslandes und Urlaub auf einmal sperren.'],
        ['Rückfragen klären', 'Kunden schreiben direkt am Termin, ohne deine Handynummer.'],
        ['Zahlen lesen', 'Umsatz, Auslastung und nicht erschienene Kunden in ganzen Sätzen.'],
      ]
    : [
        ['Fill gaps', 'Shows free hours between two appointments and which service fits.'],
        ['Win back regulars', 'Notices who has been away longer than usual and drafts the message.'],
        ['Remind', 'Confirmations and reminders go out by email, 24 or 2 hours before.'],
        ['Move', 'Drag an appointment to another time or person. With undo.'],
        ['Print a notice', 'A QR code for window and counter, ready as an A4 page.'],
        ['Days off', 'Block public holidays and vacation in one go.'],
        ['Answer questions', 'Customers write at the appointment, without your phone number.'],
        ['Read numbers', 'Revenue, utilisation and no-shows in full sentences.'],
      ];
  const steps = de
    ? [
        ['Branche wählen', 'Passende Leistungen mit Dauer und Preis stehen schon da. Du änderst, was nicht stimmt.'],
        ['Öffnungszeiten anklicken', 'Tage an oder aus, Pause dazu, auf die ganze Woche kopieren.'],
        ['Link weitergeben', 'Auf Instagram, der Website oder als Aushang. Buchungen landen im Kalender.'],
      ]
    : [
        ['Pick your industry', 'Matching services with length and price are already there. Change what is off.'],
        ['Click your opening hours', 'Days on or off, add a break, copy to the whole week.'],
        ['Pass on the link', 'On Instagram, your website or as a notice. Bookings land in your calendar.'],
      ];
  const can = de
    ? ['Online buchen, ändern und absagen', 'Mehrere Mitarbeiter mit eigenen Zeiten', 'Eigener Zugang fürs Team', 'Kundendaten exportieren und löschen', 'Deutsch und Englisch']
    : ['Book, change and cancel online', 'Several employees with their own hours', 'Logins for your team', 'Export and delete customer data', 'German and English'];
  const cannot = de
    ? ['Abgleich mit Google oder Outlook', 'SMS und WhatsApp', 'Online bezahlen', 'Gruppenkurse']
    : ['Sync with Google or Outlook', 'SMS and WhatsApp', 'Online payment', 'Group classes'];
  const plans = [
    { id: 'free' as const, text: de ? '1 Kalender, Buchungsseite, Erinnerungen, Chat' : '1 calendar, booking page, reminders, chat' },
    { id: 'pro' as const, text: de ? 'Bis 5 Personen, Assistent, Auswertungen' : 'Up to 5 people, assistant, analytics' },
    { id: 'business' as const, text: de ? 'Bis 50 Personen, mehrere Standorte, bevorzugter Support' : 'Up to 50 people, several locations, priority support' },
  ];
  const solutions = de
    ? [['beauty', 'Friseure und Kosmetik'], ['fitness', 'Personal Training'], ['tutors', 'Nachhilfe'], ['coaches', 'Coaching'], ['consultants', 'Beratung'], ['freelancers', 'Selbstständige']]
    : [['beauty', 'Hair and beauty'], ['fitness', 'Personal training'], ['tutors', 'Tutoring'], ['coaches', 'Coaching'], ['consultants', 'Consulting'], ['freelancers', 'Freelancers']];
  const faq = de
    ? [
        ['Brauche ich technische Kenntnisse?', 'Nein. Du wählst deine Branche, gibst einen Namen ein und klickst deine Öffnungszeiten an. Auf jeder Seite gibt es eine kurze Anleitung.'],
        ['Muss ich Mitarbeiter anlegen?', 'Nein. Du kannst sofort Termine eintragen und Mitarbeiter später zuordnen oder ganz allein arbeiten.'],
        ['Was passiert mit meinen Daten bei der KI?', 'Sätze wie „Morgen 14 Uhr Anna“ versteht Slotdove selbst, ohne fremden Anbieter. Der Assistent und Textvorschläge nutzen ein Sprachmodell von Groq in den USA. Dabei wird nur übermittelt, was für deine Frage nötig ist. Du musst sie nicht benutzen.'],
        ['Was kostet Slotdove?', `Vom ${from} bis ${until} nichts. Alle Funktionen sind kostenlos. Es gibt kein Abo, du gibst keine Zahlungsdaten an und nichts verlängert sich automatisch.`],
        ['Was passiert nach der Testphase?', `Das entscheiden wir danach, wie viele Betriebe Slotdove nutzen. Falls es ab ${after} weitergeht, sagen wir dir mindestens vier Wochen vorher Bescheid. Kosten entstehen nur, wenn du dann ausdrücklich einen neuen Vertrag abschließt. Sonst exportierst du deine Daten und wir löschen sie.`],
        ['Wer steckt hinter Slotdove?', '„Slotdove“ ist der Projektname eines privaten, nicht-kommerziellen Testprojekts und kein Unternehmen. Es wird kein Geld verlangt. Die Nutzung erfolgt ohne Gewähr. Details stehen in den Nutzungsbedingungen.'],
        ['Zahle ich Provision pro Buchung?', 'Nein.'],
        ['Wie bekomme ich Zugang?', 'Du meldest dich auf dieser Seite kostenlos vor. Wir prüfen jede Anmeldung persönlich und schicken dir dann deinen Link zur Registrierung.'],
        ['Wo liegen die Daten?', 'In einer Datenbank in Frankfurt. Kunden können ihre Daten exportieren oder anonymisieren lassen.'],
        ['Muss ich kündigen?', 'Nein. Du kannst dein Konto jederzeit selbst löschen.'],
      ]
    : [
        ['Do I need technical skills?', 'No. Pick your industry, enter a name and click your opening hours. Every page has a short guide.'],
        ['Do I have to add staff?', 'No. Add appointments right away and assign staff later, or work alone.'],
        ['What happens to my data with the AI?', 'Slotdove understands sentences like “Tomorrow 2pm Anna” on its own, without an outside vendor. The assistant and text suggestions use a language model by Groq in the USA. Only what your question needs is transmitted. You do not have to use them.'],
        ['What does Slotdove cost?', `Nothing from ${from} to ${until}. Every feature is free. No subscription, no payment details, nothing renews automatically.`],
        ['What happens after the test phase?', `We decide based on how many businesses use Slotdove. If it continues from ${after}, we tell you at least four weeks in advance. Costs only arise if you explicitly sign a new contract. Otherwise you export your data and we delete it.`],
        ['Who is behind Slotdove?', '“Slotdove” is the name of a private, non-commercial test project, not a company. No money is requested. Provided without warranty. Details are in the terms.'],
        ['Do I pay commission per booking?', 'No.'],
        ['How do I get access?', 'Pre-register on this page for free. We review every request personally and send you your sign-up link.'],
        ['Where is the data stored?', 'In a database in Frankfurt. Customers can have their data exported or anonymised.'],
        ['Do I need to cancel?', 'No. You can delete your account at any time.'],
      ];
  return (
    <>
      <MarketingNav />
      <main className="site">
        <section className="hero">
          <div>
            <h1>{de ? 'Ein Satz, und der Termin steht' : 'One sentence and it’s booked'}</h1>
            <p>{de ? `Terminkalender und Online-Buchung für kleine Betriebe. Kostenlos bis ${until}.` : `Calendar and online booking for small businesses. Free until ${until}.`}</p>
            <Link className="btn btn-primary btn-lg" href="#warteliste">
              {de ? 'Kostenlos voranmelden' : 'Pre-register for free'}
            </Link>
          </div>
          <BookDemo today={formatInTimeZone(new Date(), 'Europe/Berlin', 'yyyy-MM-dd')} de={de} />
        </section>
        <section id="features" className="tour">
          <div className="tour-text">
            <h2>{de ? 'Wer kommt wann zu wem' : 'Who comes when to whom'}</h2>
            <p>{de ? 'Jede Person im Team hat ihre Spalte. Klick auf eine freie Stelle, und der Termin ist drin.' : 'Everyone on the team has a column. Click a free spot and the appointment is in.'}</p>
          </div>
          <Shot name="day" width={1680} height={1050} alt={de ? 'Tagesansicht des Kalenders mit drei Mitarbeitern und Beispielterminen' : 'Day view of the calendar with three employees and sample appointments'} />
        </section>
        <section className="split">
          <Shot name="booking" width={780} height={1360} alt={de ? 'Buchungsseite auf dem Handy: Tag und Uhrzeit wählen' : 'Booking page on a phone: choosing day and time'} />
          <div>
            <h2>{de ? 'Kunden buchen selbst, auch um 23 Uhr' : 'Customers book themselves, even at 11pm'}</h2>
            <p>{de ? 'Leistung, Tag, Uhrzeit, Name. Ohne App und ohne Konto. Ist ein Tag voll, springt die Seite zum nächsten freien Termin.' : 'Service, day, time, name. No app, no account. If a day is full, the page jumps to the next free time.'}</p>
            <p>{de ? 'Doppelt vergeben geht nicht: Die Datenbank lehnt überschneidende Termine ab.' : 'Double booking is not possible: the database refuses overlapping appointments.'}</p>
          </div>
        </section>
        <section>
          <h2>{de ? 'Was dir Slotdove sonst noch abnimmt' : 'What else Slotdove takes off your hands'}</h2>
          <dl className="helps">
            {helps.map(([a, b]) => (
              <div key={a}>
                <dt>{a}</dt>
                <dd>{b}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section id="how">
          <h2>{de ? 'So richtest du es ein' : 'How you set it up'}</h2>
          <ol className="steps">
            {steps.map(([a, b]) => (
              <li key={a}>
                <h3>{a}</h3>
                <p>{b}</p>
              </li>
            ))}
          </ol>
        </section>
        <section id="solutions" className="honest">
          <div>
            <h2>{de ? 'Passt das zu deinem Betrieb?' : 'Is it right for your business?'}</h2>
            <p>{de ? 'Gemacht für Einzeltermine mit einer Person:' : 'Made for one-to-one appointments:'}</p>
            <p className="solution-links">
              {solutions.map(([k, label]) => (
                <Link className="link" key={k} href={`/solutions/${k}`}>
                  {label}
                </Link>
              ))}
            </p>
          </div>
          <div>
            <h3>{de ? 'Das geht' : 'Works today'}</h3>
            <ul>
              {can.map((x) => (
                <li key={x}>
                  <Check size={17} aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{de ? 'Das geht noch nicht' : 'Not yet'}</h3>
            <ul className="muted">
              {cannot.map((x) => (
                <li key={x}>
                  <Minus size={17} aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section id="pricing" className="offer">
          <div>
            <h2>{de ? `Kostet ${year} nichts` : `Costs nothing in ${year}`}</h2>
            <strong className="zero">0 €</strong>
            <p>{de ? `Alle Funktionen, vom ${from} bis ${until}. Kein Abo, keine Zahlungsdaten, nichts zu kündigen.` : `Every feature, from ${from} to ${until}. No subscription, no payment details, nothing to cancel.`}</p>
          </div>
          <div>
            <h3>{de ? `Was es ab ${after} kosten könnte` : `What it might cost from ${after}`}</h3>
            <p>
              {de
                ? 'Slotdove ist ein privates, nicht-kommerzielles Testprojekt. Diese Preise sind unverbindliche Beispiele. Sie würden nur mit einem neuen Vertrag und deiner ausdrücklichen Zustimmung gelten.'
                : 'Slotdove is a private, non-commercial test project. These prices are non-binding examples. They would require a new contract and your explicit consent.'}
            </p>
            <ul>
              {plans.map((p) => (
                <li key={p.id}>
                  <Link href={`/?plan=${p.id}#warteliste`}>
                    <strong>{PLAN_DEFAULTS[p.id].name}</strong>
                    <span>{p.text}</span>
                    <b>
                      {PLAN_DEFAULTS[p.id].monthlyPriceCents / 100} € <small>{de ? 'im Monat' : 'a month'}</small>
                    </b>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section id="warteliste" className="join">
          <div>
            <h2>{de ? 'Kostenlos voranmelden' : 'Pre-register for free'}</h2>
            <p>
              {de
                ? `Slotdove startet am ${from}. Wir prüfen jede Anmeldung persönlich und schicken dir danach deinen Link zur Registrierung.`
                : `Slotdove launches on ${from}. We review every request personally and then send you your sign-up link.`}
            </p>
            <p>{de ? 'Die Voranmeldung verpflichtet dich zu nichts. Was du dir wünschst, bauen wir zuerst.' : 'Pre-registering commits you to nothing. What you wish for, we build first.'}</p>
          </div>
          <WaitlistForm />
        </section>
        <section id="faq" className="faq">
          <h2>{de ? 'Häufige Fragen' : 'Common questions'}</h2>
          <div>
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        {support.enabled && (
          <section id="unterstuetzen">
            <SupportCard support={support} de={de} />
          </section>
        )}
      </main>
      <MarketingFooter />
    </>
  );
}
