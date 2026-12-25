/** Step-by-step guides for every screen. Used by the tutorial player and as the
 * knowledge base of the local assistant. `target` points to a data-tour attribute. */
export type TutorialStep = { title: [string, string]; text: [string, string]; target?: string };
export type Tutorial = { id: string; title: [string, string]; steps: TutorialStep[] };
const t = (de: string, en: string): [string, string] => [de, en];
export const tutorials: Record<string, Tutorial> = {
  overview: {
    id: 'overview',
    title: t('Deine Startseite', 'Your home screen'),
    steps: [
      { title: t('Willkommen bei Slotdove', 'Welcome to Slotdove'), text: t('Hier siehst du jeden Morgen auf einen Blick, was heute ansteht. Diese kurze Tour zeigt dir alles in unter einer Minute.', 'Every morning you see at a glance what is happening today. This short tour takes less than a minute.') },
      { target: 'new-booking-side', title: t('Neuer Termin in Sekunden', 'New appointment in seconds'), text: t('Klick auf „Neuer Termin“. Leistung, Tag, Uhrzeit und Name – fertig. Im Formular kannst du auch einfach einen Satz tippen wie „Morgen 14 Uhr Haarschnitt Anna“.', 'Click “New appointment”. Service, day, time and name – done. You can also just type a sentence like “tomorrow 2pm haircut Anna”.') },
      { target: 'today', title: t('Dein Tag als Zeitleiste', 'Your day as a timeline'), text: t('Alle heutigen Termine in Reihenfolge. Klick auf einen Termin, um ihn zu bestätigen, zu verschieben oder jemandem zuzuordnen.', 'All of today’s appointments in order. Click one to confirm, move or assign it.') },
      { target: 'insights', title: t('Was zu tun ist', 'What needs doing'), text: t('Rechts stehen offene Anfragen, Termine ohne Mitarbeiter und vergangene Termine, die du noch abhaken kannst.', 'On the right you find open requests, appointments without staff and past ones to tick off.') },
      { target: 'help', title: t('Hilfe ist immer da', 'Help is always here'), text: t('Oben rechts öffnest du auf jeder Seite die passende Anleitung. Das Suchfeld oben findet Kunden, Seiten und Antworten.', 'Open the guide for any page at the top right. The search field finds customers, pages and answers.') },
    ],
  },
  calendar: {
    id: 'calendar',
    title: t('Kalender', 'Calendar'),
    steps: [
      { title: t('Tag, Woche, Monat oder Liste', 'Day, week, month or list'), text: t('Oben wechselst du die Ansicht. Pfeile blättern, „Heute“ springt zurück.', 'Switch views at the top. Arrows page through time, “Today” jumps back.'), target: 'views' },
      { title: t('Neuer Termin', 'New appointment'), text: t('Klick auf eine freie Stelle im Kalender oder auf „Neuer Termin“. Du brauchst nur Leistung, Zeit und einen Namen – E-Mail und Mitarbeiter sind optional.', 'Click a free spot in the calendar or “New appointment”. You only need a service, a time and a name – email and staff are optional.'), target: 'new-booking' },
      { title: t('Verschieben und zuordnen', 'Move and assign'), text: t('Zieh einen Termin in der Tagesansicht auf eine andere Uhrzeit oder zu einer anderen Person. Termine ohne Mitarbeiter stehen in einer eigenen Spalte.', 'In the day view, drag an appointment to another time or person. Appointments without staff have their own column.') },
      { title: t('Filter', 'Filters'), text: t('Filtere nach Mitarbeiter, Leistung oder Status, um z. B. nur offene Anfragen zu sehen.', 'Filter by staff, service or status, e.g. to see only open requests.'), target: 'filters' },
    ],
  },
  appointments: {
    id: 'appointments',
    title: t('Terminliste', 'Appointment list'),
    steps: [
      { title: t('Alle Termine als Liste', 'All appointments as a list'), text: t('Praktisch zum Abarbeiten: Bestätigen, Absagen, als erledigt oder nicht erschienen markieren.', 'Handy for working through: confirm, cancel, mark done or no-show.') },
      { title: t('Status-Farben', 'Status colours'), text: t('Gelb = wartet auf Bestätigung, Grün = bestätigt/erledigt, Rot = storniert/nicht erschienen.', 'Yellow = waiting, green = confirmed/done, red = cancelled/no-show.') },
    ],
  },
  customers: {
    id: 'customers',
    title: t('Kunden', 'Customers'),
    steps: [
      { title: t('Deine Kundenkartei', 'Your customer file'), text: t('Jeder, der bucht, landet automatisch hier. Du kannst Kunden auch selbst anlegen – nur der Name ist Pflicht.', 'Everyone who books appears here automatically. You can add customers yourself – only the name is required.') },
      { title: t('Datenschutz eingebaut', 'Privacy built in'), text: t('Export als Datei oder Anonymisieren auf Wunsch eines Kunden (DSGVO) mit einem Klick.', 'Export a file or anonymise on request (GDPR) with one click.') },
    ],
  },
  services: {
    id: 'services',
    title: t('Leistungen', 'Services'),
    steps: [
      { title: t('Was bietest du an?', 'What do you offer?'), text: t('Eine Leistung hat Name, Dauer und Preis. Beispiel: „Haarschnitt, 45 Min, 35 €“.', 'A service has a name, duration and price. Example: “Haircut, 45 min, €35”.') },
      { title: t('Puffer = Luft zwischen Terminen', 'Buffers = breathing room'), text: t('Vorbereitung und Nachbereitung blockieren Zeit vor oder nach dem Termin, z. B. zum Aufräumen. Kunden sehen das nicht.', 'Preparation and follow-up block time before or after, e.g. for cleaning. Customers don’t see it.') },
      { title: t('Wer macht das?', 'Who does it?'), text: t('Haken bei den Teammitgliedern setzen. Nur so können Kunden die Leistung online buchen.', 'Tick the team members. Only then can customers book the service online.') },
    ],
  },
  staff: {
    id: 'staff',
    title: t('Team', 'Team'),
    steps: [
      { title: t('Teamprofile', 'Team profiles'), text: t('Ein Profil ist einfach ein Name im Kalender. Die Person braucht kein eigenes Konto.', 'A profile is simply a name in the calendar. The person does not need an account.') },
      { title: t('Optional: Zugang einladen', 'Optional: invite access'), text: t('Mit „Einladen“ bekommt die Person einen Login und sieht nur ihre eigenen Termine.', 'With “Invite” the person gets a login and only sees their own appointments.') },
    ],
  },
  availability: {
    id: 'availability',
    title: t('Arbeitszeiten & freie Tage', 'Hours & days off'),
    steps: [
      { title: t('Wochenplan zum Anklicken', 'Click-through week plan'), text: t('Schalte Tage ein oder aus und stelle Beginn und Ende ein. Pause? Einfach „+ Pause“.', 'Toggle days on or off and set start and end. A break? Just “+ break”.'), target: 'week-plan' },
      { title: t('Für alle Tage übernehmen', 'Copy to all days'), text: t('Stell Montag ein und klicke „Auf alle Werktage kopieren“. Fertig in 10 Sekunden.', 'Set Monday and click “Copy to all weekdays”. Done in 10 seconds.') },
      { title: t('Feiertage & Urlaub', 'Holidays & vacation'), text: t('„Feiertage eintragen“ blockt alle gesetzlichen Feiertage deines Bundeslandes. Urlaub trägst du unter „Abwesenheit“ ein.', '“Add public holidays” blocks all holidays of your state. Add vacation under “Time off”.'), target: 'holidays' },
    ],
  },
  booking: {
    id: 'booking',
    title: t('Buchungsseite', 'Booking page'),
    steps: [
      { title: t('Deine eigene Buchungsseite', 'Your own booking page'), text: t('Kunden wählen dort Leistung und freie Zeit. Teile den Link auf Instagram, Google oder WhatsApp.', 'Customers pick a service and free time. Share the link on Instagram, Google or WhatsApp.') },
      { title: t('Buchungsregeln', 'Booking rules'), text: t('Vorlauf = wie kurzfristig gebucht werden darf. Raster = in welchen Abständen Zeiten angeboten werden (z. B. alle 15 Min).', 'Notice = how short-notice bookings may be. Interval = the spacing of offered times (e.g. every 15 min).') },
      { title: t('Veröffentlichen', 'Publish'), text: t('Schalter „Veröffentlicht“ an – ab dann ist die Seite live.', 'Switch “Published” on – the page is live.') },
    ],
  },
  analytics: {
    id: 'analytics',
    title: t('Auswertungen', 'Analytics'),
    steps: [
      { title: t('Zahlen, die helfen', 'Numbers that help'), text: t('Termine, Umsatz, beliebte Leistungen und No-Shows für einen Zeitraum deiner Wahl.', 'Appointments, revenue, popular services and no-shows for any period.') },
      { title: t('KI-Einschätzung', 'AI assessment'), text: t('Die KI erklärt, was die Zahlen bedeuten, und schlägt nächste Schritte vor.', 'The AI explains what the numbers mean and suggests next steps.') },
    ],
  },
  notifications: {
    id: 'notifications',
    title: t('Benachrichtigungen', 'Notifications'),
    steps: [
      { title: t('Automatische E-Mails', 'Automatic emails'), text: t('Bestätigung, Absage, Verschiebung und Erinnerungen 24 h / 2 h vorher gehen automatisch raus.', 'Confirmation, cancellation, reschedule and reminders 24 h / 2 h before go out automatically.') },
    ],
  },
  integrations: {
    id: 'integrations',
    title: t('Integrationen', 'Integrations'),
    steps: [
      { title: t('Auf deiner Website', 'On your website'), text: t('Kopiere den fertigen Button-Code und füge ihn in deine Website ein.', 'Copy the button code and paste it into your website.') },
      { title: t('Kalenderdatei', 'Calendar file'), text: t('Jeder Termin lässt sich als .ics in Google, Apple oder Outlook übernehmen.', 'Every appointment can be added to Google, Apple or Outlook as .ics.') },
    ],
  },
  settings: {
    id: 'settings',
    title: t('Einstellungen', 'Settings'),
    steps: [
      { title: t('Dein Unternehmen', 'Your business'), text: t('Name, Kontakt, Adresse, Logo, Sprache und Zeitzone. Alles jederzeit änderbar.', 'Name, contact, address, logo, language and time zone. Change anytime.') },
      { title: t('Kategorie', 'Category'), text: t('Wähle deine Branche. Texte und Vorschläge passen sich an.', 'Choose your industry. Texts and suggestions adapt.') },
    ],
  },
  billing: {
    id: 'billing',
    title: t('Tarife', 'Plans'),
    steps: [
      { title: t('Gerade alles kostenlos', 'Everything is free right now'), text: t('Bis Ende 2027 kostet Slotdove nichts. Die Preise darunter sind unverbindliche Beispiele für die Zeit danach.', 'Slotdove costs nothing until the end of 2027. The prices below are non-binding examples for the time after.') },
    ],
  },
  chat: {
    id: 'chat',
    title: t('Nachrichten', 'Messages'),
    steps: [
      { title: t('Team und Kunden', 'Team and customers'), text: t('Links wählst du den Chat: Team-Chat für Absprachen und Kunden-Chats zu Terminen. Kunden schreiben dir über ihren privaten Terminlink.', 'Choose a chat on the left: team chat and customer chats per appointment. Customers write via their private appointment link.') },
      { title: t('Melden & Sicherheit', 'Report & safety'), text: t('Unangebrachte Nachrichten kannst du melden. Die KI markiert Beleidigungen und Betrugsversuche automatisch zur Prüfung.', 'Report inappropriate messages. The AI flags insults and scam attempts automatically for review.') },
    ],
  },
  support: {
    id: 'support',
    title: t('Hilfe & Support', 'Help & support'),
    steps: [
      { title: t('Anfrage mit Fallnummer', 'Requests with case numbers'), text: t('Klick auf „Neue Anfrage“, wähle das Thema und beschreibe kurz das Problem. Du bekommst sofort eine Fallnummer wie F-2026-00012.', 'Click “New request”, pick a topic and describe the problem. You instantly get a case number like F-2026-00012.') },
      { title: t('Sofort-Hilfe', 'Instant help'), text: t('Schon beim Tippen schlägt die KI passende Antworten vor – oft ist das Problem damit direkt gelöst.', 'While you type, the AI suggests matching answers – often solving it right away.') },
      { title: t('Antworten im Verlauf', 'Replies in the thread'), text: t('Das Slotdove-Team antwortet im Verlauf. „Antwort da“ zeigt, dass etwas Neues auf dich wartet.', 'The Slotdove team replies in the thread. “Answered” means something new is waiting for you.') },
    ],
  },
  admin: {
    id: 'admin',
    title: t('Plattformverwaltung', 'Platform admin'),
    steps: [
      { title: t('Alles im Blick', 'Everything at a glance'), text: t('Konten, Benutzer, Meldungen und Auffälligkeiten. Die KI sortiert verdächtige Aktivitäten nach Risiko.', 'Accounts, users, reports and anomalies. The AI ranks suspicious activity by risk.') },
      { title: t('Support-Panel & Fallnummern', 'Support panel & case numbers'), text: t('Alle Anfragen mit Fallnummer, Status und Priorität. Antworte, schreibe interne Notizen oder lass dir von der KI eine Antwort vorschlagen.', 'All requests with case number, status and priority. Reply, add internal notes or let the AI draft a reply.') },
      { title: t('Ansehen oder alles bearbeiten', 'View or edit everything'), text: t('Im Unternehmen siehst du Termine, Kunden, Chats und Aktivität sofort. „Alles bearbeiten“ öffnet das Konto 2 Stunden mit vollen Rechten – protokolliert.', 'In a business you see appointments, customers, chats and activity instantly. “Edit everything” opens the account for 2 hours with full rights – logged.') },
      { title: t('Beta-Funktionen verteilen', 'Roll out beta features'), text: t('Unter „Beta & Funktionen“ schaltest du neue Funktionen für einzelne Konten oder alle frei.', 'Under “Beta & features” enable new features for single accounts or everyone.') },
    ],
  },
};
/** Extra FAQ entries for the assistant's knowledge base. */
export const faq: { title: [string, string]; q: [string, string]; a: [string, string]; href?: string }[] = [
  { title: t('Termin eintragen', 'Add an appointment'), q: t('Wie lege ich einen Termin an? Termin erstellen neu buchen eintragen', 'How do I create an appointment? new booking'), a: t('Klicke auf „Neuer Termin“ oder tippe einen Satz wie „Morgen 10 Uhr Haarschnitt Anna“ in das Feld auf der Seite „Heute“.', 'Click “New appointment” or type a sentence like “tomorrow 10am haircut Anna” into the field on the “Today” page.'), href: '/dashboard/calendar' },
  { title: t('Arbeitszeiten ändern', 'Change working hours'), q: t('Wie ändere ich Arbeitszeiten Öffnungszeiten Wochenplan?', 'How do I change working hours opening hours?'), a: t('Unter „Arbeitszeiten“ im Wochenplan Tage anklicken, Zeiten setzen und speichern.', 'Under “Hours” toggle days in the week plan, set times and save.'), href: '/dashboard/availability' },
  { title: t('Freie Tage sperren', 'Block days off'), q: t('Feiertage Urlaub Abwesenheit sperren geschlossen', 'Holidays vacation block time closed'), a: t('Unter „Arbeitszeiten“ gibt es „Feiertage eintragen“ und „Abwesenheit“. Beides blockiert die Zeit für Online-Buchungen.', 'Under “Hours” use “Add public holidays” and “Time off”. Both block online bookings.'), href: '/dashboard/availability' },
  { title: t('Termin verschieben', 'Move an appointment'), q: t('Termin verschieben umbuchen absagen stornieren', 'Move reschedule cancel appointment'), a: t('Klicke den Termin an und wähle „Verschieben“ oder „Termin absagen“. Im Kalender kannst du ihn auch mit der Maus ziehen. Der Kunde wird automatisch benachrichtigt.', 'Click the appointment and choose “Reschedule” or “Cancel”. In the calendar you can also drag it. The customer is notified automatically.'), href: '/dashboard/appointments' },
  { title: t('Team ergänzen', 'Add to the team'), q: t('Mitarbeiter hinzufügen Team Kollegen', 'Add staff team colleague'), a: t('Unter „Team“ auf „Teammitglied hinzufügen“ klicken. Ein eigener Zugang ist nicht nötig. Über „Mitglied einladen“ bekommt die Person einen, wenn du willst.', 'Under “Team”, click “Add team member”. No account is needed. “Invite” gives them a login if you want.'), href: '/dashboard/staff' },
  { title: t('Buchungslink teilen', 'Share the booking link'), q: t('Buchungslink teilen Website Instagram online buchen veröffentlichen', 'Share booking link website publish'), a: t('Unter „Buchungsseite“ veröffentlichen und den Link kopieren. Dort kannst du auch einen Aushang mit QR-Code drucken und einen Knopf für deine Website kopieren.', 'Publish under “Booking page” and copy the link. There you can also print a notice with a QR code and copy a button for your website.'), href: '/dashboard/booking' },
  { title: t('Was Slotdove kostet', 'What Slotdove costs'), q: t('Preis Tarif Kosten Abo bezahlen', 'Price plan cost subscription'), a: t('Bis Ende 2027 ist Slotdove kostenlos, mit allen Funktionen. Es gibt kein Abo und nichts zu kündigen.', 'Slotdove is free with every feature until the end of 2027. No subscription, nothing to cancel.'), href: '/dashboard/billing' },
  { title: t('Sprache ändern', 'Change the language'), q: t('Sprache ändern Deutsch Englisch', 'Change language German English'), a: t('Oben rechts auf „DE/EN“ klicken. Die Sprache deiner Buchungsseite stellst du in den Einstellungen ein.', 'Click “DE/EN” at the top right. The booking page language is in Settings.'), href: '/dashboard/settings' },
  { title: t('Erinnerungen einstellen', 'Set reminders'), q: t('Erinnerung E-Mail Benachrichtigung SMS', 'Reminder email notification'), a: t('Erinnerungen 24 h und 2 h vorher stellst du in den Einstellungen ein. SMS gibt es noch nicht.', 'Set reminders 24 h and 2 h before in the settings. SMS is not available yet.'), href: '/dashboard/notifications' },
  { title: t('Kundendaten löschen', 'Delete customer data'), q: t('Kunde löschen Daten DSGVO anonymisieren export', 'Delete customer GDPR anonymise export'), a: t('Öffne den Kunden und wähle „Exportieren“ oder „Anonymisieren“.', 'Open the customer and choose “Export” or “Anonymise”.'), href: '/dashboard/customers' },
  { title: t('Puffer einstellen', 'Set buffers'), q: t('Puffer Pause zwischen Terminen', 'Buffer break between appointments'), a: t('Puffer stellst du pro Leistung ein: Minuten vorher und nachher werden automatisch freigehalten.', 'Buffers are set per service: minutes before and after are kept free automatically.'), href: '/dashboard/services' },
  { title: t('Support fragen', 'Ask support'), q: t('Support Hilfe Kontakt Problem Fehler', 'Support help contact problem bug'), a: t('Öffne „Hilfe & Support“ und starte eine neue Anfrage. Du bekommst eine Fallnummer, und das Slotdove-Team antwortet dort.', 'Open “Help & support” and start a new request. You get a case number and the Slotdove team replies there.'), href: '/dashboard/support' },
  { title: t('Nachricht melden', 'Report a message'), q: t('Chat melden Beleidigung Spam', 'Report chat insult spam'), a: t('Fahre über die Nachricht und klicke „Melden“. Unser Team prüft das.', 'Hover the message and click “Report”. Our team reviews it.'), href: '/dashboard/chat' },
];
