import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { caseStudies } from '@/lib/content/case-studies';
import featuredProjectsSection from '@/lib/content/featured-projects';

import { MaskWords, Reveal } from '@/site/components/Reveal';
import { slugify } from '@/site/lib/slug';

type Params = { params: Promise<{ slug: string }> };

const all = featuredProjectsSection.projects;
const find = (slug: string) => all.find((p) => slugify(p.name) === slug);

export const dynamicParams = false;

export function generateStaticParams() {
  return all.map((p) => ({ slug: slugify(p.name) }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = find(slug);
  if (!p) return {};
  return {
    title: `${p.name} | Case study · Abu Jar Gifary Doha`,
    description: p.description,
    openGraph: { images: p.img },
  };
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params;
  const project = find(slug);
  if (!project) notFound();

  const extra = caseStudies[slug] ?? {};
  const index = all.findIndex((p) => p.id === project.id);
  const next = all[(index + 1) % all.length];

  const facts: [string, string][] = [
    ['Role', extra.role ?? ''],
    ['Timeline', extra.timeline ?? ''],
    ['Stack', project.tags.join(', ')],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <main className="pb-24">
      <div className="wrap pt-8">
        <Link href="/#work" className="label inline-flex items-center gap-2 transition-colors hover:text-accent">
          ← All work
        </Link>
      </div>

      <header className="wrap pt-16 sm:pt-28">
        <p className="label">Case study</p>
        <h1 className="display mt-5 text-[clamp(3.4rem,13vw,12rem)]">
          <MaskWords text={project.name} />
        </h1>
        <p className="mt-8 max-w-2xl text-xl leading-snug sm:text-2xl">{project.description}</p>
      </header>

      <Reveal className="wrap mt-14">
        <a
          href={project.url}
          target="_blank"
          rel="noreferrer"
          data-cursor="Visit"
          className="relative block aspect-[16/10] overflow-hidden rounded-3xl border border-line bg-surface"
        >
          <Image
            src={project.img}
            alt={`${project.name} website preview`}
            fill
            priority
            sizes="(min-width: 1400px) 1300px, 100vw"
            className="object-cover"
          />
        </a>
      </Reveal>

      <div className="wrap mt-20 grid gap-14 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <dl className="space-y-6 border-t border-line pt-6">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="label">{k}</dt>
                <dd className="mt-1.5 text-lg">{v}</dd>
              </div>
            ))}
          </dl>
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-block rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-ink transition-transform hover:scale-[1.04]"
          >
            Visit live site ↗
          </a>
        </aside>

        <div className="space-y-16 lg:col-span-8">
          {extra.challenge && (
            <Reveal>
              <h2 className="label mb-4">The challenge</h2>
              <p className="text-xl leading-relaxed sm:text-2xl">{extra.challenge}</p>
            </Reveal>
          )}

          {project.tasks && (
            <Reveal>
              <h2 className="label mb-4">What I did</h2>
              <p className="text-xl leading-relaxed sm:text-2xl">{project.tasks}</p>
            </Reveal>
          )}

          {extra.approach && extra.approach.length > 0 && (
            <Reveal>
              <h2 className="label mb-4">Approach</h2>
              <ul className="space-y-4">
                {extra.approach.map((a) => (
                  <li key={a} className="flex gap-4 text-lg leading-relaxed text-dim">
                    <span aria-hidden className="mt-[0.8em] h-px w-6 shrink-0 bg-accent" />
                    {a}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {extra.outcome && (
            <Reveal>
              <h2 className="label mb-4">Outcome</h2>
              <p className="text-xl leading-relaxed sm:text-2xl">{extra.outcome}</p>
            </Reveal>
          )}
        </div>
      </div>

      {extra.gallery && extra.gallery.length > 0 && (
        <div className="wrap mt-20 grid gap-5 sm:grid-cols-2">
          {extra.gallery.map((src) => (
            <Reveal key={src}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface">
                <Image src={src} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
            </Reveal>
          ))}
        </div>
      )}

      <section className="wrap mt-32 border-t border-line pt-10">
        <p className="label">Next project</p>
        <Link
          href={`/work/${slugify(next.name)}`}
          data-cursor="Open"
          className="display mt-4 block text-[clamp(3rem,10vw,9rem)] transition-colors hover:text-accent"
        >
          {next.name} →
        </Link>
      </section>
    </main>
  );
}
