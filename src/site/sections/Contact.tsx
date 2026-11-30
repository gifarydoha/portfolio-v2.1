'use client';

import { motion } from 'motion/react';
import { useState } from 'react';

import { author, socialLinks } from '@/lib/content/portfolio';

import Clock from '../components/Clock';
import Magnetic from '../components/Magnetic';
import { MaskWords } from '../components/Reveal';
import { scrollToTarget } from '../lib/lenis';

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(author.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <section id="contact" className="relative mt-32 overflow-hidden border-t border-line pt-24 sm:mt-48 sm:pt-32">
      <div className="wrap">
        <p className="label mb-6">Get in touch</p>
        <h2 className="display text-[clamp(3rem,10.5vw,10rem)]">
          <MaskWords text="Let’s build" />
          <br />
          <span className="text-accent">
            <MaskWords text="something good." delay={0.2} />
          </span>
        </h2>

        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-6">
          <Magnetic>
            <a
              href={`mailto:${author.email}`}
              data-cursor=""
              className="inline-flex items-center gap-3 rounded-full bg-accent px-8 py-5 text-lg font-medium text-accent-ink"
            >
              {author.email} <span aria-hidden>↗</span>
            </a>
          </Magnetic>
          <button
            onClick={copy}
            className="rounded-full border border-line px-5 py-3 font-mono text-xs uppercase tracking-widest transition-colors hover:border-accent hover:text-accent"
          >
            {copied ? 'Copied ✓' : 'Copy email'}
          </button>
        </div>

        <ul className="mt-20 flex flex-wrap gap-x-10 gap-y-3 border-t border-line pt-8">
          {Object.entries(socialLinks).map(([name, url]) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 text-lg capitalize">
                <span className="relative">
                  {name}
                  <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out group-hover:scale-x-100" />
                </span>
                <span aria-hidden className="text-dim transition-colors group-hover:text-accent">↗</span>
              </a>
            </li>
          ))}
        </ul>

        <footer className="flex flex-wrap items-center justify-between gap-4 py-10">
          <p className="label">© {new Date().getFullYear()} Abu Jar Gifary Doha</p>
          <Clock className="label" />
          <motion.button
            whileHover={{ y: -3 }}
            onClick={() => scrollToTarget('#top')}
            className="label hover:text-accent"
          >
            Back to top ↑
          </motion.button>
        </footer>
      </div>
    </section>
  );
}
