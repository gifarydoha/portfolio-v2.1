'use client';

import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import Image from 'next/image';
import { useRef } from 'react';

import { aboutSection } from '@/lib/content/about';
import { author } from '@/lib/content/portfolio';
import { resumeFileName } from '@/lib/utils/config';

import { scrollToTarget } from '../lib/lenis';

// Keeps the wording of the original About copy.
const STATEMENT =
  "Hi, I'm Abu Jar Gifary Doha. I'm enthusiastic about creating visually appealing and user-friendly web applications. I specialize in responsive apps built with React.js, Next.js, Express.js, TailwindCSS and MongoDB, and I love collaborating with cross-functional teams to deliver high-quality products.";

function Word({ w, range, progress }: { w: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <span className="relative mr-[0.28em] inline-block">
      <motion.span style={{ opacity }}>{w}</motion.span>
    </span>
  );
}

export default function About() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] });
  const words = STATEMENT.split(' ');

  const photoRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: ph } = useScroll({ target: photoRef, offset: ['start end', 'end start'] });
  const py = useTransform(ph, [0, 1], reduce ? ['0%', '0%'] : ['8%', '-8%']);

  return (
    <section id="about" className="wrap pt-28 sm:pt-44">
      <p className="label mb-8">{aboutSection.title}</p>

      <div className="grid gap-14 lg:grid-cols-12">
        <div ref={ref} className="lg:col-span-8">
          <p className="display text-[clamp(1.9rem,4.4vw,4rem)] leading-[1.08]">
            {words.map((w, i) => (
              <Word
                key={i}
                w={w}
                progress={scrollYProgress}
                range={[i / words.length, Math.min(1, (i + 3) / words.length)]}
              />
            ))}
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <a
              href={`/${resumeFileName}`}
              download
              className="rounded-full bg-text px-5 py-2.5 text-sm font-medium text-bg transition-transform hover:scale-[1.04]"
            >
              Download resume
            </a>
            <button
              onClick={() => scrollToTarget('#work')}
              className="rounded-full border border-line px-5 py-2.5 text-sm transition-colors hover:border-accent hover:text-accent"
            >
              See the work →
            </button>
          </div>

          <div className="mt-14">
            <p className="label mb-4">{aboutSection.list.title}</p>
            <ul className="flex flex-wrap gap-2">
              {aboutSection.list.items.map((t) => (
                <li key={t} className="rounded-full border border-line px-4 py-1.5 font-mono text-sm text-dim">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-4">
          <motion.div
            ref={photoRef}
            initial={{ clipPath: 'inset(100% 0 0 0)' }}
            whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
            className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface"
          >
            <motion.div style={{ y: py }} className="absolute -inset-y-[10%] inset-x-0">
              <Image
                src={aboutSection.img}
                alt={author.name}
                fill
                sizes="(min-width: 1024px) 28vw, 90vw"
                className="object-cover"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
