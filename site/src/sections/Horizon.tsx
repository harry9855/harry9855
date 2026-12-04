import { useState } from 'react';
import { PLANNED_BUILDS, ROADMAP } from '../data/profile';
import { STATUS_LABEL, type Status } from '../data/types';
import { ChapterHeading, Reveal, StatusBadge } from '../components/ui/primitives';

const ART = `${import.meta.env.BASE_URL}art/roadmap-bg.webp`;
const LANES: { status: Status; title: string; jp: string; color: string }[] = [
  { status: 'done', title: 'Completed', jp: '完了', color: '#39D5FF' },
  { status: 'learning', title: 'Currently learning', jp: '修行中', color: '#F59E0B' },
  { status: 'planned', title: 'Planned', jp: '計画', color: '#A1A1AA' },
];

/**
 * A voyage chart: the route runs from completed islands through the current one to
 * planned waters. No completion percentages: only the three honest states.
 */
export function Horizon() {
  const [focus, setFocus] = useState<string | null>(null);
  return (
    <section id="horizon" aria-labelledby="horizon-title" className="chapter overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center opacity-25" style={{ backgroundImage: `url(${ART})` }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-ink via-ink/80 to-ink" />
      <div className="wrap">
        <ChapterHeading id="horizon" n="07" title="The Next Horizon" jp="地平線" accent="#F59E0B"
          lead="The learning route, marked only as completed, currently learning or planned. Each planned build gets a repository and real results once it exists." />

        {/* route */}
        <div className="relative grid gap-5 lg:grid-cols-3">
          <svg aria-hidden className="pointer-events-none absolute left-0 top-9 hidden h-6 w-full lg:block" preserveAspectRatio="none" viewBox="0 0 100 6">
            <line x1="2" y1="3" x2="34" y2="3" stroke="#39D5FF" strokeWidth=".6" />
            <line x1="34" y1="3" x2="66" y2="3" stroke="#F59E0B" strokeWidth=".6" strokeDasharray="1.5 1" style={{ animation: 'dash 2s linear infinite' }} />
            <line x1="66" y1="3" x2="98" y2="3" stroke="#71717a" strokeWidth=".4" strokeDasharray="1 2" />
          </svg>
          {LANES.map((lane, li) => (
            <Reveal key={lane.status} delay={li * 90}>
              <div className="relative">
                <div className="relative z-10 mb-5 flex items-center gap-3">
                  <span className="relative flex size-[18px] items-center justify-center rounded-full border-2 bg-ink" style={{ borderColor: lane.color, borderStyle: lane.status === 'planned' ? 'dashed' : 'solid' }}>
                    {lane.status === 'learning' && <span className="absolute inset-0 rounded-full" style={{ background: lane.color, animation: 'pulse-ring 1.8s ease-out infinite' }} />}
                    <span className="size-1.5 rounded-full" style={{ background: lane.color }} />
                  </span>
                  <h3 className="display text-[34px] leading-none" style={{ color: lane.color }}>{lane.title}</h3>
                  <span className="jp text-[13px] text-steel">{lane.jp}</span>
                </div>
                <ul className="space-y-3">
                  {ROADMAP.filter((t) => t.status === lane.status).map((t) => (
                    <li key={t.id}>
                      <button type="button" onClick={() => setFocus(focus === t.id ? null : t.id)} aria-expanded={focus === t.id}
                        className={`w-full rounded-2xl border p-5 text-left transition-all duration-300 ${focus === t.id ? 'bg-ink-2' : 'bg-ink/70 hover:bg-ink-2'}`}
                        style={{ borderColor: focus === t.id ? lane.color : '#2a2235', borderStyle: lane.status === 'planned' ? 'dashed' : 'solid' }}>
                        <span className="flex items-center justify-between gap-3">
                          <span className="text-[17px] font-semibold text-cloud">{t.title}</span>
                          <StatusBadge status={t.status} />
                        </span>
                        <span className="mt-2 block text-[13.5px] leading-relaxed text-steel">{t.detail}</span>
                        {focus === t.id && (
                          <span className="mt-3 flex flex-wrap gap-1.5">
                            {t.items.map((i) => <span key={i} className="rounded-md border border-cloud/10 px-2 py-0.5 font-mono text-[11.5px] text-cloud/80">{i}</span>)}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        {/* planned builds */}
        <div className="mt-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h3 className="display text-[clamp(36px,4.5vw,60px)] text-cloud">Planned builds</h3>
            <span className="kicker text-steel">{STATUS_LABEL.planned} · no code yet</span>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PLANNED_BUILDS.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 60} className="relative overflow-hidden rounded-2xl border border-dashed border-cloud/15 bg-ink/70 p-6">
                <span aria-hidden className="absolute -right-3 -top-4 font-mono text-[64px] font-bold text-cloud/[.04]">P{String(i + 1).padStart(2, '0')}</span>
                <span className="kicker !text-[10px]" style={{ color: p.color }}>P-{String(i + 1).padStart(2, '0')} · planned</span>
                <h4 className="mt-2 text-[19px] font-semibold text-cloud">{p.title}</h4>
                <p className="mt-2 text-[13.5px] leading-relaxed text-steel">{p.detail}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">{p.stack.map((s) => <span key={s} className="rounded border border-dashed border-cloud/15 px-2 py-0.5 font-mono text-[11px] text-steel">{s}</span>)}</div>
                <p className="mt-4 text-[12.5px] text-cloud/70">◆ Proves: {p.proves}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
