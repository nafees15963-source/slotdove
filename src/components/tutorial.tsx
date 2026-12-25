'use client';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { Info, X } from 'lucide-react';
import { useI18n } from './providers';
import { tutorials } from '@/lib/tutorials';

type Ctx = { start: (id: string) => void; active: string | null; page: string };
const TutorialContext = createContext<Ctx>({ start: () => {}, active: null, page: 'overview' });
export const useTutorial = () => useContext(TutorialContext);
/** Guides for every page. They only open when someone asks for them. */
export function TutorialProvider({ children, page }: { children: ReactNode; page: string }) {
  const [active, setActive] = useState<string | null>(null);
  const start = useCallback((id: string) => setActive(tutorials[id] ? id : 'overview'), []);
  const value = useMemo(() => ({ start, active, page }), [start, active, page]);
  return (
    <TutorialContext.Provider value={value}>
      {children}
      {active && <TutorialPlayer id={active} onClose={() => setActive(null)} />}
    </TutorialContext.Provider>
  );
}
function TutorialPlayer({ id, onClose }: { id: string; onClose: () => void }) {
  const { locale } = useI18n();
  const i = locale === 'de' ? 0 : 1;
  const tut = tutorials[id];
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const current = tut.steps[step];
  useLayoutEffect(() => {
    const el = current.target ? document.querySelector<HTMLElement>(`[data-tour="${current.target}"]`) : null;
    if (!el) {
      setRect(null);
      return;
    }
    // Jump (no smooth scroll) so the highlight never slides while measuring.
    el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setRect(el.getBoundingClientRect()));
    };
    update();
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', update);
    };
  }, [current]);
  useEffect(() => {
    // The page must not scroll underneath an open tutorial.
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev;
    };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setStep((s) => Math.min(s + 1, tut.steps.length - 1));
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(s - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, tut.steps.length]);
  const last = step === tut.steps.length - 1;
  // The card stays in one fixed place; only the spotlight moves to the highlighted element.
  const dock = rect && typeof window !== 'undefined' ? (rect.top + rect.height / 2 > window.innerHeight / 2 ? 'top' : 'bottom') : 'center';
  return (
    <div className="tour-layer" role="dialog" aria-modal="true" aria-label={tut.title[i]}>
      {rect ? (
        <div
          className="tour-spotlight"
          style={{ left: rect.left - 8, top: rect.top - 8, width: rect.width + 16, height: rect.height + 16 }}
        />
      ) : (
        <div className="tour-backdrop" onClick={onClose} />
      )}
      <div className={`tour-card dock-${dock}`}>
        <div className="spread">
          <small>
            {tut.title[i]}, {locale === 'de' ? `Schritt ${step + 1} von ${tut.steps.length}` : `step ${step + 1} of ${tut.steps.length}`}
          </small>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label={locale === 'de' ? 'Anleitung schließen' : 'Close guide'}>
            <X size={16} />
          </button>
        </div>
        <h3>{current.title[i]}</h3>
        <p>{current.text[i]}</p>
        <div className="tour-foot">
          {step > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={() => setStep(step - 1)}>
              {locale === 'de' ? 'Zurück' : 'Back'}
            </button>
          )}
          <button className="btn btn-primary btn-sm" autoFocus onClick={() => (last ? onClose() : setStep(step + 1))}>
            {last ? (locale === 'de' ? 'Fertig' : 'Done') : locale === 'de' ? 'Weiter' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
/** Little “i” next to a label that opens an explanation. */
export function InfoTip({ text, label }: { text: string; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="infotip" onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className="infotip-btn"
        aria-label={label || 'Info'}
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          setOpen(!open);
        }}
        onMouseEnter={() => setOpen(true)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        <Info size={15} />
      </button>
      {open && (
        <span className="infotip-pop" role="tooltip">
          <span>{text}</span>
        </span>
      )}
    </span>
  );
}
