import Lenis from 'lenis';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';

import { Hud } from './ui/Hud';
import { Contact, Hero, Road, Work } from './ui/Sections';
import { CHAPTERS } from './world/palette';
import { detectTier, state } from './world/state';

const World = lazy(() => import('./world/World'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function App() {
  const tier = useMemo(detectTier, []);
  const hideUi = useMemo(() => new URLSearchParams(window.location.search).get('ui') === '0', []);
  const [webgl] = useState(hasWebGL);
  const hero = useRef<HTMLElement>(null);
  const work = useRef<HTMLElement>(null);
  const road = useRef<HTMLElement>(null);
  const contact = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({ autoRaf: true, lerp: reduce ? 1 : 0.085, smoothWheel: !reduce });

    // Map scroll position → ride progress through anchors, so each section
    // sits on its chapter's time of day regardless of how tall it is.
    const anchors = () => {
      const mid = (el: HTMLElement | null) => (el ? el.offsetTop + el.offsetHeight / 2 - window.innerHeight / 2 : 0);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return [
        [0, CHAPTERS[0].at],
        [mid(work.current), CHAPTERS[1].at],
        [mid(road.current), CHAPTERS[2].at],
        [max, CHAPTERS[3].at],
      ] as const;
    };
    let a = anchors();
    const onScroll = () => {
      const y = window.scrollY;
      let i = 0;
      while (i < a.length - 2 && y > a[i + 1][0]) i++;
      const [y0, p0] = a[i];
      const [y1, p1] = a[i + 1];
      const t = Math.min(Math.max((y - y0) / Math.max(y1 - y0, 1), 0), 1);
      state.progress = p0 + (p1 - p0) * t;
    };
    const onResize = () => {
      a = anchors();
      onScroll();
    };
    lenis.on('scroll', onScroll);
    window.addEventListener('resize', onResize);
    onResize();

    // anchor links go through Lenis
    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      e.preventDefault();
      lenis.scrollTo(link.getAttribute('href')!, { duration: 2.4 });
    };
    document.addEventListener('click', onClick);

    const onMove = (e: PointerEvent) => {
      state.pointerActive = e.pointerType === 'mouse';
    };
    const onLeave = () => (state.pointerActive = false);
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a,button')) return;
      state.gust = 1;
    };
    window.addEventListener('pointermove', onMove);
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);

    // expose for automated screenshots of each chapter
    (window as unknown as { __lenis: Lenis }).__lenis = lenis;

    return () => {
      lenis.destroy();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('click', onClick);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
    };
  }, []);

  return (
    <>
      <div className="world" aria-hidden>
        {webgl ? (
          <Suspense fallback={null}>
            <World tier={tier} />
          </Suspense>
        ) : (
          <div className="world-fallback" />
        )}
      </div>
      {!hideUi && <Hud />}
      <main style={hideUi ? { opacity: 0 } : undefined}>
        <Hero ref={hero} />
        <div className="breath" />
        <Work ref={work} />
        <div className="breath" />
        <Road ref={road} />
        <div className="breath" />
        <Contact ref={contact} />
      </main>
      <div className="tier-badge">lab preview · tier {tier}</div>
    </>
  );
}
