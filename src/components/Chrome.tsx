import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { IconClose, IconMountain } from './Icons';
import { TIERS, TIER_ORDER, type Band, type TierKey } from '../game/tiers';

export function Mark({ size = 16 }: { size?: number }) {
  return (
    <span className="topbar__mark" aria-hidden="true">
      <IconMountain size={size} style={{ color: 'rgba(255,255,255,0.92)' }} />
    </span>
  );
}

export function TierPill({ tier, size = 'md' }: { tier: TierKey; size?: 'md' | 'lg' }) {
  const meta = TIERS[tier];
  return (
    <span
      className={size === 'lg' ? 'tier tier--lg' : 'tier'}
      style={{ '--tier': meta.color } as CSSProperties}
    >
      <span className="tier__dot" />
      {meta.name}
    </span>
  );
}

export function MissPill({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span
      className={size === 'lg' ? 'tier tier--lg' : 'tier'}
      style={{ '--tier': 'var(--ink-3)' } as CSSProperties}
    >
      <span className="tier__dot" />
      Out of time
    </span>
  );
}

/** A band pill, so Canopy keeps its own name and colour instead of reusing Deep Cut. */
export function BandPill({ band, size = 'md' }: { band: Band; size?: 'md' | 'lg' }) {
  return (
    <span
      className={size === 'lg' ? 'tier tier--lg' : 'tier'}
      style={{ '--tier': band.color } as CSSProperties}
    >
      <span className="tier__dot" />
      {band.name}
    </span>
  );
}

export function TierTable() {
  return (
    <div className="scorecard">
      {TIER_ORDER.map((key) => {
        const tier = TIERS[key];
        return (
          <div className="tierrow" key={key}>
            <span className="tierrow__dot" style={{ background: tier.color }} />
            <div>
              <div className="tierrow__name">{tier.name}</div>
              <div className="tierrow__note">{tier.note}</div>
            </div>
            <div className="tierrow__pts">{tier.points}</div>
          </div>
        );
      })}
    </div>
  );
}

type SheetProps = {
  open: boolean;
  title: string;
  kicker?: string;
  onClose: () => void;
  children: ReactNode;
};

export function Sheet({ open, title, kicker, onClose, children }: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;

      const nodes = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const items = Array.from(nodes).filter(
        (node) => node.offsetParent !== null && node.tabIndex >= 0,
      );
      if (items.length === 0) return;

      const first = items[0] as HTMLElement;
      const last = items[items.length - 1] as HTMLElement;
      const active = document.activeElement;
      const atEdge = active === panelRef.current || !panelRef.current.contains(active);

      if (event.shiftKey && (active === first || atEdge)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || atEdge)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => {
      panelRef.current?.focus({ preventScroll: true });
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
    }, 40);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(timer);
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
      <button className="sheet__scrim" onClick={onClose} aria-label="Close" tabIndex={-1} />
      <div className="sheet__panel" ref={panelRef} tabIndex={-1}>
        <div className="sheet__grabber" />
        <div className="sheet__head">
          <div>
            {kicker ? (
              <div className="eyebrow" style={{ marginBottom: 6 }}>
                {kicker}
              </div>
            ) : null}
            <h2 className="title-sm">{title}</h2>
          </div>
          <button className="sheet__close" onClick={onClose} aria-label="Close">
            <IconClose size={15} />
          </button>
        </div>
        <div className="sheet__body" ref={bodyRef}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      {message}
    </div>
  );
}

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Numbers climb to their value the way a score should. */
export function useCountUp(value: number, duration = 780): number {
  const [display, setDisplay] = useState(0);
  const displayRef = useRef(0);

  useEffect(() => {
    if (reducedMotion()) {
      displayRef.current = value;
      setDisplay(value);
      return undefined;
    }

    const from = displayRef.current;
    if (from === value) return undefined;

    let frame = 0;
    const start = performance.now();
    const tick = (time: number) => {
      const progress = Math.min(1, (time - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (value - from) * eased;
      displayRef.current = next;
      setDisplay(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else displayRef.current = value;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return display;
}

/** A shared clock so screens can stay in step with the dive reset. */
export function useNow(intervalMs: number, active = true): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return undefined;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, active]);
  return now;
}
