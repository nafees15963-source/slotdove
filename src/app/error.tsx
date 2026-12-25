'use client';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/components/providers';
export default function ErrorPage({ reset }: { reset: () => void }) {
  const { t, locale } = useI18n();
  return (
    <main className="error-page">
      <h1>{locale === 'de' ? 'Da ging etwas schief' : 'Something went wrong'}</h1>
      <p>{t.error}</p>
      <Button onClick={reset}>{t.retry}</Button>
    </main>
  );
}
