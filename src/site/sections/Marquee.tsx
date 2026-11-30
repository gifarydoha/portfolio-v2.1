'use client';

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { useRef } from 'react';

import { skillsSection } from '@/lib/content/skills';

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

/** Tech ticker. Speeds up and flips direction with scroll velocity. */
export default function Marquee() {
  const reduce = useReducedMotion();
  const items = Array.from(
    new Set(skillsSection.skills.flatMap((s) => s.softwareSkills.map((k) => k.name))),
  );

  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const boost = useTransform(smooth, [0, 1000], [0, 4], { clamp: false });
  const dir = useRef(1);
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = dir.current * -2.2 * (delta / 1000);
    const b = boost.get();
    if (b < 0) dir.current = -1;
    else if (b > 0) dir.current = 1;
    move += dir.current * move * b;
    base.set(base.get() + move);
  });

  const row = (
    <>
      {items.map((t) => (
        <span key={t} className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
          <span className="display text-[clamp(2.4rem,6vw,5rem)] uppercase">{t}</span>
          <span aria-hidden className="h-2 w-2 rotate-45 bg-accent" />
        </span>
      ))}
    </>
  );

  return (
    <section aria-label="Technologies" className="overflow-hidden border-y border-line py-6 sm:py-8">
      <motion.div style={{ x }} className="flex w-max whitespace-nowrap">
        <div className="flex">{row}</div>
        <div className="flex" aria-hidden>
          {row}
        </div>
      </motion.div>
    </section>
  );
}
