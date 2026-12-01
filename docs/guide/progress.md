# The Long Ride: progress tracker

**Last updated:** 1 December 2026 · **Plan:** [`long-ride-guide.md`](./long-ride-guide.md) v2.0
Update this file at the end of every session: tick items, move the status, add a log line.

Legend: ✅ done and approved · 🟡 built, needs review or approval · 🔄 in progress · ⬜ not started · ⛔ blocked (needs Doha)

---

## Overall

```
Track P (Purpose)  ███░░░░░░░░░░░░░░░░░  ~5%    M1 not started, needs Doha's input
Track W (World)    ██████░░░░░░░░░░░░░░  ~30%   lab approved; M3 partly built
Overall            ████░░░░░░░░░░░░░░░░  ~17%
```

| Milestone | Track | Est. | Status | Done / total | Blocked on |
|---|---|---|---|---|---|
| M0 Housekeeping | — | 0.5 d | 🔄 | 3 / 6 | Repo private, session files decision |
| M1 Positioning and content | P | 1.5 wk | ⛔ | 0 / 10 | Doha: value line, projects, numbers, testimonials |
| M2 Light, sky, atmosphere | W | 1.5 wk | ⬜ | 0 / 4 | — |
| M3 Living nature | W | 1.5 wk | 🟡 | 3 / 8 | Review of built systems |
| M4 IA and wireframes | P | 1 wk | ⬜ | 0 / 5 | M1 content |
| M5 Terrain, places, water | W | 1.5 wk | ⬜ | 0 / 3 | — |
| M6 Rider and horse | W | 2 wk | ⬜ | 0 / 5 | Gates A and B |
| M7 Cinematography and story | W+P | 1.5 wk | ⬜ | 0 / 4 | M4 content-zone map |
| M8 Next.js and full-stack features | P | 2 wk | ⬜ | 0 / 6 | M1, M4 |
| M9 QA (audio, a11y, devices) | both | 1 wk | ⬜ | 0 / 4 | Real phones |
| M10 Launch and measure | both | 0.5 wk | ⬜ | 0 / 5 | — |

**Already done before v2 (lab look-dev, approved 30 Nov):** palette and 5 time-of-day keys, sky v1, grass + pampas v1, leaf-card trees v1, ridges, lilies, leaves, fireflies, painterly / bloom / grain, quality tiers, HUD and chapter rail, preview sections, Epoch font.

---

## M0 Housekeeping
- [x] Rejected Milestone 1 moved to branch `m1-rejected`, `claude` rewritten (30 Nov)
- [x] Fonts added to `public/fonts`; **Epoch chosen** (30 Nov)
- [x] Research `docs/<id>/scratchpad/tools/node_modules` untracked (commit `dd9c311`, 30 Nov)
- [ ] ⛔ Repo switched to private (Doha)
- [ ] ⛔ Decide on tracked session files in `docs/guide/-home-doha-…/` (24 MB transcript + memory copies)
- [ ] Review scripts moved to `lab/tools/`. Delete `lab/src/world/palette_old.ts` if unused

## M1 Positioning and content (Track P), start now
- [ ] ⛔ Confirm audience priorities and key messages (guide §1.2–1.3)
- [ ] ⛔ Hero value line + 3 true proof chips (§4.2)
- [ ] ⛔ Case study 1: Suitshop (questionnaire → draft → approval)
- [ ] ⛔ Case study 2: DCS Alumni
- [ ] ⛔ Case study 3: Autofy / SFS project (anonymised if needed)
- [ ] ⛔ Experience rewritten as impact bullets. Autofy title and dates, SFS end date confirmed
- [ ] ⛔ 2–4 testimonials requested and received
- [ ] ⛔ Remote details: overlap hours, response time, role fit
- [ ] ⛔ Booking link (Cal.com)
- [ ] ⛔ Remote-focused résumé (PDF + data); LinkedIn and GitHub headlines aligned

## M2 Light, sky, atmosphere (Track W)
- [ ] Tone mapping + per-chapter LUTs + exposure keys
- [ ] Sky v2: clouds (high: raymarched slab, low: painted), sun shafts, moon halo
- [ ] Height-noise fog, mist cards, dust motes
- [ ] Painterly A/B (anisotropic vs off), Doha picks

