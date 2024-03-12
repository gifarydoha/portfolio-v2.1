import { FeaturedProjectsSectionType } from '@/lib/types/sections';
import { getId } from '@/lib/utils/helper';

const featuredProjectsSection: FeaturedProjectsSectionType = {
  title: 'Recent projects',
  projects: [
    {
      id: getId(),
      name: 'Seasky',
      description: 'Seasky is Bangladesh based tailoring company',
      tasks:
        'I strategically planned project milestones, led a cross-functional team, established a design system, developed the website, and integrated order processing.',
      url: 'https://seasky1.vercel.app/',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710149097/Portfolio%20Images/Project-images/bus8qxxrnzdqdchhb6up.webp',
      tags: ['TailwindCSS', 'ReactJS', 'Redux', 'ExpressJS'],
    },
    {
      id: getId(),
      name: 'Galaxy Meet',
      description: 'Galaxy Meet is an online meeting application',
      tasks:
        'Lead frontend team to create eye pleasing ui, Implemented authentication, created UI components in the Dashboard, and Managed user data using Redux.',
      url: 'https://galaxy-meeting-app.web.app/',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710153276/Portfolio%20Images/Project-images/uws8lsuzbloxku2yznzm.webp',
      tags: ['TailwindCSS', 'ReactJS', 'Redux', 'ExpressJS', 'WebRTC'],
    },
  ],
};

export default featuredProjectsSection;
