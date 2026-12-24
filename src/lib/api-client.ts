'use client';
export async function api<T = Record<string, unknown>>(
  path: string,
  method = 'GET',
  body?: unknown,
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'REQUEST_FAILED');
  return data;
}
export function friendlyError(error: unknown, locale: string) {
  const code = error instanceof Error ? error.message : '';
  const de = locale === 'de';
  const errors: Record<string, [string, string]> = {
    CANCEL_BEFORE_DELETE: [
      'Cancel the appointment before permanently deleting it.',
      'Storniere den Termin, bevor du ihn endgültig löschst.',
    ],
    ACCOUNT_EXISTS: [
      'An account with this email already exists. Send an invitation instead.',
      'Mit dieser E-Mail gibt es bereits ein Konto. Bitte sende stattdessen eine Einladung.',
    ],
    BLOCKED: [
      'This action is not possible. Please contact support.',
      'Diese Aktion ist nicht möglich. Bitte wende dich an den Support.',
    ],
    BOOKING_NOT_ALLOWED: [
      'Online booking is not possible. Please contact the business directly.',
      'Eine Online-Buchung ist nicht möglich. Bitte wende dich direkt an den Betrieb.',
    ],
    BOOKING_PAUSED: [
      'Online booking is paused for maintenance. Please try again later.',
      'Online-Buchungen sind wegen Wartung kurz pausiert. Bitte versuche es später erneut.',
    ],
    INVITE_REQUIRED: [
      'Registration is by approval only. Please pre-register on the homepage – we will send you a personal link.',
      'Die Registrierung ist nur nach Freigabe möglich. Bitte melde dich auf der Startseite vor – du bekommst dann einen persönlichen Link.',
    ],
    INVITE_INVALID: [
      'This registration link is invalid or expired. Please contact us.',
      'Dieser Registrierungslink ist ungültig oder abgelaufen. Bitte melde dich bei uns.',
    ],
    INVITE_EMAIL_MISMATCH: [
      'Please use the email address you pre-registered with.',
      'Bitte nutze die E-Mail-Adresse, mit der du dich vorangemeldet hast.',
    ],
    SUPPORT_URL_INVALID: [
      'Please enter an https link from PayPal, Ko-fi, Buy Me a Coffee or Stripe.',
      'Bitte einen https-Link von PayPal (paypal.me), Ko-fi, Buy Me a Coffee oder Stripe eingeben.',
    ],
    WEAK_PASSWORD: [
      'This password is easy to guess. Avoid your name, your email address and simple sequences. Three or four random words work well.',
      'Dieses Passwort ist leicht zu erraten. Nimm nicht deinen Namen, deine E-Mail-Adresse oder einfache Zahlenreihen. Gut sind drei oder vier zufällige Wörter.',
    ],
    CURRENT_PASSWORD_REQUIRED: ['Please enter your current password.', 'Bitte gib dein aktuelles Passwort ein.'],
    CURRENT_PASSWORD_WRONG: ['The current password is incorrect.', 'Das aktuelle Passwort stimmt nicht.'],
    WRONG_PORTAL_ADMIN: [
      'This is an administrator account. Please sign in at /admin/login.',
      'Das ist ein Admin-Konto. Bitte melde dich über /admin/login an – das Geschäftskonto hat einen eigenen Login.',
    ],
    WRONG_PORTAL_BUSINESS: [
      'This is not an administrator account. Please use the normal login.',
      'Das ist kein Admin-Konto. Bitte nutze den normalen Login unter /login.',
    ],
    ADMIN_MUST_BE_SEPARATE: [
      'Admin accounts cannot own or join businesses. Use a separate business account.',
      'Admin-Konten dürfen keinen Betrieb besitzen oder einem Team angehören. Bitte ein eigenes Geschäftskonto nutzen.',
    ],
    ADMIN_USE_SUPPORT_MODE: [
      'Admins can only change a business in support mode.',
      'Admins können einen Betrieb nur im Supportmodus bearbeiten.',
    ],
    LAST_ADMIN: ['At least one admin account must remain.', 'Es muss mindestens ein Admin-Konto bestehen bleiben.'],
    TERMS_REQUIRED: [
      'Please sign the current terms first (reload the page).',
      'Bitte unterschreibe zuerst die aktuellen Nutzungsbedingungen (Seite neu laden).',
    ],
    LEGAL_REQUIRED: [
      'Please accept the terms and the data processing agreement.',
      'Bitte akzeptiere die AGB und den Auftragsverarbeitungsvertrag.',
    ],
    ADMIN_CANNOT_SELF_DELETE: [
      'Platform administrators cannot delete themselves here.',
      'Plattform-Administratoren können sich hier nicht selbst löschen.',
    ],
    SIGNUPS_PAUSED: [
      'New registrations are paused at the moment.',
      'Neue Registrierungen sind gerade pausiert.',
    ],
    MFA_REQUIRED: [
      'Please confirm with your authenticator app.',
      'Bitte bestätige mit deiner Authenticator-App.',
    ],
    FILE_TOO_LARGE: ['The file is too large (max. 2 MB).', 'Die Datei ist zu groß (max. 2 MB).'],
    INVALID_FILE: ['Please upload a PNG, JPG or WebP image.', 'Bitte lade ein PNG-, JPG- oder WebP-Bild hoch.'],
    STAFF_ALREADY_LINKED: [
      'This team profile is already connected to an account.',
      'Dieses Teamprofil ist bereits mit einem Konto verbunden.',
    ],
    VERIFY_EMAIL_FIRST: [
      'Please confirm your email address before continuing.',
      'Bitte bestätige zuerst deine E-Mail-Adresse.',
    ],

    SLOT_UNAVAILABLE: [
      'This time was just taken. Please choose another slot.',
      'Diese Zeit wurde gerade belegt. Bitte wähle eine andere.',
    ],
    BOOKING_NOT_CONFIGURED: [
      'Booking setup is not complete. Please contact the business.',
      'Die Buchungseinrichtung ist noch nicht vollständig. Bitte kontaktiere das Unternehmen.',
    ],
    REQUEST_FAILED: [
      'The request could not be completed. Check your connection and try again.',
      'Die Anfrage konnte nicht abgeschlossen werden. Prüfe deine Verbindung und versuche es erneut.',
    ],
    INVALID_INPUT: ['Please check the form fields.', 'Bitte prüfe deine Angaben.'],
    ALREADY_EXISTS: [
      'An entry with these details already exists.',
      'Ein Eintrag mit diesen Angaben existiert bereits.',
    ],
    OUTSIDE_WORKING_HOURS: [
      'This time is outside working hours or includes a break.',
      'Diese Zeit liegt außerhalb der Arbeitszeiten oder in einer Pause.',
    ],
    OUTSIDE_BOOKING_WINDOW: [
      'This time is outside the booking window.',
      'Diese Zeit liegt außerhalb des Buchungszeitraums.',
    ],
    INVALID_SLOT: [
      'Please choose a time that matches the booking interval.',
      'Bitte wähle eine Uhrzeit im eingestellten Terminraster.',
    ],
    COMPLETE_SETUP_FIRST: [
      'Add an active service, assign a team member and set their hours before publishing.',
      'Lege eine aktive Leistung an, ordne ein Teammitglied zu und hinterlege Arbeitszeiten.',
    ],
    RECORD_IN_USE: [
      'This record is linked to appointments. Remove those appointments first, or deactivate the record in Edit.',
      'Dieser Eintrag ist mit Terminen verknüpft. Lösche zuerst diese Termine oder deaktiviere den Eintrag unter Bearbeiten.',
    ],
    FORBIDDEN: [
      'You do not have permission for this action.',
      'Dir fehlt die Berechtigung für diese Aktion.',
    ],
    RATE_LIMITED: [
      'Too many requests. Please try again in a few minutes.',
      'Zu viele Anfragen. Bitte versuche es in einigen Minuten erneut.',
    ],
    CHANGE_DEADLINE_PASSED: [
      'The deadline for online changes has passed. Please contact the business.',
      'Die Frist für Online-Änderungen ist abgelaufen. Bitte kontaktiere das Unternehmen.',
    ],
    LINK_EXPIRED: [
      'This private link is invalid or expired.',
      'Dieser private Link ist ungültig oder abgelaufen.',
    ],
    EXISTING_BOOKING_CONFLICT: [
      'This block overlaps an existing booking. Move or cancel it first.',
      'Diese Blockzeit überschneidet sich mit einem Termin. Verschiebe oder storniere ihn zuerst.',
    ],
    INVALID_TRANSITION: [
      'This appointment status can no longer be changed.',
      'Dieser Terminstatus kann nicht mehr geändert werden.',
    ],
    APPOINTMENT_NOT_STARTED: [
      'Wait until the appointment has started.',
      'Warte, bis der Termin begonnen hat.',
    ],
    INVITATION_INVALID: [
      'This invitation is expired, used, or belongs to another email address.',
      'Diese Einladung ist abgelaufen, bereits verwendet oder für eine andere E-Mail-Adresse bestimmt.',
    ],
  };
  return (errors[code] || errors.REQUEST_FAILED)[de ? 1 : 0];
}
