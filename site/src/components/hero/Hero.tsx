import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, Download, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../ui/BrandIcons';
import { CursorRevealArt, type RevealPose } from './CursorRevealArt';
import { Magnetic } from '../ui/primitives';
import { PROFILE } from '../../data/profile';
import { useFinePointer, useOnScreen, useReducedMotion } from '../../hooks/motion';
import { useResume } from '../../hooks/data';

const HeroScene = lazy(() => import('./HeroScene'));
const art = (f: string) => `${import.meta.env.BASE_URL}art/${f}`;

const BASE = { src: art('hero-base.webp'), srcSm: art('hero-base-sm.webp'), alt: 'Luffy under a red moon, straw hat lowered' };
const POSES: RevealPose[] = [
  { src: art('hero-alt_left.webp'), srcSm: art('hero-alt_left-sm.webp'), alt: '', label: 'Gear 5 · Laugh' },
  { src: art('hero-alt_center.webp'), srcSm: art('hero-alt_center-sm.webp'), alt: '', label: 'Gear 5 · Awakening' },
  { src: art('hero-alt_right.webp'), srcSm: art('hero-alt_right-sm.webp'), alt: '', label: 'Gear 5 · Strike' },
];
const POSE_JP = ['笑', '覚醒', '撃'];

/** gold → crimson across the surname, one solid colour per letter (no background-clip glitches) */
const mix = (t: number) => {
  const a = [245, 158, 11], b = [240, 68, 56];
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',')})`;
};

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const onScreen = useOnScreen(section, '0px');
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const resume = useResume();
  const [pose, setPose] = useState<number | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const onPose = useCallback((i: number | null) => setPose(i), []);

  // Intro choreography (GSAP, loaded on demand). Content is visible by default: if
  // the script fails or motion is reduced, nothing stays hidden.
  useEffect(() => {
    if (reduce) return;
    let ctx: { revert: () => void } | undefined;
    let dead = false;
    import('gsap').then(({ gsap }) => {
      if (dead || !section.current) return;
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        tl.from('[data-hero="art"]', { scale: 1.15, opacity: 0, duration: 1.8 })
          .from('[data-hero="ch"]', { yPercent: 110, opacity: 0, stagger: 0.05, duration: 1.1 }, 0.2)
          .from('[data-hero="line"]', { y: 24, opacity: 0, stagger: 0.08, duration: 0.9 }, 0.7)
          .from('[data-hero="cta"] > *', { y: 20, opacity: 0, stagger: 0.06, duration: 0.8 }, 1)
          .from('[data-hero="meta"]', { opacity: 0, duration: 1.2 }, 1.2);
      }, section);
    });
    // idle-load the 3D layer after first paint
    const id = window.setTimeout(() => setSceneReady(true), 350);
    return () => { dead = true; ctx?.revert(); clearTimeout(id); };
  }, [reduce]);

  const name = PROFILE.name.toUpperCase().split(' ');

  return (
    <section ref={section} id="awakening" aria-labelledby="awakening-title" className="relative isolate min-h-[100svh] overflow-hidden">
      {/* L0: atmosphere */}
      <div aria-hidden className="absolute inset-0 -z-30 bg-[radial-gradient(ellipse_80%_70%_at_70%_40%,#2a1530_0%,#17121E_45%,#08090D_80%)]" />
      <div aria-hidden className="speedlines absolute inset-0 -z-20 opacity-60" />
      {sceneReady && !reduce && (
        <Suspense fallback={null}>
          <div aria-hidden className="absolute inset-0 -z-10"><HeroScene active={onScreen} mobile={!fine} /></div>
        </Suspense>
      )}

      {/* L1: character artwork, feathered into the scene */}
      <div data-hero="art" className="absolute inset-y-0 right-0 w-full md:w-[62%] lg:w-[56%]">
        <CursorRevealArt
          base={BASE}
          poses={POSES}
          onPoseChange={onPose}
          className="art-feather h-full w-full"
        />
        {/* rim light + vignette so the art sits inside the environment, not on top of it */}
        <div aria-hidden className="art-feather pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_30%,transparent_40%,rgb(8_9_13/.6)_100%)]" />
      </div>

      {/* L2: giant kanji behind type */}
      <span aria-hidden className="jp pointer-events-none absolute left-[-2vw] top-[8vh] -z-0 select-none text-[34vw] font-black leading-none text-crimson/[.06] md:text-[22vw]">覚醒</span>

      {/* L3: foreground smoke */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[38vh] bg-gradient-to-t from-ink via-ink/70 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 left-[-10%] h-[45vh] w-[120%] rounded-[50%] bg-[radial-gradient(ellipse,rgb(139_92_246/.20),transparent_65%)] blur-2xl [animation:drift_18s_ease-in-out_infinite_alternate]" />

      {/* mobile: keep copy legible over the full-bleed art */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%] bg-gradient-to-t from-ink via-ink/85 to-transparent md:hidden" />

      {/* L4: copy */}
      <div className="relative z-10 flex min-h-[100svh] flex-col justify-end px-5 pb-28 pt-28 md:justify-center md:px-[6vw] md:pb-24">
        <p data-hero="line" className="kicker mb-5 flex items-center gap-3 text-gold">
          <span className="h-px w-10 bg-gold" /> Project HJ<span className="hidden sm:inline"> · The anime engineering universe</span>
        </p>
        <h1 id="awakening-title" aria-label={PROFILE.name} className="display text-[clamp(76px,15vw,220px)] text-cloud outline-none">
          {name.map((w, wi) => (
            <span key={w} className="block overflow-hidden" aria-hidden>
              {[...w].map((c, i) => (
                <span key={i} data-hero="ch" className="inline-block" style={wi === 1 ? { color: mix(i / Math.max(1, w.length - 1)) } : undefined}>{c}</span>
              ))}
            </span>
          ))}
        </h1>
        <p data-hero="line" className="jp mt-2 text-[15px] tracking-[.4em] text-steel">{PROFILE.nameJp}</p>
        <div data-hero="line" className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[15px] font-semibold tracking-[.18em] text-cloud md:text-[18px]">
          <span className="text-cyan">AI / ML ENGINEER</span><span className="text-steel-2">/</span><span className="text-violet-2">SOFTWARE DEVELOPER</span>
        </div>
        <p data-hero="line" className="display mt-4 text-[clamp(28px,3.4vw,46px)] text-cloud/90">Building intelligent systems.</p>

        <div data-hero="cta" className="mt-9 flex flex-wrap items-center gap-3">
          <Magnetic variant="primary" href="#captain">Explore my world <ArrowDown className="size-4" /></Magnetic>
          <Magnetic
            variant="ghost"
            href={resume.href}
            {...(resume.available ? { download: 'Hardik_Jain_Resume.pdf' } : {})}
            aria-label={resume.available ? 'Download resume (PDF)' : 'Request my resume by email'}
          >
            <Download className="size-4" /> {resume.available === false ? 'Request resume' : 'Download resume'}
          </Magnetic>
          <span className="flex gap-2">
            <Magnetic variant="icon" href={PROFILE.github} target="_blank" rel="noopener" aria-label="GitHub profile"><GithubIcon className="size-5" /></Magnetic>
            <Magnetic variant="icon" href={PROFILE.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn profile"><LinkedinIcon className="size-5" /></Magnetic>
            <Magnetic variant="icon" href={`mailto:${PROFILE.email}`} aria-label={`Email ${PROFILE.email}`}><Mail className="size-5" /></Magnetic>
          </span>
        </div>
      </div>

      {/* pose readout (decorative status HUD) */}
      <div data-hero="meta" aria-hidden className="absolute bottom-8 right-5 z-10 text-right md:right-[4vw]">
        <div className="jp text-[44px] font-black leading-none text-gold/90 transition-all duration-500" style={{ opacity: pose === null ? 0.25 : 1 }}>{pose === null ? '月' : POSE_JP[pose]}</div>
        <div className="kicker mt-2 text-steel">{pose === null ? (fine ? 'Move the cursor across the art' : 'Tap the art') : POSES[pose].label}</div>
      </div>
      <a href="#captain" data-hero="meta" className="kicker absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 text-steel md:flex">
        Scroll <span className="block h-10 w-px bg-gradient-to-b from-gold to-transparent [animation:floaty_2.4s_ease-in-out_infinite]" />
      </a>
    </section>
  );
}
