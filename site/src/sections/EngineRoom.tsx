import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownToLine, Cog, Database, FlaskConical, Gauge, LineChart, Radio, Sparkles, Wallet } from 'lucide-react';
import { ARGUS_PIPELINE } from '../data/projects';
import { ChapterHeading, ImplBadge, Reveal } from '../components/ui/primitives';
import { useReducedMotion } from '../hooks/motion';

const ICONS = [Radio, ArrowDownToLine, Cog, Sparkles, FlaskConical, Gauge, LineChart, Wallet];
const COLORS = ['#39D5FF', '#39D5FF', '#8B5CF6', '#8B5CF6', '#F59E0B', '#F59E0B', '#F04438', '#F04438'];

/**
 * ARGUS pipeline explorer. Eight stages in reading order (a serpentine on desktop, a
 * vertical rail on mobile). Every node is a real button inside a tablist-style group:
 * click / Enter selects, ←/→ (or ↑/↓) move between stages. The detail panel shows input,
 * processing, output, technologies and implementation status for the selected stage.
 */
export function EngineRoom() {
  const [sel, setSel] = useState(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();
  const stage = ARGUS_PIPELINE[sel];
  const n = ARGUS_PIPELINE.length;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + d + n) % n;
    setSel(j);
    btns.current[j]?.focus();
  };

  return (
    <section id="engine" aria-labelledby="engine-title" className="chapter overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[.35] [background-image:linear-gradient(rgb(244_242_250/.04)_1px,transparent_1px),linear-gradient(90deg,rgb(244_242_250/.04)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="wrap">
        <ChapterHeading id="engine" n="05" title="The Engine Room" jp="機関室" accent="#F04438"
          lead="How ARGUS turns raw market data into a paper trade. Select any stage to see what goes in, what happens and what comes out." />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <Reveal>
            <div role="tablist" aria-label="ARGUS pipeline stages" aria-orientation="horizontal" className="panel relative grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 md:grid-cols-4 md:gap-4 md:p-7">
              {ARGUS_PIPELINE.map((s, i) => {
                const Icon = ICONS[i];
                const on = i === sel;
                // serpentine order on desktop: row 1 left→right, row 2 right→left
                const order = i < 4 ? i : 4 + (7 - i);
                return (
                  <button
                    key={s.id}
                    ref={(el) => { btns.current[i] = el; }}
                    role="tab"
                    id={`stage-${s.id}`}
                    aria-selected={on}
                    aria-controls="stage-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => setSel(i)}
                    onKeyDown={(e) => onKey(e, i)}
                    data-cursor="hover"
                    style={{ ['--c' as string]: COLORS[i], order }}
                    className={`group relative flex min-h-[124px] flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-300 ease-out-expo ${on ? 'border-[var(--c)] bg-[color-mix(in_srgb,var(--c)_14%,transparent)] shadow-[0_0_40px_-12px_var(--c)]' : 'border-line bg-ink/60 hover:border-[color-mix(in_srgb,var(--c)_60%,transparent)]'}`}
                  >
                    <span className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-steel">{String(i + 1).padStart(2, '0')}</span>
                      <Icon className="size-4.5" style={{ color: COLORS[i] }} aria-hidden />
                    </span>
                    <span>
                      <span className="jp block text-[12px]" style={{ color: COLORS[i] }}>{s.jp}</span>
                      <span className="block text-[15px] font-semibold leading-tight text-cloud">{s.title}</span>
                    </span>
                    {/* flow pulse toward the next stage */}
                    {on && !reduce && <span aria-hidden className="absolute -right-1 top-1/2 hidden size-2 -translate-y-1/2 rounded-full md:block" style={{ background: COLORS[i], animation: 'pulse-ring 1.4s ease-out infinite' }} />}
                  </button>
                );
              })}
              <p className="kicker col-span-full mt-1 flex items-center gap-2 !text-[10px] text-steel-2" style={{ order: 99 }}>
                <Database className="size-3" aria-hidden /> Flow: row one left to right, then row two right to left · use arrow keys
              </p>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div id="stage-panel" role="tabpanel" aria-labelledby={`stage-${stage.id}`} className="panel relative min-h-[420px] overflow-hidden p-7" style={{ borderTop: `3px solid ${COLORS[sel]}` }}>
              <AnimatePresence mode="wait">
                <motion.div key={stage.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: reduce ? 0 : 0.28 }}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="kicker !text-[10px]" style={{ color: COLORS[sel] }}>Stage {String(sel + 1).padStart(2, '0')} of {n}</p>
                      <h3 className="display mt-1 text-[46px] leading-none text-cloud">{stage.title}</h3>
                    </div>
                    <ImplBadge status={stage.status} />
                  </div>
                  <p className="mt-3 text-[15px] text-cloud/85">{stage.description}</p>
                  <dl className="mt-6 space-y-4 text-[14px]">
                    {([['Input', stage.input], ['Processing', stage.processing], ['Output', stage.output]] as const).map(([k, v]) => (
                      <div key={k} className="grid grid-cols-[92px_1fr] gap-3">
                        <dt className="kicker pt-0.5 !text-[10px] text-steel">{k}</dt>
                        <dd className="leading-relaxed text-cloud/85">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {stage.tech.map((t) => <span key={t} className="rounded-md border px-2.5 py-1 font-mono text-[12px] text-cloud/85" style={{ borderColor: COLORS[sel] + '55' }}>{t}</span>)}
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className="mt-8 flex gap-2">
                <button type="button" onClick={() => setSel((sel - 1 + n) % n)} className="rounded-full border border-cloud/15 px-4 py-2 text-[13px] hover:border-cloud/50" aria-label="Previous stage">← Prev</button>
                <button type="button" onClick={() => setSel((sel + 1) % n)} className="rounded-full border border-cloud/15 px-4 py-2 text-[13px] hover:border-cloud/50" aria-label="Next stage">Next →</button>
              </div>
            </div>
          </Reveal>
        </div>
        <p className="mt-5 text-[12.5px] text-steel">Status reflects the ARGUS README and my own evaluation. The application source is not public yet, so these stages are documented, not linked to code.</p>
      </div>
    </section>
  );
}
