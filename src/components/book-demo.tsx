'use client';
import { useState } from 'react';
import { parseBookingText } from '@/lib/ai/parse';
import { toMinutes, toTime } from '@/lib/planning';

type Entry = { from: number; to: number; name: string; service: string; color: string; fresh?: boolean };
const START = 540,
  END = 1080,
  PX = 0.86;
/** An appointment book page that a typed sentence fills in. Uses the same parser as the app; nothing leaves the browser. */
export function BookDemo({ today, de }: { today: string; de: boolean }) {
  const services = [
    { id: 'a', name: de ? 'Haarschnitt' : 'Haircut', duration_minutes: 45, color: '#2f7d6b' },
    { id: 'b', name: de ? 'Färben' : 'Colouring', duration_minutes: 90, color: '#b4472f' },
    { id: 'c', name: de ? 'Beratung' : 'Consultation', duration_minutes: 30, color: '#5a6fb0' },
  ];
  const taken: Entry[] = [
    { from: 540, to: 630, name: 'Sara Klein', service: services[1].name, color: services[1].color },
    { from: 660, to: 705, name: 'Jonas Weber', service: services[0].name, color: services[0].color },
    { from: 930, to: 1020, name: 'Mia Lang', service: services[1].name, color: services[1].color },
  ];
  const first = de ? 'Morgen 14 Uhr Haarschnitt Anna' : 'Tomorrow 2pm haircut Anna';
  const read = (text: string): { date: string; entry?: Entry; note: string } => {
    const p = parseBookingText(text, { today, services: services as never, staff: [] });
    const date = p.date || page.date;
    if (!p.time) return { date, note: de ? 'Es fehlt noch eine Uhrzeit, zum Beispiel „15:30“.' : 'A time is missing, for example “3:30pm”.' };
    const s = services.find((x) => x.id === p.serviceId) || services[2];
    const from = toMinutes(p.time),
      to = from + s.duration_minutes;
    if (from < START || to > END) return { date, note: de ? 'Dann ist geschlossen. Offen ist von 9 bis 18 Uhr.' : 'We are closed then. Open from 9am to 6pm.' };
    if (taken.some((t) => from < t.to && t.from < to)) {
      let free = from;
      while (free + s.duration_minutes <= END && taken.some((t) => free < t.to && t.from < free + s.duration_minutes)) free += 15;
      return {
        date,
        note: free + s.duration_minutes <= END ? (de ? `Um ${p.time} ist schon belegt. Frei wäre ab ${toTime(free)} Uhr.` : `${p.time} is taken. ${toTime(free)} would be free.`) : de ? 'An diesem Tag ist nichts mehr frei.' : 'Nothing is free that day.',
      };
    }
    return { date, note: '', entry: { from, to, name: p.name || (de ? 'Neuer Kunde' : 'New customer'), service: s.name, color: s.color, fresh: true } };
  };
  const [page, setPage] = useState<{ date: string; entry?: Entry; note: string }>(() => {
    const d = new Date(today + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + 1);
    return { date: d.toISOString().slice(0, 10), note: '', entry: { from: 840, to: 885, name: 'Anna', service: services[0].name, color: services[0].color, fresh: true } };
  });
  const [text, setText] = useState(first);
  const [turn, setTurn] = useState(0);
  const run = (value: string) => {
    setPage(read(value));
    setTurn((n) => n + 1);
  };
  const more = de ? ['Freitag 10:30 Beratung Tim', 'Übermorgen 11 Uhr Färben Elif'] : ['Friday 10:30 consultation Tim', 'Day after tomorrow 11am colouring Elif'];
  const day = new Intl.DateTimeFormat(de ? 'de' : 'en', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(page.date + 'T12:00:00Z'));
  return (
    <div className="book">
      <form
        className="book-say"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) run(text);
        }}
      >
        <label htmlFor="book-say">{de ? 'Probier es aus: Termin als Satz' : 'Try it: an appointment as a sentence'}</label>
        <div>
          <input id="book-say" value={text} maxLength={120} autoComplete="off" onChange={(e) => setText(e.target.value)} onFocus={(e) => e.target.select()} />
          <button className="btn btn-primary">{de ? 'Eintragen' : 'Add'}</button>
        </div>
        <p role="status">
          {page.note || (
            <>
              {de ? 'Oder: ' : 'Or: '}
              {more.map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => {
                    setText(m);
                    run(m);
                  }}
                >
                  {m}
                </button>
              ))}
            </>
          )}
        </p>
      </form>
      <div className="book-page">
        <h2>{day}</h2>
        <div className="book-day" style={{ height: (END - START) * PX }}>
          {Array.from({ length: (END - START) / 60 }, (_, i) => (
            <span key={i} style={{ top: i * 60 * PX, height: 60 * PX }}>
              {9 + i}
            </span>
          ))}
          <ul>
            {[...taken, ...(page.entry ? [page.entry] : [])].map((e) => (
              <li key={e.fresh ? `new-${turn}` : e.from} className={e.fresh ? 'fresh' : ''} style={{ '--c': e.color, top: (e.from - START) * PX, height: (e.to - e.from) * PX - 2 } as React.CSSProperties}>
                <strong>{e.name}</strong> {e.service}
                {e.fresh && <span className="stamp">{de ? 'Gebucht' : 'Booked'}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
