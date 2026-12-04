import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Mail } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { Magnetic, Reveal } from '../components/ui/primitives';
import { GithubIcon, LinkedinIcon } from '../components/ui/BrandIcons';
import { useResume } from '../hooks/data';
import { useOnScreen, useReducedMotion } from '../hooks/motion';

const ART = `${import.meta.env.BASE_URL}art/contact-bg.webp`;

/** Original atmospheric animation: a sea of light ribbons drawn on a 2D canvas (paused off-screen). */
function Tide() {
  const cv = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const on = useOnScreen(cv);
  useEffect(() => {
    const c = cv.current;
    if (!c || reduce || !on) return;
    const ctx = c.getContext('2d')!;
    let raf = 0, t = 0;
    const size = () => { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio, 1.5); c.width = r.width * d; c.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size();
    addEventListener('resize', size);
    const COLORS = ['245,158,11', '240,68,56', '139,92,246', '57,213,255'];
    const loop = () => {
      const w = c.clientWidth, h = c.clientHeight;
      ctx.clearRect(0, 0, w, h);
      for (let k = 0; k < 14; k++) {
        ctx.beginPath();
        const base = h * (0.42 + k * 0.04);
        for (let x = 0; x <= w; x += 12) {
          const y = base + Math.sin(x * 0.006 + t * (0.6 + k * 0.05) + k) * (14 + k * 2) + Math.sin(x * 0.013 - t * 0.8) * 6;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${COLORS[k % 4]},${0.05 + (k / 14) * 0.18})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      t += 0.012;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }, [reduce, on]);
  return <canvas ref={cv} aria-hidden className="absolute inset-0 h-full w-full" />;
}

export function Voyage() {
  const resume = useResume();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(PROFILE.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked: the mailto link still works */ }
  };

  return (
    <section id="voyage" aria-labelledby="voyage-title" className="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-20 bg-cover bg-[center_60%] opacity-40" style={{ backgroundImage: `url(${ART})` }} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-ink via-ink/70 to-ink" />
      <Tide />

      <div className="chapter relative">
        <div className="wrap">
          <p className="kicker mb-6 flex items-center gap-3 text-emerald-400"><span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-emerald-400" /><span className="size-2 rounded-full bg-emerald-400" /></span>Chapter 08 · The Final Voyage · open to work</p>
          <Reveal>
            <h2 id="voyage-title" className="display text-[clamp(64px,11vw,176px)] leading-[.86] text-cloud outline-none">
              Let's build<br />something<br /><span className="text-gold">extraordinary.</span>
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-cloud/80">Looking for {PROFILE.seeking}. The fastest way to reach me is email.</p>
          </Reveal>

          <Reveal delay={160}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a href={`mailto:${PROFILE.email}`} className="group font-mono text-[clamp(18px,2.6vw,32px)] text-cloud underline decoration-gold/50 decoration-2 underline-offset-8 hover:decoration-gold" data-cursor="hover">
                {PROFILE.email}
              </a>
              <button type="button" onClick={copy} className="flex size-11 items-center justify-center rounded-full border border-cloud/20 hover:border-gold hover:text-gold" aria-label={copied ? 'Email copied' : 'Copy email address'}>
                {copied ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
              </button>
              <span role="status" className="sr-only">{copied ? 'Email address copied' : ''}</span>
            </div>
          </Reveal>

          <Reveal delay={220}>
            <div className="mt-10 flex flex-wrap gap-3">
              <Magnetic variant="primary" href={`mailto:${PROFILE.email}?subject=${encodeURIComponent('Opportunity for Hardik')}`}><Mail className="size-4" /> Start a conversation</Magnetic>
              <Magnetic variant="ghost" href={resume.href} {...(resume.available ? { download: 'Hardik_Jain_Resume.pdf' } : {})}>
                <Download className="size-4" /> {resume.available === false ? 'Request resume' : 'Download resume'}
              </Magnetic>
              <Magnetic variant="ghost" href={PROFILE.github} target="_blank" rel="noopener"><GithubIcon className="size-4" /> GitHub <ArrowUpRight className="size-4" /></Magnetic>
              <Magnetic variant="ghost" href={PROFILE.linkedin} target="_blank" rel="noopener"><LinkedinIcon className="size-4" /> LinkedIn <ArrowUpRight className="size-4" /></Magnetic>
            </div>
          </Reveal>
        </div>
      </div>

      <footer className="relative border-t border-cloud/10 px-5 py-8 md:px-[6vw]">
        <div className="wrap flex flex-col gap-3 text-[12px] text-steel-2 md:flex-row md:items-center md:justify-between">
          <span className="font-mono">© {new Date().getFullYear()} {PROFILE.name} · React · Three.js · GSAP · live GitHub data</span>
          <span>Fan art of One Piece characters belongs to its creators; used here as a non-commercial tribute.</span>
        </div>
      </footer>
    </section>
  );
}
