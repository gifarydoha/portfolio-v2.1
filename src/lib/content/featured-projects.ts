import { FeaturedProjectsSectionType } from '@/lib/types/sections';
import { getDeterministicId } from '@/lib/utils/helper';

const featuredProjectsSection: FeaturedProjectsSectionType = {
  title: 'Recent projects',
  projects: [
    {
      id: getDeterministicId('Suitshop'),
      name: 'Suitshop',
      description: 'Suitshop is Bangladesh based tailoring company',
      tasks:
        'I strategically planned project milestones, led a cross-functional team, established a design system, developed the website, and integrated order processing.',
      url: 'https://suitshop.vercel.app/',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710149097/Portfolio%20Images/Project-images/bus8qxxrnzdqdchhb6up.webp',
      tags: ['TailwindCSS', 'ReactJS', 'Redux', 'ExpressJS'],
    },
    {
      id: getDeterministicId('DCSAlumni'),
      name: 'DCS Alumni',
      description: 'Dhaka Collegiate School Alumni Association is an online alumni platform',
      tasks:
        'Developed interactive admin dashboard, user profile, social connection, event management and other interfaces using HTML, CSS, and pure JavaScript.',
      url: 'https://dcs-alumni.org/',
      img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/q_auto/f_auto/v1776021597/Portfolio%20Images/Project-images/dcs-alumni.org_jbdbpz.webp',
      tags: ['TailwindCSS', 'Vanilla JS', 'JQuery'],
    },
    // {
    //   id: getDeterministicId('Galaxy Meet'),
    //   name: 'Galaxy Meet',
    //   description: 'Galaxy Meet is an online meeting application',
    //   tasks:
    //     'Lead frontend team to create eye pleasing ui, Implemented authentication, created UI components in the Dashboard, and Managed user data using Redux.',
    //   url: 'https://galaxy-meeting-app.web.app/',
    //   img: 'https://res.cloudinary.com/dpeoxmblg/image/upload/v1710153276/Portfolio%20Images/Project-images/uws8lsuzbloxku2yznzm.webp',
    //   tags: ['TailwindCSS', 'ReactJS', 'Redux', 'ExpressJS', 'WebRTC'],
    // },
  ],
};

export default featuredProjectsSection;
