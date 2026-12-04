import { describe, expect, it, vi } from 'vitest';
import { SKILLS, SKILL_GROUPS } from '../data/skills';
import { ARGUS, ARGUS_PIPELINE, OTHER_PROJECTS } from '../data/projects';
import { ROADMAP, PLANNED_BUILDS } from '../data/profile';
import { loadGitHub } from '../lib/github';

const PROJECT_IDS = new Set(['argus', 'challan', ...OTHER_PROJECTS.map((p) => p.id)]);

describe('content integrity', () => {
  it('every skill link and project reference resolves', () => {
    const ids = new Set(SKILLS.map((s) => s.id));
    for (const s of SKILLS) {
      expect(SKILL_GROUPS.map((g) => g.id)).toContain(s.group);
      s.links.forEach((l) => expect(ids, `${s.id} → ${l}`).toContain(l));
      s.projects.forEach((p) => expect(PROJECT_IDS, `${s.id} → ${p}`).toContain(p));
    }
  });

  it('never states proficiency percentages', () => {
    const text = JSON.stringify({ SKILLS, ROADMAP });
    expect(text).not.toMatch(/\d+\s?%/);
  });

  it('only "done" skills claim project usage beyond notes; planned items have no projects', () => {
    for (const s of SKILLS.filter((x) => x.status === 'planned')) expect(s.projects).toHaveLength(0);
  });

  it('ARGUS uses the resume evaluation figures, with a methodology', () => {
    expect(ARGUS.evaluation.accuracy).toBe(64);
    expect(ARGUS.evaluation.maeReduction).toBe(18);
    expect(ARGUS.evaluation.method.length).toBeGreaterThan(80);
    expect(ARGUS_PIPELINE.map((s) => s.id)).toEqual(['sources', 'ingest', 'process', 'features', 'train', 'evaluate', 'predict', 'paper']);
  });

  it('planned builds are labelled planned only', () => {
    expect(PLANNED_BUILDS.length).toBeGreaterThan(0);
    expect(ROADMAP.every((r) => ['done', 'learning', 'planned'].includes(r.status))).toBe(true);
  });
});

describe('GitHub client failure handling', () => {
  it('falls back to the dated snapshot when the network is down', async () => {
    const d = await loadGitHub(undefined, true);
    expect(d.source).toEqual({ repos: 'snapshot', contributions: 'snapshot' });
    expect(d.contributions.total).toBeGreaterThanOrEqual(0);
    expect(d.contributions.synced).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('reports a rate limit and serves the last cache', async () => {
    const ok = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
    const repos = [{ name: 'AlgoVault', description: 'd', html_url: 'u', language: 'C++', stargazers_count: 2, forks_count: 1, pushed_at: '2025-01-01T00:00:00Z', fork: false, size: 1, languages_url: 'https://api.github.com/l' }];
    const stats = { days: [['2025-01-01', 1, 2]], monthly: { '2025-01': 2 }, total: 2, active: 1, best_streak: 1, synced: '2025-01-02', recent: [], code: [], langs: [], years: [], repos: 1 };
    globalThis.fetch = vi.fn((url: string) => (url.includes('/repos?') ? ok(repos) : url.includes('/l') ? ok({ 'C++': 100 }) : ok(stats))) as unknown as typeof fetch;
    const live = await loadGitHub(undefined, true);
    expect(live.source.repos).toBe('live');
    expect(live.repos[0].stars).toBe(2);

    globalThis.fetch = vi.fn(() => Promise.resolve(new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0' } }))) as unknown as typeof fetch;
    const cached = await loadGitHub(undefined, true);
    expect(cached.source.repos).toBe('cache');
    expect(cached.repos[0].name).toBe('AlgoVault');
  });
});
