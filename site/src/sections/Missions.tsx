import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Expand, Lock, X } from 'lucide-react';
import { ARGUS, ARGUS_REPO, CHALLAN, OTHER_PROJECTS } from '../data/projects';
import { Chip, ChapterHeading, CountUp, ImplBadge, Magnetic, Reveal } from '../components/ui/primitives';
import { GithubIcon } from '../components/ui/BrandIcons';

const art = (f: string) => `${import.meta.env.BASE_URL}art/${f}`;

/* ------------------------------------------------------------- image expansion */
function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [onClose]);
  return (
    <motion.div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-[95] flex items-center justify-center bg-ink/90 p-4 backdrop-blur"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.img layoutId={src} src={src} alt={alt} className="max-h-[88vh] max-w-full rounded-2xl object-contain shadow-2xl" />
      <button type="button" autoFocus onClick={onClose} className="absolute right-5 top-5 flex size-11 items-center justify-center rounded-full border border-cloud/25 bg-ink" aria-label="Close image"><X className="size-5" /></button>
    </motion.div>
  );
}

function ExpandableArt({ src, alt, className = '', children }: { src: string; alt: string; className?: string; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`group relative block w-full overflow-hidden text-left ${className}`} aria-label={`Expand image: ${alt}`} data-cursor="hover">
        <motion.img layoutId={src} src={src} alt={alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105" />
        {children}
        <span className="kicker absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 !text-[10px] text-cloud opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100"><Expand className="size-3" /> Expand</span>
      </button>
      <AnimatePresence>{open && <Lightbox src={src} alt={alt} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------- ARGUS signal gauge (real thresholds) */
const BANDS = [
  { to: 0.38, label: 'STRONG SELL', c: '#F04438' },
  { to: 0.45, label: 'SELL', c: '#f97316' },
  { to: 0.55, label: 'NO TRADE', c: '#A1A1AA' },
  { to: 0.62, label: 'BUY', c: '#39D5FF' },
  { to: 1.0, label: 'STRONG BUY', c: '#34D399' },
];
function SignalGauge() {
  const [p, setP] = useState(0.58);
  const band = BANDS.find((b) => p <= b.to) ?? BANDS[BANDS.length - 1];
  let from = 0;
  return (
    <div className="panel p-6">
      <p className="kicker !text-[10px] text-cyan">Decision layer · try it</p>
      <h4 className="mt-1 text-[17px] font-semibold text-cloud">How a model probability becomes a signal</h4>
      <div className="relative mt-6 flex h-3 overflow-hidden rounded-full" aria-hidden>
        {BANDS.map((b) => { const w = (b.to - from) * 100; from = b.to; return <span key={b.label} style={{ width: `${w}%`, background: b.c, opacity: b === band ? 1 : 0.28 }} className="transition-opacity" />; })}
      </div>
      <label htmlFor="pbull" className="sr-only">Probability the price rises (p_bull)</label>
      <input id="pbull" type="range" min={0} max={1} step={0.01} value={p} onChange={(e) => setP(+e.target.value)} className="mt-3 w-full accent-[#F59E0B]" />
      <div className="mt-3 flex items-baseline justify-between">
        <span className="font-mono text-[14px] text-steel">p_bull = <span className="text-cloud">{p.toFixed(2)}</span></span>
        <span className="display text-[34px]" style={{ color: band.c }} aria-live="polite">{band.label}</span>
      </div>
      <p className="mt-2 text-[12.5px] text-steel">Thresholds from the ARGUS engine: ≥ 0.62 strong buy, ≥ 0.55 buy, 0.45–0.55 no trade, ≤ 0.45 sell, ≤ 0.38 strong sell.</p>
    </div>
  );
}

function EvalBars() {
  const rows = [
    { group: 'Directional accuracy (higher is better)', items: [{ l: 'Coin-flip reference', v: ARGUS.evaluation.baseline, c: '#52525b', s: '%' }, { l: 'ARGUS models', v: ARGUS.evaluation.accuracy, c: '#8B5CF6', s: '%' }] },
    { group: 'Mean absolute error · baseline = 100 (lower is better)', items: [{ l: 'Naive baseline', v: 100, c: '#52525b', s: '' }, { l: 'ARGUS models', v: 100 - ARGUS.evaluation.maeReduction, c: '#39D5FF', s: '' }] },
  ];
  return (
    <div className="panel p-6">
      <p className="kicker !text-[10px] text-violet-2">Evaluation · vs. reference</p>
      {rows.map((r) => (
        <div key={r.group} className="mt-5">
          <p className="text-[12.5px] text-steel">{r.group}</p>
          {r.items.map((it) => (
            <div key={it.l} className="mt-2.5 grid grid-cols-[120px_1fr_44px] items-center gap-3 text-[13px] md:grid-cols-[140px_1fr_48px]">
              <span className="text-cloud/80">{it.l}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-cloud/5"><Reveal className="h-full"><span className="block h-full rounded-full" style={{ width: `${it.v}%`, background: it.c }} /></Reveal></span>
              <span className="text-right font-mono text-cloud">{it.v}{it.s}</span>
            </div>
          ))}
        </div>
      ))}
      <details className="mt-5 text-[12.5px] text-steel">
        <summary className="cursor-pointer text-cloud/80 hover:text-gold">How this was measured</summary>
        <p className="mt-2 leading-relaxed">{ARGUS.evaluation.method}</p>
      </details>
    </div>
  );
}

/* ------------------------------------------------------------- Challan module map */
function ModuleMap() {
  const mods = CHALLAN.modules;
  const R = 130, cx = 170, cy = 165;
  return (
    <svg viewBox="0 0 340 330" className="h-auto w-full max-w-[420px]" role="img" aria-label={`Modular monolith: ${mods.map((m) => m.label).join(', ')}, communicating through domain events`}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#F04438" strokeOpacity=".25" strokeDasharray="3 6" style={{ animation: 'dash 3s linear infinite' }} />
      <circle cx={cx} cy={cy} r={46} fill="#F04438" fillOpacity=".08" stroke="#F04438" strokeOpacity=".6" />
      <text x={cx} y={cy - 4} textAnchor="middle" fill="#F4F2FA" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">EVENT</text>
      <text x={cx} y={cy + 11} textAnchor="middle" fill="#F4F2FA" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">BUS</text>
      {mods.map((m, i) => {
        const a = (i / mods.length) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        return (
          <g key={m.id}>
            <line x1={cx + Math.cos(a) * 46} y1={cy + Math.sin(a) * 46} x2={x} y2={y} stroke="#F04438" strokeOpacity=".35" />
            <rect x={x - 44} y={y - 15} width={88} height={30} rx={8} fill="#17121E" stroke="#F04438" strokeOpacity=".7" />
            <text x={x} y={y + 4} textAnchor="middle" fill="#F4F2FA" fontSize="10.5" fontFamily="Inter" fontWeight="600">{m.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------- section */
export function Missions() {
  return (
    <section id="missions" aria-labelledby="missions-title" className="chapter">
      <div className="wrap">
        <ChapterHeading id="missions" n="04" title="The Missions" jp="任務" accent="#39D5FF" lead="Engineering case studies. Each one says what is built, what is in progress and what is only planned." />

        {/* ===================== ARGUS ===================== */}
        <article id="argus" aria-labelledby="argus-name" className="scroll-mt-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-[22px] border border-line">
              <ExpandableArt src={art('argus-bg.webp')} alt="ARGUS key art: a cloaked figure in a dark trading environment" className="h-[52vh] min-h-[360px]">
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/10" />
                <div aria-hidden className="pointer-events-none absolute inset-0 opacity-30 [background:repeating-linear-gradient(0deg,transparent_0_3px,rgb(57_213_255/.08)_3px_4px)]" />
              </ExpandableArt>
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-end p-6 md:p-12">
                <p className="kicker text-cyan">Mission 01 · Flagship · AI / ML</p>
                <h3 id="argus-name" className="display mt-2 text-[clamp(84px,13vw,190px)] leading-[.8] text-cloud">ARGUS<span className="jp ml-4 align-top text-[.18em] text-cyan/70">{ARGUS.jp}</span></h3>
                <p className="mt-3 max-w-xl text-[clamp(16px,1.6vw,21px)] text-cloud/85">{ARGUS.tagline}</p>
              </div>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <Reveal>
              <h4 className="kicker !text-[11px] text-gold">Problem</h4>
              <p className="mt-3 text-[17px] leading-relaxed text-cloud/90">{ARGUS.problem}</p>
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-gold/30 bg-gold/[.06] p-4 text-[13.5px] text-cloud/85">
                <ImplBadge status="built" /> <span>{ARGUS.status}</span>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">{ARGUS.stack.map((s) => <Chip key={s} color="#39D5FF">{s}</Chip>)}</div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Magnetic variant="primary" href={ARGUS_REPO} target="_blank" rel="noopener"><GithubIcon className="size-4" /> View repository <ArrowUpRight className="size-4" /></Magnetic>
                <Magnetic variant="ghost" href="#engine">Explore the architecture</Magnetic>
              </div>
            </Reveal>
            <div className="grid gap-5">
              <Reveal delay={80}><EvalBars /></Reveal>
              <Reveal delay={140}>
                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
                  <div className="bg-ink-2 p-5"><CountUp to={ARGUS.evaluation.accuracy} suffix="%" className="display text-[52px] text-violet-2" /><p className="text-[12.5px] text-steel">directional accuracy</p></div>
                  <div className="bg-ink-2 p-5"><CountUp to={ARGUS.evaluation.maeReduction} suffix="%" className="display text-[52px] text-cyan" /><p className="text-[12.5px] text-steel">lower MAE than baseline</p></div>
                </div>
              </Reveal>
            </div>
          </div>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="ARGUS capabilities">
            {ARGUS.features.map((f, i) => (
              <Reveal as="li" key={f.title} delay={i * 60} className="panel p-6">
                <span className="font-mono text-[12px] text-cyan">{String(i + 1).padStart(2, '0')}</span>
                <h4 className="mt-2 text-[17px] font-semibold text-cloud">{f.title}</h4>
                <p className="mt-2 text-[14px] leading-relaxed text-steel">{f.text}</p>
              </Reveal>
            ))}
          </ul>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <Reveal><SignalGauge /></Reveal>
            <Reveal delay={80}>
              <div className="panel h-full p-6">
                <p className="kicker !text-[10px] text-steel">Next · planned</p>
                <ul className="mt-3 space-y-2.5">
                  {ARGUS.future.map((f) => <li key={f} className="flex items-start gap-3 text-[14px] text-cloud/85"><span className="mt-2 size-1.5 shrink-0 rounded-full border border-steel" />{f}</li>)}
                </ul>
              </div>
            </Reveal>
          </div>
        </article>

        {/* ===================== CHALLAN ===================== */}
        <article id="challan" aria-labelledby="challan-name" className="mt-28 scroll-mt-24">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <Reveal>
              <ExpandableArt src={art('challan-bg.webp')} alt="Challan Refund key art" className="aspect-[4/5] rounded-[22px] border border-line">
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
                <span className="display pointer-events-none absolute bottom-5 left-6 text-[64px] leading-none text-crimson/90">{CHALLAN.jp}</span>
              </ExpandableArt>
            </Reveal>
            <div>
              <Reveal>
                <p className="kicker text-crimson">Mission 02 · Backend · Spring Boot</p>
                <h3 id="challan-name" className="display mt-2 text-[clamp(56px,7vw,104px)] text-cloud">{CHALLAN.name}</h3>
                <p className="text-[18px] text-cloud/85">{CHALLAN.tagline}</p>
                <p className="mt-4 text-[15.5px] leading-relaxed text-steel">{CHALLAN.problem}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3 text-[13.5px] text-cloud/85">
                  <ImplBadge status="in-progress" /><span>{CHALLAN.status}</span>
                  <span className="flex items-center gap-1.5 text-steel"><Lock className="size-3.5" /> {CHALLAN.role}</span>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">{CHALLAN.stack.map((s) => <Chip key={s} color="#F04438">{s}</Chip>)}</div>
              </Reveal>
            </div>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            <Reveal className="panel flex flex-col items-center p-6">
              <p className="kicker self-start !text-[10px] text-crimson">Architecture · modular monolith</p>
              <ModuleMap />
              <p className="text-center text-[12.5px] text-steel">7 domain modules; cross-module calls go through transactional domain events, and architecture tests fail the build if a boundary is crossed.</p>
            </Reveal>
            <Reveal delay={80} className="panel p-6">
              <p className="kicker !text-[10px] text-crimson">Authentication flow</p>
              <ol className="mt-4 space-y-3">
                {CHALLAN.authFlow.map((s, i) => (
                  <li key={s} className="flex items-center gap-3 text-[14px] text-cloud/90">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-crimson/50 font-mono text-[11px] text-crimson">{i + 1}</span>{s}
                  </li>
                ))}
              </ol>
              <p className="kicker mt-6 !text-[10px] text-crimson">Data</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-steel">PostgreSQL schema versioned with Flyway; Redis for refresh tokens, cache, rate limits and distributed locks.</p>
            </Reveal>
            <Reveal delay={140} className="panel p-6">
              <p className="kicker !text-[10px] text-cyan">Built</p>
              <ul className="mt-3 space-y-2.5">{CHALLAN.built.map((b) => <li key={b} className="flex gap-3 text-[13.5px] text-cloud/85"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-cyan" />{b}</li>)}</ul>
              <p className="kicker mt-6 !text-[10px] text-gold">In progress</p>
              <ul className="mt-3 space-y-2.5">{CHALLAN.inProgress.map((b) => <li key={b} className="flex gap-3 text-[13.5px] text-cloud/85"><span className="mt-1.5 size-1.5 shrink-0 rounded-full border border-gold" />{b}</li>)}</ul>
            </Reveal>
          </div>
          <Reveal className="mt-5">
            <div className="panel p-6">
              <p className="kicker !text-[10px] text-steel">Scalability considerations</p>
              <ul className="mt-3 grid gap-4 md:grid-cols-3">{CHALLAN.scale.map((s) => <li key={s} className="text-[13.5px] leading-relaxed text-cloud/80">{s}</li>)}</ul>
            </div>
          </Reveal>
        </article>

        {/* ===================== OTHERS ===================== */}
        <div className="mt-28">
          <p className="kicker text-gold">Side missions · C++ systems</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {OTHER_PROJECTS.map((p, i) => (
              <Reveal as="li" key={p.id} delay={i * 60} className="panel group flex flex-col p-6 transition-colors hover:border-gold/40">
                <div className="flex items-center justify-between">
                  <span className="kicker !text-[10px] text-steel">{p.kind}</span>
                  <span className="kicker !text-[9px] text-cyan">{p.statusNote}</span>
                </div>
                <h4 className="mt-3 text-[19px] font-semibold leading-snug text-cloud">{p.name}</h4>
                <p className="mt-1 text-[13.5px] text-gold/90">{p.tagline}</p>
                <ul className="mt-3 flex-1 space-y-1.5">{p.points.map((x) => <li key={x} className="text-[13px] leading-relaxed text-steel">{x}</li>)}</ul>
                <div className="mt-4 flex flex-wrap gap-1.5">{p.stack.map((s) => <span key={s} className="rounded border border-cloud/10 px-2 py-0.5 font-mono text-[11px] text-steel">{s}</span>)}</div>
                {p.repo
                  ? <a href={p.repo} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-cloud hover:text-gold">Repository <ArrowUpRight className="size-4" /></a>
                  : <span className="mt-5 text-[12.5px] text-steel-2">No public repository</span>}
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
