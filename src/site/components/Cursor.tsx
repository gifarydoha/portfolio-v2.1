'use client';

import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';

/**
 * Small follower for fine pointers only. Grows over anything marked
 * data-cursor, and shows that attribute's value as a label.
 */
export default function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 520, damping: 38, mass: 0.35 });
  const sy = useSpring(y, { stiffness: 520, damping: 38, mass: 0.35 });
  const [label, setLabel] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;
    setEnabled(true);

    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      setLabel(t ? t.dataset.cursor || '' : null);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);

  if (!enabled) return null;
  const big = label !== null;

  return (
    <motion.div
      aria-hidden
      style={{ x: sx, y: sy }}
      className="pointer-events-none fixed left-0 top-0 z-[100]"
    >
      <motion.div
        animate={{
          width: big ? (label ? 84 : 44) : 10,
          height: big ? (label ? 84 : 44) : 10,
        }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className="-translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full bg-accent text-accent-ink"
      >
        {label ? (
          <span className="font-mono text-[0.65rem] uppercase tracking-widest">{label}</span>
        ) : null}
      </motion.div>
    </motion.div>
  );
}
