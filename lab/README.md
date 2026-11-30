# The Long Ride — lab preview

A standalone look-development preview (Vite + React 19 + React Three Fiber),
kept apart from the Next.js site until the direction is approved.

```bash
cd lab
npm install
npm run dev        # http://localhost:5180
```

URL switches:

| Param | Effect |
|---|---|
| `?ui=0` | hide the interface, world only |
| `?paint=0` | turn off the painterly (Kuwahara) filter to compare |
| `?tier=high` / `medium` / `low` | force a quality tier (phones get `low`) |

Mouse: the camera follows your gaze and the grass parts around the cursor.
Click anywhere empty for a wind gust.

Structure:

- `src/world/palette.ts` — time-of-day keyframes, colours sampled from the Ghost of Tsushima references
- `src/world/shaders.ts` — sky, grass and pampas, ground, ridges, trees, lilies, leaves, fireflies
- `src/world/geometry.ts` — procedural blades and leaf-card trees (seeded, so the same world every load)
- `src/world/Painterly.ts` — painterly post filter
- `src/ui/*` — HUD, sections, copy (`content.ts`, items marked TODO need confirming)

Typography: Epoch for display text and Hanken Grotesk for body text. Epoch is loaded from `../public/fonts/epoch-font`; its EULA forbids redistribution, so keep the repository private and do not publish the lab build with the font embedded.
