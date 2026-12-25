type Info = { title: string; intro: string; sections: [string, string][] };
export const infoContent: Record<'de' | 'en', Record<'about' | 'contact', Info>> = {
  de: {
    about: {
      title: 'Über Slotdove',
      intro: 'Slotdove ist ein Terminkalender mit Online-Buchung für Betriebe, die mit Einzelterminen arbeiten.',
      sections: [
        ['Wofür es da ist', 'Wer Haare schneidet, Nachhilfe gibt oder berät, soll nicht nebenbei am Telefon Termine verwalten. Kunden buchen selbst, und du siehst jeden Tag, wer kommt, wo Lücken sind und was noch zu klären ist.'],
        ['Wer dahintersteht', 'Slotdove ist ein privates, nicht-kommerzielles Testprojekt und kein Unternehmen. Es gibt kein Abo und keine Zahlungen. Einen Abgleich mit Google oder Outlook gibt es noch nicht.'],
      ],
    },
    contact: {
      title: 'Kontakt',
      intro: 'Je nachdem, worum es geht, bist du hier am schnellsten:',
      sections: [
        ['Du hast einen Termin gebucht', 'Verschieben und absagen kannst du über den Link in deiner Bestätigung. Bei Fragen wende dich an den Betrieb. Seine Kontaktdaten stehen auf der Buchungsseite.'],
        ['Du nutzt Slotdove in deinem Betrieb', 'Schreib uns nach der Anmeldung unter „Hilfe & Support“. Jede Anfrage bekommt eine Fallnummer.'],
        ['Etwas anderes', 'Unsere Kontaktdaten stehen im Impressum. Rechtswidrige Inhalte meldest du über „Inhalte melden“ am Seitenende.'],
      ],
    },
  },
  en: {
    about: {
      title: 'About Slotdove',
      intro: 'Slotdove is an appointment calendar with online booking for businesses that work one to one.',
      sections: [
        ['What it is for', 'If you cut hair, tutor or consult, you should not manage appointments on the phone in between. Customers book themselves, and every day you see who is coming, where the gaps are and what needs an answer.'],
        ['Who is behind it', 'Slotdove is a private, non-commercial test project, not a company. There is no subscription and no payment. Sync with Google or Outlook does not exist yet.'],
      ],
    },
    contact: {
      title: 'Contact',
      intro: 'Depending on what it is about, this is the quickest way:',
      sections: [
        ['You booked an appointment', 'You can move or cancel it with the link in your confirmation. For questions, contact the business. Its contact details are on the booking page.'],
        ['You use Slotdove in your business', 'Write to us under “Help & support” after signing in. Every request gets a case number.'],
        ['Something else', 'Our contact details are in the legal notice. Report unlawful content via “Report content” at the end of the page.'],
      ],
    },
  },
};
