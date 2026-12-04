import { useCallback, useEffect, useMemo, useState } from 'react';
import { Hero } from './components/hero/Hero';
import { ChapterNav } from './components/nav/ChapterNav';
import { CommandPalette, buildCommands } from './components/nav/CommandPalette';
import { Cursor } from './components/ui/Cursor';
import { ErrorBoundary } from './components/ui/primitives';
import { Captain } from './sections/Captain';
import { Arsenal } from './sections/Arsenal';
import { Missions } from './sections/Missions';
import { EngineRoom } from './sections/EngineRoom';
import { Logbook } from './sections/Logbook';
import { Horizon } from './sections/Horizon';
import { Voyage } from './sections/Voyage';
import { scrollToChapter, useResume } from './hooks/data';

export default function App() {
  const [palette, setPalette] = useState(false);
  const resume = useResume();
  const openPalette = useCallback(() => setPalette(true), []);
  const closePalette = useCallback(() => setPalette(false), []);
  const commands = useMemo(() => buildCommands(resume.href, resume.available, (id) => scrollToChapter(id)), [resume.href, resume.available]);

  // Ctrl/Cmd + K toggles the palette anywhere
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, []);

  // honour a deep link like /harry9855/#argus after content mounts
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  return (
    <div className="grain">
      <ChapterNav onOpenPalette={openPalette} />
      <main>
        <Hero />
        <ErrorBoundary label="About"><Captain /></ErrorBoundary>
        <ErrorBoundary label="Skills"><Arsenal /></ErrorBoundary>
        <ErrorBoundary label="Projects"><Missions /></ErrorBoundary>
        <ErrorBoundary label="Architecture"><EngineRoom /></ErrorBoundary>
        <ErrorBoundary label="GitHub"><Logbook /></ErrorBoundary>
        <ErrorBoundary label="Learning"><Horizon /></ErrorBoundary>
        <ErrorBoundary label="Contact"><Voyage /></ErrorBoundary>
      </main>
      <CommandPalette open={palette} onClose={closePalette} commands={commands} />
      <Cursor />
    </div>
  );
}