## M3 Living nature (Track W)
- [x] 🟡 Wind field render target (built 1 Dec, not yet reviewed)
- [x] 🟡 Cursor trail render target (built 1 Dec, not yet reviewed)
- [x] 🟡 Cosmos, ground cover/rocks, butterflies, birds, tree impostors, baked trees glb (built 1 Dec, not yet reviewed)
- [ ] Review pass on all of the above (frames + fps + recording) and fixes
- [ ] Grass v2: rounded normals, clumps, LOD rings, colour maps
- [ ] Pampas fibre atlas, near-LOD lilies
- [ ] Tree species presets, 3-level wind, leaf atlas, **glb ≤ 1 MB** (now 3.9 MB)
- [ ] Wind biased toward the next section and CTA

## M4 Information architecture and wireframes (Track P)
- [ ] Sitemap and section order
- [ ] Mobile-first wireframes for every section and page
- [ ] Read mode layout
- [ ] Content-zone map per chapter (for M7)
- [ ] Clickable prototype on a poster + 10-second test with 2–3 people

## M5 Terrain, places, water (Track W)
- [ ] Heightmap, splat map, path spline
- [ ] Places: fence road, lily pond + torii + boardwalk, lantern river, sakura meadow
- [ ] Water shader (planar on high, sky reflection on low)

## M6 Rider and horse (Track W, gated)
- [ ] Blender blockout → gate A (silhouette vs ref 12)
- [ ] Model, shade, rig, gaits, idle
- [ ] 3 stills → gate B (max 2 rounds)
- [ ] Runtime integration (mixer, root motion, gaze, springs, trail)
- [ ] Story beats (hero guide, job lanterns, dawn turn)

## M7 Cinematography and story
- [ ] Camera keys per chapter from the content-zone map
- [ ] Wind-wipe transitions + chapter cards with messages
- [ ] UI motion pass (reveals, ⌘K, magnetic CTAs)
- [ ] Reduced-motion variant

## M8 Next.js integration and full-stack features (Track P)
- [ ] Repo cleanup (React 19, `motion`, `save-dev`, lockfile, lint-staged, devDependencies)
- [ ] Persistent canvas, port lab → `src/world` / `src/site`, delete old containers and components
- [ ] Pages: home, 3× `/work/[slug]`, `/resume`, `/colophon`, 404
- [ ] Contact API, booking, timezone widget, JSON résumé, analytics events
- [ ] SEO: metadata, JSON-LD, OG images, sitemap
- [ ] Read mode wired to reduced-motion, no-WebGL, save-data; chapter posters

## M9 QA
- [ ] Audio beds + toggle
- [ ] Accessibility audit (axe, keyboard, screen reader)
- [ ] Device matrix + throttled 4G
- [ ] Proofread, links, résumé matches site

## M10 Launch and measure
- [ ] Licences re-checked, repo private
- [ ] PR `claude` → `main`, deploy, domain
- [ ] LinkedIn, GitHub, CV updated; colophon post
- [ ] Analytics review at 2 weeks
- [ ] Analytics review at 6 weeks, copy iteration

---

## Purpose scorecard
Fill this in at every M4+ review. The site isn't done until every row passes.

| Check | Status |
|---|---|
| Role, value, proof, availability, CTAs in first viewport (360 px and 1440 px) | ⬜ |
| Résumé one click from every screen | ⬜ |
| 3 case studies with architecture, decisions, results | ⬜ |
| Works fully without WebGL / with reduced motion (Read mode) | ⬜ |
| AA contrast at every chapter | ⬜ |
| 10-second test passes (résumé, case study, contact) | ⬜ |
| Contact: email copy, booking, form all work | ⬜ |
| Lighthouse mobile ≥ 85 / 95 / 100 | ⬜ |
| Analytics events firing for every CTA | ⬜ |

## Performance log
| Date | Build | Tier | Device | Hero fps | Worst fps | Notes |
|---|---|---|---|---|---|---|
| 30 Nov 2026 | lab r3 + painterly | medium | Vega 11, 1440×900 | 51 | 51 | painterly −5 to −9 fps |
| 30 Nov 2026 | lab r3 | low | 390×844 emulated | — | — | layout OK, no horizontal scroll |

## Session log
| Date | Session | Summary |
|---|---|---|
| 30 Nov 2026 | Claude Code | Research (21 refs, 30+ sites), lab built and critiqued ×3, approved by Doha. Guide v1. M1 moved to `m1-rejected`. Fonts reviewed; Epoch chosen. |
| 1 Dec 2026 | (Doha + Claude) | Wind field, trail RT, cosmos, ground cover, butterflies, birds, baked trees + impostors added to the lab (commits `8e9cecd`, `e5583e9`). |
| 1 Dec 2026 | Claude Code | Guide v2.0: purpose-first plan, two tracks, M0–M10, content strategy, recommendations. This tracker created. |
