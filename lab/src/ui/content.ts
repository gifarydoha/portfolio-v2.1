/**
 * Preview copy. Facts come from the handoff v3.1 and src/lib/content/*.
 * Items marked TODO need Doha to confirm before this moves into the real site.
 */
export const content = {
  name: 'Abu Jar Gifary Doha',
  short: 'Doha',
  role: 'Full Stack Engineer',
  location: 'Dhaka, Bangladesh',
  tz: 'UTC+6',
  email: 'gifarydoha@gmail.com',
  resume: '/resume.pdf',
  heroLine:
    'I build web products end to end — interfaces people enjoy using, APIs that hold up under real traffic, and the infrastructure that keeps them running.',
  links: [
    { label: 'GitHub', url: 'https://github.com/gifarydoha' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/gifarydoha/' },
  ],
  work: [
    {
      slug: 'suitshop',
      name: 'Suitshop',
      kind: 'E-commerce · Tailoring',
      year: '2024', // TODO confirm
      summary:
        'Planned the milestones, led a cross-functional team, set up the design system, built the storefront and wired in order processing for a Bangladeshi tailoring company.',
      stack: ['React', 'Redux', 'Express', 'Tailwind'],
      url: 'https://suitshop.vercel.app/',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710149097/Portfolio%20Images/Project-images/bus8qxxrnzdqdchhb6up.webp',
    },
    {
      slug: 'dcs-alumni',
      name: 'DCS Alumni',
      kind: 'Community platform',
      year: '2024', // TODO confirm
      summary:
        'Admin dashboard, member profiles, social connections and event management for the Dhaka Collegiate School alumni association.',
      stack: ['JavaScript', 'jQuery', 'Tailwind'],
      url: 'https://dcs-alumni.org/',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/q_auto/f_auto/v1776021597/Portfolio%20Images/Project-images/dcs-alumni.org_jbdbpz.webp',
    },
  ],
  experience: [
    {
      company: 'Autofy Solutions',
      role: 'Full Stack Engineer', // TODO confirm title
      period: 'Now', // TODO start date
      mode: 'Onsite · Dhaka',
      note: 'System-level decisions across products; managing several client projects end to end.',
    },
    {
      company: 'Smart Field Service',
      role: 'Software Developer',
      period: 'Feb 2025 —', // TODO end date
      mode: '',
      note: 'Design system and interfaces for a large-scale medical application; led a cross-functional design team.',
    },
    {
      company: 'JRK International',
      role: 'Junior Software Developer',
      period: 'May 2024 — Jan 2025',
      mode: '',
      note: 'Dynamic web apps in React and vanilla JS, integrated closely with the backend team.',
    },
  ],
  stack: ['React', 'Next.js', 'Vue', 'Nuxt', 'TypeScript', 'Node.js', 'NestJS', 'PHP · CodeIgniter', 'PostgreSQL', 'MySQL', 'Tailwind', 'Cloudflare', 'AWS'],
};
