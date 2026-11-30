---
name: long-ride-redesign
description: "Portfolio redesign \"The Long Ride\" — Ghost of Tsushima inspired immersive 3D site; key decisions and gates from handoff v3.1 (2026-11-30)"
metadata:
  node_type: memory
  type: project
  originSessionId: e1d89d0e-ef23-4de9-9bfc-4e6596b16ba8
  modified: 2026-11-30T10:32:27.695Z
---

Doha is rebuilding this portfolio as one continuous immersive world (samurai + horse riding through a Ghost of Tsushima style landscape, time of day changes with scroll). Goal: remote jobs. Headline is "Full Stack Engineer" only. Commit only to branch `claude`.

Gates before any scene code: (1) study the reference images in `/home/doha/Pictures/Ghost of Tsushima` and screenshot his ranked reference sites (cornrevolution.resn.global, savor.it, kprverse.com, lusion.co first) with a real browser, (2) get approval on a moodboard + 3 still style frames, (3) render and critique every prototype before showing it.

Rejected so far: Milestone 1 (vermilion, Bricolage Grotesque, "DOHA" hero), canvas spark/signature hero, long-ride-m0.html procedural Three.js scene ("looks like a kid made it"). Fonts: not Sora/Bricolage; candidates Atyp, Lemon Milk, Epoch (he supplies files).

Status 2026-11-30: Doha approved ("I love it") the procedural lab preview in `lab/` (Vite + R3F, golden→dusk→blue hour→night→dawn). The milestone plan and all guidelines are in `docs/guide/long-ride-guide.md`; resume from its section 6. Rejected Milestone 1 lives on branch `m1-rejected`. Font decision: Doha chose Epoch (display); Atyp dropped. Epoch is commercial-OK but no redistribution, so the repo must stay private. Lemon Milk (labels) still needs a licence check. Doha is making the repo private; the reference material in docs/<session-id>/ stays in git as reference only (only its tools/node_modules was untracked).

**Why:** earlier work was shown unrendered and looked amateur; he is very picky and wants Awwwards-level quality.
**How to apply:** never write scene code before the gates; never copy paid/licensed code or art (HorizonX, React Bits Pro, Aceternity Pro, Annnimate) even though he says it's fine — write original code. See [[doha-working-style]].
