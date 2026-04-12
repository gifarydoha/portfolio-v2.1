import { author } from '@/lib/content/portfolio';
import { ContactSectionType } from '@/lib/types/sections';

// console.log(author);

export const contactSection: ContactSectionType = {
  title: 'get in touch',
  subtitle: "what's next",
  paragraphs: [
    'I’m currently looking for a job or any new opportunities.',
    'Whether you have a project to discuss or just want to say hello, my inbox is always open!',
  ],
  link: `mailto:${author.email}`,
};
