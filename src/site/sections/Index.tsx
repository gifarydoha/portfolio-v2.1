'use client';

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'motion/react';
import Image from 'next/image';
import { useMemo, useState } from 'react';

import { projectsSection } from '@/lib/content/projects';
import { PROJECTS_INITIALLY } from '@/lib/utils/config';

import { MaskWords, Reveal } from '../components/Reveal';

/** Every other project as an index. On desktop a preview follows the pointer. */
export default function Index() {
  const { title, projects } = projectsSection;
  const sorted = useMemo(() => [...projects].sort((a, b) => b.year - a.year), [projects]);
  const [all, setAll] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const visible = all ? sorted : sorted.slice(0, PROJECTS_INITIALLY);
  const active = sorted.find((p) => p.id === hover);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.5 });

  return (
    <section
      id="projects"
      className="wrap pt-24 sm:pt-36"
      onPointerMove={(e) => {
        x.set(e.clientX + 28);
        y.set(e.clientY - 120);
      }}
    >
      <div className="mb-10 flex items-end justify-between gap-6">
        <h2 className="display text-[clamp(2.4rem,7vw,6rem)]">
          <MaskWords text={title} />
        </h2>
        <p className="label pb-2">{String(sorted.length).padStart(2, '0')} projects</p>
      </div>

      <ul className="border-t border-line" onPointerLeave={() => setHover(null)}>
        {visible.map((p, i) => (
          <motion.li
            key={p.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-5% 0px' }}
            transition={{ duration: 0.6, delay: (i % PROJECTS_INITIALLY) * 0.04, ease: [0.22, 1, 0.36, 1] }}
            onPointerEnter={() => setHover(p.id)}
            className="group border-b border-line"
          >
            <a
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="grid grid-cols-[3.2rem_1fr_auto] items-center gap-x-4 gap-y-2 py-6 transition-[padding,opacity] duration-500 ease-out sm:grid-cols-[5rem_1fr_1fr_auto] sm:py-8 group-hover:sm:pl-4"
            >
              <span className="font-mono text-xs text-dim">{p.year}</span>
              <span className="display text-[clamp(1.6rem,3.6vw,3rem)] transition-colors group-hover:text-accent">
                {p.name}
              </span>
              <span className="col-start-2 col-end-4 font-mono text-xs text-dim sm:col-auto sm:text-sm">
                {p.tags.join(' · ')}
              </span>
              <span aria-hidden className="justify-self-end text-2xl transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent">
                ↗
              </span>
            </a>
          </motion.li>
        ))}
      </ul>

      {sorted.length > PROJECTS_INITIALLY && (
        <Reveal className="mt-10 flex justify-center">
          <button
            onClick={() => setAll((a) => !a)}
            className="rounded-full border border-line px-6 py-3 text-sm transition-colors hover:border-accent hover:text-accent"
          >
            {all ? 'Show fewer' : `Show all ${sorted.length}`}
          </button>
        </Reveal>
      )}

      {/* hover preview, desktop pointers only */}
      <div className="pointer-events-none fixed left-0 top-0 z-30 hidden [@media(hover:hover)]:block">
        <motion.div style={{ x: sx, y: sy }}>
          <AnimatePresence>
            {active && (
              <motion.div
                key={active.id}
                initial={{ opacity: 0, scale: 0.85, rotate: -3 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-52 w-80 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl"
              >
                <Image src={active.img} alt="" fill sizes="320px" className="object-cover" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
