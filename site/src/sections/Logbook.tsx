import { useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowUpRight, GitFork, RefreshCw, Star } from 'lucide-react';
import { ChapterHeading, Reveal } from '../components/ui/primitives';
import { useInView } from '../hooks/motion';
import { useGitHub } from '../hooks/data';
import type { Contributions, GitHubData } from '../lib/github';
import { PROFILE } from '../data/profile';

const LANG_COLORS: Record<string, string> = {
  Python: '#39D5FF', 'C++': '#F59E0B', HTML: '#F04438', CSS: '#8B5CF6', JavaScript: '#facc15', TypeScript: '#60a5fa',
  PowerShell: '#a78bfa', Java: '#fb7185', C: '#94a3b8', Shell: '#4ade80',
};
const HEAT = ['#1a1622', '#3B2A7E', '#7A55E8', '#E08A12', '#FFB52E'];
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const FEATURED = ['Argus-AI-Based-Stock-Market-Forecasting-and-Intelligence-System', '-High-Performance-Trading-Engine', 'IntelliProfiler', 'AlgoVault'];

const fmtBytes = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);
const ago = (iso: string) => {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (d < 1) return 'today';
  if (d < 31) return `${d}d ago`;
  if (d < 365) return `${Math.floor(d / 30)}mo ago`;
  return `${(d / 365).toFixed(1)}y ago`;
};

function Heatmap({ c }: { c: Contributions }) {
  // pad to start on a Sunday, then lay out week columns
  const days = c.days;
  const first = new Date(days[0][0] + 'T00:00:00').getDay();
  const cells = [...Array(first).fill(null), ...days];
  const weeks = Math.ceil(cells.length / 7);
  const S = 13, G = 3;
  const [tip, setTip] = useState<string | null>(null);
  return (
    <div>
      <div className="overflow-x-auto pb-2">
        <svg viewBox={`0 0 ${weeks * (S + G)} ${7 * (S + G) + 16}`} className="h-auto min-w-[640px] w-full" role="img"
          aria-label={`Contribution calendar: ${c.total} contributions on ${c.active} days in the last year`}>
          {cells.map((d, i) => {
            if (!d) return null;
            const x = Math.floor(i / 7) * (S + G), y = (i % 7) * (S + G);
            const [date, lvl, n] = d as [string, number, number];
            return (
              <rect key={date} x={x} y={y} width={S} height={S} rx={3} fill={HEAT[lvl]}
                onMouseEnter={() => setTip(`${n} contribution${n === 1 ? '' : 's'} on ${date}`)} onMouseLeave={() => setTip(null)}>
                <title>{`${n} on ${date}`}</title>
              </rect>
            );
          })}
          {Array.from({ length: weeks }, (_, w) => {
            const d = cells[w * 7] as [string, number, number] | null ?? cells[w * 7 + 6] as [string, number, number] | null;
            if (!d) return null;
            const dt = new Date(d[0] + 'T00:00:00');
            return dt.getDate() <= 7 ? <text key={w} x={w * (S + G)} y={7 * (S + G) + 12} fill="#71717a" fontSize="10" fontFamily="JetBrains Mono">{MONTHS[dt.getMonth()]}</text> : null;
          })}
        </svg>
      </div>
      <div className="mt-2 flex items-center justify-between text-[12px] text-steel">
        <span aria-live="polite">{tip ?? 'Hover a day for its count'}</span>
        <span className="flex items-center gap-1.5">Less {HEAT.map((h) => <i key={h} className="size-2.5 rounded-sm" style={{ background: h }} />)} More</span>
      </div>
    </div>
  );
}

