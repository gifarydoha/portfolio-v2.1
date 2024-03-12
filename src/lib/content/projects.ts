import { ProjectsSectionType } from '@/lib/types/sections';
import { getId } from '@/lib/utils/helper';

export const projectsSection: ProjectsSectionType = {
  title: 'Other Projects',
  projects: [
    {
      id: getId(),
      name: 'Silver Sports',
      url: 'https://silver-sports.web.app/',
      repo: 'https://github.com/Doha0/silver-sports',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710140846/Portfolio%20Images/Project-images/wyhmqiipgd2slyxs6lco.webp',
      year: 2023,
      tags: ['CSS Animations', 'Sass'],
    },

    {
      id: getId(),
      name: 'Toy Tronic',
      url: 'https://toy-tronic.web.app/',
      repo: 'https://github.com/Doha0/ToyTronic',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710147333/Portfolio%20Images/Project-images/kayyutyixv3dxjkhvyfx.webp',
      year: 2023,
      tags: ['React', 'Tailwind'],
    },
    {
      id: getId(),
      name: 'Delight Chef',
      url: 'https://delight-chef.web.app/',
      repo: 'https://github.com/Doha0/Delight-chef',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710146047/Portfolio%20Images/Project-images/lmqwnhcnnwi4oq3gpxyr.webp',
      year: 2023,
      tags: ['CSS Animations', 'Sass'],
    },

    {
      id: getId(),
      name: 'G3-Architect',
      url: 'https://doha0.github.io/g3-architects/index.html',
      repo: 'https://github.com/Doha0/g3-architects',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710147715/Portfolio%20Images/Project-images/uekjcbyeb8z2i0h7kll9.webp',
      year: 2023,
      tags: ['Nextjs', 'Sass'],
    },
    {
      id: getId(),
      name: 'Ama-zone',
      url: 'https://doha0-ama-zone.netlify.app/',
      repo: 'https://github.com/Doha0/amazone-clone-app',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710145426/Portfolio%20Images/Project-images/faxqsgiipzek4uauwgot.webp',
      year: 2023,
      tags: ['React', 'Sass'],
    },
    {
      id: getId(),
      name: 'Tropical Destination',
      url: 'https://tropical-destination.netlify.app/',
      repo: 'https://github.com/Doha0/Tropical_Destination',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710145425/Portfolio%20Images/Project-images/rf8snvsuhoqdga5gmmz7.webp',
      year: 2023,
      tags: ['React', 'Sass'],
    },
  ],
};
