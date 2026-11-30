'use client';

import { motion, useScroll, useSpring } from 'motion/react';
import { useRef } from 'react';

import { experienceSection } from '@/lib/content/experience';

import { MaskWords, Reveal } from '../components/Reveal';

export default function Experience() {
  const { title, experiences } = experienceSection;
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] });
  const line = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });

  return (
    <section id="experience" className="wrap pt-28 sm:pt-44">
      <h2 className="display mb-14 text-[clamp(2.4rem,7vw,6rem)] capitalize">
        <MaskWords text={title} />
      </h2>

      <ol ref={ref} className="relative pl-8 sm:pl-14">
        <span aria-hidden className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-line sm:left-[15px]" />
        <motion.span
          aria-hidden
          style={{ scaleY: line }}
          className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px origin-top bg-accent sm:left-[15px]"
        />

        {experiences.map((e) => (
          <li key={e.company} className="relative pb-16 last:pb-0">
            <span aria-hidden className="absolute -left-8 top-2.5 h-[15px] w-[15px] rounded-full border-2 border-accent bg-bg sm:-left-14 sm:h-[31px] sm:w-[31px]" />
            <Reveal>
              <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
                <h3 className="display text-[clamp(1.8rem,4vw,3.2rem)]">{e.role}</h3>
                <p className="label">
                  {String(e.started)} — {String(e.upto)}
                </p>
              </div>
              <a
                href={e.companyUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-lg text-accent underline-offset-4 hover:underline"
              >
                @ {e.company}
              </a>
              <ul className="mt-6 max-w-3xl space-y-3 text-[0.98rem] leading-relaxed text-dim">
                {e.tasks.map((t) => (
                  <li key={t} className="flex gap-3">
                    <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-accent" />
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
