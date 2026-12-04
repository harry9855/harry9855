import { useCallback, useEffect, useState } from 'react';
import { loadGitHub, snapshotData, type GitHubData } from '../lib/github';
import { PROFILE } from '../data/profile';
import type { ChapterId } from '../data/types';

export type Loadable<T> =
  | { state: 'loading' }
  | { state: 'ready'; data: T }
  | { state: 'error'; error: string; data: T };

/** GitHub data with loading / error states and a manual retry. */
export function useGitHub(enabled: boolean) {
  const [s, setS] = useState<Loadable<GitHubData>>({ state: 'loading' });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const ac = new AbortController();
    setS({ state: 'loading' });
    loadGitHub(ac.signal, nonce > 0)
      .then((data) => setS({ state: 'ready', data }))
      .catch((e: unknown) => {
        if (ac.signal.aborted) return;
        setS({ state: 'error', error: e instanceof Error ? e.message : 'Network error', data: snapshotData() });
      });
    return () => ac.abort();
  }, [enabled, nonce]);

  const retry = useCallback(() => setNonce((n) => n + 1), []);
  return { ...s, retry } as Loadable<GitHubData> & { retry: () => void };
}

/** Resolves whether resume.pdf is actually deployed; never links to a missing file. */
export function useResume() {
  const url = import.meta.env.BASE_URL + PROFILE.resumePath;
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    fetch(url, { method: 'HEAD' })
      .then((r) => live && setAvailable(r.ok && (r.headers.get('content-type') ?? '').includes('pdf')))
      .catch(() => live && setAvailable(false));
    return () => { live = false; };
  }, [url]);
  const fallback = `mailto:${PROFILE.email}?subject=${encodeURIComponent('Resume request')}`;
  return { available, href: available ? url : fallback };
}

/** Which chapter currently occupies the middle of the viewport. */
export function useActiveChapter(ids: ChapterId[]) {
  const [active, setActive] = useState<ChapterId>(ids[0]);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as ChapterId);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids]);
  return active;
}

export function scrollToChapter(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', '#' + id);
  // move focus for keyboard and screen-reader users
  const heading = el.querySelector<HTMLElement>('h1, h2, h3');
  heading?.setAttribute('tabindex', '-1');
  heading?.focus({ preventScroll: true });
}
