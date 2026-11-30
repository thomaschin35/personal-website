# Plan: "My journey" globe page, built as a new artboard on the Personal Website Redesign Mockups canvas

## 0. Context for Claude Code

- **Target artifact:** https://claude.ai/artifact/7RpTRCAD9VRjnZUwm572Dd ("Personal Website Redesign Mockups").
  - Slug: `340ded8b-908e-4bbd-b6ad-338185715fb0`.
  - It is a **Design (canvas)** artifact. Each artboard on it is one `project/*.dc.html` file.
  - The globe page is **a new artboard on this same canvas**. Do not create a separate artifact or a standalone HTML page.
- **Read these first, in this order:**
  1. `SKILL.md`
  2. `artifact-type/reference/format.md`
  3. `artifact-type/reference/craft.md`
  4. `project/canvas.json`
  5. `project/Dive.dc.html`. This is the latest landing direction, and the story page must look like part of it.
- **Scope of the change.** Add exactly one artboard (`project/Story.dc.html`) and one title note. Keep every existing `boards`, `notes`, `noteOrder` and `order` entry, along with any other keys, exactly as they are. Don't edit any other artboard.
- **Owner:** Thomas Chin (thomaszchin.com). Georgia Tech BS CS (Dec 2025), MS CS with an AI specialization (expected Dec 2026). He is a third culture kid: 8 moves across 5 countries.

## 1. What to build

`project/Story.dc.html` is a full web page (`expand: "fill"`) that tells Thomas's story through a **scroll-driven dotted globe**.

1. **It opens on the globe alone.** The page loads to a full screen with a large globe in the centre. The only text is the title "My journey as a third culture kid" and a "Scroll to see" cue.
2. **The globe moves aside as you scroll.** It shrinks and slides into a column on the right, where it stays pinned.
3. **Chapters scroll past.** Nine chapter cards (one per home) scroll past on the left. For each one, the globe rotates to that place and draws an arc from the previous home.
4. **Counters fill in.** Move, country and kilometre counters fill in as you go.
5. **Finale.** The globe zooms out to show the whole route.

It shares Dive's nav pill (adding a **Story** tab with a globe icon), its theme toggle, and its light and dark tokens. The hobbies page uses scrolling to show depth, and this page uses scrolling to show distance and time.

## 2. Canvas index changes (`project/canvas.json`)

Re-read the index right before sending. Then add these entries.

```json
"boards": {
  "Story.dc.html": {
    "x": 0, "y": 23800, "w": 1440, "h": 5200,
    "expand": "fill", "is_interactive": true,
    "title": "24 · Story — my journey as a third culture kid"
  }
}
"order": [ ...existing..., "Story.dc.html" ]
"notes": {
  "story": { "kind": "title1", "text": "Story: the route, on a globe", "x": 0, "y": 23540, "maxW": 1440, "w": 240 }
}
"noteOrder": [ ...existing..., "story" ]
```

The positions assume the lowest existing row is still `Dive.dc.html`, which ends at y = 23400.

- If something else now sits lower, put the note 120 px below the lowest frame.
- Put the board at least 223 px below the note.
- The new frame must not overlap any other frame.

## 3. Visual system: inherit it from Dive.dc.html, don't invent one

- **Fonts.** Load them with the same Google Fonts `<link>` Dive uses:
  - Source Serif 4 for the title, chapter titles and prose.
  - Geist for UI.
  - Geist Mono for codes, coordinates, counters and ages.
- **Light tokens:** `--bg #F4F1EA`, `--ink #1E2326`, `--body #4B4F52`, `--mute #959389`, `--faint #B5B2A8`, `--line #E3DFD5`, `--card #FFFFFF`, `--accent #1C6F76`.
- **Dark tokens:** the `html[data-theme=dark]` block from Dive (`--bg #071218`, `--card #0D1C24`, and so on).
- **Copy these from Dive as they are:** the eases, the nav pill and its blob, the tooltip, the theme button with the water fill, the theme "flood" view transition, and the `.in` / `rise` entrance animation.
- **Avoid:** emoji, gradient washes, left-border cards, and any colours beyond these tokens.

### What the globe looks like

**A dotted, pixel-style globe.** It is neither photorealistic nor a low-poly 3D model.

