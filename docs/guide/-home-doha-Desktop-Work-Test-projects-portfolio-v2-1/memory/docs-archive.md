---
name: docs-archive
description: "Index of docs/ content inspected on 2026-12-01"
metadata:
  node_type: memory
  type: project
  originSessionId: e1d89d0e-ef23-4de9-9bfc-4e6596b16ba8
  modified: 2026-12-01
---

# `docs/` archive index

## Source of truth

- `docs/guide/long-ride-guide.md` is the full handoff and milestone plan (v1.0, 30 Nov 2026). Read it before portfolio scene work; sections 1–3 explain status and rules, section 6 is the milestone checklist, section 7 is the render/review protocol.
- Existing project notes are in `memory/long-ride-redesign.md`; communication preferences are in `memory/doha-working-style.md`.
- The large nested directory `docs/e1d89d0e-ef23-4de9-9bfc-4e6596b16ba8/` is a historical research/scratchpad archive, not production code. The similarly named path under `docs/guide/-home-doha-Desktop-Work-Test-projects-portfolio-v2-1/` contains session export artifacts and the existing memory notes.

## Current project state and decisions

- Portfolio concept: one continuous, original-code 3D ride with chapters driven by scroll: Golden hour → Dusk → Blue hour → Night → Dawn. `lab/` is the approved prototype (Doha said “I love it” on 30 Nov 2026); current lab uses R3F/Three.js, shared palette uniforms, procedural scenery, Lenis, and HTML UI.
- Approved palette keys in `lab/src/world/palette.ts`: Golden 0.00, Dusk 0.36, Blue hour 0.52, Night 0.68, Dawn 1.00. Sections: Hero, Work, Experience/About, Contact.
- Color direction: Doha dislikes faded/pale output. Keep chapter palettes saturated and cinematic, with deep shadow colors and clear gold, crimson/rose, blue, and green accents; compare rendered frames to the supplied GoT refs and inspiration-site videos/sheets.
- Main branch for work is `claude`; commit only there and push only when asked. `m1-rejected` contains rejected milestone work.
- Must render and critique at fixed positions before showing changes; get still approval before characters or major visual pivots; write original implementations and check licences. Design for mid-range Android/4G; target low tier 30+ fps and poster under 2 seconds on 4G. Do not promise AAA parity or awards.
- Epoch selected for display (commercial-use terms but no redistribution; keep repo private). Atyp trial is not cleared; Lemon Milk licence remains to be verified; Hanken Grotesk is the fallback body face.
- Next major work from the guide: M1 cinematic light, sky and atmosphere, including tone mapping, chapter grading, clouds, shafts/moon halo, fog/mist, and painterly A/B. The guide estimates 9–11 weeks overall; milestone approvals gate subsequent visual work.
- Housekeeping open in the guide: decide how to handle the committed archive (recommended: preserve local copy, remove from git history after approval, ignore scratchpad), privatize repository, move useful review scripts to `lab/tools/`, clear font licences and content TODOs.

## Inventory checked

At inspection there were 386 files: 321 JPGs, 8 WebM recordings, 33 JSON files, 8 JS scripts, 2 JSONL conversation exports, 4 Markdown files, 2 logs, 6 task output files, 1 HTML spec, and 1 `.gitignore`.

- `docs/guide/long-ride-guide.md` (43.5 KB): complete art direction, technical system plans M1–M7, milestones M0.5–M8, risk notes, review protocol, reference image/site index, learning resources, and palette keys.
- `docs/<session-id>/scratchpad/got/`: 21 numbered GoT reference JPGs, six contact sheets, and `palettes.json` (per-image dominant colour sampling). These are research references, not product assets.
- `docs/<session-id>/scratchpad/sites/`: screenshot sequences, contact sheets, `info.json` metadata, and some WebM recordings for inspiration/research sites (including Corn Revolution, Savor, KPRverse, Lusion, Oryzo, RESN, Olivier Larose, HorizonX and UI/library references). `quick.log` is capture output. Keep captured third-party material out of the product and public repo.
- `docs/<session-id>/scratchpad/lab/`: JPG snapshots/comparisons of lab visual iterations (hero, road, work, contact, lighting/time-of-day, paint tests).
- `docs/<session-id>/scratchpad/tools/`: temporary CommonJS Playwright/Sharp utilities. `cap.js` captures reference sites and metadata; `got.js` resizes GoT reference images and extracts palette clusters; `labclean.js`/`labshot.js` capture lab review frames and FPS; `gltest.js` checks WebGL renderer; `sheet.js`, `sitesheet.js`, `multisheet.js` compose contact sheets. This archive includes an old scratchpad package manifest, not the lab's production dependencies.
- `scratchpad/spec.html` is a local font specimen referencing developer-machine font paths; it is not portable. `vite.log` and `sites/quick.log` are historical logs.
- `docs/<session-id>/tasks/*.output` are small/empty task outputs. `docs/guide/-home-.../<session-id>.jsonl` (~24.7 MB) and its `subagents/*.jsonl` (~233 KB) are historical conversation exports; not convenient handoff docs. Adjacent JSON files hold a custom title and subagent metadata.

Use `rg --files docs` to refresh the inventory if it changes. Image/video binaries were catalogued by role and counts; they were not transcribed individually. For exact visual review, open the numbered refs/sheets and compare to `docs/guide/long-ride-guide.md` Appendix 11.
