import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { MarketingNav, MarketingFooter } from '@/components/marketing';
import { Landing } from '@/components/landing';
import { getLocale } from '@/lib/i18n/server';
import { infoContent } from '@/lib/i18n/info';
export default async function Page({ params }: { params: Promise<{ info: string }> }) {
  const { info } = await params;
  if (info === 'de' || info === 'en') return <Landing />;
  if (info === 'pricing') redirect('/#pricing');
  if (info === 'faq') redirect('/#faq');
  if (info === 'privacy') redirect('/datenschutz');
  if (info === 'terms') redirect('/agb');
  if (info === 'legal') redirect('/impressum');
  const locale = await getLocale();
  if (!['about', 'contact'].includes(info)) notFound();
  const c = infoContent[locale][info as keyof typeof infoContent.en];
  return (
    <>
      <MarketingNav />
      <main className="legal-content">
        <h1>{c.title}</h1>
        <p>{c.intro}</p>
        {c.sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p style={{ marginTop: 14 }}>{body}</p>
          </section>
        ))}
        <Link href="/#warteliste" className="btn btn-primary">
          {locale === 'de' ? 'Kostenlos voranmelden' : 'Pre-register for free'}
        </Link>
      </main>
      <MarketingFooter />
    </>
  );
}
