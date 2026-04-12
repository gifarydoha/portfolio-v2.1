import { SkillsSectionType } from '@/lib/types/sections'
import { getDeterministicId } from '@/lib/utils/helper'

export const skillsSection: SkillsSectionType = {
    title: 'what i do',
    skills: [
    {
        id: getDeterministicId('full stack development'),
        title: 'full stack development',
        // animation lottie file: https://lottiefiles.com/
        lottie: {
        light: '/lotties/frontend.json',
        dark: '/lotties/frontend-dark.json',
        },
        points: [
        'Building RESTful APIs in Express',
        'Building responsive websites using Next.js',
        'Building responsive Single Page Application in React.js',
        ],
        softwareSkills: [
          // iconify icons: https://icon-sets.iconify.design/
        { name: 'html-5', icon: 'vscode-icons:file-type-html' },
        { name: 'CSS-3', icon: 'vscode-icons:file-type-css' },
        { name: 'javaScript', icon: 'vscode-icons:file-type-js-official' },
        { name: 'C++', icon: 'vscode-icons:file-type-cpp3'},
        { name: 'nodejs', icon: 'logos:nodejs-icon' },
        { name: 'reactjs', icon: 'logos:react' },
        { name: 'expressjs', icon: 'skill-icons:expressjs-dark' },
        { name: 'nextjs', icon: 'logos:nextjs-icon' },
        { name: 'tailwindcss', icon: 'logos:tailwindcss-icon' },
        // {
        //     name: 'typeScript',
        //     icon: 'vscode-icons:file-type-typescript-official',
        // }, 
          // { name: 'angularjs', icon: 'logos:angular-icon' },
        { name: 'redux', icon: 'logos:redux' },
        { name: 'database', icon: 'vscode-icons:file-type-sql' },
        {name: 'git & github', icon: 'devicon:git'}
        // { name: 'jest', icon: 'vscode-icons:file-type-jest' },
        ],
    },
    {
        id: getDeterministicId('UI/UX designing'),
        title: 'UI/UX designing',
        lottie: {
        light: '/lotties/web-designer-light.json',
        dark: '/lotties/web-designer.json',
        },
        points: [
        'Experience in designing user-friendly interfaces with figma',
        'Love to provide visually pleasing ui design solution for team',
        'Experience in developing design systems and style guides',
        ],
        softwareSkills: [
        { name: 'figma', icon: 'logos:figma' },
        { name: 'adobe illustrator', icon: 'logos:adobe-illustrator' },
        { name: 'adobe photoshop', icon: 'logos:adobe-photoshop' },
        ],
    },
    ],
};
