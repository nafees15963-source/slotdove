import Link from 'next/link';
import { Menu } from 'lucide-react';
import { Brand } from './brand';
import { Preferences } from './preferences';
import { getLocale, getMessages } from '@/lib/i18n/server';

export async function MarketingNav() {
  const de = (await getLocale()) === 'de',
    t = await getMessages();
  const links = [
    ['/#features', t.features],
    ['/#solutions', de ? 'Für wen' : 'Who it’s for'],
    ['/#pricing', t.pricing],
    ['/#faq', de ? 'Fragen' : 'Questions'],
  ];
  return (
    <header className="site-top">
      <nav aria-label={de ? 'Hauptnavigation' : 'Main navigation'}>
        <Brand />
        <div className="site-links">
          {links.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </div>
        <div className="site-actions">
          <Preferences />
          <Link className="site-login" href="/login">
            {t.login}
          </Link>
          <Link className="btn btn-primary" href="/#warteliste">
            {de ? 'Voranmelden' : 'Pre-register'}
          </Link>
        </div>
        <details className="mobile-site-menu">
          <summary aria-label={de ? 'Menü' : 'Menu'}>
            <Menu size={22} />
          </summary>
          <div>
            {links.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
            <Link href="/login">{t.login}</Link>
            <Link href="/#warteliste">{de ? 'Voranmelden' : 'Pre-register'}</Link>
          </div>
        </details>
      </nav>
    </header>
  );
}
export async function MarketingFooter() {
  const de = (await getLocale()) === 'de',
    t = await getMessages();
  return (
    <footer className="site-foot">
      <div>
        <div className="site-foot-main">
          <Brand />
          <p>
            {de
              ? '„Slotdove“ ist der Projektname eines privaten, nicht-kommerziellen Testprojekts. Die Nutzung ist kostenlos, es wird kein Geld verlangt. Bereitstellung ohne Gewähr.'
              : '“Slotdove” is the name of a private, non-commercial test project. Use is free of charge; no money is requested. Provided without warranty.'}
          </p>
        </div>
        <nav aria-label={de ? 'Weitere Seiten' : 'More pages'}>
          <Link href="/about">{t.about}</Link>
          <Link href="/contact">{t.contact}</Link>
          <Link href="/status">Status</Link>
          <Link href="/unterstuetzen">{de ? 'Unterstützen' : 'Support us'}</Link>
          <Link href="/melden">{de ? 'Inhalte melden' : 'Report content'}</Link>
        </nav>
        <nav aria-label={de ? 'Rechtliches' : 'Legal'}>
          <Link href="/impressum">{t.legal}</Link>
          <Link href="/datenschutz">{t.privacy}</Link>
          <Link href="/agb">{t.terms}</Link>
          <Link href="/avv">{de ? 'Auftragsverarbeitung' : 'Data processing'}</Link>
          <Link href="/admin/login">{de ? 'Plattformverwaltung' : 'Platform administration'}</Link>
        </nav>
      </div>
    </footer>
  );
}