function MonthlyChart({ monthly }: { monthly: Record<string, number> }) {
  const ks = Object.keys(monthly).slice(-12), vs = ks.map((k) => monthly[k]);
  const W = 560, H = 200, l = 30, r = 10, t = 16, b = 26;
  const mx = Math.max(5, Math.ceil(Math.max(...vs) / 5) * 5);
  const X = (i: number) => l + (i * (W - l - r)) / Math.max(1, vs.length - 1);
  const Y = (v: number) => t + (H - t - b) * (1 - v / mx);
  const pts = vs.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Contributions per month: ${ks.map((k, i) => `${MONTHS[+k.slice(5) - 1]} ${vs[i]}`).join(', ')}`}>
      <defs>
        <linearGradient id="lb-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F59E0B" stopOpacity=".35" /><stop offset="1" stopColor="#8B5CF6" stopOpacity="0" /></linearGradient>
        <linearGradient id="lb-line" x1="0" x2="1"><stop offset="0" stopColor="#8B5CF6" /><stop offset="1" stopColor="#F59E0B" /></linearGradient>
      </defs>
      {[0, mx / 2, mx].map((v) => (
        <g key={v}><line x1={l} x2={W - r} y1={Y(v)} y2={Y(v)} stroke="#2a2235" strokeDasharray="2 5" /><text x={l - 6} y={Y(v) + 4} textAnchor="end" fill="#71717a" fontSize="10" fontFamily="JetBrains Mono">{v}</text></g>
      ))}
      <polygon points={`${X(0)},${Y(0)} ${pts} ${X(vs.length - 1)},${Y(0)}`} fill="url(#lb-area)" />
      <polyline points={pts} fill="none" stroke="url(#lb-line)" strokeWidth="2.5" strokeLinejoin="round" />
      {vs.map((v, i) => (
        <g key={ks[i]}>
          <circle cx={X(i)} cy={Y(v)} r={v ? 4 : 2.5} fill="#08090D" stroke={v ? '#F59E0B' : '#3f3f46'} strokeWidth="2"><title>{`${v} in ${ks[i]}`}</title></circle>
          {i % 2 === (vs.length - 1) % 2 && <text x={X(i)} y={H - 6} textAnchor="middle" fill="#71717a" fontSize="10" fontFamily="JetBrains Mono">{MONTHS[+ks[i].slice(5) - 1]}</text>}
        </g>
      ))}
    </svg>
  );
}

function SourceTag({ s, synced }: { s: 'live' | 'cache' | 'snapshot'; synced?: string }) {
  const label = s === 'live' ? 'Live' : s === 'cache' ? 'Cached' : `Snapshot${synced ? ' · ' + synced : ''}`;
  const c = s === 'live' ? 'text-emerald-400 border-emerald-400/40' : 'text-gold border-gold/40';
  return <span className={`kicker rounded-full border px-2 py-0.5 !text-[9px] ${c}`}>{label}</span>;
}

function Body({ data }: { data: GitHubData }) {
  const { repos, languages, contributions: c, source } = data;
  const stars = repos.reduce((a, r) => a + r.stars, 0), forks = repos.reduce((a, r) => a + r.forks, 0);
  const totalBytes = languages.reduce((a, [, n]) => a + n, 0) || 1;
  const featured = useMemo(() => FEATURED.map((f) => repos.find((r) => r.name === f)).filter(Boolean) as GitHubData['repos'], [repos]);
  const recent = useMemo(() => [...repos].sort((a, b) => +new Date(b.pushedAt) - +new Date(a.pushedAt)).slice(0, 6), [repos]);
  const tiles: [string, number | string, string, string][] = [
    ['Public repos', source.repos === 'snapshot' ? '—' : repos.length, 'owned, non-fork', '#39D5FF'],
    ['Stars', source.repos === 'snapshot' ? '—' : stars, `${forks} fork${forks === 1 ? '' : 's'}`, '#F59E0B'],
    ['Contributions', c.total, 'last 12 months', '#8B5CF6'],
    ['Active days', c.active, `longest streak ${c.bestStreak}d`, '#F04438'],
  ];

  return (
    <>
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
        {tiles.map(([k, v, s, col]) => (
          <li key={k} className="bg-ink-2 p-5 md:p-6">
            <span className="kicker !text-[10px]" style={{ color: col }}>{k}</span>
            <span className="display mt-2 block text-[54px] leading-none text-cloud">{v}</span>
            <span className="mt-1 block text-[12.5px] text-steel">{s}</span>
          </li>
        ))}
      </ul>

      <Reveal className="mt-5">
        <div className="panel p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="kicker !text-[11px] text-cloud">Contribution calendar</h3>
            <SourceTag s={source.contributions} synced={c.synced} />
          </div>
          <Heatmap c={c} />
        </div>
      </Reveal>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Reveal className="panel p-6">
          <h3 className="kicker mb-4 !text-[11px] text-cloud">Monthly contributions</h3>
          <MonthlyChart monthly={c.monthly} />
        </Reveal>
        <Reveal delay={80} className="panel p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="kicker !text-[11px] text-cloud">Languages by code volume</h3>
            <SourceTag s={source.repos} />
          </div>
          <ul className="space-y-3" aria-label="Languages by bytes of code, notebooks excluded">
            {languages.slice(0, 7).map(([l, n]) => (
              <li key={l} className="grid grid-cols-[96px_1fr_92px] items-center gap-3 text-[13px]">
                <span className="text-cloud">{l}</span>
                <span className="h-2.5 overflow-hidden rounded-full bg-cloud/5"><span className="block h-full rounded-full" style={{ width: `${(100 * n) / languages[0][1]}%`, background: LANG_COLORS[l] ?? '#A1A1AA' }} /></span>
                <span className="text-right font-mono text-[12px] text-steel">{Math.round((100 * n) / totalBytes)}% · {fmtBytes(n)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] text-steel-2">Bytes per language from the GitHub API, Jupyter notebooks excluded (their output cells inflate size).</p>
        </Reveal>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Reveal className="panel p-6">
          <h3 className="kicker mb-4 !text-[11px] text-cloud">Featured repositories</h3>
          <ul className="space-y-3">
            {featured.map((r) => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noopener" className="group block rounded-xl border border-line p-4 transition hover:border-gold/50">
                  <span className="flex items-center justify-between gap-3">
                    <span className="truncate font-semibold text-cloud group-hover:text-gold">{r.name.replace(/^-/, '').replace(/-/g, ' ')}</span>
                    <ArrowUpRight className="size-4 shrink-0 text-steel group-hover:text-gold" />
                  </span>
                  {r.description && <span className="mt-1 line-clamp-2 block text-[12.5px] text-steel">{r.description}</span>}
                  <span className="mt-2 flex gap-4 font-mono text-[11.5px] text-steel-2">
                    {r.language && <span>{r.language}</span>}<span className="flex items-center gap-1"><Star className="size-3" />{r.stars}</span><span className="flex items-center gap-1"><GitFork className="size-3" />{r.forks}</span>
                  </span>
                </a>
              </li>
            ))}
            {featured.length === 0 && <li className="text-[13px] text-steel">Repository details unavailable right now.</li>}
          </ul>
        </Reveal>
        <Reveal delay={80} className="panel p-6">
          <h3 className="kicker mb-4 !text-[11px] text-cloud">Recently pushed</h3>
          <ol className="divide-y divide-line">
            {recent.map((r) => (
              <li key={r.name} className="flex items-center gap-4 py-3">
                <span className="size-2 shrink-0 rounded-full" style={{ background: LANG_COLORS[r.language ?? ''] ?? '#52525b' }} aria-hidden />
                <a href={r.url} target="_blank" rel="noopener" className="min-w-0 flex-1 truncate text-[14px] text-cloud hover:text-gold">{r.name}</a>
                <span className="hidden font-mono text-[11.5px] text-steel-2 sm:inline">{r.language ?? '—'}</span>
                <time dateTime={r.pushedAt} className="w-20 text-right font-mono text-[12px] text-steel">{ago(r.pushedAt)}</time>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </>
  );
}

function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Loading GitHub data" className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-ink-2" />)}</div>
      <div className="h-48 animate-pulse rounded-2xl bg-ink-2" />
      <div className="grid gap-5 lg:grid-cols-2"><div className="h-56 animate-pulse rounded-2xl bg-ink-2" /><div className="h-56 animate-pulse rounded-2xl bg-ink-2" /></div>
    </div>
  );
}

export function Logbook() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, '600px 0px');
  const gh = useGitHub(near);

  return (
    <section id="logbook" aria-labelledby="logbook-title" className="chapter">
      <div className="wrap" ref={ref}>
        <ChapterHeading id="logbook" n="06" title="The Logbook" jp="航海日誌" accent="#39D5FF"
          lead={`Live from GitHub (@${PROFILE.githubUser}). Repositories and languages come from the public API; the contribution calendar is refreshed daily by a GitHub Action.`} />
        {gh.state === 'loading' && <Skeleton />}
        {gh.state === 'error' && (
          <div role="alert" className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-gold/40 bg-gold/[.07] p-4 text-[13.5px] text-cloud">
            <AlertTriangle className="size-4 text-gold" /> GitHub is not reachable right now ({gh.error}). Showing the dated snapshot instead.
            <button type="button" onClick={gh.retry} className="ml-auto flex items-center gap-1.5 rounded-full border border-cloud/20 px-3 py-1.5 hover:border-cloud"><RefreshCw className="size-3.5" /> Retry</button>
          </div>
        )}
        {gh.state !== 'loading' && <Body data={gh.data} />}
      </div>
    </section>
  );
}
