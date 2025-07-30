import { ExperienceSectionType } from '@/lib/types/sections';

export const experienceSection: ExperienceSectionType = {
  title: "where i've worked",
  experiences: [
    {
      company: 'Smart Field Service',
      companyUrl: 'https://www.smartfieldservice.com/',
      role: 'Software Developer',
      started: 'Feb 2025',
      upto: 'present',
      tasks: [
        'Implemented UI components with ReactJS & Next.js, & Tailwind CSS.',
        'Created and maintained design systems that separates design logic.',
        'Understanding client needs and proposing effective solutions, which also involves strategising and planning.',
        'Lead a cross-functional team of developers and designers in the creation of a SaaS product.',
      ],
    },
    {
      company: 'JRK International Ltd',
      companyUrl: 'https://jrkint.com/',
      role: 'Junior Software Developer',
      started: 'May 2024',
      upto: 'January 2025',
      tasks: [
        'Developed dynamic web applications using Vanilla JavaScript, ReactJS and Tailwind CSS.',
        'Designed responsive & adaptive webpages that amaze users & work smoothly on all devices.',
        'Collaborated with backend developers for seamless frontend integration to achieve goals.',
      ],
    },
    // ,
    // {
    //   company: 'webnetics',
    //   companyUrl: 'https://webnetic.vercel.app/',
    //   role: 'frontend developer',
    //   started: 'june 2022',
    //   upto: 'january 2023',
    //   tasks: [
    //     'Built static frontend UI from the ground up using Next.js and Figma handover designs.',
    //     'Architected the folder structure and initial setup of the app.',
    //     'Reviewed and approved multiple Pull requests.',
    //     'Worked remotely with a distributed team from around the globe, collaborating closely using screen-sharing.',
    //   ],
    // },
  ],
};
