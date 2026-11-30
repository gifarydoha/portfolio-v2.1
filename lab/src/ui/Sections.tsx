import { motion, useScroll, useTransform } from 'motion/react';
import { forwardRef, useRef } from 'react';

import { content } from './content';
import { Lines, Rise } from './Reveal';

export const Hero = forwardRef<HTMLElement>(function Hero(_, ref) {
  return (
    <section ref={ref} id="top" className="section hero">
      <div className="hero-body">
        <Rise delay={0.2}>
          <p className="eyebrow">
            <span>{content.location}</span>
            <span className="sep" />
            <span>2.5 years shipping production software</span>
          </p>
        </Rise>
        <Lines as="h1" className="display hero-title" lines={['Full Stack', 'Engineer']} delay={0.35} />
        <Rise delay={0.75} className="hero-foot">
          <p className="lede">{content.heroLine}</p>
          <div className="ctas">
            <a className="btn btn-solid" href="#work">
              See the work
            </a>
            <a className="btn btn-ghost" href={content.resume} target="_blank" rel="noreferrer">
              Résumé · PDF
            </a>
          </div>
        </Rise>
      </div>
      <div className="scroll-cue" aria-hidden>
        <span>Scroll to ride</span>
        <i />
      </div>
    </section>
  );
});

export const Work = forwardRef<HTMLElement>(function Work(_, ref) {
  return (
    <section ref={ref} id="work" className="section work">
      <div className="section-head">
        <span className="kicker">II — Selected work</span>
        <Lines as="h2" className="display h2" lines={['Things I built', 'and shipped']} />
      </div>
      <div className="work-list">
        {content.work.map((w, i) => (
          <Rise key={w.slug} delay={i * 0.12}>
            <a className="card" href={w.url} target="_blank" rel="noreferrer">
              <div className="card-media">
                <img src={w.img} alt={`${w.name} screenshot`} loading="lazy" />
              </div>
              <div className="card-body">
                <div className="card-meta">
                  <span>{w.kind}</span>
                  <span>{w.year}</span>
                </div>
                <h3>{w.name}</h3>
                <p>{w.summary}</p>
                <ul className="tags">
                  {w.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <span className="card-cta">Case study soon →</span>
              </div>
            </a>
          </Rise>
        ))}
      </div>
    </section>
  );
});

/** Statement whose words light up as it scrolls through the viewport. */
function ScrubText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
  const words = text.split(' ');
  return (
    <p ref={ref} className="scrub">
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  );
}

function Word({ children, progress, range }: { children: string; progress: ReturnType<typeof useScroll>['scrollYProgress']; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span style={{ opacity }} className="word">
      {children}{' '}
    </motion.span>
  );
}

export const Road = forwardRef<HTMLElement>(function Road(_, ref) {
  return (
    <section ref={ref} id="experience" className="section road">
      <div className="section-head">
        <span className="kicker">III — The road so far</span>
        <ScrubText text="I care about the whole journey of a product: the first sketch, the schema underneath it, the deploy at midnight, and the client call the morning after." />
      </div>
      <ol className="timeline">
        {content.experience.map((e, i) => (
          <Rise key={e.company} delay={i * 0.1}>
            <li className="tl-item">
              <span className="tl-period">{e.period}</span>
              <div>
                <h3>
                  {e.company} <span className="tl-role">· {e.role}</span>
                </h3>
                <p>{e.note}</p>
                {e.mode && <span className="tl-mode">{e.mode}</span>}
              </div>
            </li>
          </Rise>
        ))}
      </ol>
      <Rise>
        <ul className="stack">
          {content.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </Rise>
    </section>
  );
});

export const Contact = forwardRef<HTMLElement>(function Contact(_, ref) {
  return (
    <section ref={ref} id="contact" className="section contact">
      <span className="kicker">IV — A new day</span>
      <Lines as="h2" className="display contact-title" lines={["Let's build", 'something', 'that lasts.']} />
      <Rise delay={0.2} className="contact-foot">
        <a className="mail" href={`mailto:${content.email}`}>
          {content.email}
        </a>
        <div className="contact-links">
          {content.links.map((l) => (
            <a key={l.label} href={l.url} target="_blank" rel="noreferrer">
              {l.label} ↗
            </a>
          ))}
          <a href={content.resume} target="_blank" rel="noreferrer">
            Résumé ↗
          </a>
        </div>
        <p className="muted small">
          Based in Dhaka ({content.tz}). Remote-first, happy to overlap with your team&apos;s working hours.
        </p>
      </Rise>
    </section>
  );
});
