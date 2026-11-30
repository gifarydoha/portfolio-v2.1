import { motion, useInView } from 'motion/react';
import { ReactNode, useRef } from 'react';

const EASE = [0.33, 1, 0.68, 1] as const;

/** Line-by-line mask reveal: each line slides up out of an overflow-hidden wrapper. */
export function Lines({ lines, className, delay = 0, as: Tag = 'div' }: { lines: string[]; className?: string; delay?: number; as?: 'h1' | 'h2' | 'div' | 'p' }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  return (
    <Tag className={className} ref={ref as never}>
      {lines.map((l, i) => (
        <span key={i} className="line-mask">
          <motion.span
            className="line-inner"
            initial={{ y: '105%' }}
            animate={inView ? { y: '0%' } : { y: '105%' }}
            transition={{ duration: 1.1, ease: EASE, delay: delay + i * 0.09 }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Fade + rise for blocks of UI. */
export function Rise({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}
