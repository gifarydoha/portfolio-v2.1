'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';

import { setLenis } from '../lib/lenis';

/** Inertial scrolling via Lenis. Disabled when the visitor prefers reduced motion. */
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    setLenis(lenis);

    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
