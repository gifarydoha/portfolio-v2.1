# The Long Ride: improvement guide and milestone plan

**Version 1.0 · 30 November 2026**
Owner: Doha · Branch: `claude` · Preview: `lab/` (`cd lab && npm run dev` → http://localhost:5180)

This document is the single place to continue from. It covers:

1. where the project stands today,
2. the honest gap to Ghost of Tsushima,
3. detailed technical guidelines for each system,
4. a milestone plan with tasks, deliverables and acceptance criteria,
5. how to review work, and a prompt to resume in a new session.

Read sections 1 to 3 before writing any code.

---

## Contents

1. [Where we are](#1-where-we-are)
2. [Ground rules](#2-ground-rules)
3. [Gap analysis vs Ghost of Tsushima](#3-gap-analysis-vs-ghost-of-tsushima)
4. [Art direction bible](#4-art-direction-bible)
5. [Technical guidelines by system](#5-technical-guidelines-by-system)
6. [Milestone plan](#6-milestone-plan)
7. [Review protocol](#7-review-protocol)
8. [Risks and honest limits](#8-risks-and-honest-limits)
9. [Open decisions and housekeeping](#9-open-decisions-and-housekeeping)
10. [Resume prompt for the next session](#10-resume-prompt-for-the-next-session)
11. [Appendix](#11-appendix)

---

## 1. Where we are

### 1.1 Approved so far
Doha reviewed the lab preview on 30 Nov 2026 and said "I love it". The direction is approved:

- One continuous procedural world, with time of day driven by scroll: **Golden hour → Dusk → Blue hour → Night → Dawn**.
- Chapters line up with site sections: Hero, Work, Experience, Contact.
- A painterly, stylised look built entirely from original code.

### 1.2 What exists in `lab/`
| File | What it does |
|---|---|
| `src/world/palette.ts` | 5 time-of-day keyframes (sky, fog, sun, grass, hills, particles, UI ink). Colours were sampled from the reference images with k-means, then tuned by eye. One shared uniform object `U` feeds every material. |
| `src/world/shaders.ts` | All GLSL: sky (gradient, sun and moon disk, cirrus, stars), wrapped instanced grass and pampas plumes (wind, gust waves, cursor parting, translucency), ground, ridge layers, leaf-card trees, spider lilies, falling leaves, fireflies. Shared `terrainH` / `pathX` / `applyFog`. |
| `src/world/geometry.ts` | Seeded RNG, blade and plume geometry, procedural trees (lofted trunks plus leaf-card foliage pads). |
| `src/world/World.tsx` | R3F scene: camera rig on a path, sky, ridges, ground, forest zones, grass, lilies, particles, post (painterly, bloom, vignette, grain), quality tiers. |
| `src/world/Painterly.ts` | 4-sector Kuwahara post filter (radius 3). |
| `src/world/state.ts` | Shared mutable state (scroll progress, mouse, gust), JS mirrors of the terrain functions, tier detection. |
| `src/ui/*` | HUD (wordmark, Dhaka clock, chapter rail, in-world clock), sections, copy (`content.ts`, TODO items marked). |
| `src/App.tsx` | Lenis, scroll-to-progress anchor mapping (each section sits on its chapter), pointer and gust input, `?ui=0`. |

URL switches: `?ui=0` (world only), `?paint=0` (no painterly filter), `?tier=high|medium|low`.

### 1.3 Measured
- 50–61 fps at 1440×900 on an AMD Vega 11 iGPU (office machine), medium tier, painterly on. Painterly costs about 5–9 fps there.
- Phone layout (390 px) renders on the low tier with no post and no horizontal scroll.
- Production bundle is one 775 kB chunk (230 kB gzip). three.js ends up in the main chunk because `state.ts` and `palette.ts` import it. Fix this in M6.

### 1.4 Not built yet
- Rider and horse
- Water, rocks, structures (torii, fences, lanterns)
- Volumetric clouds and light shafts
- Wind field texture
- Interaction trails
- Audio
- Real terrain authoring
- Next.js integration
- Case studies
- Final fonts

---

## 2. Ground rules

These carry over from handoff v3.1 and are not up for debate in later sessions.

1. **Render before you show.** Every change is screenshotted at fixed review positions (section 7) and critiqued against the reference images before Doha sees it.
2. **Gates.** Characters and any big visual pivot need approved stills first.
3. **Original code only.** Study HorizonX, React Bits Pro, Aceternity Pro, Annnimate, Resn and others for technique, then write it fresh. Free and MIT code may be used with attribution. GDC talks and papers are fine to learn from. Never copy game assets, audio or screenshots into the product.
4. **Licences are checked before shipping.** This applies to fonts, audio and libraries.
5. **Bangladesh reality.** Mid-range Android on 4G is the floor. A poster must appear in under 2 s on 4G, and the low tier must run at 30+ fps.
6. **Commit only to `claude`.** Push only when Doha asks.
7. **Honest framing.** Don't promise Awwwards or parity with a PS5 game (section 8).

---

## 3. Gap analysis vs Ghost of Tsushima

"Ghost of Tsushima level" means: it reads at a glance as a living, wind-driven painted landscape, with a believable rider, cinematic light and camera, and motion that never stops. Below is every visible element, its current state, and what closes the gap.

| Element | Lab today | GoT look (refs) | How we close it | Milestone |
|---|---|---|---|---|
| **Wind** | Per-blade sine and noise, travelling gust bands | Wind is the main character. One coherent field moves grass, trees, cloth, leaves, smoke and particles together. Big rolling waves are visible across fields (03, 05, 12). | A single scrolling **wind field texture** (2D, world-space) sampled by every system. Gusts are moving low-pressure blobs. Click gusts are injected into the field. | M2 |
| **Grass** | ~75–140k flat blades, gold sheen, plumes | Dense, tall, multi-coloured. Rounded blades with specular. Clumps. Colour variation patches. Grass shoved aside by the horse. | Rounded normals, specular sheen, clump-based placement, density and colour maps, LOD rings (near dense, far cards), interaction trail render target. | M2 |
| **Pampas / susuki** | Single ribbon with procedural fibres | Large feathery plumes that catch backlight (03, 10, 12) | Multi-card plumes with a procedurally generated fibre atlas (canvas → texture), secondary sway, strong translucency | M2 |
| **Flowers** | Spider-lily sprites | Seas of red lilies (18, 20), mixed cosmos fields (21), wisteria (17) | Instanced flower meshes with 2–3 LODs, colour fields painted into a density map per chapter | M2 |
| **Trees** | Lofted trunks, leaf-card pads, 3 species (pine, broadleaf, blossom) | Species-correct silhouettes: black pine (08, 18), ginkgo (04, 05, 09), maple (15), bamboo (13), sakura and wisteria (17). Hierarchical sway and falling leaves from the canopy. | Better generator (space colonisation or L-system), species presets, leaf atlas, 3-level wind (trunk, branch, leaf), canopy emitters for falling leaves | M2 |
| **Sky** | Gradient, sun and moon disk, flat cirrus, stars | Painted skies with layered cumulus, glowing rims, god rays (07, 08, 12, 20) | Analytic scattering for the base gradient, 2.5D painted cloud layer (raymarched at low resolution or cloud cards), sun shafts (screen-space radial blur), moon halo | M1 |
| **Atmosphere** | Distance fog, ground mist term | Volumetric fog banks rolling through trees (05, 09, 10), backlit dust (12), light shafts in forests (11) | Height fog with animated noise, soft mist cards (soft particles), aerial perspective, dust motes in shafts | M1 |
| **Terrain** | Sum of sines plus a trail | Authored hills, river valleys, rocky outcrops, ponds (18), a road with posts (12) | Authored heightmap (painted or generated offline), splat map (grass, dirt, rock), set dressing | M3 |
| **Water** | None | Reflective ponds and rivers (10, 14, 18) | Planar-reflection pond (high tier), cheap fresnel and sky reflection (low), flow normals for the river | M3 |
| **Structures** | None | Torii (11, 18), fence posts (12), stone lanterns (11, 15), boardwalk (08) | Simple original low-poly models, one material each, placed per chapter | M3 |
| **Rider + horse** | None | The emotional anchor: silhouette with kasa hat, flowing mane and cloak (02, 05, 12, 17) | Modelled in Blender (script-generated base, hand-refined), rigged, gait cycles, cloth and mane springs, gated by stills | M4 |
| **Camera** | Path follow, gaze, bob | Cinematic: low angles, slow dollies, cranes over fields, rack focus, letterbox moments | Scroll-driven camera rails per chapter with authored keyframes, DOF, fov breathing, chapter-transition moves | M5 |
| **Transitions** | Palette cross-fade | Wind-and-petal transitions, dramatic reveals | Chapter wipes made from wind gusts carrying petals and leaves across the frame, haiku-style chapter cards | M5 |
| **Light / grade** | Flat (no tone mapping), bloom | Strong filmic grade per time of day, deep blacks, glowing highlights | Linear workflow, AgX or ACES tone mapping, per-stage colour grading LUTs, exposure keys | M1 |
| **Painterly** | Kuwahara r=3 (subtle; Doha saw no difference) | GoT is not literally painted, but its key art is | Decide in M1: strengthen it (anisotropic Kuwahara, radius scaled to resolution, stronger on far layers) or remove it and spend the budget on light | M1 |
| **Audio** | None | Wind, grass, birds, crickets, music swells | Web Audio ambience bed per chapter, scroll-speed-driven wind gain, licensed or self-made sounds, off by default | M7 |

---

## 4. Art direction bible

### 4.1 Chapters
| # | Chapter | In-world time | Section | References | Mood words |
|---|---|---|---|---|---|
| I | Golden hour | 17:40 | Hero | 05, 12, 07, 19, 04 | warm, backlit, dusty, confident |
| II | Dusk | 19:05 | Work | 08, 18, 20, 15 | romantic, pink and crimson, lilies, maples |
| — | Blue hour | ~21:00 | (transition) | 08 sky, 14 | quiet, indigo, last pink at horizon |
| III | Night | 23:30 | Experience / About | 14, 02, 01 | calm, moonlit, fireflies, reflective |
| IV | Dawn | 05:20 | Contact | 03, 21, 09, 10 | fresh, misty, hopeful, "a new day" |

Optional later chapters: bamboo grove (13) as a case-study interior, wisteria waterfall (17) as an About scene, snow (10) as a seasonal easter egg.

### 4.2 Composition rules (from studying the refs)
- **Horizon** at 55–62% of frame height on desktop and around 50% on mobile, so the grass fills the lower frame.
- **Light source in frame** or just outside it. Most refs are backlit, and backlight is what makes grass and plumes glow. Keep the sun or moon in front of the camera.
- **Three depth layers minimum**: a foreground framing element (grass tips, branch), a midground subject (rider, tree), and a background silhouette (ridges in fog).
- **Silhouettes first.** Every hero object must read as a silhouette against the sky (12, 19, 20).
- **Text lives in the calm areas**: bottom-left over the grass with a scrim, or against open sky. Never over busy tree canopies.
- **One accent colour per chapter**: gold, lily red, firefly amber, dawn white.

### 4.3 Motion language
- **Nothing is ever static.** Grass, leaves and mist always move, even when the user doesn't scroll.
- **Wind direction is a design tool.** GoT's mechanic of wind guiding you is a good idea to adapt (the mechanic, not any asset): gusts and particles lean toward the next section, and toward the CTA in the hero.
- **Easing**: UI uses `cubic-bezier(0.33, 1, 0.68, 1)` (already in the lab). Camera moves use slow ease-in-out over at least 1.2 s of scroll. No springy bounce on world objects.
- **Scroll is a timeline, not a trigger.** Everything is scrubbed and reversible, with no one-shot world animations, so scrolling back looks right.

### 4.4 Typography
Review of the files in `public/fonts` (30 Nov):

| Font | Files | Licence note | Fit |
|---|---|---|---|
| **Epoch** | 1 weight (bold geometric) | befonts says "Commercial Use Allowed". The EULA allows commercial use but forbids redistribution, so keep the repo private. | Display: hero, section titles. Strong and friendly; pair it with a quieter body face. |
| **Lemon Milk** | Light to Bold plus italics, caps only | befonts says "Demo / Trial". **Verify with the original author** before shipping. | Kickers, chapter labels, HUD (letterspaced caps) |
| **Atyp** (Display, Text, Kido) | TRIAL / TEST builds | befonts says "Personal Use Only". The trial files show what look like crossed-through digits and are missing glyphs (`ü` fell back to another font). **Not usable on a public job-hunting site** unless a real licence is bought from the foundry. | Body text, if licensed |

**Decided (30 Nov 2026): Doha chose Epoch.** Atyp is dropped.

Recommendation:
- **Epoch** for display.
- **Lemon Milk Light/Regular** for labels, once the licence is verified.
- **Hanken Grotesk** (SIL OFL, already in the lab) for body, unless Atyp Text is bought.
- Load with `next/font/local` (or `@font-face` in the lab), subset to Latin, `font-display: swap`, preload the display face only.

---

## 5. Technical guidelines by system

Each system lists **goal → technique → budget → done when**. Paths refer to `lab/src/world` until M6 moves things into Next.js.

### 5.1 Rendering pipeline and colour (M1)
- **Goal:** filmic, high-contrast images with deep shadows and glowing highlights, and a distinct grade per chapter.
- **Technique:**
  - Keep the linear workflow. Remove `flat` and add a `ToneMapping` effect (AgX or ACES) at the end of the composer. Shader colours must then be authored in linear space (multiply the palette by an exposure value).
  - Per-chapter **3D LUT** grading: build 5 small LUTs (32³) procedurally in code from palette parameters (lift, gamma, gain, saturation, split-tone) and blend between the two nearest, using a `LUT3DEffect` or a custom effect.
  - Exposure keyframes in `palette.ts`.
- **Budget:** under 0.5 ms.
- **Done when:** side-by-side review frames match the reference histograms roughly (deep blacks present, highlights reaching about 95%).

### 5.2 Sky and clouds (M1)
- **Goal:** painted, layered skies with glowing cloud rims (08, 18, 20) and a believable moon (14).
- **Technique:**
  1. Base gradient from an analytic sky model (Preetham or a simplified Hillaire LUT), tinted by the palette so art direction always wins.
  2. **Cloud layer**: 2.5D raymarch of a thin slab (8–16 steps) at quarter resolution into a render target, upsampled with depth-aware blur. Shape comes from tiled 3D noise baked once into a 64³ texture. Light with sun direction and silver lining via a Henyey-Greenstein phase. Low tier: two scrolling painted cloud textures generated procedurally on a canvas at load.
  3. **Sun shafts**: occlusion mask (sky = 1, geometry = 0) → radial blur toward the sun in screen space, 32 samples at half resolution. Strongest at golden hour and dawn.
  4. **Moon**: disk with a procedural crater texture, halo ring, and a reflection path on water (M3).
- **Budget:** 1.5 ms high, 0.5 ms low.
- **Done when:** each chapter frame has visible cloud structure, golden hour and dawn have shafts, and the night frame has a moon halo matching ref 14.

### 5.3 Atmosphere and mist (M1)
- **Technique:**
  - Exponential height fog with 3D noise animated by the wind field, replacing the simple `mist` term in `applyFog`.
  - **Mist cards**: 30–80 large soft-particle quads that fade by depth difference and drift with the wind. They sit in valleys and between tree trunks (05, 09, 10).
  - Aerial perspective: blend distant ridges toward the sky colour sampled in the view direction, not the flat fog colour.
  - **Dust motes**: a small point system visible only inside shafts.
- **Done when:** ref 05 (fog through ginkgo) and ref 12 (dust backlight) can be roughly recreated in the lab.

### 5.4 Wind field (M2, foundation for everything)
- **Goal:** one coherent wind that moves every system together.
- **Technique:**
  - A 256² world-space render target that follows the camera, updated each frame by a small shader.
  - Contents: base direction plus curl noise, plus **gust blobs** (3–6 moving ellipses with lifetime), plus click gusts (radial impulse at the cursor's ground position), plus the horse's wake (M4).
  - Channels: RG = direction × strength, B = gust intensity, A = turbulence.
  - Grass, trees, plumes, leaves, petals, mist and cloth all sample it.
  - The JS side reads back nothing. Gameplay-like effects (gust → sound swell) use the same analytic gust list on the CPU.
- **Budget:** 0.2 ms.
- **Done when:** a single gust visibly rolls across the field, bends trees, lifts leaves and pushes mist, all in the same place at the same time.

### 5.5 Grass v2 (M2)
- **Technique:**
  - **Rounded normals**: bend each blade's normal across its width (left −30°, right +30°) for soft cylindrical shading plus a narrow specular sheen toward the sun.
  - **Blade shape**: 7 segments near the camera, 3 in the far ring, curved with a quadratic Bézier driven by wind. Keep the blade length constant when bending (the lab already approximates this).
  - **Placement**: clumps (Voronoi cells) where blades share direction, height and colour. Per-clump hue variation gives the "multicoloured long grass" Doha asked for.
  - **LOD rings**: dense near ring (wrapped, like today), mid ring at half density with wider blades, far ring as alpha cards or ground shading.
  - **Colour maps**: a low-resolution world density and colour map per chapter (golden field, lily field, green dawn meadow) instead of a single global palette.
  - **Interaction trail**: a 128² top-down render target. The cursor and later the horse stamp into it, it decays over 2–3 s, and blades read it to bend flat. This replaces the current `uMouse` push.
  - **Translucency**: thickness-based. Tips are thin and glow, the base is thick and dark.
- **Budget:** high 160k blades (multi-ring), medium 80k, low 30k. Under 3 ms high.
- **Done when:** close-ups no longer look flat, wind waves read from a distance, and the cursor leaves a fading trail.

### 5.6 Pampas, flowers and ground cover (M2)
- **Pampas**: 3 crossed cards per plume, with a **procedural fibre atlas** drawn at load on a canvas (hundreds of thin curved strokes) and uploaded as a texture. Use alpha-to-coverage on MSAA tiers. Plumes get a secondary spring sway (lag behind the wind) and strong backlight.
- **Spider lilies** (18, 20): small instanced mesh (6 curled petals plus stamens) for near, the current sprite for far. Distributed in drifts through the dusk density map.
- **Cosmos field** (21) for dawn: pink, white and yellow 5-petal flowers, two LODs.
- **Ground cover**: small rocks, fallen leaves decal layer under ginkgo and maple trees.
- **Done when:** the dusk chapter recreates the feel of ref 18 or 20, and dawn recreates ref 21.

### 5.7 Trees v2 (M2)
- **Generator:** space colonisation (attractor points inside a species-shaped crown volume) produces natural branching. Run it **offline** in a Node script and bake to glTF (meshopt-compressed) to keep runtime cost low and results art-directable. Seeds stay deterministic.
- **Species presets:**

  | Species | Crown | Trunk | Leaf colour | Chapter |
  |---|---|---|---|---|
  | Black pine | flat cloud pads | leaning, twisted | dark green | all |
  | Ginkgo | conical to round, dense | straight | gold | I |
  | Maple | wide umbrella | curved, low fork | crimson | II |
  | Sakura | wide, airy | dark | pale pink | IV |
  | Bamboo | culm instancing | — | yellow-green | optional |

- **Leaves:** keep leaf cards with spherical normals (they work). Add a **leaf atlas** with 4–6 species leaf shapes drawn procedurally, and per-card hue jitter.
- **Wind:** 3 levels driven by the wind field. The trunk sways slowly by height², branches add a phase offset per branch (stored in vertex colour), and leaves flutter at high frequency.
- **Canopy emitters:** falling-leaf particles spawn from canopy positions near the camera, not from a box around it.
- **LOD:** full mesh within 40 m, simplified mesh to 120 m, impostor billboards beyond (octahedral impostors baked offline).
- **Done when:** each species is recognisable in silhouette against the sky.

### 5.8 Terrain, set dressing and water (M3)
- **Terrain:** generate a 1024² heightmap offline (noise plus erosion approximation plus hand-placed path spline) and ship it as a 16-bit PNG. Keep `pathX` as a spline the camera follows. JS height lookups sample the same map (bilinear) so grass, trees and camera agree. Add a splat map (grass, dirt, rock, flowers).
- **Set dressing** (original simple models, about 300–2,000 triangles each, one material):
  - fence posts along the golden road (12)
  - a torii by the lily pond (18)
  - stone lanterns (11)
  - a wooden boardwalk over wet ground (08)
  - rocks
- **Water:** a pond in dusk and night, plus a river crossing. High tier: planar reflection at half resolution with distortion from scrolling normals, fresnel, and a moon reflection path. Low tier: reflect the sky gradient only.
- **Done when:** a review frame at dusk shows the lily pond and torii reading clearly, and at night the moon path shimmers on the water (14).

### 5.9 Rider and horse (M4, gated)
Doha's decision: **built by us, not downloaded.** The risk note from handoff §6 applies.

**Pipeline:**
1. **Blockout in Blender via Python script**: proportions from horse anatomy references (body length about 1.0–1.1 × withers height, head about 0.6 m). Start with the silhouette only, render a black silhouette against a gold sky, and compare with ref 12. Iterate until it reads at a glance.
2. **Model**: subdivision-modelled stylised shapes. Horse: barrel, neck, head, legs with proper joints, mane and tail as card strips. Rider: kasa hat (refs 05, 16, 19, 20 show the shape), cloak or haori, hakama, katana on the hip. Target about 15k triangles for both together.
3. **Shading**: same lighting model as the world (ambient + sun wrap + backlight rim + fog) so they sit in the scene. Cel-ish band on the horse coat, cloth translucency on the cloak at golden hour.
4. **Rig**: horse about 40 bones (spine, neck, head, 4-segment legs, tail chain), rider about 25 (spine, arms, head, cloak chain).
5. **Animation** (keyed in Blender, procedural where possible):
   - **walk** (4-beat, about 1.1 s cycle)
   - **trot** (2-beat diagonal, about 0.7 s)
   - **canter** (3-beat, about 0.6 s)
   - **idle** (breathing, ear flicks, head toss, tail swish, weight shift)
   - Rider: hip follow, slight head motion, hand on reins.
6. **Runtime**:
   - `AnimationMixer` with blend by scroll velocity: stopped = idle, slow = walk, fast = trot or canter.
   - Root motion along the path, synced to scroll progress.
   - **Gaze**: rider's head turns toward the cursor, clamped to ±40°.
   - Spring bones for mane, tail, cloak tail and hat cord, driven by the wind field.
   - The horse stamps the grass trail (5.5).
7. **Framing**: the rider is mostly mid-distance and backlit (as in the refs), which is forgiving. Close-ups only at chapter cards.

**Gate:** render three stills (silhouette at golden hour, three-quarter view at dusk, moonlit at night). Compare with refs 02, 12 and 20. After **two honest rounds**, if they look weak, show Doha the stills plus alternatives: a stylised silhouette-only treatment in fog, or a licensed model Doha picks personally. Doha decides.

### 5.10 Camera and scroll choreography (M5)
- Replace the single path follow with **authored camera keys per chapter**: position, target, fov, focus distance, roll. Keep them as data in `chapters.ts` and scrub with Catmull-Rom between keys.
- **Shots:**
  - **Hero**: low angle in the grass, rider ahead and backlit, slow push-in while idle.
  - **I → II**: crane up over the field as the sun sets, then down into the lilies.
  - **II**: dolly along the boardwalk past the pond (cards float in front).
  - **II → III**: slow tilt up to the stars, then down to the night field (blue hour).
  - **III**: fixed contemplative frame with the moon, fireflies, the text scrub.
  - **IV**: the rider turns toward the camera in the dawn mist, end card.
- **DOF**: bokeh DOF on high tier. Focus pulls to the rider or to the text plane at section centres.
- **Gaze parallax** stays (it's already nice). Add a tiny roll on fast scroll.
- **Letterbox** bars (2.39:1) animate in for chapter cards only.
- **Reduced motion**: camera cuts between keyframes with cross-dissolves instead of moving.

### 5.11 Transitions and chapter cards (M5)
- **Wind wipe**: at each chapter boundary a strong gust (wind field) carries a wall of petals or leaves across the frame. Behind it, the palette and grade shift. It's fully scrubbed, so scrolling back reverses it.
- **Chapter card**: big Epoch numeral plus Lemon Milk label plus a one-line haiku-like phrase (original writing). Line mask reveal, then an ink-brush SVG mask stroke underlining it.
- **Page transitions** (`/work/[slug]`): the camera flies from the field to a "camp" for that case study (a lantern-lit clearing). The URL changes without unmounting the canvas.

### 5.12 Particles (M2 + M5)
| System | Where | Notes |
|---|---|---|
| Ginkgo leaves | I | Canopy emitters, flutter (rotation about the long axis), land and settle |
| Lily / maple petals | II | Curl noise in gusts |
| Dust motes | I, IV | Only inside light shafts |
| Fireflies | III (some at blue hour) | Already present. Add soft glow pooling on nearby grass (additive ground decal). |
| Butterflies | I, IV (daytime) | Instanced, vertex-animated wing flap, wander plus avoid the cursor |
| Birds | Dusk | Small boids flock silhouettes crossing the sky once per chapter |
| Embers | optional | Ref 02/06 mood for a night "forge" easter egg |

All particles sample the wind field. GPU simulation with ping-pong textures is only needed above about 5k particles; the rest stays analytic in the vertex shader (as now).

### 5.13 Post-processing (M1)
Order: painterly (optional) → shafts → DOF → bloom → grade/LUT → tone map → vignette → grain → letterbox.

- **Painterly decision:**
  - Doha saw no difference at radius 3. That's expected: on a 1.5× DPR screen a 3-pixel radius is about 2 CSS pixels, and grass motion hides it.
  - Options:
    - (a) **Anisotropic Kuwahara** (structure tensor → oriented elliptical kernel), radius scaled to resolution (about 6 px at 1080p), stronger on distant layers via depth.
    - (b) Remove it and spend the 1–2 ms on shafts and clouds.
  - Recommendation: prototype (a) on high tier only and A/B it with Doha in M1. If it still isn't clearly better, choose (b).
- **Bloom:** threshold per chapter (lower at night so fireflies and the moon glow).
- **Grain** stays subtle (0.04). **Chromatic aberration**: none, or 0.0005 at the screen edges only.

### 5.14 UI, typography and interaction (M5–M6)
- **Fonts** per §4.4. Use a variable `--ink` per chapter (already in place) plus a scrim that reads the actual pixel luminance behind text blocks (sample a downscaled frame every 500 ms) instead of guessing.
- **Text motion:** line mask reveals (in place), word scrub (in place), Epoch numerals counting the in-world clock, magnetic CTAs, split-letter hover on nav.
- **Cursor:** native cursor plus a small ring that grows over interactive items. The world reaction (grass parting) is the real cursor effect, so don't add a glow torch.
- **Sound toggle** in the HUD (M7).
- **Accessibility:** all content is real HTML, never inside the canvas. Visible focus states, skip link, `prefers-reduced-motion` (no camera moves, wind at 30%, no particles), WCAG AA contrast via the scrim, keyboard scroll works with Lenis.

### 5.15 Audio (M7)
- Web Audio graph with chapter ambience beds cross-faded by progress:
  - wind + birds (I)
  - wind + distant water (II)
  - crickets + owl (III)
  - morning birds + soft wind (IV)
- Wind gain follows scroll speed and gust intensity. Grass rustle when the cursor moves fast over the field.
- Sources: record your own, or use CC0 libraries with licences checked. **No game audio.**
- Off by default. A toggle with a visible state. Lazy-load the audio files only after it's turned on.

### 5.16 Performance (M7, but budget from day one)
| Tier | Target | Grass | Trees (near) | Post | DPR | Shadow / extras |
|---|---|---|---|---|---|---|
| high | 60 fps on desktop dGPU / Apple M | 160k multi-ring | full | all | 1–1.75 | shafts, clouds raymarch, DOF, reflection |
| medium | 60 fps on iGPU (Vega 11 = test machine) | 80k | full | bloom, grade, grain | 1–1.25 | painted clouds, no DOF |
| low | 30+ fps on mid-range Android (e.g. Redmi Note class) | 30k | simplified | none (grade baked into shaders) | 1 | no reflections, fewer particles |
| static | reduced motion / no WebGL | — | — | — | — | per-chapter painted poster images (rendered from the lab at high tier) |

Practices:
- Drei `PerformanceMonitor` for adaptive DPR and tier stepping at runtime.
- `KTX2` textures and `meshopt` geometry.
- One material per system, instancing everywhere, no shadows maps (fake contact shading as now).
- **First paint:** a static poster of the hero frame (AVIF, under 120 kB) shows in under 2 s on 4G, and the 3D chunk loads after. Split three.js into the lazy chunk.
- Test on **real devices**: at least one mid-range Android over throttled 4G (Chrome remote debugging) per milestone from M5 on.

---

## 6. Milestone plan

Estimated 9–11 weeks at quality-first pace. Each milestone ends with **review frames + Doha's approval**. Don't start the next milestone's visual work without it.

### M0.5 Housekeeping (0.5 day): partly done
- [x] Move the rejected Milestone 1 to `m1-rejected`. `claude` is clean (done 30 Nov).
- [x] Fonts added to `public/fonts`.
- [ ] Decide on the `docs/<session-id>/` folder that was committed (§9).
- [ ] Verify the Lemon Milk licence and decide on Atyp (buy or drop).
- [ ] Make the repo private again (fonts must not be redistributed, and the reference images are copyrighted).
- [ ] Move the review scripts (screenshot and fps capture) into `lab/tools/` so they're versioned.

### M1 Light, sky and atmosphere (1.5 weeks)
**Goal:** every chapter frame has cinematic light. The palette, sky and fog are close enough to the refs to pass a side-by-side.
- [ ] Linear workflow plus tone mapping (§5.1)
- [ ] Per-chapter LUT grading plus exposure keys
- [ ] Analytic sky base plus painted cloud layer (high: raymarched slab, low: canvas textures) (§5.2)
- [ ] Sun shafts plus moon halo
- [ ] Height fog with noise plus mist cards plus dust motes (§5.3)
- [ ] Painterly A/B: anisotropic version vs off (§5.13)

**Deliverable:** 5 review frames + 5 matching ref crops, side by side, plus an fps table per tier.
**Accept when:** Doha agrees each frame "feels like" its refs. Medium tier stays at 55+ fps on the Vega 11.

### M2 Living nature (2 weeks)
**Goal:** the field and the forest are alive and coherent under one wind.
- [ ] Wind field render target plus gust system plus click gusts (§5.4)
- [ ] Grass v2: rounded normals, clumps, LOD rings, colour maps, interaction trail (§5.5)
- [ ] Pampas fibre atlas, lily meshes, cosmos field (§5.6)
- [ ] Tree generator plus species presets plus leaf atlas plus 3-level wind plus LOD/impostors (§5.7)
- [ ] Canopy leaf emitters, butterflies, birds (§5.12)

**Deliverable:** a 20-second screen recording per chapter (scripted scroll) plus review frames.
**Accept when:** a single gust visibly travels through grass, trees and particles together. Each tree species reads in silhouette.

### M3 Terrain, water and places (1.5 weeks)
**Goal:** the ride passes through recognisable places, not just a field.
- [ ] Offline heightmap plus splat map, path spline, JS height sampling (§5.8)
- [ ] Set dressing: fence road (I), lily pond with torii and boardwalk (II), moonlit river (III), misty meadow with sakura (IV)
- [ ] Water shader (planar reflection on high tier, sky reflection on low)

**Deliverable:** review frames showing each place.
**Accept when:** the dusk pond and the night river land, compared with refs 18 and 14.

### M4 Rider and horse (2 weeks, gated)
**Goal:** a rider and horse that belong in the refs.
- [ ] Blender-scripted blockout, silhouette review vs ref 12 (**gate A**)
- [ ] Model, shade, rig
- [ ] Walk, trot, canter, idle; rider follow
- [ ] Stills ×3 (golden silhouette, dusk three-quarter, moonlit) (**gate B**, max two rounds, then alternatives per §5.9)
- [ ] Runtime: mixer blending by scroll speed, root motion, gaze to cursor, spring bones for mane, tail and cloak, grass trail stamping

**Deliverable:** stills, a turntable video, an in-scene recording.
**Accept when:** Doha approves gate B and it holds 55+ fps on medium.

### M5 Cinematography and transitions (1.5 weeks)
- [ ] Authored camera keys per chapter, DOF, fov breathing, letterbox (§5.10)
- [ ] Wind-wipe chapter transitions plus chapter cards (§5.11)
- [ ] Reduced-motion variant (cuts and dissolves)
- [ ] Typography final with the licensed fonts (§4.4, §5.14)

**Accept when:** a full scroll from hero to contact plays like a short film and reverses cleanly.

### M6 Site integration (1.5 weeks)
- [ ] Upgrade the Next.js app to React 19, replace framer-motion 9 with `motion`, and complete the cleanup list from handoff §10 (`save-dev`, lockfile, lint-staged globs, devDependencies)
- [ ] Persistent R3F canvas in the root layout outside route changes. Port `lab/src/world` → `src/world`, and `lab/src/ui` → `src/site`
- [ ] Split three.js into a lazy chunk. Add a poster image for first paint
- [ ] Content: update experience, hero and skills for Full Stack, 2.5 years, Autofy (confirm the TODOs)
- [ ] Case studies `/work/[slug]` (3–4) with the camp transition: problem → process → result, real numbers only
- [ ] Remote-hiring features: résumé link, timezone overlap widget (UTC+6 vs viewer), booking link, contact
- [ ] SEO metadata, OG image (rendered from the hero frame), sitemap
- [ ] Delete the old `src/containers` and `src/components`

**Accept when:** `next build` passes, Lighthouse performance is 85+ on mobile with the poster, and all content is reachable without WebGL.

### M7 Audio, accessibility, performance on devices (1 week)
- [ ] Audio graph and toggle (§5.15)
- [ ] Accessibility pass (§5.14): keyboard, screen reader, contrast, reduced motion
- [ ] Device matrix: Vega 11 desktop, a MacBook if available, two Android phones (mid and low), iPhone if available. Throttled 4G
- [ ] Adaptive tiers verified, low tier at 30+ fps, poster under 2 s

### M8 Launch (0.5 week)
- [ ] Final copy review with Doha. Licences re-checked (fonts, audio)
- [ ] Merge `claude` → `main` via PR (Doha merges). Deploy on Vercel
- [ ] Switch the repo to private if not already
- [ ] Optional: submit to Awwwards / CSSDA / FWA. No promises

---

## 7. Review protocol

Every round, before showing Doha:

1. **Capture**: headless Chrome with the real GPU (`--use-angle=vulkan --enable-features=Vulkan --ignore-gpu-blocklist`). It renders on the AMD Vega 11, which is a fair mid-range proxy. Capture at 1440×900 and 390×844:
   - review positions: progress 0 (hero), 0.30 (lilies), 0.47 (blue hour), 0.68 (night), 1.0 (dawn)
   - with `?ui=0` and with the UI
   - fps measured over 2 s at each position
   - a 20 s scripted-scroll video for motion milestones
2. **Compare**: put each frame next to its reference crops (appendix 11.1) and check:
   - **Palette** matches? Sky, fog and grass hues.
   - **Values**: deep blacks present? Highlights glowing?
   - **Depth**: three layers readable?
   - **Silhouettes**: trees and rider read against the sky?
   - **Motion**: anything static that should move?
   - **Cheap tells**: faceting, aliasing, popping, uniform repetition, obvious tiling, plastic shading?
   - **UI legibility** at every chapter.
   - **fps** within budget for the tier.
3. **Critique in writing** (keep / fix / next), fix, re-capture. At least one internal round per milestone.
4. **Show Doha**: frames plus a short list of what changed and what is still weak. Never show unrendered work.

---

## 8. Risks and honest limits

- **Ghost of Tsushima is a AAA game**: hundreds of artists, years, a PS5 GPU, hand-made assets, mocap. A website on a mid-range Android phone over 4G cannot match that pixel for pixel. The realistic target is **"GoT-inspired cinematic stylised world that feels alive"**: same light, palette, wind and mood, with simplified geometry. The lab already shows this works. The milestones above push it as far as the web allows.
- **Characters** are the highest risk (§5.9). They are mitigated by silhouette-first framing and gates.
- **Real devices**: Claude can't hold a phone. Doha (or a friend's phone) has to test from M5 onward. Chrome remote debugging lets Claude read the numbers.
- **Licences**: Atyp trial and Lemon Milk demo are not cleared for public use. Epoch forbids redistribution, so the public repo is a problem.
- **Copyright**: reference screenshots (Sony) and captures of other sites must never ship in the product or sit in a public repo.
- **Time**: 9–11 weeks assumes steady sessions. Characters or trees may need extra rounds.

---

## 9. Open decisions and housekeeping

| # | Item | Recommendation | Who |
|---|---|---|---|
| 1 | `docs/e1d89d0e-…/` was committed and pushed (about 650 files: research scratchpad including copies of the GoT screenshots, captures and recordings of other sites, a Playwright `node_modules`, task logs) | Keep a local copy outside the repo, remove it from git history on `claude`, add `docs/*/scratchpad` to `.gitignore`. Move the useful scripts to `lab/tools/`. | Doha to approve, Claude executes |
| 2 | Repo visibility | Private (fonts plus reference material) | Doha |
| 3 | Atyp | Buy a licence from the foundry, or drop it (use Hanken Grotesk) | Doha |
| 4 | Lemon Milk | Verify the original author's licence | Doha / Claude |
| 5 | Painterly filter | A/B anisotropic vs off in M1 | Doha picks |
| 6 | Content TODOs | Autofy title and start date, Smart Field Service end date, project years, 3–4 case studies with real results | Doha |
| 7 | Booking link, timezone overlap hours | Needed for M6 | Doha |

---

## 10. Resume prompt for the next session

> I'm Doha, a Full Stack Engineer in Dhaka. We're building my portfolio "The Long Ride" in `gifarydoha/portfolio-v2.1`, working only on branch `claude`. Read `docs/guide/long-ride-guide.md` fully first. Section 1 says where we are, section 6 is the milestone plan, section 7 is the review protocol. The lab preview lives in `lab/` (`cd lab && npm install && npm run dev`). Continue with the next unchecked milestone. Rules: render and critique every change against my Ghost of Tsushima references (`/home/doha/Pictures/Ghost of Tsushima`) before showing me. No paid or licensed code copied, write original code. Check licences. Respect the gates for characters. Start by listing which milestone you're on, what you'll do this session, and anything you need from me.

---

## 11. Appendix

### 11.1 Reference image index
Files live in `/home/doha/Pictures/Ghost of Tsushima`, numbered in sorted filename order. The duplicate `… 16.19.15.99 (1).jpg` is skipped.

| # | File (prefix) | Content | Chapter use |
|---|---|---|---|
| 01 | GoT DC 2025.07.19-16.40.23.96 | Katana, maple leaves, embers, dark | Night mood, embers |
| 02 | GoT DC …23.98 | Armoured rider on black horse, blue night, sparks | Night palette, rider costume |
| 03 | GoT DC …23.99 | White pampas field, misty, rider on white horse | **Dawn** grass and mist |
| 04 | GoT DC …24.99 | Ginkgo village, gold canopy | Golden trees |
| 05 | GoT DC 2025.07.20-10.20 | Orange ginkgo forest in fog, rider with kasa | **Golden hour** |
| 06 | GoT DC 07.20-16.19 | Fire, burning building | Ember palette (optional) |
| 07 | GoT DC 07.22-09.15.10.66 | Archer with kasa, golden light | Golden rim light |
| 08 | GoT DC …10.68 | Pink sunrise, red lilies, boardwalk, pines, rider | **Dusk**, boardwalk, black pines |
| 09 | GoT DC …10.72 | Golden trees, snow patches, trail | Golden and dawn trail |
| 10 | GoT DC 07.23 | Snowy river, cabin, frosted pampas | Optional winter, water |
| 11 | florent-lebrun-shrine-path | Torii shrine path, lanterns, forest light (concept art) | Light shafts, lanterns |
| 12 | thumb-1101232 | Rider silhouette in golden dust, fence posts | **Hero shot**, rider silhouette |
| 13 | thumb-1223247 | Bamboo grove, glowing water | Optional case-study interior |
| 14 | thumb-1267424 | Moon over bay, mountains | **Night** |
| 15 | thumb-1267442 | Red maple duel, falling leaves | Dusk maples, leaves |
| 16 | thumb-1362481 | Green meadow, kasa wanderer, blue sky | Day palette (optional) |
| 17 | thumb-1362482 | Wisteria, waterfall, rider | Optional About scene |
| 18 | thumb-1367741 | Lily field, pond, torii, pink sky | **Dusk** pond |
| 19 | thumb-1369089 | Straw-cloak silhouette, orange | Golden silhouette |
| 20 | thumb-1377112 | Crimson sky, lily field, archer | **Dusk** accent |
| 21 | thumb-1382410 | Pastel flower field, mist, samurai | **Dawn** flowers |

### 11.2 Reference site notes (captured 30 Nov 2026)
| Site | What to learn |
|---|---|
| cornrevolution.resn.global (#1) | Chapters with a full colour-world shift per chapter, a particle hero, circular "explore" CTA, chapter numerals. **Same structure as our chapters.** |
| savor.it (#2) | Elegant serif type over full-bleed macro footage, scroll-scrubbed video, thin connector lines between text |
| kprverse.com (#3) | Painted illustration plus heavy display type, glitch logo intro, cinematic scale |
| lusion.co (#4) | One pinned 3D hero object, playful physics, clean grid, "play reel" |
| oryzo.ai (#5) | Product rotates with scroll on dark ground, big caps type, warm grade |
| resn.co.nz | Minimal page, one interactive crystal (click and hold), restraint |
| Olivier Larose | Techniques: perspective section transition (sticky + scale/rotate), text gradient opacity on scroll, zoom parallax, pixel transition, text mask reveal, smooth parallax columns |
| HorizonX Sakura Ronin | Painted 2D illustration with cherry blossom particles, poster typography, slow camera. It's illustration, not 3D. |
| Maxime Heckel blog | Painterly shaders (Kuwahara), sky and sunset rendering, volumetric clouds. Read before M1. |

### 11.3 Free learning resources
- GDC 2021: *"Blowing from the West: Simulating Wind in Ghost of Tsushima"* (wind field design; learn the concepts).
- GDC 2022: *"Procedural Grass in Ghost of Tsushima"* (blade shape, clumping, LOD; learn the concepts).
- Sébastien Hillaire, *"A Scalable and Production Ready Sky and Atmosphere Rendering Technique"* (2020).
- Kyprianidis et al., *"Image and Video Abstraction by Anisotropic Kuwahara Filtering"* (2009).
- Runions et al., *"Modeling Trees with a Space Colonization Algorithm"* (2007).
- Codrops: grass and landscape tutorials. Three.js examples (water, sky). R3F and drei docs. pmndrs/postprocessing docs.
- Maxime Heckel: "On Crafting Painterly Shaders", "On Rendering the Sky, Sunsets, and Planets", "Real-time cloudscapes with volumetric raymarching".

### 11.4 Current palette keys (from `lab/src/world/palette.ts`)
| Key | at | Zenith | Horizon | Fog | Sun | Grass tip | Accent |
|---|---|---|---|---|---|---|---|
| Golden | 0.00 | #d99a5c | #ffe3b4 | #efc287 | #ffb24a | #d39436 | ginkgo #f4b52e |
| Dusk | 0.36 | #35609a | #f6aa9c | #c7a1b2 | #ff8a6a | #5d3a4a | lily #c4283a |
| Blue hour | 0.52 | #16234a | #b8707c | #474064 | #ff7a6a | #3c3254 | — |
| Night | 0.68 | #07122a | #2c4f6c | #17304a | #cfe2f2 | #25435c | firefly amber |
| Dawn | 1.00 | #8fa8cc | #eee8da | #d9d8cc | #fff0d0 | #a6b064 | petals #fbf6ee |
