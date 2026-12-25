import Link from 'next/link';
import { Brand } from '@/components/brand';
import { getLocale } from '@/lib/i18n/server';
export default async function NotFound() {
  const de = (await getLocale()) === 'de';
  return (
    <main className="error-page">
      <Brand />
      <h1>{de ? 'Diese Seite gibt es nicht' : 'This page does not exist'}</h1>
      <p>{de ? 'Vielleicht ist der Link veraltet oder vertippt.' : 'The link may be outdated or mistyped.'}</p>
      <Link href="/" className="btn btn-primary">
        {de ? 'Zur Startseite' : 'Back home'}
      </Link>
    </main>
  );
}
