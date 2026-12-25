'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { lanes, toTime } from '@/lib/planning';
import type { Booking } from '@/lib/types';

export type GridEvent = { booking: Booking; from: number; to: number; color: string; staff?: string };
export type GridColumn = {
  key: string;
  date: string;
  staffId?: string | null;
  title: string;
  sub?: string;
  today?: boolean;
  open: [number, number][];
  blocks: { from: number; to: number; reason: string }[];
  events: GridEvent[];
};
const SCALE = 1.15; // pixels per minute
/** Hours down, days or people across. Click a free spot to book it, drag an appointment to move it. */
export function HourGrid({
  columns,
  hours: [first, last],
  step,
  now,
  labels,
  onPick,
  onOpen,
  onMove,
  onHead,
}: {
  columns: GridColumn[];
  hours: [number, number];
  step: number;
  now: number | null;
  labels: { free: string; grid: string };
  onPick?: (column: GridColumn, minute: number) => void;
  onOpen: (booking: Booking) => void;
  onMove?: (booking: Booking, column: GridColumn, minute: number) => void;
  onHead?: (column: GridColumn) => void;
}) {
  const body = useRef<HTMLDivElement>(null),
    scroller = useRef<HTMLDivElement>(null),
    moved = useRef(false);
  const [hover, setHover] = useState<{ key: string; minute: number } | null>(null);
  const [drag, setDrag] = useState<{ event: GridEvent; key: string; minute: number } | null>(null);
  const top = (m: number) => (m - first * 60) * SCALE;
  const height = (last - first) * 60 * SCALE;
  const at = (y: number, rect: DOMRect) => Math.max(first * 60, Math.min(last * 60 - step, first * 60 + Math.floor((y - rect.top) / SCALE / step) * step));
  // Open on the present, or on the start of the working day.
  const focus = now ?? Math.min(...columns.flatMap((c) => [...c.open.map((o) => o[0]), ...c.events.map((e) => e.from)]), 24 * 60);
  const mounted = useRef(false);
  useLayoutEffect(() => {
    if (mounted.current || !scroller.current || focus === 24 * 60) return;
    mounted.current = true;
    scroller.current.scrollTop = Math.max(0, top(focus) - 90);
    // Only once: afterwards the person decides what is in view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);
  const start = (e: React.PointerEvent, event: GridEvent, column: GridColumn) => {
    moved.current = false;
    if (!onMove || e.button !== 0 || e.pointerType === 'touch' || !['pending', 'confirmed'].includes(event.booking.status)) return;
    const from = { x: e.clientX, y: e.clientY };
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const grab = e.clientY - rect.top;
    let last: { column: GridColumn; minute: number } | null = null;
    const move = (ev: PointerEvent) => {
      if (!moved.current && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) < 5) return;
      moved.current = true;
      const cells = [...(body.current?.querySelectorAll<HTMLElement>('[data-col]') || [])];
      const cell = cells.find((c) => {
        const r = c.getBoundingClientRect();
        return ev.clientX >= r.left && ev.clientX < r.right;
      });
      const target = columns.find((c) => c.key === cell?.dataset.col) || column;
      const minute = at(ev.clientY - grab + (step * SCALE) / 2, (cell || cells[0]).getBoundingClientRect());
      last = { column: target, minute };
      setDrag({ event, key: target.key, minute });
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('keydown', esc);
      setDrag(null);
    };
    const end = () => {
      stop();
      if (last && (last.minute !== event.from || last.column.key !== column.key)) onMove(event.booking, last.column, last.minute);
    };
    const esc = (ev: KeyboardEvent) => ev.key === 'Escape' && stop();
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('keydown', esc);
  };
  useEffect(() => {
    document.documentElement.classList.toggle('dragging', !!drag);
    return () => document.documentElement.classList.remove('dragging');
  }, [drag]);
  return (
    <div className="hours" ref={scroller} role="group" aria-label={labels.grid} style={{ '--cols': columns.length } as React.CSSProperties}>
      <div className="hours-head">
        <span />
        {columns.map((c) =>
          onHead ? (
            <button key={c.key} className={c.today ? 'today' : ''} onClick={() => onHead(c)}>
              <small>{c.sub}</small>
              {c.title}
            </button>
          ) : (
            <div key={c.key}>
              {c.title}
              {c.sub && <small>{c.sub}</small>}
            </div>
          ),
        )}
      </div>
      <div className="hours-body" ref={body} style={{ height }}>
        <div className="hours-axis" aria-hidden>
          {Array.from({ length: last - first }, (_, i) => (
            <span key={i} style={{ top: i * 60 * SCALE }}>
              {i > 0 && toTime((first + i) * 60)}
            </span>
          ))}
        </div>
        {columns.map((c) => (
          <div
            key={c.key}
            data-col={c.key}
            className="hours-col"
            style={{ '--hour': `${60 * SCALE}px` } as React.CSSProperties}
            onPointerMove={(e) => {
              if (!onPick || e.pointerType === 'touch' || drag) return;
              if ((e.target as HTMLElement).closest('.ev')) return setHover(null);
              setHover({ key: c.key, minute: at(e.clientY, e.currentTarget.getBoundingClientRect()) });
            }}
            onPointerLeave={() => setHover(null)}
            onClick={(e) => {
              if (!onPick || (e.target as HTMLElement).closest('.ev')) return;
              onPick(c, at(e.clientY, e.currentTarget.getBoundingClientRect()));
            }}
          >
            {c.open.map(([from, to], i) => (
              <div key={i} className="hours-open" style={{ top: top(from), height: (to - from) * SCALE }} />
            ))}
            <div className="hours-lines" />
            {c.blocks.map((b, i) => (
              <div key={i} className="hours-block" style={{ top: top(Math.max(b.from, first * 60)), height: (Math.min(b.to, last * 60) - Math.max(b.from, first * 60)) * SCALE }}>
                {b.reason}
              </div>
            ))}
            {hover?.key === c.key && !drag && (
              <div className="hours-ghost" style={{ top: top(hover.minute), height: Math.max(step, 30) * SCALE }}>
                {toTime(hover.minute)} {labels.free}
              </div>
            )}
            {lanes(c.events).map((e) => (
              <button
                key={e.booking.id}
                className={`ev ${e.booking.status} ${e.to - e.from < 35 ? 'short' : ''} ${drag?.event.booking.id === e.booking.id ? 'lifted' : ''} ${onMove && ['pending', 'confirmed'].includes(e.booking.status) ? 'movable' : ''}`}
                style={{ '--c': e.color, top: top(e.from), height: Math.max(22, (e.to - e.from) * SCALE - 2), left: `calc(${(e.lane / e.of) * 100}% + 2px)`, width: `calc(${100 / e.of}% - 4px)` } as React.CSSProperties}
                onPointerDown={(p) => start(p, e, c)}
                onClick={() => !moved.current && onOpen(e.booking)}
                aria-label={`${toTime(e.from)} ${e.booking.customer_name}, ${e.booking.service_name}`}
              >
                <strong>{e.booking.customer_name}</strong>
                <span>
                  {toTime(e.from)} {e.booking.service_name}
                  {e.staff ? `, ${e.staff}` : ''}
                </span>
              </button>
            ))}
            {drag?.key === c.key && (
              <div className="ev moving" style={{ '--c': drag.event.color, top: top(drag.minute), height: (drag.event.to - drag.event.from) * SCALE - 2, left: 2, right: 2 } as React.CSSProperties}>
                <strong>{drag.event.booking.customer_name}</strong>
                <span>{toTime(drag.minute)}</span>
              </div>
            )}
            {now !== null && (c.today || c.staffId !== undefined) && <div className="hours-now" style={{ top: top(now) }} />}
          </div>
        ))}
      </div>
    </div>
  );
}
