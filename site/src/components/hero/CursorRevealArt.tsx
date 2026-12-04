import { useEffect, useRef, useState } from 'react';
import { useFinePointer, useOnScreen, useReducedMotion } from '../../hooks/motion';

export interface RevealPose {
  src: string;
  srcSm: string;
  alt: string;
  /** label shown while this pose is revealed */
  label: string;
}

interface Props {
  base: Omit<RevealPose, 'label'>;
  /** Poses mapped left → right across the artwork; the cursor's horizontal region picks one. */
  poses: RevealPose[];
  className?: string;
  /** reveal radius as a fraction of the artwork's shorter side */
  radius?: number;
  onPoseChange?: (index: number | null) => void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Cursor-reactive artwork.
 *
 * A base illustration with N alternate poses stacked above it. Each pose is masked by a
 * radial gradient whose centre follows a smoothed cursor and whose radius eases toward a
 * target: the pose for the region under the cursor grows, the others shrink. Because each
 * radius is interpolated every frame (never toggled), switching regions cross-dissolves
 * instead of flickering. Layers also drift at different depths for parallax.
 *
 * All per-frame values are written as CSS variables on DOM nodes, so React never
 * re-renders during the interaction. The loop sleeps when values settle or the hero
 * leaves the viewport.
 *
 * Touch devices: tap to move the reveal; otherwise a slow autopilot visits each pose.
 * Reduced motion: static base artwork with the centre pose shown beside the cursor-free layout.
 */
export function CursorRevealArt({ base, poses, className = '', radius = 0.42, onPoseChange }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const baseLayer = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const visible = useOnScreen(root);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => { onPoseChange?.(active); }, [active, onPoseChange]);

  useEffect(() => {
    const el = root.current;
    if (!el || reduce) return;

    const n = poses.length;
    // smoothed state
    const s = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45, inside: false, w: 1, h: 1 };
    const r = new Array<number>(n).fill(0);
    const tr = new Array<number>(n).fill(0);
    let raf = 0;
    let running = false;
    let lastActive: number | null = null;
    let autoT = 0;
    let lastInput = 0;

    const measure = () => { const b = el.getBoundingClientRect(); s.w = b.width; s.h = b.height; };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    const region = (x: number) => Math.min(n - 1, Math.max(0, Math.floor(x * n)));

    const frame = (t: number) => {
      // autopilot for touch devices / idle visitors: a slow figure-eight that visits each region
      if (!fine && t - lastInput > 4000) {
        autoT += 0.0045;
        s.tx = 0.5 + Math.sin(autoT) * 0.36;
        s.ty = 0.42 + Math.sin(autoT * 2) * 0.12;
        s.inside = true;
      }
      s.x = lerp(s.x, s.tx, 0.085);
      s.y = lerp(s.y, s.ty, 0.085);

      const reg = s.inside ? region(s.x) : -1;
      const maxR = Math.min(s.w, s.h) * radius * (fine ? 1 : 0.85);
      let settled = Math.abs(s.x - s.tx) < 0.0005 && Math.abs(s.y - s.ty) < 0.0005;
      for (let i = 0; i < n; i++) {
        tr[i] = i === reg ? maxR : 0;
        r[i] = lerp(r[i], tr[i], i === reg ? 0.07 : 0.11);
        if (Math.abs(r[i] - tr[i]) > 0.5) settled = false;
        const L = layers.current[i];
        if (L) {
          L.style.setProperty('--mx', `${s.x * 100}%`);
          L.style.setProperty('--my', `${s.y * 100}%`);
          L.style.setProperty('--r', `${r[i].toFixed(1)}px`);
          // deeper parallax for revealed poses (they sit "closer" to the viewer)
          L.style.transform = `translate3d(${(s.x - 0.5) * -26}px, ${(s.y - 0.5) * -18}px, 0) scale(1.06)`;
        }
      }
      if (baseLayer.current) baseLayer.current.style.transform = `translate3d(${(s.x - 0.5) * 12}px, ${(s.y - 0.5) * 8}px, 0) scale(1.04)`;
      if (glow.current) {
        glow.current.style.setProperty('--gx', `${s.x * 100}%`);
        glow.current.style.setProperty('--gy', `${s.y * 100}%`);
        glow.current.style.opacity = s.inside ? '1' : '0';
      }

      const now = reg >= 0 && r[reg] > maxR * 0.35 ? reg : null;
      if (now !== lastActive) { lastActive = now; setActive(now); }

      if (settled && fine) { running = false; return; }
      raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!running && visible) { running = true; raf = requestAnimationFrame(frame); } };

    const onMove = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      s.tx = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width));
      s.ty = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height));
      s.inside = true;
      lastInput = performance.now();
      wake();
    };
    const onLeave = () => { s.inside = false; wake(); };
    const host = el.closest('section') ?? el;
    host.addEventListener('pointermove', onMove as EventListener, { passive: true });
    host.addEventListener('pointerdown', onMove as EventListener, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    if (!fine) wake();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener('pointermove', onMove as EventListener);
      host.removeEventListener('pointerdown', onMove as EventListener);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, [poses.length, radius, fine, reduce, visible]);

  return (
    <div ref={root} className={`relative overflow-hidden ${className}`} aria-label="Interactive artwork: move the cursor over it to reveal different poses" role="img">
      <div ref={baseLayer} className="absolute inset-0 will-change-transform">
        <picture>
          <source media="(max-width: 767px)" srcSet={base.srcSm} />
          <img src={base.src} alt={base.alt} className="h-full w-full object-cover object-[50%_20%]" fetchPriority="high" decoding="async" />
        </picture>
      </div>

      {!reduce && poses.map((p, i) => (
        <div key={p.src} ref={(n) => { layers.current[i] = n; }} className="reveal-layer" aria-hidden>
          <picture>
            <source media="(max-width: 767px)" srcSet={p.srcSm} />
            <img src={p.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_25%]" />
          </picture>
        </div>
      ))}

      {/* cursor light: warms the area being revealed */}
      <div
        ref={glow}
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-700"
        style={{ background: 'radial-gradient(circle 280px at var(--gx,50%) var(--gy,50%), rgb(245 158 11 / .22), rgb(139 92 246 / .12) 45%, transparent 70%)' }}
      />

      <p className="sr-only" aria-live="polite">{active !== null ? `Revealed: ${poses[active].label}` : ''}</p>
    </div>
  );
}
