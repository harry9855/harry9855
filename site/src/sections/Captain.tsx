import { ACHIEVEMENTS, PROFILE, TIMELINE } from '../data/profile';
import { ChapterHeading, CountUp, Reveal } from '../components/ui/primitives';

const art = (f: string) => `${import.meta.env.BASE_URL}art/${f}`;

export function Captain() {
  return (
    <section id="captain" aria-labelledby="captain-title" className="chapter overflow-hidden">
      {/* manga page as a faint backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[.07] mix-blend-screen"
        style={{ backgroundImage: `url(${art('manga.webp')})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'grayscale(1) contrast(1.3)' }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-ink via-transparent to-ink" />

      <div className="wrap">
        <ChapterHeading id="captain" n="02" title="The Captain" jp="船長" accent="#F59E0B" lead="An engineering graduate becoming an AI/ML engineer: data and models first, solid software underneath." />

        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          {/* identity card */}
          <Reveal className="relative">
            <div className="panel overflow-hidden p-0">
              <div className="relative aspect-[4/3] overflow-hidden bg-cloud">
                <img src={art('me.webp')} alt="Portrait of Hardik Jain" loading="lazy" className="h-full w-full object-cover object-top" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
                <span className="kicker absolute bottom-4 left-5 text-gold">Captain's file · 001</span>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 p-6 text-[14px] md:p-7">
                <dt className="kicker pt-0.5 !text-[10px] text-steel">Degree</dt><dd className="text-cloud">{PROFILE.education.degree}</dd>
                <dt className="kicker pt-0.5 !text-[10px] text-steel">University</dt><dd className="text-cloud">{PROFILE.education.school}</dd>
                <dt className="kicker pt-0.5 !text-[10px] text-steel">Years</dt><dd className="text-cloud">{PROFILE.education.years}</dd>
                <dt className="kicker pt-0.5 !text-[10px] text-steel">CGPA</dt><dd className="font-mono text-gold">{PROFILE.education.cgpa}</dd>
                <dt className="kicker pt-0.5 !text-[10px] text-steel">Based in</dt><dd className="text-cloud">{PROFILE.location}</dd>
                <dt className="kicker pt-0.5 !text-[10px] text-steel">Seeking</dt><dd className="text-cloud">{PROFILE.seeking}</dd>
              </dl>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <p className="text-[clamp(19px,1.7vw,24px)] leading-[1.55] text-cloud/90">{PROFILE.summary}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technical interests">
                {PROFILE.interests.map((t) => <li key={t} className="rounded-full border border-cloud/15 px-3.5 py-1.5 text-[13px] text-steel">{t}</li>)}
              </ul>
            </Reveal>

            {/* cinematic timeline */}
            <ol className="relative mt-12 border-l border-cloud/10 pl-8" aria-label="Timeline">
              {TIMELINE.map((t, i) => (
                <Reveal as="li" key={t.title} delay={i * 70} className="relative pb-8 last:pb-0">
                  <span aria-hidden className="absolute -left-[37px] top-1.5 size-[11px] rounded-full ring-4 ring-ink" style={{ background: t.color, boxShadow: `0 0 18px ${t.color}` }} />
                  <div className="flex flex-wrap items-baseline gap-x-4">
                    <span className="display text-[30px] leading-none" style={{ color: t.color }}>{t.when}</span>
                    <h3 className="text-[17px] font-semibold text-cloud">{t.title}</h3>
                  </div>
                  <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-steel">{t.detail}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>

        {/* achievements */}
        <ul className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4" aria-label="Achievements">
          {ACHIEVEMENTS.map((a, i) => (
            <Reveal as="li" key={a.label} delay={i * 80} className="bg-ink-2 p-6 md:p-8">
              <CountUp to={a.value} suffix={a.suffix} className="display block text-[clamp(48px,5vw,72px)]" />
              <span className="mt-2 block font-semibold text-cloud" style={{ color: a.color }}>{a.label}</span>
              <span className="mt-1 block text-[13px] text-steel">{a.detail}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
