import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { scrollToChapter } from '../../hooks/data';

export interface PaletteCommand {
  id: string;
  label: string;
  hint: string;
  keywords: string;
  run: () => void;
}

/** The command list is exported so tests can assert every required command exists. */
export function buildCommands(resumeHref: string, resumeAvailable: boolean | null, openProject: (id: string) => void): PaletteCommand[] {
  const go = (id: string) => () => scrollToChapter(id);
  return [
    { id: 'about', label: 'About', hint: 'Chapter 02 · The Captain', keywords: 'about captain education me who', run: go('captain') },
    { id: 'skills', label: 'Skills', hint: 'Chapter 03 · The Arsenal', keywords: 'skills arsenal stack tech constellation', run: go('arsenal') },
    { id: 'projects', label: 'Projects', hint: 'Chapter 04 · The Missions', keywords: 'projects missions work case study', run: go('missions') },
    { id: 'argus', label: 'ARGUS case study', hint: 'Flagship AI market-intelligence platform', keywords: 'argus ml stock market ai flagship', run: () => openProject('argus') },
    { id: 'challan', label: 'Challan Refund case study', hint: 'Spring Boot backend', keywords: 'challan refund spring backend java', run: () => openProject('challan') },
    { id: 'github', label: 'GitHub', hint: 'Chapter 06 · The Logbook (live data)', keywords: 'github logbook repos contributions stats', run: go('logbook') },
    { id: 'learning', label: 'Learning', hint: 'Chapter 07 · The Next Horizon', keywords: 'learning roadmap horizon next study', run: go('horizon') },
    {
      id: 'resume', label: resumeAvailable === false ? 'Request resume' : 'Download resume', hint: resumeAvailable === false ? 'Opens an email' : 'PDF',
      keywords: 'resume cv pdf download', run: () => { window.open(resumeHref, resumeHref.startsWith('mailto:') ? '_self' : '_blank'); },
    },
    { id: 'contact', label: 'Contact', hint: 'Chapter 08 · The Final Voyage', keywords: 'contact email hire reach', run: go('voyage') },
    { id: 'email', label: 'Copy email address', hint: PROFILE.email, keywords: 'email copy mail', run: () => { void navigator.clipboard?.writeText(PROFILE.email); } },
  ];
}

export function CommandPalette({ open, onClose, commands }: { open: boolean; onClose: () => void; commands: PaletteCommand[] }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return commands;
    return commands.filter((c) => c.id.startsWith(s) || c.label.toLowerCase().includes(s) || c.keywords.includes(s));
  }, [q, commands]);

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement;
      setQ(''); setSel(0);
      requestAnimationFrame(() => input.current?.focus());
    } else {
      returnFocus.current?.focus?.();
    }
  }, [open]);

  useEffect(() => { setSel(0); }, [q]);

  const run = (c: PaletteCommand | undefined) => { if (!c) return; onClose(); setTimeout(c.run, 10); };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => (s + 1) % Math.max(1, list.length)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => (s - 1 + list.length) % Math.max(1, list.length)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(list[sel]); }
    else if (e.key === 'Tab') { e.preventDefault(); input.current?.focus(); } // keep focus trapped
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] flex items-start justify-center bg-ink/70 px-4 pt-[14vh] backdrop-blur-md"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <motion.div role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKey}
            className="panel w-full max-w-xl overflow-hidden shadow-[0_40px_120px_-20px_rgb(139_92_246/.45)]"
            initial={{ y: -16, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: -10, scale: 0.98 }} transition={{ type: 'spring', damping: 26, stiffness: 340 }}>
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search className="size-4 text-steel" aria-hidden />
              <input ref={input} autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a command: about, argus, resume…"
                className="h-14 w-full bg-transparent text-[16px] text-cloud placeholder:text-steel-2 focus:outline-none"
                role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={list[sel] ? `cmd-${list[sel].id}` : undefined} aria-label="Search commands" />
              <kbd className="kicker rounded border border-line px-1.5 py-0.5 !text-[10px] text-steel">Esc</kbd>
            </div>
            <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
              {list.length === 0 && <li className="px-4 py-6 text-center text-steel">No command matches “{q}”.</li>}
              {list.map((c, i) => (
                <li key={c.id} id={`cmd-${c.id}`} role="option" aria-selected={i === sel}
                  onMouseEnter={() => setSel(i)} onClick={() => run(c)}
                  className={`flex cursor-pointer items-center gap-4 rounded-xl px-4 py-3 ${i === sel ? 'bg-cloud/[.07]' : ''}`}>
                  <span className={`font-mono text-[12px] ${i === sel ? 'text-gold' : 'text-steel-2'}`}>/{c.id}</span>
                  <span className="flex-1">
                    <span className="block text-[15px] text-cloud">{c.label}</span>
                    <span className="block text-[12px] text-steel">{c.hint}</span>
                  </span>
                  <ArrowRight className={`size-4 ${i === sel ? 'text-gold' : 'text-transparent'}`} aria-hidden />
                </li>
              ))}
            </ul>
            <div className="kicker flex gap-4 border-t border-line px-5 py-3 !text-[10px] text-steel-2">
              <span>↑↓ navigate</span><span>↵ run</span><span>[ ] step chapters</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
