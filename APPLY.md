# Portfolio redesign, milestone 1

Copy everything in this folder over the root of your repo (same paths), on the `claude` branch:

    git checkout claude
    cp -r portfolio-redesign/* .          # run from the folder that contains both
    yarn install                          # or npm install
    yarn build && yarn dev
    git add -A && git commit -m "feat(redesign): new design system, hero, sections, case studies"
    git push origin claude

Replaces: package.json (adds motion, lenis, fontsource fonts), tailwind.config.js,
src/app/layout.tsx, src/app/page.tsx, src/app/not-found.tsx.
Adds: src/site/**, src/styles/site.css, src/lib/content/case-studies.ts, src/app/work/[slug]/page.tsx.
Your content files in src/lib/content/* are untouched.
Old src/containers and src/components are now unused; they are left in place for a later cleanup commit.
