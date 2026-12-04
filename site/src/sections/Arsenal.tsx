import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { SKILLS, SKILL_GROUPS } from '../data/skills';
import { ARGUS, CHALLAN, OTHER_PROJECTS } from '../data/projects';
import { STATUS_LABEL, type Skill, type Status } from '../data/types';
import { ChapterHeading, Reveal, StatusBadge } from '../components/ui/primitives';

const W = 1000, H = 600;
const CENTERS: Record<string, [number, number]> = {
  programming: [170, 170], ml: [500, 120], backend: [830, 190], tools: [300, 450], automation: [720, 460],
};
const PROJECT_NAME: Record<string, string> = {
  argus: ARGUS.name, challan: CHALLAN.name,
  ...Object.fromEntries(OTHER_PROJECTS.map((p) => [p.id, p.name])),
};
const groupColor = (g: string) => SKILL_GROUPS.find((x) => x.id === g)!.color;

function layout(skills: Skill[]) {
  const pos = new Map<string, [number, number]>();
  for (const g of SKILL_GROUPS) {
    const members = skills.filter((s) => s.group === g.id);
    const [cx, cy] = CENTERS[g.id];
    const r = members.length > 3 ? 96 : 78;
    members.forEach((s, i) => {
      const a = (i / members.length) * Math.PI * 2 - Math.PI / 2 + (g.id === 'ml' ? 0.3 : 0);
      pos.set(s.id, [cx + Math.cos(a) * r * 1.25, cy + Math.sin(a) * r]);
    });
  }
  return pos;
}

const STATUS_RING: Record<Status, string> = { done: 'solid', learning: 'double', planned: 'dashed' };

