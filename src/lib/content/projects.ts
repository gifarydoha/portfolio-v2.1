import { ProjectsSectionType } from '@/lib/types/sections';
import { getDeterministicId } from '@/lib/utils/helper';

export const projectsSection: ProjectsSectionType = {
  title: 'Other Projects',
  projects: [
    {
      id: getDeterministicId('Silver Sports'),
      name: 'Silver Sports',
      url: 'https://silver-sports.web.app/',
      repo: 'https://github.com/gifarydoha/silver-sports',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710140846/Portfolio%20Images/Project-images/wyhmqiipgd2slyxs6lco.webp',
      year: 2023,
      tags: ['CSS Animations', 'React'],
    },

    {
      id: getDeterministicId('Farvest'),
      name: 'Farvest',
      url: 'https://farvest.vercel.app/',
      repo: 'https://github.com/gifarydoha/farvest-client',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1754017835/Portfolio%20Images/Project-images/farvest_frccwg.webp',
      year: 2024,
      tags: ['Tailwind', 'Nextjs', 'NextAuth'],
    },
    {
      id: getDeterministicId('Toy Tronic'),
      name: 'Toy Tronic',
      url: 'https://toy-tronic.web.app/',
      repo: 'https://github.com/gifarydoha/ToyTronic',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710147333/Portfolio%20Images/Project-images/kayyutyixv3dxjkhvyfx.webp',
      year: 2023,
      tags: ['React', 'Tailwind'],
    },
    {
      id: getDeterministicId('Delight Chef'),
      name: 'Delight Chef',
      url: 'https://delight-chef.web.app/',
      repo: 'https://github.com/gifarydoha/Delight-chef',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710146047/Portfolio%20Images/Project-images/lmqwnhcnnwi4oq3gpxyr.webp',
      year: 2023,
      tags: ['CSS Animations', 'Sass'],
    },

    {
      id: getDeterministicId('G3-Architect'),
      name: 'G3-Architect',
      url: 'https://gifarydoha.github.io/g3-architects/index.html',
      repo: 'https://github.com/gifarydoha/g3-architects',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710147715/Portfolio%20Images/Project-images/uekjcbyeb8z2i0h7kll9.webp',
      year: 2023,
      tags: ['Nextjs', 'Sass'],
    },
    {
      id: getDeterministicId('Ama-zone'),
      name: 'Ama-zone',
      url: 'https://gifarydoha-ama-zone.netlify.app/',
      repo: 'https://github.com/gifarydoha/amazone-clone-app',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710145426/Portfolio%20Images/Project-images/faxqsgiipzek4uauwgot.webp',
      year: 2023,
      tags: ['React', 'Sass'],
    },
    {
      id: getDeterministicId('Tropical Destination'),
      name: 'Tropical Destination',
      url: 'https://tropical-destination.netlify.app/',
      repo: 'https://github.com/gifarydoha/Tropical_Destination',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710145425/Portfolio%20Images/Project-images/rf8snvsuhoqdga5gmmz7.webp',
      year: 2023,
      tags: ['React', 'Sass'],
    },
  ],
};
