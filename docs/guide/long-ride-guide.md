# The Long Ride: guide and milestone plan

**Version 2.0 · 1 December 2026** (v1.0 was 30 Nov 2026)
Owner: Doha · Branch: `claude` · Preview: `lab/` (`cd lab && npm run dev` → http://localhost:5180)
Progress is tracked separately in [`progress.md`](./progress.md).

> **What changed in v2.0:** v1 planned the world and animation only. v2 puts the site's **purpose** first: getting Doha shortlisted and hired. Animation is the delivery vehicle, not the product. There are now two tracks (Purpose and World), the milestones are renumbered (M0–M10), and there are new sections on audience, messaging, information hierarchy, conversion and measurement.

---

## Contents

1. [Purpose: why this site exists](#1-purpose-why-this-site-exists)
2. [Where we are](#2-where-we-are)
3. [Ground rules](#3-ground-rules)
4. [Content strategy and information hierarchy](#4-content-strategy-and-information-hierarchy)
5. [Recommendations to impress visitors](#5-recommendations-to-impress-visitors)
6. [Gap analysis vs Ghost of Tsushima](#6-gap-analysis-vs-ghost-of-tsushima)
7. [Art direction bible](#7-art-direction-bible)
8. [Technical guidelines by system](#8-technical-guidelines-by-system)
9. [Milestone plan](#9-milestone-plan)
10. [Review protocol](#10-review-protocol)
11. [Risks and honest limits](#11-risks-and-honest-limits)
12. [Open decisions](#12-open-decisions)
13. [Resume prompt for the next session](#13-resume-prompt-for-the-next-session)
14. [Appendix](#14-appendix)

---

## 1. Purpose: why this site exists

### 1.1 The one goal
**Get Doha into interviews for remote Full Stack Engineer roles**, and secondarily win freelance or onsite work. Every section, animation and line of copy is judged by one question: *does this make a reader more likely to shortlist, book a call or reply?*

### 1.2 Who visits, and what they need
| Visitor | Time they give | What they're looking for | What makes them act |
|---|---|---|---|
| **Recruiter / talent partner** | 10–30 s, often on a phone, between other tabs | Title, years, stack keywords, location and timezone, availability, résumé | The answers in the first screen, a one-click résumé, a clear "available for remote" signal |
| **Hiring manager / tech lead** | 2–5 min, desktop | Proof of real engineering: what was built, the hard parts, the decisions and trade-offs, the results, code quality | Case studies with architecture and outcomes, a GitHub link, evidence of ownership and communication |
| **Founder / freelance client** | 1–3 min | Can this person ship my product end to end? Process, reliability, examples like mine | Outcome-focused projects, a clear process, an easy way to book a call |
| **Fellow developer / award jury** | Variable | Craft, originality, performance | The world itself, a "how this site was built" page |

### 1.3 Key messages, in priority order
1. **Full Stack Engineer who ships products end to end**: frontend, backend, data, deploy.
2. **Owns decisions, not just tickets**: system-level choices, several client projects managed at Autofy.
3. **Proven remote-ready**: clear async communication, UTC+6 with planned overlap, written documentation habit.
4. **2.5 years of production work** across React/Next/Vue/Nuxt, Node/NestJS, PHP, SQL and cloud.
5. **Cares about craft**: the site itself is the proof (performance budgets, accessibility, real-time 3D that still runs on a budget Android).

### 1.4 The story ties the metaphor to the message
"The Long Ride" is a **career journey**. Each chapter carries one message, so the world reinforces the content instead of competing with it.

| Chapter | Time | Message | Section |
|---|---|---|---|
| I · Golden hour | 17:40 | *Who I am and what I offer* | Hero + proof strip |
| II · Dusk | 19:05 | *What I've built* | Selected work (case studies) |
| Blue hour | ~21:00 | *How I build* | Capabilities: end-to-end, with evidence |
| III · Night | 23:30 | *The road so far, and how I work* | Experience + remote working |
| IV · Dawn | 05:20 | *What we build next* | Testimonials + contact |

### 1.5 Success metrics (measured from launch)
| Metric | Target | How |
|---|---|---|
| Primary CTA visible without scrolling | 100% of viewports ≥ 360 px | Review protocol |
| Time to readable hero content | < 1.5 s on 4G (poster + HTML) | Lighthouse, WebPageTest |
| Résumé downloads / visits | track (aim > 8%) | Vercel Analytics custom events |
| Contact actions (email copy, booking, form) / visits | track (aim > 3%) | custom events |
| Case-study opens / visits | track (aim > 25%) | custom events |
| Lighthouse mobile (performance, accessibility, SEO) | ≥ 85 / ≥ 95 / 100 | CI check |
| Interviews or calls attributed to the site | the real goal | Ask "how did you find me?" in replies |

---

## 2. Where we are

See [`progress.md`](./progress.md) for the live checklist. Summary as of 1 Dec 2026:

### 2.1 Approved
Doha reviewed the lab on 30 Nov and said "I love it". Approved direction:
- one continuous procedural world, with time of day driven by scroll (**Golden → Dusk → Blue hour → Night → Dawn**)
- a painterly, stylised look, all original code
- **Epoch** chosen as the display font (Hanken Grotesk for body)

### 2.2 Built in `lab/` (Vite + React 19 + R3F)
| Area | Files / systems | State |
|---|---|---|
| Palette and time of day | `palette.ts`: 5 keys, shared uniforms `U` | Done |
| Sky | gradient, sun and moon disk, cirrus, stars | v1 |
| Grass + pampas | wrapped instanced field, gust waves, translucency | v1 + wind/trail sampling |
| **Wind field** | `WindField`: render target sampled by shaders | Built 1 Dec, needs review |
| **Cursor trail** | `TrailField`: ping-pong RT, grass flattening | Built 1 Dec, needs review |
| Trees | leaf-card trees, **baked glTF** (`scripts/bake-trees.mjs` → `public/world/trees-m2.glb`, 3.9 MB), impostors | Built, needs review and size budget |
| Flowers | spider lilies, **cosmos** | Built |
| Ground cover | `GroundCover`, rocks shader | Built, needs review |
| Particles | leaves, fireflies, **butterflies**, **birds** | Built, needs review |
| Ridges | 4 layers with peaks and canopy | v1 |
| Post | painterly (Kuwahara r=3), bloom, vignette, grain | v1 (painterly decision pending) |
| UI | HUD, chapter rail, in-world clock, Hero / Work / Road / Contact, Epoch | Preview only. **Content and hierarchy not yet designed for purpose.** |

### 2.3 Not built
- **The purpose layer**: positioning copy, real case studies, proof, recruiter fast path, capabilities, remote section, testimonials, conversion paths, analytics events
- Rider and horse
- Water and structures
- Clouds and light shafts
- Authored terrain
- Audio
- Next.js integration

### 2.4 Known issues
- Bundle: three.js is in the main chunk (775 kB / 230 kB gzip). The new `trees-m2.glb` adds 3.9 MB and needs meshopt/Draco compression and lazy loading.
- `lab/src/world/palette_old.ts` is left over from a refactor. Delete it once confirmed unused.

---

## 3. Ground rules

1. **Purpose before polish.** Content must be readable, and the primary CTA reachable, **without** the world loading. The world never hides, delays or hijacks content.
2. **Render before you show.** Screenshot at fixed review positions (§10) and critique against the references before Doha sees anything.
3. **Gates.** Characters and big visual pivots need approved stills first.
4. **Licences are checked before shipping**: fonts, audio, libraries. Epoch forbids redistribution, so the repo stays private.
5. **Original code only.** Learn techniques from paid kits, studios and GDC talks, then write it fresh. MIT/free code may be used with attribution. Never put game assets, screenshots or audio in the product.
6. **Truthful content.** Real numbers only. If a metric is unknown, describe the outcome qualitatively. Never invent clients, quotes or results.
7. **Bangladesh reality.** Mid-range Android on 4G is the floor: readable hero under 1.5 s, low tier at 30+ fps.
8. **Commit only to `claude`.** Push when Doha asks.
9. **Honest framing.** No promises of awards or console-game parity.

---

## 4. Content strategy and information hierarchy

### 4.1 Page structure (final site)
```
/                     The Ride (home): cinematic, one scroll
  ├─ I    Hero                 who · value · proof · CTAs · availability
  ├─      Proof strip          companies/clients · key facts (real)
  ├─ II   Selected work        3–4 case-study cards → /work/[slug]
  ├─ ·    How I build          capabilities across the stack, each with evidence
  ├─ III  The road so far      experience timeline (impact, not duties)
  ├─      Working with me      remote: timezone overlap, async habits, tools
  ├─ IV   Kind words           2–4 real testimonials / LinkedIn recommendations
  └─      Contact              book a call · email · résumé · links · response time
/work/[slug]          Case study (problem → role → architecture → decisions → result)
/resume               HTML résumé (ATS-friendly) + PDF download
/about                Short personal story, photo, values (optional, can live on home)
/colophon             "How this site was built" (engineering case study of the site itself)
/api/resume.json      JSON Resume endpoint (for curious engineers)
```

### 4.2 Hero hierarchy (the most important screen)
Everything below must be visible **in the first viewport** on a 360×740 phone and a 1440×900 laptop:

1. **Name + role**: "Abu Jar Gifary Doha, Full Stack Engineer". The headline is the role. The name is small but present. (Doha dislikes a big signature or name, so it goes in the eyebrow or nav.)
2. **Value line** (one sentence, outcome-focused). Draft options to choose from:
   - "I build web products end to end, from the interface to the database to the deploy, and I own the decisions in between."
   - "Full stack, end to end: React and Vue on the front, Node, NestJS and SQL behind, shipped to the cloud and kept running."
3. **Proof chips** (3, real): e.g. "2.5 yrs production" · "Led X client projects at Autofy" · "Next.js · NestJS · PostgreSQL". Doha supplies the true numbers.
4. **Availability**: "Open to remote roles · UTC+6 · overlap 4–6 h with EU" (the overlap is Doha's call).
5. **CTAs**: primary **"View case studies"**, secondary **"Résumé (PDF)"**, tertiary text link **"Book a 20-min call"**.
6. **Read mode toggle** (see §5.1): "Skip the ride →".

### 4.3 Case-study template (`/work/[slug]`)
Hiring managers decide here. Every case study follows the same skeleton:

| Block | Content | Notes |
|---|---|---|
| Header | Name, one-line outcome, role, timeline, team size, stack | Outcome first: "Cut order processing from X to Y" |
| Context | The client and the problem, in 3–4 sentences | Plain language |
| My role | What Doha owned, decided and led | Ownership matters most |
| Architecture | **Diagram**: client → API → services → DB → infra, with the parts Doha built highlighted | Shows full-stack depth. Interactive on hover. |
| Key decisions | 3 decisions with the trade-off considered and why | Shows senior thinking |
| Hard part | One tough technical problem and how it was solved | Story beats lists |
| Result | Real metrics or qualitative outcomes, plus screenshots | Truth only |
| What I'd do differently | 2–3 lines | Signals maturity |
| Links | Live, repo (if public), next case study | Keep them moving |

Target: **3 strong case studies beat 6 thin ones.** Candidates: Suitshop, DCS Alumni, plus 1–2 from Autofy or Smart Field Service (with NDA-safe wording or anonymised clients).

### 4.4 Experience: impact, not duties
Rewrite each role as 2–3 bullets in the form **action → scope → result**:
- ✗ "Developed dynamic web applications using React."
- ✓ "Built the order-processing flow for a tailoring storefront (React + Express), replacing manual WhatsApp orders."

### 4.5 Capabilities ("How I build"): evidence, not skill bars
Five columns. Each has 3–4 technologies and **one link to proof** (a case study section, a repo, a writeup):

| Frontend | Backend | Data | Cloud & DevOps | AI integration |
|---|---|---|---|---|
| React, Next.js, Vue, Nuxt, TypeScript, Tailwind | Node.js, NestJS, PHP CodeIgniter, REST | PostgreSQL, MySQL, schema design | Cloudflare, AWS, Hostinger, CI/CD | LLM APIs in products |

No percentage bars, no star ratings. Recruiters distrust them.

### 4.6 "Working with me" (remote proof)
- **Live timezone widget**: "It's 15:20 in Dhaka. We overlap 14:00–18:00 your time" (computed from the visitor's timezone).
- **How I work**: async updates (daily written summary), documentation habit, PR etiquette, tools (GitHub, Linear/Jira, Slack, Notion, Loom).
- **Response time promise**: "I reply within 24 h on weekdays."

### 4.7 Voice and copy rules
- First person, plain English, short sentences. No buzzwords ("passionate", "ninja", "rockstar").
- Lead with outcomes and ownership. Numbers wherever true.
- Keep keywords recruiters search for: Full Stack Engineer, React, Next.js, Node.js, NestJS, TypeScript, PostgreSQL, AWS, remote.
- Copy lives in content files (`src/lib/content/*`), never hard-coded in components.

---

## 5. Recommendations to impress visitors

Ranked by impact on getting hired. ★ = do it, ☆ = strong optional.

### 5.1 Respect the recruiter's time
- ★ **Two speeds: "Ride" and "Read".** A toggle in the nav, remembered per visitor. Read mode = the same content in a fast, plain, scannable layout with the world paused to a still poster. It's also the reduced-motion and no-WebGL experience. It shows empathy and engineering judgement at the same time, and it's rare on award sites.
- ★ **First screen answers everything** (§4.2). A recruiter should be able to close the tab after 10 seconds knowing: role, years, stack, timezone, availability, and where the résumé is.
- ★ **Résumé one click away from every screen** (in the nav), plus an **ATS-friendly HTML résumé** at `/resume`.
- ★ **⌘K command palette**: jump to case studies, copy email, download résumé, toggle Read mode. Engineers love it, and it's fast for everyone.

### 5.2 Prove you're full stack, don't just claim it
- ★ **Architecture diagrams in every case study**, with the layers you built highlighted. This is the clearest signal of full-stack depth.
- ★ **A real backend behind the site**: a contact form on a Next.js route handler with validation, rate limiting, spam protection and email delivery. Mention it on the colophon. It's small, but it's proof.
- ★ **"How this site was built" colophon**: performance budgets, quality tiers, the wind field, shaders, accessibility decisions, Lighthouse scores. It turns the flashy part into an engineering case study. Hiring managers read these.
- ☆ **`/api/resume.json`** (JSON Resume standard) and a `curl`-friendly text version. A memorable easter egg for engineers.
- ☆ **Live GitHub activity** (contributions, latest repos) via the GitHub API with caching (ISR). Only if the activity is healthy. Otherwise skip it.

### 5.3 Social proof and trust
- ★ **2–4 real testimonials**: ask former leads or clients for a LinkedIn recommendation, then quote with permission (name, role, photo).
- ★ **Company and client logos** in the proof strip (Autofy, Smart Field Service, JRK, client brands). Check permission or use text names.
- ☆ **Writing**: 2–3 short technical notes (e.g. "Shipping a 3D portfolio that runs on a budget Android"). Shows communication, which is the top remote-hiring signal.

### 5.4 Make contact effortless
- ★ **Three ways, zero friction**: copy-email button (with toast), booking link (Cal.com free tier), and a short form (name, email, message). Plus LinkedIn and GitHub.
- ★ **Clear role fit**: "Looking for: remote Full Stack Engineer roles (full-time or contract). Open to relocation? (yes/no)". It saves both sides time.
- ☆ **Context-aware CTA**: after reading a case study, the CTA says "Want something like this built? Let's talk."

### 5.5 Make the world serve the message
- ★ **The wind points the way**: gusts and drifting leaves lean toward the next section and toward the CTA in the hero (inspired by GoT's guiding-wind mechanic, original implementation).
- ★ **Chapter cards carry the message** (§1.4), so the scroll reads like a story about the career, not a tech demo.
- ★ **Content never waits for 3D**: HTML first, poster second, world third.
- ☆ **Rider = Doha**: the rider's journey mirrors the timeline. At night, with Experience showing, the rider passes waypoints (lanterns) for each job. At dawn, the rider turns toward the visitor and the contact CTA appears.

### 5.6 Polish that signals quality
- ★ **SEO and sharing**: Person + WebSite structured data, per-page OG images rendered from the world (golden-hour hero frame, one per case study), canonical URLs, a sitemap. Ranking for "Abu Jar Gifary Doha" and "Doha full stack developer Bangladesh" matters.
- ★ **Accessibility**: full keyboard navigation, visible focus, alt text, AA contrast, reduced motion. Award juries and good companies check.
- ★ **Measure and iterate**: custom analytics events on every CTA. Review monthly and change copy based on data.
- ☆ **Easter egg**: press `W` for a wind gust, or a hidden snow chapter in December. Memorable, cheap, shareable.

### 5.7 Off-site (just as important)
- ★ Use the **same headline everywhere**: LinkedIn, GitHub bio, CV. "Full Stack Engineer · Remote · UTC+6".
- ★ **Pin 3–4 repos** on GitHub with good READMEs (screenshots, architecture, how to run). Recruiters click through.
- ☆ Post the colophon writeup on dev.to or LinkedIn at launch.

---

## 6. Gap analysis vs Ghost of Tsushima

"Ghost of Tsushima level" means: at a glance it reads as a living, wind-driven painted landscape, with a believable rider, cinematic light and camera, and motion that never stops. It does all of that **while the content stays first** (§3.1).

| Element | Lab today (1 Dec) | GoT look (refs) | How we close it | Milestone |
|---|---|---|---|---|
| Wind | **Wind field RT built** | One coherent field moves everything (03, 05, 12) | Review; make sure trees, mist, particles and cloth all sample it. Visible rolling waves. | M3 |
| Grass | Wrapped blades, trail sampling | Dense, rounded, clumped, multicoloured | Rounded normals, clumps, LOD rings, colour maps | M3 |
| Pampas | Ribbon with fibres | Feathery backlit plumes (03, 10, 12) | Fibre atlas cards, secondary sway | M3 |
| Flowers | Lilies, cosmos | Lily seas (18, 20), cosmos (21) | Near-LOD meshes, density maps | M3 |
| Trees | Baked glTF, impostors | Species silhouettes (04, 05, 08, 15, 17) | Space colonisation, species presets, 3-level wind, compress glb | M3 |
| Sky | Gradient, disk, cirrus | Painted layered clouds, god rays (07, 08, 12, 20) | Cloud slab or painted layers, sun shafts, moon halo | M2 |
| Atmosphere | Fog, mist term (wind-driven) | Fog banks, dust in light (05, 09, 12) | Height-noise fog, mist cards, dust motes | M2 |
| Light / grade | Flat, bloom | Filmic grade, deep blacks | Tone mapping, per-chapter LUTs | M2 |
| Terrain | Sines + trail | Authored hills, ponds, road (12, 18) | Heightmap, splat, path spline | M5 |
| Water | None | Ponds and rivers (10, 14, 18) | Planar reflection (high), sky reflection (low) | M5 |
| Structures | Rocks only | Torii, fences, lanterns, boardwalk | Original low-poly set | M5 |
| Rider + horse | None | Silhouette anchor (02, 05, 12) | Blender pipeline, gated | M6 |
| Camera | Path, gaze, bob | Cranes, dollies, focus pulls | Authored keys per chapter | M7 |
| Transitions | Palette cross-fade | Wind and petal reveals | Wind wipes, chapter cards | M7 |
| Painterly | Kuwahara r=3 (not noticeable) | Key-art feel | Anisotropic, resolution-scaled, or remove | M2 |
| Audio | None | Wind, birds, crickets | Web Audio beds, off by default | M9 |

---

## 7. Art direction bible

### 7.1 Chapters
| # | Chapter | Time | Section | References | Mood |
|---|---|---|---|---|---|
| I | Golden hour | 17:40 | Hero + proof | 05, 12, 07, 19, 04 | warm, backlit, confident |
| II | Dusk | 19:05 | Selected work | 08, 18, 20, 15 | romantic, lilies, maples |
| — | Blue hour | ~21:00 | How I build | 08 sky, 14 | quiet, indigo |
| III | Night | 23:30 | Experience + working with me | 14, 02, 01 | calm, moonlit, fireflies |
| IV | Dawn | 05:20 | Testimonials + contact | 03, 21, 09, 10 | fresh, misty, hopeful |

Optional later: bamboo grove (13) as the case-study "camp", wisteria (17) for About, snow (10) as a December easter egg.

### 7.2 Composition rules
- Horizon at 55–62% of frame height on desktop, ~50% on mobile.
- The light source is in or near the frame (backlight makes grass and plumes glow).
- At least three depth layers: foreground framing, midground subject, background silhouettes.
- Silhouettes first (12, 19, 20).
- **Content zones are reserved**: hero text bottom-left, with a scrim. Cards and timelines sit on calm sky or dark field. The world is composed around the text, never under busy canopies.
- One accent colour per chapter.

### 7.3 Motion language
- Nothing in the world is static. **UI is calm**: short reveals, no looping UI animation competing with the world.
- The wind leads toward the next section and the CTA.
- UI easing `cubic-bezier(0.33, 1, 0.68, 1)`. Camera moves are slow ease-in-out. No bounce on world objects.
- Scroll is a scrubbed, reversible timeline. Never scroll-jack: native scroll speed, Lenis smoothing only.

### 7.4 Typography (decided)
- **Epoch** for display (headline, section titles, chapter numerals). One bold weight, so don't fake other weights. Licence: commercial OK, no redistribution, so keep the repo private.
- **Hanken Grotesk** (OFL) for body, UI and small labels. **Lemon Milk** for caps labels only if its licence is verified. Otherwise use Hanken in uppercase with letterspacing.
- Atyp is dropped (trial / personal use only).
- Loading: `next/font/local` for Epoch (preload, `swap`), Latin subset.

---

## 8. Technical guidelines by system

Each item lists **goal → technique → budget → done when**. Paths are in `lab/src/world` until M8 ports to Next.js. (Section numbers changed from v1: 5.x → 8.x.)

### 8.1 Rendering pipeline and colour (M2)
- Linear workflow. Remove `flat` and add AgX or ACES `ToneMapping` at the end of the composer. Author palette colours in linear space with exposure keys.
- Per-chapter **3D LUTs** (32³) generated in code from lift/gamma/gain/saturation/split-tone parameters, blended between the two nearest chapters.
- Budget < 0.5 ms. Done when frames show deep blacks and glowing highlights matching the refs.

### 8.2 Sky and clouds (M2)
1. Analytic base gradient (Preetham or simplified Hillaire), tinted by the palette.
2. Cloud layer: high tier gets a 2.5D raymarched slab (8–16 steps, quarter resolution, 64³ baked noise, Henyey-Greenstein silver lining). Low tier gets canvas-generated painted cloud textures.
3. Sun shafts: occlusion mask plus 32-sample radial blur at half resolution (golden and dawn).
4. Moon: crater texture, halo, water reflection path (M5).
- Budget 1.5 ms high, 0.5 ms low.

### 8.3 Atmosphere and mist (M2)
- Height fog with 3D noise driven by the wind field.
- 30–80 soft-particle mist cards in valleys and between trunks.
- Aerial perspective toward the view-direction sky colour.
- Dust motes visible only in shafts.
- Done when ref 05 (fog through ginkgo) and ref 12 (dust backlight) can be roughly recreated.

### 8.4 Wind field (M3, built, needs review)
- 256² world-space RT following the camera: base direction + curl noise + 3–6 moving gust blobs + click gusts + horse wake (M6). RG = direction × strength, B = gust, A = turbulence.
- **Review checklist**: do grass, trees, plumes, leaves, petals, mist and later cloth all read from it? Does one gust visibly roll through everything together? Can a CPU-side gust list drive sound (M9)?
- **Purpose hook**: bias the base direction toward the next section and the hero CTA (§5.5).

### 8.5 Grass v2 (M3)
- Rounded normals (±30° across the width) plus a narrow specular sheen.
- 7 segments near, 3 far. Bézier bend with constant length.
- Voronoi clumps that share direction, height and hue ("multicoloured long grass").
- LOD rings: near wrapped, mid half density, far cards or ground shading.
- Per-chapter density and colour maps.
- Trail RT (built) for cursor, later the horse.
- Budget: high 160k, medium 80k, low 30k, < 3 ms high.

### 8.6 Pampas, flowers, ground cover (M3)
- Pampas: 3 crossed cards with a canvas-generated fibre atlas, alpha-to-coverage on MSAA, spring lag, strong backlight.
- Lilies: near-LOD 6-petal mesh plus far sprites, in drifts.
- Cosmos (built): 2 LODs.
- Ground cover (built): rocks plus a fallen-leaf decal layer under ginkgo and maple.

### 8.7 Trees v2 (M3)
- Space-colonisation generator run offline (`scripts/bake-trees.mjs` exists), baked to glTF. **Compress** with meshopt and quantisation: the current 3.9 MB must drop to about 1 MB or less, and load lazily after the hero.
- Species: black pine (all), ginkgo (I), maple (II), sakura (IV), bamboo (optional).
- Leaf atlas, 3-level wind (trunk, branch, leaf), canopy leaf emitters.
- LOD: full mesh < 40 m, simplified < 120 m, impostors beyond (impostors built).

### 8.8 Terrain, places, water (M5)
- Offline 1024² 16-bit heightmap with erosion approximation and a path spline. JS bilinear sampling. Splat map.
- Places that carry the story:
  - fence road (I, hero)
  - **lily pond with torii and boardwalk** (II, work)
  - **moonlit river with lanterns, one per job** (III, experience)
  - misty sakura meadow (IV, contact)
- Water: planar reflection at half resolution (high tier), sky reflection (low tier), moon path.

### 8.9 Rider and horse (M6, gated)
- **Pipeline**: Blender Python blockout (silhouette vs ref 12, gate A) → subdivision model (~15k triangles total) → world-matched shading → rig (horse ~40 bones, rider ~25) → walk, trot, canter, idle → runtime (AnimationMixer blended by scroll speed, root motion on the path, gaze to cursor ±40°, spring bones for mane, tail, cloak and hat cord on the wind field, trail stamping).
- **Gate B**: 3 stills (golden silhouette, dusk three-quarter, moonlit). Max two honest rounds, then alternatives (silhouette in fog, or a licensed model Doha picks). Doha decides.
- **Purpose hook**: the rider is the visitor's guide. It's ahead in the hero, passes job lanterns at night, and turns toward the visitor at dawn when the contact CTA appears.

### 8.10 Camera and choreography (M7)
- Authored keys per chapter (position, target, fov, focus, roll) in `chapters.ts`, Catmull-Rom scrub.
- Shots:
  - hero: low in the grass, rider backlit
  - I → II: crane over the field into the lilies
  - II: dolly along the boardwalk while case-study cards float in calm sky
  - II → III: tilt to the stars
  - III: still frame for the timeline, lanterns
  - IV: rider turns, contact
- **Text-safe framing**: each key defines where content sits, and the camera keeps that area calm.
- Bokeh DOF (high tier), focus pulls to the rider or the text plane. Letterbox only on chapter cards. Reduced motion uses cuts and dissolves.

### 8.11 Transitions and chapter cards (M7)
- Wind wipe: a gust carries petals or leaves across the frame while the grade shifts behind it. Scrubbed and reversible.
- Chapter card: Epoch numeral + label + **the chapter's message** (§1.4) as one line of original copy, with a line-mask reveal and an ink-stroke underline.
- `/work/[slug]`: the camera flies to a lantern-lit camp clearing. The canvas persists across routes.

### 8.12 Particles (M3 + M7)
Ginkgo leaves (I), petals (II), dust motes (I, IV), fireflies (III, with ground glow pooling), butterflies (I, IV, built), birds (dusk, built). All sample the wind field. Analytic in the vertex shader unless above ~5k particles.

### 8.13 Post-processing (M2)
- Order: painterly? → shafts → DOF → bloom → LUT → tone map → vignette → grain → letterbox.
- Painterly: try anisotropic Kuwahara (resolution-scaled, ~6 px at 1080p, stronger with depth) on high tier and A/B with Doha. If it's not clearly better, remove it and spend the time on shafts and clouds.
- Bloom threshold per chapter. Grain 0.04. No chromatic aberration.

### 8.14 UI, interaction, accessibility (M4 + M7 + M8)
- All content is real HTML. The canvas is decorative (`aria-hidden`).
- **Read mode** (§5.1): one component tree, two layouts. Read mode = poster + plain stacked layout + no Lenis + no world updates. It's the automatic fallback for reduced motion, no WebGL and save-data.
- Scrim that samples real luminance behind text blocks (downscaled frame every 500 ms).
- ⌘K palette, magnetic CTAs, line-mask reveals, word scrub (built).
- Cursor: native plus a small ring on interactive items. Grass parting is the real cursor effect.
- Keyboard: skip link, visible focus, logical tab order. Lenis must not break keyboard or anchor scrolling.

### 8.15 Full-stack features (M8)
| Feature | Implementation |
|---|---|
| Contact form | Next.js route handler, Zod validation, rate limit (Upstash/Vercel KV or in-memory with IP hash), honeypot + Turnstile, email via Resend/SMTP, success state |
| Booking | Cal.com link or embed, lazy-loaded |
| Timezone widget | `Intl` in the browser, visitor timezone vs Asia/Dhaka, overlap window |
| HTML résumé | `/resume`, print stylesheet, same data source as the PDF |
| JSON résumé | `/api/resume.json` (JSON Resume schema) from `src/lib/content` |
| Analytics | Vercel Analytics custom events: `cta_case_study`, `resume_download`, `email_copy`, `booking_open`, `form_submit`, `read_mode_toggle` |
| SEO | Metadata API, Person schema JSON-LD, OG images (generated frames), sitemap, robots |
| Colophon | `/colophon` with live Lighthouse scores (CI), stack, budgets, credits and licences |

### 8.16 Audio (M9)
Chapter beds (wind + birds, water, crickets + owl, morning birds), wind gain tied to scroll speed and gusts. Self-recorded or CC0 with licences checked. Off by default, visible toggle, lazy-loaded.

### 8.17 Performance (budget from day one)
| Tier | Target | Grass | Post | DPR | Extras |
|---|---|---|---|---|---|
| high | 60 fps desktop dGPU / Apple M | 160k | all | 1–1.75 | clouds raymarch, shafts, DOF, reflections |
| medium | 60 fps on Vega 11 iGPU (test machine) | 80k | bloom, grade, grain | 1–1.25 | painted clouds |
| low | 30+ fps mid-range Android | 30k | none (grade in shaders) | 1 | fewer particles, no reflections |
| read / static | reduced motion, no WebGL, save-data, Read mode | — | — | — | poster per chapter |

- HTML + poster first (AVIF < 120 kB), then the 3D chunk lazily.
- three.js in its own chunk. Compressed glTF and KTX2.
- Drei `PerformanceMonitor` for adaptive DPR.
- Real-device tests from M7.

---

## 9. Milestone plan

Two tracks run in parallel and meet at sync points.

- **Track P (Purpose)**: positioning, content, information architecture, conversion, full-stack features. Needs Doha's input, so start it **now**.
- **Track W (World)**: visuals and animation.

Estimated 10–12 weeks. Each milestone ends with review material + Doha's approval.

```
Week:   1    2    3    4    5    6    7    8    9   10   11   12
P:     [M1 Positioning+content][M4 IA+wireframes]     [M8 Next.js+features ]
W:     [M2 Light/atmos][M3 Nature][M5 Places][M6 Rider][M7 Cinema+story]
Both:                                                         [M9 QA][M10]
```

### M0 Housekeeping (0.5 day)
- [x] Rejected Milestone 1 moved to `m1-rejected`
- [x] Fonts added; Epoch chosen
- [x] Research `node_modules` untracked
- [ ] Repo private (Doha)
- [ ] Decide on session files committed under `docs/guide/-home-doha-…/` (§12)
- [ ] Move review scripts into `lab/tools/`. Delete `palette_old.ts` if unused

### M1 Positioning and content (Track P, 1.5 weeks, start now)
**Goal:** know exactly what the site says and to whom, before designing layouts.
- [ ] Confirm audience priorities and key messages (§1.2–1.3)
- [ ] Choose the hero value line and 3 true proof chips (§4.2)
- [ ] Case-study interviews: Claude sends a questionnaire per project, Doha answers, Claude drafts, Doha corrects. 3 projects (Suitshop, DCS Alumni, one Autofy or SFS project, anonymised if needed)
- [ ] Gather assets: screenshots, architecture notes, metrics, permission for logos
- [ ] Rewrite experience as impact bullets (§4.4). Confirm Autofy title and dates, SFS end date
- [ ] Ask 2–4 people for testimonials / LinkedIn recommendations
- [ ] Remote details: overlap hours, response time, role fit (full-time / contract, relocation)
- [ ] Booking link (Cal.com)
- [ ] Remote-focused résumé (PDF + data for the HTML version)
- [ ] Align LinkedIn and GitHub headlines

**Deliverable:** `src/lib/content/*` updated + a content review doc.
**Accept when:** Doha approves every word and every number is true.

### M2 Light, sky, atmosphere (Track W, 1.5 weeks)
- [ ] Tone mapping + per-chapter LUTs + exposure (§8.1)
- [ ] Sky v2: clouds (high and low tier), shafts, moon halo (§8.2)
- [ ] Height-noise fog, mist cards, dust motes (§8.3)
- [ ] Painterly A/B (§8.13)

**Accept when:** 5 review frames pass side by side with the refs, and medium tier holds 55+ fps.

### M3 Living nature (Track W, 1.5 weeks; partly built)
- [x] Wind field RT *(built, review pending)*
- [x] Cursor trail RT *(built, review pending)*
- [x] Cosmos, ground cover / rocks, butterflies, birds, tree impostors, baked trees *(built, review pending)*
- [ ] Review all of the above per §10 and fix
- [ ] Grass v2: rounded normals, clumps, LOD rings, colour maps (§8.5)
- [ ] Pampas fibre atlas, near-LOD lilies (§8.6)
- [ ] Tree species presets, 3-level wind, leaf atlas, **compress the glb to ≤ 1 MB** (§8.7)
- [ ] Wind biased toward the next section and CTA (§8.4)

**Accept when:** one gust travels through everything, each species reads in silhouette, and the glb is ≤ 1 MB.

### M4 Information architecture and wireframes (Track P, 1 week)
**Goal:** the hierarchy works without any 3D at all.
- [ ] Sitemap and section order (§4.1)
- [ ] Low-fi wireframes, mobile first (360 px) then desktop: hero, proof strip, work cards, case-study page, capabilities, experience, working with me, testimonials, contact, résumé page
- [ ] **Read mode** layout (§5.1)
- [ ] Content-zone map per chapter for the camera (§7.2), handed to M7
- [ ] Clickable HTML prototype in the lab on a static poster background. Test it: "Can someone find the résumé, a case study and the contact in under 10 seconds?"

**Accept when:** Doha approves the wireframes, and the 10-second test passes with 2–3 people (friends or colleagues).

### M5 Terrain, places, water (Track W, 1.5 weeks)
- [ ] Heightmap, splat, path spline (§8.8)
- [ ] Places: fence road (I), lily pond + torii + boardwalk (II), lantern river (III, one lantern per job), sakura meadow (IV)
- [ ] Water shader

**Accept when:** the dusk pond and night river frames land against refs 18 and 14.

### M6 Rider and horse (Track W, 2 weeks, gated)
- [ ] Blender blockout, then **gate A** (silhouette vs ref 12)
- [ ] Model, shade, rig, gait cycles, idle
- [ ] 3 stills, then **gate B** (max two rounds, then alternatives)
- [ ] Runtime: mixer by scroll speed, root motion, gaze, springs, trail stamping
- [ ] Story beats: guide in the hero, passes job lanterns at night, turns to the visitor at dawn

**Accept when:** gate B is approved and medium tier holds 55+ fps.

### M7 Cinematography and story choreography (Track W + P sync, 1.5 weeks)
- [ ] Camera keys per chapter using the M4 content-zone map (§8.10)
- [ ] Wind-wipe transitions, chapter cards with messages (§8.11)
- [ ] UI motion pass: reveals, ⌘K, magnetic CTAs, Epoch everywhere
- [ ] Reduced-motion variant

**Accept when:** a full scroll plays like a short film, content is always legible, and the CTA is always reachable.

### M8 Next.js integration and full-stack features (Track P, 2 weeks)
- [ ] Repo cleanup (handoff §10): React 19, `motion` instead of framer-motion 9, remove `save-dev`, one lockfile, lint-staged ts/tsx globs, devDependencies
- [ ] Persistent canvas in the root layout. Port `lab/src/world` → `src/world`, and UI → `src/site`. Delete old `src/containers` and `src/components`
- [ ] Pages: home, `/work/[slug]` ×3, `/resume`, `/colophon`, optional `/about`. 404 in-world
- [ ] Features (§8.15): contact API, booking, timezone widget, JSON résumé, analytics events, SEO/OG/JSON-LD, sitemap
- [ ] Read mode wired to reduced-motion, no-WebGL and save-data
- [ ] Poster images per chapter (rendered from the lab)

**Accept when:** `next build` passes, all content works without WebGL, and Lighthouse mobile scores ≥ 85 / 95 / 100.

### M9 QA: audio, accessibility, performance on devices (both tracks, 1 week)
- [ ] Audio (§8.16)
- [ ] Accessibility audit (axe + manual keyboard + screen reader)
- [ ] Devices: Vega 11 desktop, 2 Android phones (mid, low), iPhone/Mac if available. Throttled 4G
- [ ] Copy proofread. Every link works. Résumé matches the site

### M10 Launch and measure (0.5 week + ongoing)
- [ ] Licences re-checked. Repo private
- [ ] PR `claude` → `main` (Doha merges), Vercel deploy, custom domain if wanted
- [ ] Update LinkedIn, GitHub, CV with the link. Post the colophon writeup
- [ ] After 2 and 6 weeks: review analytics, adjust copy and CTA placement
- [ ] Optional: Awwwards / CSSDA / FWA submission. No promises

---

## 10. Review protocol

Before anything is shown to Doha:

1. **Capture** with headless Chrome on the real GPU (`--use-angle=vulkan --enable-features=Vulkan --ignore-gpu-blocklist`; AMD Vega 11 = a fair mid-range proxy) at 1440×900 and 390×844:
   - positions 0 / 0.30 / 0.47 / 0.68 / 1.0, plus every content section
   - with `?ui=0` and with the UI
   - fps over 2 s per position
   - a 20 s scripted scroll video for motion work
2. **Purpose checks** (every round, from M4 on):
   - Hero: role, value line, proof, availability and CTAs visible in the first viewport on both sizes?
   - Résumé reachable in one click from everywhere?
   - All text AA-contrast over the world at every chapter?
   - Does the page work with WebGL disabled and with reduced motion?
   - The 10-second test (résumé, a case study, contact)?
3. **World checks** against the reference crops (§14.1):
   - palette, values (blacks and highlights), three depth layers, silhouettes, constant motion
   - cheap tells: faceting, aliasing, popping, repetition, plastic shading
   - fps within the tier budget
4. **Critique in writing** (keep / fix / next), fix, re-capture. At least one internal round.
5. **Show Doha** frames + what changed + what's still weak. Never unrendered work.

---

## 11. Risks and honest limits

- **Ghost of Tsushima is AAA**: large teams, years, PS5, mocap. On the web, on a budget Android over 4G, the target is a **GoT-inspired, living, cinematic stylised world**, not parity.
- **Flash vs purpose**: the biggest product risk is a beautiful site that recruiters skim past. Mitigations: Read mode, a hero hierarchy, content first, measurement.
- **Content depends on Doha**: case studies, numbers and testimonials can't be invented. M1 is on the critical path. Start it now.
- **Characters**: highest visual risk. Gated, with silhouette-first framing.
- **Real devices**: Claude can't hold a phone. Doha tests from M7, and Claude reads the numbers via remote debugging.
- **Licences and copyright**: Epoch (no redistribution) and the reference material mean the repo must be private. Nothing from GoT or other sites ships.
- **Time**: 10–12 weeks assumes steady sessions.

---

## 12. Open decisions

| # | Item | Recommendation | Who |
|---|---|---|---|
| 1 | Repo visibility | Private (Doha is doing this) | Doha |
| 2 | Session files tracked in git under `docs/guide/-home-doha-…/` (a 24 MB conversation transcript plus memory copies) | Keep them locally but untrack them and add to `.gitignore`. Transcripts can contain personal details. | Doha |
| 3 | Hero value line | Pick from §4.2 or write your own | Doha |
| 4 | Case-study projects | Suitshop, DCS Alumni + 1 from Autofy or SFS | Doha |
| 5 | Lemon Milk | Verify the licence, or use Hanken uppercase | Doha / Claude |
| 6 | Painterly filter | A/B in M2 | Doha |
| 7 | Overlap hours, response time, role fit, booking link | Needed for M1 | Doha |
| 8 | Custom domain | e.g. `doha.dev` or keep `doha.vercel.app` | Doha |

---

## 13. Resume prompt for the next session

> I'm Doha, a Full Stack Engineer in Dhaka. We're building my portfolio "The Long Ride" in `gifarydoha/portfolio-v2.1`, working only on branch `claude`. Read `docs/guide/long-ride-guide.md` (purpose, plan, rules) and `docs/guide/progress.md` (what's done) fully first. The site's job is to get me interviews for remote Full Stack roles. The Ghost of Tsushima world serves that purpose, it never replaces it. The lab is in `lab/` (`cd lab && npm install && npm run dev`). Continue the next unchecked milestone in either track. Render and critique every change against my references (`/home/doha/Pictures/Ghost of Tsushima`) and the purpose checks in §10 before showing me. Original code only, check licences, respect the character gates, use real content only. Start by telling me which milestone you're on, what you'll do this session, and what you need from me. Update `progress.md` at the end of the session.

---

## 14. Appendix

### 14.1 Reference image index
Files are in `/home/doha/Pictures/Ghost of Tsushima`, numbered in sorted filename order (the duplicate `(1)` is skipped).

| # | File (prefix) | Content | Use |
|---|---|---|---|
| 01 | GoT DC 07.19-16.40.23.96 | Katana, maple leaves, embers | Night mood |
| 02 | …23.98 | Armoured rider, blue night, sparks | Night, rider costume |
| 03 | …23.99 | White pampas, mist, rider | **Dawn** |
| 04 | …24.99 | Ginkgo village | Golden trees |
| 05 | 07.20-10.20 | Ginkgo forest in fog, kasa rider | **Golden hour** |
| 06 | 07.20-16.19 | Fire | Optional embers |
| 07 | 07.22-…10.66 | Archer, golden light | Rim light |
| 08 | …10.68 | Pink sunrise, lilies, boardwalk, pines | **Dusk** |
| 09 | …10.72 | Golden trees, snow, trail | Trail |
| 10 | 07.23 | Snowy river, frosted pampas | Winter, water |
| 11 | florent-lebrun-shrine-path | Torii path, lanterns, light shafts | Shafts, lanterns |
| 12 | thumb-1101232 | Rider silhouette, golden dust, fence | **Hero shot** |
| 13 | thumb-1223247 | Bamboo grove | Case-study camp |
| 14 | thumb-1267424 | Moon over bay | **Night** |
| 15 | thumb-1267442 | Red maple duel | Maples, leaves |
| 16 | thumb-1362481 | Green meadow, kasa | Day (optional) |
| 17 | thumb-1362482 | Wisteria waterfall | About (optional) |
| 18 | thumb-1367741 | Lily pond, torii | **Dusk** pond |
| 19 | thumb-1369089 | Straw-cloak silhouette | Golden silhouette |
| 20 | thumb-1377112 | Crimson lily field | Dusk accent |
| 21 | thumb-1382410 | Pastel flower field, mist | **Dawn** flowers |

### 14.2 Reference site notes (captured 30 Nov 2026)
| Site | Lesson |
|---|---|
| cornrevolution.resn.global | Chapters with a colour-world shift per chapter, chapter numerals, circular CTA. Same structure as ours. |
| savor.it | Elegant type over full-bleed media, scrubbed video, connector lines |
| kprverse.com | Painted illustration + heavy display type |
| lusion.co | Pinned 3D hero object, clean grid. **Also a model for clear studio positioning.** |
| oryzo.ai | Scroll-rotated product, warm grade |
| resn.co.nz | Restraint: one interaction |
| Olivier Larose | Perspective transitions, text opacity scrub, zoom parallax, mask reveals |
| HorizonX Sakura Ronin | Painted 2D illustration, not 3D |
| Maxime Heckel | Painterly shaders, skies, volumetric clouds |

### 14.3 Learning resources (free)
- GDC 2021 *"Blowing from the West: Simulating Wind in Ghost of Tsushima"*; GDC 2022 *"Procedural Grass in Ghost of Tsushima"* (concepts only).
- Hillaire 2020 (sky and atmosphere); Kyprianidis et al. 2009 (anisotropic Kuwahara); Runions et al. 2007 (space colonisation).
- Codrops, three.js examples, R3F/drei and pmndrs/postprocessing docs, Maxime Heckel's articles.
- Portfolio content: the JSON Resume schema; "case study" structures from well-known engineering portfolios (structure only).

### 14.4 Palette keys
| Key | at | Zenith | Horizon | Fog | Sun | Grass tip |
|---|---|---|---|---|---|---|
| Golden | 0.00 | #d99a5c | #ffe3b4 | #efc287 | #ffb24a | #d39436 |
| Dusk | 0.36 | #35609a | #f6aa9c | #c7a1b2 | #ff8a6a | #5d3a4a |
| Blue hour | 0.52 | #16234a | #b8707c | #474064 | #ff7a6a | #3c3254 |
| Night | 0.68 | #07122a | #2c4f6c | #17304a | #cfe2f2 | #25435c |
| Dawn | 1.00 | #8fa8cc | #eee8da | #d9d8cc | #fff0d0 | #a6b064 |

*(These were the 30 Nov values. `palette.ts` changed on 1 Dec, so treat the file as the source of truth.)*
