import { useEffect, useRef } from 'react';
import { useFinePointer, useReducedMotion } from '../../hooks/motion';

/**
 * Custom cursor: a precise dot, a lagging ring that grows over interactive elements, and a
 * short particle trail drawn on one canvas. Desktop + fine pointer only; disabled with
 * reduced motion. The native cursor stays available (we only hide it on the hero art where
 * the ring is the reveal lens), so nothing depends on the custom cursor.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!fine || reduce) return;
    const cv = canvas.current!, ctx = cv.getContext('2d')!;
    const dpr = Math.min(devicePixelRatio, 2);
    const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();

    const m = { x: -100, y: -100 }, r = { x: -100, y: -100 };
    let hover = false, raf = 0, idle = 0;
    type P = { x: number; y: number; vx: number; vy: number; life: number; c: string };
    const parts: P[] = [];
    const COLORS = ['#F59E0B', '#8B5CF6', '#39D5FF'];

    const move = (e: PointerEvent) => {
      const dx = e.clientX - m.x, dy = e.clientY - m.y;
      m.x = e.clientX; m.y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${m.x}px, ${m.y}px, 0)`;
      if (Math.hypot(dx, dy) > 6 && parts.length < 60) {
        parts.push({ x: m.x, y: m.y, vx: (Math.random() - .5) * .6 - dx * .02, vy: (Math.random() - .5) * .6 - dy * .02, life: 1, c: COLORS[(Math.random() * 3) | 0] });
      }
      const t = e.target as HTMLElement | null;
      hover = !!t?.closest('a, button, [role="button"], [data-cursor="hover"], input');
      idle = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const loop = () => {
      r.x += (m.x - r.x) * 0.18; r.y += (m.y - r.y) * 0.18;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${r.x}px, ${r.y}px, 0) scale(${hover ? 1.8 : 1})`;
        ring.current.style.borderColor = hover ? 'rgb(245 158 11 / .9)' : 'rgb(244 242 250 / .45)';
      }
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.life -= 0.035;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = p.life * 0.8;
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 * p.life + .4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      idle++;
      // sleep once the ring has caught up and the trail is gone
      if (parts.length === 0 && Math.abs(m.x - r.x) < .3 && Math.abs(m.y - r.y) < .3 && idle > 10) { raf = 0; return; }
      raf = requestAnimationFrame(loop);
    };
    const leave = () => { if (dot.current) dot.current.style.opacity = '0'; if (ring.current) ring.current.style.opacity = '0'; };
    const enter = () => { if (dot.current) dot.current.style.opacity = '1'; if (ring.current) ring.current.style.opacity = '1'; };

    addEventListener('pointermove', move, { passive: true });
    addEventListener('resize', size);
    document.documentElement.addEventListener('pointerleave', leave);
    document.documentElement.addEventListener('pointerenter', enter);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', move);
      removeEventListener('resize', size);
      document.documentElement.removeEventListener('pointerleave', leave);
      document.documentElement.removeEventListener('pointerenter', enter);
    };
  }, [fine, reduce]);

  if (!fine || reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <div ref={ring} className="absolute -left-5 -top-5 size-10 rounded-full border transition-[border-color] duration-300" style={{ transform: 'translate3d(-100px,-100px,0)', transitionProperty: 'border-color' }} />
      <div ref={dot} className="absolute -left-[3px] -top-[3px] size-1.5 rounded-full bg-gold" style={{ transform: 'translate3d(-100px,-100px,0)' }} />
    </div>
  );
}
