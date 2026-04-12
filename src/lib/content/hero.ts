import { HeroSectionType } from '@/lib/types/sections'
import { resumeFileName } from '@/lib/utils/config'

export const heroSection: HeroSectionType = {
    subtitle: "Hello, I'm",
    title: 'Abu Jar Gifary Doha',
    tagline: 'I love the process of turning ideas into web application.',
    description:
    "I'm a passionate full-stack web developer with experience using React.js, Node.js, Next.js, and TailwindCSS. I also have skills in UI/UX design, allowing me to create visually appealing web applications.",
    specialText: 'Currently available for a job & freelance',
    cta: {
        title: 'view resume',
        url: `/${resumeFileName}`,
        hideInDesktop: true,
    },
};