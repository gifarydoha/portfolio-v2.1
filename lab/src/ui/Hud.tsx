import { useEffect, useRef, useState } from 'react';

import { CHAPTERS, extra } from '../world/palette';
import { state } from '../world/state';
import { content } from './content';

function dhakaTime() {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' }).format(new Date());
}

/** In-world clock: interpolates between the chapter times as you ride. */
function worldClock(p: number) {
  let i = 0;
  while (i < CHAPTERS.length - 2 && p > CHAPTERS[i + 1].at) i++;
  const a = CHAPTERS[i];
  const b = CHAPTERS[i + 1];
  const t = Math.min(Math.max((p - a.at) / (b.at - a.at), 0), 1);
  const ma = a.clock[0] * 60 + a.clock[1];
  const mb = b.clock[0] * 60 + b.clock[1];
  const m = Math.round(ma + (mb - ma) * t) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function Hud() {
  const [local, setLocal] = useState(dhakaTime());
  const [chapter, setChapter] = useState(0);
  const clockRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => setLocal(dhakaTime()), 15000);
    return () => clearInterval(id);
  }, []);

  // one rAF loop drives the ink colour, world clock and progress bar without re-rendering React
  useEffect(() => {
    let raf = 0;
    let last = -1;
    const root = document.documentElement;
    const loop = () => {
      const p = state.smooth;
      root.style.setProperty('--ink', `#${extra.ink.getHexString()}`);
      const lum = extra.ink.r * 0.3 + extra.ink.g * 0.59 + extra.ink.b * 0.11;
      root.style.setProperty('--scrim', lum > 0.5 ? '0,0,0' : '255,255,255');
      if (clockRef.current) clockRef.current.textContent = worldClock(p);
      if (barRef.current) barRef.current.style.transform = `scaleY(${p})`;
      let c = 0;
      for (let i = 0; i < CHAPTERS.length; i++) if (p >= CHAPTERS[i].at - 0.14) c = i;
      if (c !== last) {
        last = c;
        setChapter(c);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <header className="hud-top">
        <a href="#top" className="wordmark">
          {content.short}
          <span className="wordmark-sub">{content.role}</span>
        </a>
        <div className="hud-right">
          <span className="status">
            <i className="dot" /> Open to remote roles
          </span>
          <span className="muted">
            Dhaka {local} · {content.tz}
          </span>
        </div>
      </header>

      <aside className="chapter-rail" aria-hidden>
        <div className="rail-track">
          <div className="rail-fill" ref={barRef} />
        </div>
        <ol>
          {CHAPTERS.map((c, i) => (
            <li key={c.numeral} className={i === chapter ? 'active' : ''}>
              <span className="num">{c.numeral}</span>
              <span className="label">{c.name}</span>
            </li>
          ))}
        </ol>
        <div className="world-clock">
          <span ref={clockRef}>17:40</span>
        </div>
      </aside>
    </>
  );
}
