import { MaintenanceBanner } from '@/components/maintenance-banner';
import '@fontsource-variable/hanken-grotesk';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import '@/styles/globals.css';
import '@/styles/legacy.css';
import '@/styles/ui.css';
import '@/styles/app.css';
import '@/styles/site.css';
import { Providers } from '@/components/providers';
import { getLocale, getMessages } from '@/lib/i18n/server';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  alternates: { languages: { en: '/en', de: '/de' } },
  title: { default: 'Slotdove, Online-Termine für kleine Betriebe', template: '%s | Slotdove' },
  description:
    'Buchungsseite, Kalender, Erinnerungen und Kundenliste für Salon, Praxis, Studio und Werkstatt.',
  robots: { index: true, follow: true },
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <MaintenanceBanner />
        <Providers nonce={(await headers()).get('x-nonce') || undefined} locale={locale} messages={await getMessages()}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
