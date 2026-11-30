'use client';

import { motion } from 'motion/react';

import { skillsSection } from '@/lib/content/skills';

import { MaskWords } from '../components/Reveal';

export default function Toolkit() {
  const { title, skills } = skillsSection;

  return (
    <section id="toolkit" className="wrap pt-28 sm:pt-44">
      <h2 className="display mb-12 text-[clamp(2.4rem,7vw,6rem)] capitalize">
        <MaskWords text={title} />
      </h2>

      <div className="grid gap-5 lg:grid-cols-2">
        {skills.map((s, i) => (
          <motion.article
            key={s.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-8% 0px' }}
            transition={{ duration: 0.9, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="group relative overflow-hidden rounded-3xl border border-line bg-surface p-7 sm:p-10"
          >
            <p className="label">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="display mt-3 text-[clamp(1.9rem,3.4vw,3rem)] capitalize">{s.title}</h3>

            <ul className="mt-6 space-y-2 text-[0.95rem] leading-relaxed text-dim">
              {s.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>

            <ul className="mt-8 flex flex-wrap gap-2">
              {s.softwareSkills.map((k) => (
                <motion.li
                  key={k.name}
                  whileHover={{ y: -4, scale: 1.04 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  className="cursor-default rounded-full border border-line bg-bg px-4 py-1.5 font-mono text-sm transition-colors hover:border-accent hover:text-accent"
                >
                  {k.name}
                </motion.li>
              ))}
            </ul>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