- **Land:** a grid of small square dots (about 1.5° apart), in the same dithered, `image-rendering: pixelated` style as Dive's portrait canvas.
- **Oceans:** left empty (page background). A very faint `--line` circle marks the rim of the sphere, and a faint graticule (latitude and longitude lines every 30°) gives it shape.
- **Colours:**
  - Light mode: land dots in `--ink` at about 55% opacity.
  - Dark mode: land dots in `#A9B8BA`.
- **Depth:** dots fade toward the edge of the sphere so it reads as round.
- **Route:**
  - Cities are accent-coloured dots.
  - The current city has a pulsing accent ring.
  - Arcs are 2px accent strokes that bow outward from the surface.
  - A small "plane" dot rides the tip of the arc as it draws.

## 4. Page flow (width 1440, fluid)

### 4.1 Opening screen: globe only

- **Screen:** full height (`100vh`) on the `--bg` background.
- **Globe:** centred, size `min(78vh, 760px)`. It rotates slowly (3° per second), starting centred on Kuala Lumpur, with the KUL dot pulsing.
- **Title:** the only text on screen. "My journey as a third culture kid", in Source Serif 4 at 44–56px, centred and placed just below the globe. "third culture kid" is set in italic.
- **Scroll cue:** "Scroll to see" in Geist Mono at 13px in `--mute`, with a small inline-SVG chevron that bobs gently (no bobbing with reduced motion).
  - It is a real `<a href="#ch-1">`, so clicking it scrolls to chapter 1.
  - It fades out after the first 40px of scroll.
- **Also on screen:** the icon-only nav pill and the theme toggle, the same as on Dive.
- **Not on this screen:** no counters, chips or chapter cards yet.

### 4.2 Transition: about the first 100vh of scrolling

- The globe sits in a `position: sticky; top: 0; height: 100vh` stage that spans the whole story section.
- Scroll progress `p` (0 → 1 over the first 100vh) drives one transform on the globe wrapper:
  - Desktop: `translateX(0 → 24vw)` and `scale(1 → 0.74)`. The globe ends up centred in the right column.
  - Under 900px: `translateY(0 → -28vh)` and `scale(1 → 0.55)`. The globe ends up in a band at the top of the screen.
- The title fades out (`opacity: 1 − p*2`).
- **Stat row:** Geist Mono, sitting under the globe in its final spot. It fades in over `p` 0.6 → 1.
  - `0 / 8 moves` · `0 / 5 countries` · `0 km`
- **Route chips:** fade in at the same time, above the chapters.
  - `KUL → URC → IAH → TJM → KUL → LOS → PEK → IAH → ATL`
  - Each chip is a `<button>` that scrolls to its chapter. The active chip is filled with the accent colour.
- With reduced motion: no scroll-linked motion. The globe stays in its final position and the title stays static above the chapters.

### 4.3 Chapters: scrollytelling

- **Layout:** two columns. Chapter cards sit in the left column (max width 520px). The globe stays pinned in the right column.
- **Card height:** each card's wrapper is about 80vh so the scroll feels paced.
- **Active chapter:** the card nearest the middle of the screen. Track it with an IntersectionObserver inside the DCLogic class.
  - Inactive cards: 45% opacity.
  - Active card: full opacity, with a small accent `●` before the chapter number. Not a left border.
- **Card anatomy:** reuse Dive's `.story` card styling.
  - **Mono header:** chapter number, airport code and coordinates. Example: `04 · TJM · 57.15°N 65.53°E`.
  - **H2 (Source Serif):** city and country. Example: "Tyumen, Russia".
  - **Mono meta line:** duration, age and the distance of this move. Example: `10 months · age ~5 · +10,186 km`.
  - **The one-liner:** Source Serif, 19px.
  - **Photo placeholder:** a 4:3 box with a dashed `--line` border, a centred inline-SVG image icon, and the mono label "Photo: [placeholder]". It must be easy to swap later for an uploaded `/_blob/` image.
- **When a chapter becomes active:**
  1. The globe rotates to that move's arc.
  2. The arc draws in.
  3. The globe settles on the new city.
  4. The counters tick up.

### 4.4 Finale

- After chapter 9, the globe eases out to a zoomed-out view showing every arc at once, centred around 30°N, 40°E at a scale of 0.85.
- **Closing line (Source Serif):** "68,600 km, about 1.7 times around the Earth, and it all led here."
- **Short paragraph:** "Today I'm finishing my MS in CS (AI) at Georgia Tech, TA-ing machine learning, and building things at the intersection of software and AI."
- **Two links**, styled like Dive's `.more`: "See what I build →" and "What I do for fun →".

