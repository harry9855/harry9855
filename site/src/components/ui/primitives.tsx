import { Component, useEffect, useRef, useState, type ComponentPropsWithoutRef, type ErrorInfo, type ReactNode } from 'react';
import { STATUS_LABEL, type ImplStatus, type Status } from '../../data/types';
import { useFinePointer, useInView, useReducedMotion } from '../../hooks/motion';

/* ---------------------------------------------------------------- Magnetic */
type MagneticProps = ComponentPropsWithoutRef<'a'> & { variant?: 'primary' | 'ghost' | 'icon'; children: ReactNode };

const VARIANT: Record<NonNullable<MagneticProps['variant']>, string> = {
  primary: 'bg-gold text-ink font-semibold px-6 py-3.5 hover:bg-[#ffb52e] shadow-[0_10px_40px_-10px_rgb(245_158_11/.7)]',
  ghost: 'border border-cloud/25 text-cloud px-6 py-3.5 hover:border-cloud/70 hover:bg-cloud/5 backdrop-blur-sm',
  icon: 'border border-cloud/20 text-cloud size-12 justify-center hover:border-cyan hover:text-cyan backdrop-blur-sm',
};

/** Link that leans toward the cursor on desktop; a normal link everywhere else. */
export function Magnetic({ variant = 'ghost', className = '', children, ...rest }: MagneticProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !fine || reduce) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    };
    const leave = () => { el.style.transform = ''; };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [fine, reduce]);
  return (
    <a
      ref={ref}
      data-cursor="hover"
      className={`inline-flex items-center gap-2.5 rounded-full text-[15px] transition-[transform,background,border-color,color] duration-300 ease-out-expo ${VARIANT[variant]} ${className}`}
      {...rest}
    >
      {children}
    </a>
  );
}

/* ---------------------------------------------------------------- Chapter heading */
export function ChapterHeading({ n, title, jp, lead, accent = '#F59E0B', id }: { n: string; title: string; jp: string; lead?: string; accent?: string; id: string }) {
  return (
    <header className="relative mb-12 md:mb-16 grid grid-cols-[auto_1fr] items-end gap-x-5 md:gap-x-8">
      <span className="display text-[clamp(64px,11vw,150px)]" style={{ color: 'transparent', WebkitTextStroke: `1.5px ${accent}` }} aria-hidden>{n}</span>
      <div className="pb-2 md:pb-4">
        <p className="kicker mb-2" style={{ color: accent }}>Chapter {n}</p>
        <h2 id={`${id}-title`} className="display text-[clamp(44px,7vw,104px)] text-cloud outline-none">{title}</h2>
        {lead && <p className="mt-3 max-w-2xl text-steel text-[15px] md:text-[17px] leading-relaxed">{lead}</p>}
      </div>
      <span className="jp pointer-events-none absolute -top-6 right-0 hidden select-none text-[clamp(60px,9vw,140px)] font-black leading-none text-cloud/[.04] md:block" aria-hidden>{jp}</span>
    </header>
  );
}

/* ---------------------------------------------------------------- Status badges */
const STATUS_STYLE: Record<Status, string> = {
  done: 'border-cyan/60 text-cyan bg-cyan/10',
  learning: 'border-gold/60 text-gold bg-gold/10',
  planned: 'border-steel-2 text-steel border-dashed',
};
export function StatusBadge({ status }: { status: Status }) {
  return <span className={`kicker inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 !text-[10px] !tracking-[.18em] ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}

const IMPL: Record<ImplStatus, [string, string]> = {
  built: ['Built', 'border-cyan/60 text-cyan bg-cyan/10'],
  'in-progress': ['In progress', 'border-gold/60 text-gold bg-gold/10'],
  planned: ['Planned', 'border-steel-2 text-steel border-dashed'],
};
export function ImplBadge({ status }: { status: ImplStatus }) {
  const [label, cls] = IMPL[status];
  return <span className={`kicker inline-flex rounded-full border px-2.5 py-1 !text-[10px] !tracking-[.18em] ${cls}`}>{label}</span>;
}

export function Chip({ children, color = '#A1A1AA' }: { children: ReactNode; color?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] font-medium text-cloud/90" style={{ borderColor: color + '55', background: color + '12' }}>
      <i className="size-1.5 rounded-full" style={{ background: color }} />
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------- Reveal on scroll */
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'article' | 'section' }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const reduce = useReducedMotion();
  const shown = seen || reduce;
  return (
    <Tag
      ref={ref as never}
      className={`transition-[opacity,transform,filter] duration-[900ms] ease-out-expo ${shown ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-10 blur-[2px]'} ${className}`}
      style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }}
    >
      {children}
    </Tag>
  );
}

/* ---------------------------------------------------------------- Count-up number */
export function CountUp({ to, suffix = '', className = '' }: { to: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (reduce) { setV(to); return; }
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 1400);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, to, reduce]);
  return <span ref={ref} className={className} aria-label={`${to}${suffix}`}>{v}{suffix}</span>;
}

/* ---------------------------------------------------------------- Error boundary */
export class ErrorBoundary extends Component<{ children: ReactNode; label: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.warn(`[${this.props.label}]`, error.message, info.componentStack?.slice(0, 200)); }
  render() {
    if (this.state.failed) {
      return (
        <div role="status" className="panel mx-auto my-10 max-w-xl p-6 text-center text-steel">
          The {this.props.label} section could not load. The rest of the site still works.
        </div>
      );
    }
    return this.props.children;
  }
}
