/**
 * GitHub data client.
 *  - Repos, stars, forks, languages: live from the public REST API (60 req/h unauthenticated).
 *  - Contribution calendar: the API has no unauthenticated endpoint for it, so we read
 *    stats.json, which the repo's daily GitHub Action scrapes from the public profile.
 * Responses are cached in localStorage; on any failure we fall back to the last cache,
 * then to the snapshot bundled at build time (clearly labelled with its date).
 */
import snapshot from '../data/stats-snapshot.json';

export interface Repo {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
  pushedAt: string;
  fork: boolean;
  size: number;
}

export interface Contributions {
  /** [date, level 0-4, count] */
  days: [string, number, number][];
  monthly: Record<string, number>;
  total: number;
  active: number;
  bestStreak: number;
  synced: string;
}

export interface GitHubData {
  repos: Repo[];
  languages: [string, number][];
  contributions: Contributions;
  source: { repos: 'live' | 'cache' | 'snapshot'; contributions: 'live' | 'cache' | 'snapshot' };
  fetchedAt: number;
}

const USER = 'harry9855';
const PROFILE_REPO = 'harry9855';
const CACHE_KEY = 'hj.github.v1';
const TTL = 1000 * 60 * 60 * 3; // 3 hours: keeps well under the hourly rate limit
const STATS_URL = `https://raw.githubusercontent.com/${USER}/${PROFILE_REPO}/main/stats.json`;

type RawStats = typeof snapshot;

function toContrib(s: RawStats): Contributions {
  return {
    days: s.days as [string, number, number][],
    monthly: s.monthly as Record<string, number>,
    total: s.total,
    active: s.active,
    bestStreak: s.best_streak,
    synced: s.synced,
  };
}

function snapshotRepos(): Repo[] {
  // The snapshot only has names + push dates; enough for a degraded view.
  return (snapshot.recent as [string, string][]).map(([name, pushed]) => ({
    name, description: null, url: `https://github.com/${USER}/${name}`, language: null,
    stars: 0, forks: 0, pushedAt: pushed, fork: false, size: 0,
  }));
}

function snapshotLanguages(): [string, number][] {
  return (snapshot.code as [string, number][]).filter(([l]) => l !== 'Jupyter Notebook');
}

function readCache(): GitHubData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as GitHubData) : null;
  } catch {
    return null;
  }
}

function writeCache(d: GitHubData) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch { /* storage full or disabled */ }
}

async function getJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const r = await fetch(url, { signal, headers: url.includes('api.github.com') ? { Accept: 'application/vnd.github+json' } : undefined });
  if (!r.ok) {
    const limited = r.status === 403 && r.headers.get('x-ratelimit-remaining') === '0';
    throw new Error(limited ? 'GitHub rate limit reached' : `HTTP ${r.status}`);
  }
  return r.json() as Promise<T>;
}

interface ApiRepo {
  name: string; description: string | null; html_url: string; language: string | null;
  stargazers_count: number; forks_count: number; pushed_at: string; fork: boolean; size: number; languages_url: string;
}

export async function loadGitHub(signal?: AbortSignal, force = false): Promise<GitHubData> {
  const cached = readCache();
  if (!force && cached && Date.now() - cached.fetchedAt < TTL) return cached;

  const [reposRes, statsRes] = await Promise.allSettled([
    getJSON<ApiRepo[]>(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`, signal),
    getJSON<RawStats>(STATS_URL + `?t=${Math.floor(Date.now() / TTL)}`, signal),
  ]);
  if (signal?.aborted) throw new DOMException('aborted', 'AbortError');

  let repos: Repo[];
  let languages: [string, number][];
  let reposSource: GitHubData['source']['repos'];

  if (reposRes.status === 'fulfilled') {
    const own = reposRes.value.filter((r) => !r.fork && r.name !== PROFILE_REPO);
    repos = own.map((r) => ({
      name: r.name, description: r.description, url: r.html_url, language: r.language,
      stars: r.stargazers_count, forks: r.forks_count, pushedAt: r.pushed_at, fork: r.fork, size: r.size,
    }));
    // Byte counts per language across every owned repo (~16 requests, cached for 3 h).
    const langRes = await Promise.allSettled(
      own.slice(0, 30).map((r) => getJSON<Record<string, number>>(r.languages_url, signal)),
    );
    const totals = new Map<string, number>();
    for (const l of langRes) {
      if (l.status !== 'fulfilled') continue;
      for (const [k, v] of Object.entries(l.value)) if (k !== 'Jupyter Notebook') totals.set(k, (totals.get(k) ?? 0) + v);
    }
    languages = totals.size ? [...totals].sort((a, b) => b[1] - a[1]) : cached?.languages ?? snapshotLanguages();
    reposSource = 'live';
  } else if (cached) {
    ({ repos, languages } = cached);
    reposSource = 'cache';
  } else {
    repos = snapshotRepos();
    languages = snapshotLanguages();
    reposSource = 'snapshot';
  }

  let contributions: Contributions;
  let contribSource: GitHubData['source']['contributions'];
  if (statsRes.status === 'fulfilled') { contributions = toContrib(statsRes.value); contribSource = 'live'; }
  else if (cached) { contributions = cached.contributions; contribSource = 'cache'; }
  else { contributions = toContrib(snapshot); contribSource = 'snapshot'; }

  const data: GitHubData = { repos, languages, contributions, source: { repos: reposSource, contributions: contribSource }, fetchedAt: Date.now() };
  if (reposSource === 'live') writeCache(data);
  return data;
}

/** Only used if the network layer itself throws (e.g. offline): bundled, dated data. */
export function snapshotData(): GitHubData {
  return {
    repos: snapshotRepos(), languages: snapshotLanguages(), contributions: toContrib(snapshot),
    source: { repos: 'snapshot', contributions: 'snapshot' }, fetchedAt: 0,
  };
}