## 5. Content: use exactly this

All ages are estimates (Thomas has OK'd them). The one-liners are first drafts he will edit. Every photo is a placeholder.

| # | Code | Card title | Map point (lat, lon) | Meta line | One-liner |
|---|------|-----------|----------------------|-----------|-----------|
| 1 | KUL | Kuala Lumpur, Malaysia | 3.139, 101.687 | ~1 year · born here | "Where it all started: a Malaysian kid in a city that mixes Malay, Chinese and Indian culture on every street." |
| 2 | URC | Xinjiang, China | 43.825, 87.617 (Ürümqi) | ~1–2 years · age ~1–2 · +4,731 km | "My first move, before I could even remember it: a far corner of China, a long way from the tropics." |
| 3 | IAH | Houston, United States | 29.760, −95.370 | ~2 years · age ~3–5 · +11,827 km | "My first taste of America: big roads, big portions, and my first words of English." |
| 4 | TJM | Tyumen, Russia | 57.153, 65.534 | 10 months · age ~5 · +10,186 km | "I didn't know snow was an everyday thing until Tyumen. It snowed almost every day, and the sun barely showed up." |
| 5 | KUL | Kuala Lumpur, Malaysia | 3.139, 101.687 | ~3 years · age ~6–8 · +6,794 km | "Back home, and back to the heat, the hawker food and the family I'd only visited between moves." |
| 6 | LOS | Lagos, Nigeria | 6.524, 3.379 | 3rd → mid-5th grade · age ~8–11 · +10,884 km | "The biggest culture shock of my life: a new language rhythm, new food and new rules. Lagos taught me to adapt fast." |
| 7 | PEK | Beijing, China | 39.904, 116.407 | mid-5th → 7th grade · age ~11–13 · +11,455 km | "China's school system pushed me harder than anything before, on top of switching back and forth between UK- and US-style schooling." |
| 8 | IAH | Houston, United States | 29.760, −95.370 | 8th → 12th grade · age ~13–18 · +11,602 km | "Finally staying put long enough to put down roots: high school, friends, sports, and my first lines of code." |
| 9 | ATL | Atlanta, United States | 33.749, −84.388 | Georgia Tech · BS CS ’25 · MS CS (AI) ’26 · +1,128 km | "Where the route lands, for now: computer science, teaching ML, and internships at JPMorgan Chase and Datadog." |

**Counters.**
- Moves: 0 → 8, adding one per chapter from chapter 2 onward.
- Countries: increment on the first visit to each country. That is ch 1 (MY), ch 2 (CN), ch 3 (US), ch 4 (RU) and ch 6 (NG), so the count reaches 5 at chapter 6.
- Kilometres: a running total of the per-move distances below, ending at **68,608 km**. Display it rounded as "68,600 km".

**Per-move distances** (great circle; Xinjiang mapped to Ürümqi):

| Move | Distance |
|------|----------|
| KUL→URC | 4,731 km |
| URC→IAH | 11,827 km |
| IAH→TJM | 10,186 km |
| TJM→KUL | 6,794 km |
| KUL→LOS | 10,884 km |
| LOS→PEK | 11,455 km |
| PEK→IAH | 11,602 km |
| IAH→ATL | 1,128 km |
| **Total** | **68,608 km (≈1.71 times around the Earth)** |

## 6. Globe implementation (inside the .dc.html rules)

**Format constraints from SKILL.md and format.md.** Several of these fail silently, so follow them carefully.

- Network: only Google Fonts and `/_blob/` uploads. **No CDN scripts.**
- All UI must be `<x-dc>` markup: no `innerHTML` or `appendChild` for UI. Drawing pixels onto a `<canvas>` is fine; Dive does this already.
- Classic JS only (`class Component extends DCLogic`). No global keydown handlers. Every tag closed and every attribute quoted.

**Approach: a hand-rolled orthographic projection on a 2D canvas.** No libraries.

1. **Land data.** Generate a land-dot dataset offline in Claude Code's own environment, not in the artboard.
   - Sample a lat/lon grid (about 1.5° spacing), keep the points that fall on land, and save them as a compact JSON array `[[lat, lon], …]`. Aim for about 6–9k points and under 120 KB.
   - Source: Natural Earth 110m land, which is public domain.
   - **Upload it as an asset** (SKILL.md step 3) and load it with `fetch('/_blob/<id>')` using the URL exactly as returned.
   - If the upload fails, inline a coarser set of about 2.5k points in the script block, and say so in the handoff.
2. **Projection.** Orthographic projection, centred on the rotation `(λ0, φ0)`.
   - For each dot, compute `cos c = sin φ0 sin φ + cos φ0 cos φ cos(λ − λ0)`.
   - Draw the dot only when `cos c > 0` (the front hemisphere).
   - Set dot opacity to `0.25 + 0.75·cos c`, so dots fade toward the rim.
   - Draw 2×2 CSS px squares, with the device pixel ratio capped at 2.
3. **Arcs.** Great-circle interpolation (slerp between the two unit vectors), 64 steps.
   - Lift the midpoint by about 12% of the radius so each arc bows outward.
   - The active arc draws in over 900 ms with the "plane" dot at its tip.
   - Arcs already travelled stay drawn in the accent colour at 45% opacity.
   - Points on the back of the globe are hidden.
4. **Camera.** On each chapter, rotate first to the midpoint of its arc while it draws, then settle on the city.
   - Ease over about 1.1 s with the in-out curve.
   - Rotate along the shortest path, wrapping λ into the range −180 to 180.
5. **Interaction.**
   - Drag the globe to spin it, with inertia. After release, it returns to the active chapter's target.
   - Hovering a visited city shows a mono tooltip, e.g. "LOS · Lagos, Nigeria".
   - Clicking a city scrolls to its chapter.
6. **Performance.**
   - Redraw only while something is animating.
   - Pause the loop when the globe is off screen.
   - Re-read the CSS colour tokens when the theme toggles.
7. **Reduced motion.**
   - No idle rotation and no bobbing chevron.
   - The camera jumps instead of easing.
   - Arcs appear fully drawn.
   - Counters show their values for the active chapter immediately.

## 7. Responsive and accessibility

- **Under 900px:** the globe ends in a sticky band at the top (about 46vh), and cards scroll below it full width on a `--bg` backdrop. The chips scroll horizontally.
- **Under 600px:** the opening globe is `min(70vw, 60vh)` and the title is 34px.
- **Globe accessibility:** the `<canvas>` gets `role="img"` and an `aria-label` that updates with the active chapter, e.g. "Globe showing the move from Lagos, Nigeria to Beijing, China". On the opening screen it reads "Globe centred on Kuala Lumpur, Malaysia".
- **Readable without the globe:** every chapter is a real `<article id="ch-N">` with an `<h2>`.
- **Controls:** chips and links are real `<button>` and `<a href>` elements, with touch targets of 44px or more.
- **Contrast:** text is at least 4.5:1, including the mono meta lines. Check both themes.

## 8. Data-props (tweakable levers in the editor, not content)

- `accent` (color, default `#1C6F76`)
- `dotSize` (number, 1.5–3, default 2)
- `autoRotate` (boolean, default true)
- `$preview`: `{ "width": 1440, "height": 5200 }`

## 9. Sending

Follow SKILL.md's "Revising a canvas" section:

1. Write `project/Story.dc.html` and send it.
2. Re-read `project/canvas.json`, add the Section 2 entries, and send it.

Send one file per publish, using the `base_version` from the last result each time. Follow SKILL.md's rules on verifying: don't render or screenshot unless Thomas asks.

## 10. Done when

- [ ] A new frame "24 · Story — my journey as a third culture kid" appears on the canvas below the Dive row, overlapping nothing, with its title note above it.
- [ ] The page opens on the globe alone, with only "My journey as a third culture kid" and "Scroll to see" (plus the icon-only nav and theme toggle).
- [ ] As you scroll, the globe slides and shrinks into the right column. Then the stats and chips appear and chapter 1 arrives.
- [ ] The 9 chapters rotate the globe, draw each arc in order, and update the counters to 8 moves, 5 countries and 68,600 km.
- [ ] The finale shows the whole route and links to Projects and Hobbies.
- [ ] Every chapter has a photo placeholder.
- [ ] Fonts, tokens, nav, theme toggle and dark mode match Dive.dc.html.
- [ ] It works at 375px and respects reduced motion.
