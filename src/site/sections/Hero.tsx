'use client';

import {
  motion,
  MotionValue,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { useEffect, useRef } from 'react';

import { heroSection } from '@/lib/content/hero';

import Clock from '../components/Clock';
import { MaskWords } from '../components/Reveal';

const WORD = 'DOHA'.split('');

/**
 * One letter. Its weight and width follow how close the pointer is, so the
 * word swells under the cursor. This is the hero's one signature move.
 */
function Letter({
  ch,
  index,
  px,
  py,
  still,
}: {
  ch: string;
  index: number;
  px: MotionValue<number>;
  py: MotionValue<number>;
  still: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const near = useMotionValue(still ? 0.35 : 0);
  const eased = useSpring(near, { stiffness: 150, damping: 17, mass: 0.6 });
  const wght = useTransform(eased, [0, 1], [230, 800]);
  const wdth = useTransform(eased, [0, 1], [76, 100]);
  const settings = useTransform([wght, wdth], ([w, d]) => `"wght" ${Math.round(w as number)}, "wdth" ${Math.round(d as number)}`);

  useEffect(() => {
    if (still) return;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const d = Math.hypot(px.get() - (r.left + r.width / 2), py.get() - (r.top + r.height / 2));
      near.set(Math.max(0, 1 - d / Math.max(320, r.width * 1.6)));
    };
    const a = px.on('change', update);
    const b = py.on('change', update);
    return () => {
      a();
      b();
    };
  }, [px, py, near, still]);

  return (
    <span className="-mx-[0.05em] inline-block overflow-hidden px-[0.05em] pb-[0.06em]">
      <motion.span
        ref={ref}
        className="inline-block"
        initial={{ y: '105%' }}
        animate={{ y: 0 }}
        transition={{ duration: 1.1, delay: 0.15 + index * 0.09, ease: [0.22, 1, 0.36, 1] }}
        style={{ fontVariationSettings: settings }}
      >
        {ch}
      </motion.span>
    </span>
  );
}

export default function Hero() {
  const { subtitle, title, tagline, description, specialText } = heroSection;
  const reduce = useReducedMotion() ?? false;
  const wordRef = useRef<HTMLHeadingElement>(null);

  // Real pointer when there is one; otherwise a "ghost" pointer glides over the word
  const px = useMotionValue(-9999);
  const py = useMotionValue(-9999);
  const lastMove = useRef(0);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      lastMove.current = performance.now();
      px.set(e.clientX);
      py.set(e.clientY);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [px, py]);

  useAnimationFrame((t) => {
    if (reduce || !wordRef.current) return;
    if (performance.now() - lastMove.current < 2600) return;
    const r = wordRef.current.getBoundingClientRect();
    if (r.bottom < 0) return;
    px.set(r.left + r.width * (0.5 + 0.55 * Math.sin(t / 1500)));
    py.set(r.top + r.height * 0.5);
  });

  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pb-10 pt-28 sm:pb-14">
      {/* a single warm light, not a gradient wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[20%] top-[8%] h-[60vmax] w-[60vmax] rounded-full opacity-[0.16] blur-[110px]"
        style={{ background: 'radial-gradient(closest-side, var(--color-accent), transparent)' }}
      />

      <div className="wrap relative">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 sm:mb-10">
          <p className="label">
            {subtitle} <span className="text-text">{title}</span>
          </p>
          <p className="label flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {specialText}
          </p>
        </div>

        <h1
          ref={wordRef}
          aria-label="Doha"
          className="select-none text-center leading-[0.78] tracking-[-0.045em]"
          style={{ fontSize: 'clamp(6.5rem, 34vw, 33rem)' }}
        >
          {WORD.map((ch, i) => (
            <Letter key={i} ch={ch} index={i} px={px} py={py} still={reduce} />
          ))}
        </h1>

        <div className="mt-10 grid gap-8 border-t border-line pt-6 md:grid-cols-12 md:gap-6">
          <p className="display max-w-2xl text-[clamp(1.5rem,3.1vw,2.6rem)] md:col-span-7">
            <MaskWords text={tagline ?? ''} delay={0.9} />
          </p>
          <div className="md:col-span-4 md:col-start-9">
            <p className="text-[0.95rem] leading-relaxed text-dim">{description}</p>
            <div className="mt-6 flex items-center justify-between">
              <Clock className="label" />
              <a href="#work" className="label flex items-center gap-2 text-text" data-cursor="">
                Scroll
                <motion.span aria-hidden animate={{ y: [0, 5, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
                  ↓
                </motion.span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