export function Arsenal() {
  const pos = useMemo(() => layout(SKILLS), []);
  const [hover, setHover] = useState<string | null>(null);
  const [open, setOpen] = useState<Skill | null>(null);
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const focus = hover ?? open?.id ?? null;
  const focusSkill = SKILLS.find((s) => s.id === focus);

  // every link is drawn once (dedupe a→b / b→a)
  const edges = useMemo(() => {
    const seen = new Set<string>(); const out: [string, string][] = [];
    for (const s of SKILLS) for (const t of s.links) {
      const k = [s.id, t].sort().join('|');
      if (!seen.has(k) && pos.has(t)) { seen.add(k); out.push([s.id, t]); }
    }
    return out;
  }, [pos]);

  const related = useMemo(() => {
    if (!focus) return null;
    const set = new Set([focus]);
    for (const [a, b] of edges) { if (a === focus) set.add(b); if (b === focus) set.add(a); }
    return set;
  }, [focus, edges]);
  const highlightedProjects = new Set(focusSkill?.projects ?? []);

  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [open]);

  const dim = (s: Skill) => (filter !== 'all' && s.status !== filter) || (related !== null && !related.has(s.id));

  return (
    <section id="arsenal" aria-labelledby="arsenal-title" className="chapter">
      <div className="wrap">
        <ChapterHeading id="arsenal" n="03" title="The Arsenal" jp="武器庫" accent="#8B5CF6"
          lead="Tools by status, never by percentage. Hover or focus a node to see what it connects to and where it was used; select it for details." />

        {/* legend / filter */}
        <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
          {(['all', 'done', 'learning', 'planned'] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f}
              className={`kicker rounded-full border px-3.5 py-2 !text-[10px] transition ${filter === f ? 'border-gold bg-gold/10 text-gold' : 'border-cloud/15 text-steel hover:text-cloud'}`}>
              {f === 'all' ? 'All' : STATUS_LABEL[f]}
            </button>
          ))}
          <span className="ml-auto hidden gap-4 md:flex">
            {SKILL_GROUPS.map((g) => <span key={g.id} className="kicker flex items-center gap-2 !text-[10px] text-steel"><i className="size-2 rounded-full" style={{ background: g.color }} />{g.label}</span>)}
          </span>
        </div>

        <Reveal>
          <div className="panel relative overflow-hidden halftone">
            {/* desktop constellation */}
            <div className="relative hidden md:block" style={{ aspectRatio: `${W} / ${H}` }}>
              <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
                {SKILL_GROUPS.map((g) => (
                  <g key={g.id}>
                    <circle cx={CENTERS[g.id][0]} cy={CENTERS[g.id][1]} r={70} fill={g.color} opacity={0.05} />
                    <text x={CENTERS[g.id][0]} y={CENTERS[g.id][1] + 4} textAnchor="middle" fill={g.color} opacity={0.75} fontSize={11} letterSpacing={3} fontFamily="JetBrains Mono">{g.label.toUpperCase()}</text>
                    <text x={CENTERS[g.id][0]} y={CENTERS[g.id][1] + 22} textAnchor="middle" fill={g.color} opacity={0.35} fontSize={12} fontFamily="Noto Sans JP">{g.jp}</text>
                  </g>
                ))}
                {edges.map(([a, b]) => {
                  const [x1, y1] = pos.get(a)!, [x2, y2] = pos.get(b)!;
                  const on = related ? related.has(a) && related.has(b) && (a === focus || b === focus) : false;
                  return (
                    <line key={a + b} x1={x1} y1={y1} x2={x2} y2={y2}
                      stroke={on ? '#F59E0B' : '#F4F2FA'} strokeOpacity={on ? 0.9 : related ? 0.04 : 0.12} strokeWidth={on ? 1.6 : 1}
                      strokeDasharray={on ? '4 6' : undefined} style={on ? { animation: 'dash 1.2s linear infinite' } : undefined} />
                  );
                })}
              </svg>
              {SKILLS.map((s) => {
                const [x, y] = pos.get(s.id)!;
                const c = groupColor(s.group);
                const isFocus = s.id === focus;
                return (
                  <button key={s.id} type="button"
                    onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(s.id)} onBlur={() => setHover(null)}
                    onClick={() => setOpen(s)}
                    aria-label={`${s.name}, ${STATUS_LABEL[s.status]}. Show details`}
                    data-cursor="hover"
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all duration-300 ease-out-expo ${dim(s) ? 'opacity-25' : 'opacity-100'} ${isFocus ? 'scale-110' : ''}`}
                    style={{
                      left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`,
                      color: s.status === 'planned' ? '#A1A1AA' : '#F4F2FA',
                      background: isFocus ? c + '33' : '#0d0b12',
                      border: `1.5px ${STATUS_RING[s.status]} ${s.status === 'planned' ? '#71717a' : c}`,
                      boxShadow: isFocus ? `0 0 30px ${c}88` : 'none',
                    }}>
                    {s.name}
                  </button>
                );
              })}
            </div>

            {/* mobile: grouped list with the same interactions */}
            <div className="space-y-6 p-5 md:hidden">
              {SKILL_GROUPS.map((g) => (
                <div key={g.id}>
                  <p className="kicker mb-3 !text-[10px]" style={{ color: g.color }}>{g.label} · {g.jp}</p>
                  <div className="flex flex-wrap gap-2">
                    {SKILLS.filter((s) => s.group === g.id).map((s) => (
                      <button key={s.id} type="button" onClick={() => setOpen(s)} aria-label={`${s.name}, ${STATUS_LABEL[s.status]}. Show details`}
                        className={`rounded-full px-3.5 py-2.5 text-[14px] font-semibold ${dim(s) ? 'opacity-30' : ''}`}
                        style={{ border: `1.5px ${STATUS_RING[s.status]} ${s.status === 'planned' ? '#71717a' : g.color}`, color: s.status === 'planned' ? '#A1A1AA' : '#F4F2FA' }}>
                        {s.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* projects strip: lights up for the focused skill */}
            <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-4 md:px-7">
              <span className="kicker mr-2 !text-[10px] text-steel">{focusSkill ? `${focusSkill.name} used in` : 'Projects'}</span>
              {Object.entries(PROJECT_NAME).map(([id, name]) => (
                <span key={id} className={`rounded-md border px-2.5 py-1 text-[12.5px] transition-all duration-300 ${highlightedProjects.has(id) ? 'border-gold bg-gold/15 text-gold' : focusSkill ? 'border-transparent text-steel-2' : 'border-cloud/10 text-steel'}`}>{name}</span>
              ))}
              {focusSkill && focusSkill.projects.length === 0 && <span className="text-[12.5px] text-steel">no public project yet</span>}
            </div>
          </div>
        </Reveal>
      </div>

      {/* detail drawer */}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[85] flex items-end justify-center bg-ink/60 backdrop-blur-sm md:items-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && setOpen(null)}>
            <motion.div role="dialog" aria-modal="true" aria-labelledby="skill-title"
              initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="panel w-full max-w-lg rounded-b-none p-7 md:rounded-b-[18px]" style={{ borderTop: `3px solid ${groupColor(open.group)}` }}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="kicker !text-[10px]" style={{ color: groupColor(open.group) }}>{SKILL_GROUPS.find((g) => g.id === open.group)!.label}</p>
                  <h3 id="skill-title" className="display mt-1 text-[48px] text-cloud">{open.name}</h3>
                </div>
                <button type="button" autoFocus onClick={() => setOpen(null)} className="flex size-10 items-center justify-center rounded-full border border-cloud/20 hover:border-cloud" aria-label="Close details"><X className="size-4" /></button>
              </div>
              <StatusBadge status={open.status} />
              <p className="mt-4 text-[15px] leading-relaxed text-cloud/85">{open.note}</p>
              <p className="kicker mt-6 !text-[10px] text-steel">Used in</p>
              <p className="mt-2 text-[14px] text-cloud">{open.projects.length ? open.projects.map((p) => PROJECT_NAME[p]).join(' · ') : 'No public project yet'}</p>
              {open.links.length > 0 && (
                <>
                  <p className="kicker mt-5 !text-[10px] text-steel">Connects to</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {open.links.map((l) => { const s = SKILLS.find((x) => x.id === l); return s ? <button key={l} type="button" onClick={() => setOpen(s)} className="rounded-full border border-cloud/15 px-3 py-1.5 text-[13px] hover:border-gold hover:text-gold">{s.name}</button> : null; })}
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
