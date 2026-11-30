'use client';

import { motion, useReducedMotion, useScroll, useTransform, MotionValue } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';

import featuredProjectsSection from '@/lib/content/featured-projects';
import type { FeaturedProjectType } from '@/lib/types';

import { MaskWords } from '../components/Reveal';
import { slugify } from '../lib/slug';

function Card({
  project,
  i,
  total,
  progress,
  reduce,
}: {
  project: FeaturedProjectType;
  i: number;
  total: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  // Each card shrinks a touch as the next one slides over it.
  const target = 1 - (total - 1 - i) * 0.045;
  const scale = useTransform(progress, [i / total, 1], [1, reduce ? 1 : target]);
  const imgRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: imgRef, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-9%', '9%']);
  const slug = slugify(project.name);

  return (
    <div className="sticky" style={{ top: `calc(11vh + ${i * 26}px)` }}>
      <motion.article
        style={{ scale, transformOrigin: 'top center' }}
        className="overflow-hidden rounded-[1.75rem] border border-line bg-surface"
      >
        <div className="grid lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-10 p-6 sm:p-10 lg:col-span-5">
            <div>
              <p className="label">
                {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </p>
              <h3 className="display mt-4 text-[clamp(2.6rem,6vw,5.2rem)]">{project.name}</h3>
              <p className="mt-5 max-w-md text-lg leading-snug">{project.description}</p>
              {project.tasks && (
                <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-dim">{project.tasks}</p>
              )}
            </div>

            <div>
              <ul className="flex flex-wrap gap-2">
                {project.tags.map((t) => (
                  <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-dim">
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={`/work/${slug}`}
                  className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition-transform hover:scale-[1.04]"
                >
                  Case study
                </Link>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-line px-5 py-2.5 text-sm transition-colors hover:border-accent hover:text-accent"
                >
                  Live site ↗
                </a>
              </div>
            </div>
          </div>

          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            data-cursor="Visit"
            aria-label={`Open ${project.name}`}
            className="relative block min-h-[18rem] overflow-hidden bg-bg-secondary lg:col-span-7 lg:min-h-[32rem]"
          >
            <div ref={imgRef} className="absolute inset-0">
              <motion.div style={{ y: imgY }} className="absolute -inset-x-0 -inset-y-[10%]">
                <Image
                  src={project.img}
                  alt={`${project.name} website preview`}
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                  priority={i === 0}
                />
              </motion.div>
            </div>
          </a>
        </div>
      </motion.article>
    </div>
  );
}

export default function Work() {
  const { title, projects } = featuredProjectsSection;
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  return (
    <section id="work" className="wrap pt-24 sm:pt-36">
      <div className="mb-12 flex items-end justify-between gap-6 sm:mb-16">
        <h2 className="display text-[clamp(2.8rem,9vw,8rem)]">
          <MaskWords text={title} />
        </h2>
        <p className="label hidden pb-3 sm:block">Selected work ({String(projects.length).padStart(2, '0')})</p>
      </div>

      <div ref={ref} className="relative space-y-8 pb-[8vh]">
        {projects.map((p, i) => (
          <Card key={p.id} project={p} i={i} total={projects.length} progress={scrollYProgress} reduce={reduce} />
        ))}
      </div>
    </section>
  );
}
