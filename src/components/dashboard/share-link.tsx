'use client';
import { useEffect, useState } from 'react';
import { Copy, Download, Printer, Share2 } from 'lucide-react';
import { renderSVG } from 'uqr';
import { toast } from 'sonner';
import { useI18n } from '../providers';
import { useWorkspace } from './shell';
import { Button } from '../ui/button';

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** The booking link in every form a small shop needs: copy, share, QR file, printable notice. */
export function ShareLink() {
  const { business: b } = useWorkspace(),
    { t, locale } = useI18n();
  const de = locale === 'de';
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  const url = `${origin}/b/${b.slug}`;
  const qr = origin ? renderSVG(url, { border: 1, ecc: 'M' }) : '';
  function download() {
    const href = URL.createObjectURL(new Blob([qr], { type: 'image/svg+xml' }));
    const a = document.createElement('a');
    a.href = href;
    a.download = `buchen-${b.slug}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }
  function print() {
    // A hidden frame keeps the app open and needs no pop-up permission.
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
    document.body.append(frame);
    const doc = frame.contentDocument!;
    doc.body.innerHTML = `<main><h1>${de ? 'Termin online buchen' : 'Book online'}</h1><p>${de ? 'Mit der Handykamera scannen' : 'Scan with your phone camera'}</p><div>${qr}</div><h2>${escape(b.name)}</h2><p>${escape(url.replace(/^https?:\/\//, ''))}</p></main>`;
    const style = doc.createElement('style');
    style.textContent = '@page{size:A4;margin:22mm}body{margin:0;color:#000;font-family:"Hanken Grotesk",Helvetica,Arial,sans-serif}main{text-align:center}h1{font-size:44pt;line-height:1.05;letter-spacing:-.02em;margin:8mm 0 4mm}h2{font-size:24pt;margin:10mm 0 2mm}p{font-size:16pt;margin:0}div{width:110mm;margin:14mm auto 0}svg{width:100%;height:auto}';
    doc.head.append(style);
    frame.contentWindow!.addEventListener('afterprint', () => frame.remove());
    frame.contentWindow!.focus();
    frame.contentWindow!.print();
  }
  return (
    <section className="share" aria-labelledby="share">
      <div className="share-qr" dangerouslySetInnerHTML={{ __html: qr }} role="img" aria-label={de ? 'QR-Code zur Buchungsseite' : 'QR code for the booking page'} />
      <div>
        <h2 id="share">
          {de ? 'Dein Buchungslink' : 'Your booking link'} <span className={`badge ${b.published ? 'badge-green' : 'badge-amber'}`}>{b.published ? t.published : t.draft}</span>
        </h2>
        <p className="share-url">{url.replace(/^https?:\/\//, '')}</p>
        <div className="row wrap">
          <Button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(url);
              toast.success(t.copied);
            }}
          >
            <Copy size={16} />
            {t.copyLink}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              if (navigator.share) await navigator.share({ title: b.name, url }).catch(() => null);
              else {
                await navigator.clipboard.writeText(url);
                toast.success(t.copied);
              }
            }}
          >
            <Share2 size={16} />
            {de ? 'Teilen' : 'Share'}
          </Button>
          <Button type="button" variant="outline" onClick={print}>
            <Printer size={16} />
            {de ? 'Aushang drucken' : 'Print notice'}
          </Button>
          <Button type="button" variant="outline" onClick={download}>
            <Download size={16} />
            QR-Code
          </Button>
        </div>
        {!b.published && <p className="notice">{de ? 'Kunden können erst buchen, wenn du unten „Buchungsseite veröffentlichen“ einschaltest und speicherst.' : 'Customers can only book once you switch on “Publish booking page” below and save.'}</p>}
      </div>
    </section>
  );
}
