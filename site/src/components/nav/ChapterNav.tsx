import { useEffect, useRef, useState } from 'react';
import { Command, Menu, X } from 'lucide-react';
import { CHAPTERS } from '../../data/profile';
import { scrollToChapter, useActiveChapter } from '../../hooks/data';
import type { ChapterId } from '../../data/types';

const IDS = CHAPTERS.map((c) => c.id) as ChapterId[];

/**
 * Desktop: vertical chapter rail on the right (dots + labels on hover/focus, active chapter
 * expanded) and a top progress bar. Mobile: a compact top bar showing the current chapter,
 * with a full-screen chapter menu. Keyboard: [ and ] (or Alt+↑ / Alt+↓) step chapters.
 */
export function ChapterNav({ onOpenPalette }: { onOpenPalette: () => void }) {
  const active = useActiveChapter(IDS);
  const [menu, setMenu] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const idx = IDS.indexOf(active);
  const current = CHAPTERS[idx];

  // scroll progress without React re-renders
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.current?.style.setProperty('transform', `scaleX(${max > 0 ? scrollY / max : 0})`);
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  // keyboard chapter stepping
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target;
      if (t instanceof Element && t.closest('input, textarea, [role="dialog"]')) return;
      const next = e.key === ']' || (e.altKey && e.key === 'ArrowDown');
      const prev = e.key === '[' || (e.altKey && e.key === 'ArrowUp');
      if (!next && !prev) return;
      e.preventDefault();
      const i = Math.min(IDS.length - 1, Math.max(0, idx + (next ? 1 : -1)));
      scrollToChapter(IDS[i]);
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [idx]);

  useEffect(() => {
    if (!menu) return;
    const on = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    addEventListener('keydown', on);
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', on); document.body.style.overflow = ''; };
  }, [menu]);

  const go = (id: string) => { setMenu(false); scrollToChapter(id); };

  return (
    <>
      <a href="#captain" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>

      {/* top bar */}
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="h-[2px] w-full bg-cloud/5"><div ref={bar} className="h-full origin-left bg-gradient-to-r from-violet via-gold to-crimson" style={{ transform: 'scaleX(0)' }} /></div>
        <div className="flex items-center justify-between bg-gradient-to-b from-ink via-ink/80 to-transparent px-5 pb-6 pt-4 md:bg-none md:px-8 md:pb-4">
          <a href="#awakening" onClick={(e) => { e.preventDefault(); go('awakening'); }} className="font-mono text-[15px] font-bold tracking-[.2em] text-cloud" aria-label="Project HJ, back to top">
            HJ<span className="text-gold">//</span><span className="text-steel">PROJECT</span>
          </a>
          <div className="flex items-center gap-2">
            <span className="kicker hidden text-steel sm:inline md:hidden" aria-hidden>{current.n} · {current.short}</span>
            <button
              type="button"
              onClick={onOpenPalette}
              className="kicker hidden items-center gap-2 rounded-full border border-cloud/15 bg-ink/60 px-3.5 py-2 text-steel backdrop-blur hover:border-cloud/40 hover:text-cloud md:flex"
              aria-label="Open command palette (Control K)"
              data-cursor="hover"
            >
              <Command className="size-3.5" /> Ctrl K
            </button>
            <button type="button" onClick={() => setMenu(true)} className="flex size-11 items-center justify-center rounded-full border border-cloud/15 bg-ink/60 text-cloud backdrop-blur md:hidden" aria-label="Open chapter menu" aria-expanded={menu}>
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {/* desktop chapter rail */}
      <nav aria-label="Chapters" className="fixed right-6 top-1/2 z-50 hidden -translate-y-1/2 md:block">
        <ol className="flex flex-col items-end gap-3.5">
          {CHAPTERS.map((c, i) => {
            const on = c.id === active;
            return (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  onClick={(e) => { e.preventDefault(); go(c.id); }}
                  aria-current={on ? 'true' : undefined}
                  data-cursor="hover"
                  className="group flex items-center gap-3"
                >
                  <span className={`kicker whitespace-nowrap !text-[10px] transition-all duration-500 ease-out-expo ${on ? 'translate-x-0 text-gold opacity-100' : 'translate-x-2 text-steel opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'}`}>
                    {c.n} {c.title}
                  </span>
                  <span className={`relative block rounded-full transition-all duration-500 ease-out-expo ${on ? 'h-7 w-1.5 bg-gold' : i < idx ? 'size-1.5 bg-cloud/60' : 'size-1.5 bg-cloud/25 group-hover:bg-cloud'}`} />
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* mobile chapter menu */}
      {menu && (
        <div role="dialog" aria-modal="true" aria-label="Chapters" className="fixed inset-0 z-[70] overflow-y-auto bg-ink/97 px-6 pb-10 pt-6 backdrop-blur-xl md:hidden">
          <div className="mb-8 flex items-center justify-between">
            <span className="kicker text-gold">Chapters · 章</span>
            <button type="button" onClick={() => setMenu(false)} className="flex size-11 items-center justify-center rounded-full border border-cloud/20" aria-label="Close chapter menu" autoFocus>
              <X className="size-5" />
            </button>
          </div>
          <ol className="space-y-1">
            {CHAPTERS.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} onClick={(e) => { e.preventDefault(); go(c.id); }} aria-current={c.id === active ? 'true' : undefined}
                  className={`flex items-baseline gap-4 border-b border-cloud/10 py-4 ${c.id === active ? 'text-gold' : 'text-cloud'}`}>
                  <span className="font-mono text-[13px] text-steel">{c.n}</span>
                  <span className="display text-[40px]">{c.title}</span>
                  <span className="jp ml-auto text-[13px] text-steel">{c.jp}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
    </>
  );
}
