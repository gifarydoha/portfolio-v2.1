/**
 * Optional case-study details, keyed by the project's slug (see
 * src/site/lib/slug.ts). Everything is optional: the /work/[slug] page only
 * renders the blocks that are filled in, so nothing is invented.
 *
 * Fill these in with the real story of each project, for example:
 *   role: 'Lead frontend developer'
 *   timeline: '3 months'
 *   challenge: 'What problem did the client have?'
 *   approach: ['Key decision 1', 'Key decision 2']
 *   outcome: 'What changed after launch? Use real numbers only.'
 *   gallery: ['https://…/screenshot-1.webp']
 */
export type CaseStudy = {
  role?: string;
  timeline?: string;
  challenge?: string;
  approach?: string[];
  outcome?: string;
  gallery?: string[];
};

export const caseStudies: Record<string, CaseStudy> = {
  suitshop: {},
  'dcs-alumni': {},
};
