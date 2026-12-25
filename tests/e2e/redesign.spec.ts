import { test, expect } from '@playwright/test';
const catalog = {
  business: { id: 'b', name: 'Salon Test', slug: 'salon-test', description: '', timezone: 'Europe/Berlin', currency: 'EUR', locale: 'de', address: '', phone: '', email: 'a@example.com', brand_color: '#2f7d6b', is_demo: false, logo_path: null },
  services: [{ id: '1', name: 'Haarschnitt', description: '', duration_minutes: 45, price_cents: 3500, color: '#2f7d6b' }],
  staff: [{ id: 's1', name: 'Lena' }],
  assignments: [{ service_id: '1', staff_id: 's1' }],
};

test('landing demo books a typed sentence and refuses a taken time', async ({ page }) => {
  const violations: string[] = [];
  page.on('console', (m) => /Content Security Policy/i.test(m.text()) && violations.push(m.text()));
  await page.goto('/de');
  await expect(page.locator('h1')).toContainText('Ein Satz');
  await page.locator('#book-say').fill('Morgen 13 Uhr Beratung Tim');
  await page.getByRole('button', { name: 'Eintragen' }).click();
  await expect(page.locator('.book-day .fresh')).toContainText('Beratung');
  await expect(page.locator('.book-day .fresh')).toContainText('Tim');
  await page.locator('#book-say').fill('Morgen 9 Uhr Haarschnitt Eva');
  await page.getByRole('button', { name: 'Eintragen' }).click();
  await expect(page.locator('.book-say p')).toContainText('schon belegt');
  expect(violations).toEqual([]);
});

test('customer jumps from a full day to the next free time and books', async ({ page }) => {
  const day = (n: number) => new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Berlin' }).format(new Date(Date.now() + n * 864e5));
  const free = day(3);
  let sent: Record<string, unknown> | null = null;
  await page.route('**/api/public/**', (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/chat')) return route.fulfill({ json: { messages: [] } });
    if (route.request().method() === 'POST') {
      sent = route.request().postDataJSON();
      return route.fulfill({ json: { id: 'x', status: 'confirmed', starts_at: `${free}T10:00:00+01:00`, ends_at: `${free}T10:45:00+01:00`, service_name: 'Haarschnitt', management_url: 'https://example.com/manage', email_status: 'queued', booking_number: 'SD-TEST' } });
    }
    const date = url.searchParams.get('date');
    if (!date) return route.fulfill({ json: catalog });
    const slots = date === free ? [{ start: `${free}T10:00:00+01:00`, staff_id: 's1' }] : [];
    if (url.searchParams.get('next')) return route.fulfill({ json: { next: { date: free, start: slots[0]?.start || `${free}T10:00:00+01:00` } } });
    return route.fulfill({ json: { slots } });
  });
  await page.goto('/b/salon-test');
  await page.locator('.bk-service').first().click();
  await page.locator('.bk-day').first().click();
  await page.getByRole('button', { name: /Nächster freier Termin|Next free time/ }).click();
  await page.locator('.bk-slot, .slot').first().click();
  await page.locator('#bk-name').fill('Erika Beispiel');
  await page.locator('#bk-email').fill('erika@example.com');
  await page.locator('.check-label input').check();
  await page.getByRole('button', { name: /^(Weiter|Next|Continue)/ }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: /Verbindlich buchen|Confirm booking/ }).click();
  await expect(page.locator('.bk-success .stamp')).toBeVisible();
  expect(sent).toMatchObject({ staff_id: 's1', name: 'Erika Beispiel', website: '' });
});
