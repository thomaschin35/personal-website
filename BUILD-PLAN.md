# Build plan: thomaszchin.com redesign

_Written 2026-11-29. The design is settled on the canvas; this plan turns it into the real site._

## Sources of truth

| What | Where |
|---|---|
| Home, Projects and Hobbies design | Canvas board **23 · Dive** (`Dive.dc.html`) and its standalone copy `dive.html` |
| Story design | Canvas board **24 · Story** (`Story.dc.html`) and its standalone copy `story.html` |
| Story behaviour spec | `story-globe-plan.md` (in Downloads) |
| Globe land dots | `story-land-dots.json` (6,474 points, Natural Earth 110m, 82 KB) |
| Who the site is for, content rules | `PRODUCT.md` |
| What's wrong with the old site | `AUDIT.md` |

The standalone mockups currently live only in a temporary scratchpad folder, which can be wiped. **Step 0.2 copies them into `design/` in this repo** so the build has a permanent reference.

## Decisions

### Already decided (change any of these before Phase 1 if you disagree)

- **Framework: Astro**, as `AUDIT.md` recommends. Pages are static HTML. The two canvas effects (dither portrait, globe) are small vanilla TypeScript scripts, not React.
- **Styling: plain CSS with custom properties**, ported directly from the mockups. No Tailwind, MUI or Bootstrap.
- **Fonts:** Source Serif 4, Geist and Geist Mono, self-hosted with `@fontsource` instead of loaded from Google Fonts.
- **Real routes:** `/`, `/projects`, `/story`, `/hobbies`. Astro's View Transitions keep the nav pill sliding and the theme steady between pages, so it still feels like the tabbed mockup.
- **Content as data:** projects, hobby entries, dives, videos and Story chapters become content collections (Markdown and JSON). Adding a dive or a project means editing one file, with no layout code.
- **YouTube:** a thumbnail that links out, as in the mockup. No embedded player, so nothing heavy loads until someone clicks.
- **Deploy:** one GitHub Actions workflow (build, then `upload-pages-artifact`, then `deploy-pages`), with `CNAME` in `public/`. This replaces the broken `static.yml` and the `gh-pages` branch.
- **Branch:** build on `redesign`. The old site stays live until cutover.

### Decided 2026-11-29/30

1. **Resume and contact.** A footer on every page: `© 2026 Thomas Chin` plus Email · GitHub · LinkedIn · Instagram · Resume. Home keeps its "Elsewhere" list, which gains a Resume line, so Home's footer shows only the © line. The resume is `public/resume.pdf`, still the old PDF until a new one arrives.
2. **Project links.** No detail pages. Each project gets one outside link, taken from the old `ProjectData.js`. ApexReviews and Scene Difficulty have none yet, so theirs is hidden.
3. **Bio and Work links** go to the organisations' sites (gatech.edu, datadoghq.com, jpmorganchase.com, uh.edu). Names without a known URL stay plain text.
4. **Greeting** is plain "Hi, I'm Thomas". The language flip was removed on the canvas.
5. **Home copy** follows the canvas edits of 2026-11-30: the new sub line, the rewritten bio, and the clocks line inside the Story link. The Story link's route codes are built from the Story data, so they always match the globe.
6. **Screenshots.** Midi2Genre and Swim Times reuse the old screenshots.
7. **Tooling.** Astro 7.4.13 needs Node ≥ 22.23.4, so `.nvmrc` pins 22.23.5, installed with nvm.

## Repo layout

```
src/
  pages/            index.astro  projects.astro  story.astro  hobbies.astro  404.astro
  layouts/Base.astro          head, fonts, theme script, nav pill, footer
  components/                 NavPill, ThemeToggle, ProjectRow, ProjectPreview, Device,
                              Placeholder, HobbySection, Entry, Photo, DiveEntry, Video,
                              StoryChapter, RouteChips
  scripts/          dither.ts  globe.ts  story.ts  greeting.ts  theme.ts
  styles/           tokens.css  base.css  (plus scoped styles in components)
  content/
    projects/*.md             name, tag, description, stack, link, device, screenshot?
    hobbies/*.md              section, meta, now?, title, body, photos[]
    dives.json                site, place, date, depth, time, img?
    videos.json               youtubeId, caption, section
    story.json                9 chapters: code, city, coords, years, ages, line, photo?
  assets/                     photos (resized automatically by astro:assets)
public/
  CNAME  favicon.svg  land-dots.json  resume.pdf  og.png
design/                       mockup copies (reference only, not shipped)
```

## Phases

Each phase ends with something you can open locally and check.

### 0. Set up
1. Save the canvas. It shows 26 unsaved edits, and the build must start from your latest version.
2. Pull the latest Dive and Story boards from the canvas, then copy them, the standalone mockups and the land-dot JSON into `design/`.
3. Create the `redesign` branch. Scaffold Astro with TypeScript, Prettier and `.nvmrc`. Add the new deploy workflow, but only let it run from `main`.

**Done when:** `npm run dev` serves an empty Astro page and `npm run build` passes.

### 1. Shell: tokens, theme, nav
- Port colour tokens (light and dark), type scale and spacing from the mockup CSS.
- Theme toggle: an inline head script reads the saved choice (falling back to the system setting) before the first paint, so there's no flash. The light/dark flood animation is kept.
- Nav pill with icons, the current-page state and View Transitions. Footer (per open decision 1).
- `prefers-reduced-motion` turns off the pill slide and the theme flood.

**Done when:** you can click between four empty pages in both themes with no flash, using the keyboard alone.

### 2. Home
- Greeting flip, bio copy and the bio links.
- Dither portrait (`dither.ts`): a canvas drawn from the headshot, with the depth gauge. It redraws when the theme changes and pauses while off screen.
- Project rows with the hover swap, linking to `/projects#<key>`.

**Done when:** it matches board 23's Home at 1440, 768 and 375 px.

### 3. Projects
- List plus preview panel, driven by `content/projects`. Device frames (laptop, phone, window, shot) become one `Device` component.
- `Placeholder` renders the dithered "Screenshot to come" block until a screenshot exists. Midi2Genre and Swim Times can reuse the old screenshots from `src/Components/Projects/projectPhotos/`, resized.
- `/projects#apex` opens with that project selected. On phones the preview sits inline under each row.

**Done when:** every project shows correctly with and without a screenshot.

### 4. Hobbies
- Music, Sports, Underwater and Camera sections with sticky headings, built from `content/hobbies`.
- Scuba band with the descend sweep. Dive log entries come from `dives.json`, with an optional photo per dive.
- Video blocks from `videos.json` (Rise of Berk, Banff).
- Photos go through `astro:assets` (AVIF/WebP, sized to how they display, lazy-loaded).

**Done when:** adding a dive to `dives.json` adds a dive entry with no other edits.

### 5. Story
- Port `globe.ts` from `story.html`: orthographic projection, land dots, slerped arcs, camera tweens, drag, hover tooltip, click a city to jump to its chapter.
- Load `land-dots.json` from `public/`.
- Chapters are static HTML from `story.json`. An IntersectionObserver picks the active chapter. Route chips sit under the counters on desktop and become a scrolling strip on phones.
- Remove the mockup's `--vh` cap; it only existed for the canvas frame.
- Reduced motion: no idle spin, camera moves jump instead of easing, counters show their final numbers. This was never tested in the mockup, so test it here.
- The render loop only runs while something moves and stops when the globe is off screen.

**Done when:** scrolling through all 9 chapters stays smooth on a phone, and the reduced-motion version works.

### 6. Basics
- Per-page titles and descriptions, an OG image, a favicon set, sitemap, `robots.txt` and a designed 404 page.
- An updated resume PDF in `public/` (once you provide it).

### 7. Check
- Lighthouse 95+ in all four categories on every page.
- Each page under 1 MB on first load, YouTube thumbnails excluded (the old site is 45 MB).
- Text contrast at least 4.5:1 in both themes. Everything reachable by keyboard, with visible focus.
- Screenshots at 375, 768, 1180 and 1440 px in both themes, compared against the mockups.

### 8. Cutover
1. Merge `redesign` into `main`.
2. In GitHub's Pages settings, switch the source to GitHub Actions and confirm the custom domain survives the first deploy.
3. Delete the `gh-pages` branch, the `gh-pages` dependency and the old CRA code.
4. Rewrite the README with setup, "how to add a project, dive or photo", and deploy steps.

## Content still needed

None of this blocks the build: placeholders render until each item arrives.

- [ ] Updated resume PDF
- [ ] New main photo (for the Home portrait)
- [ ] Project screenshots: ApexReviews, Scene Difficulty Visualizer
- [ ] Links for ApexReviews and Scene Difficulty Visualizer
- [ ] 9 Story chapter photos, one per stop: Kuala Lumpur, Xinjiang, Houston, Tyumen, Kuala Lumpur again, Lagos, Beijing, Houston again, Atlanta
- [ ] Hyrox and marathon times
- [ ] Drum progress video links
- [ ] Second vlog link
- [ ] Dive photos (optional, per dive)
- [x] Contact links: email, GitHub, LinkedIn and Instagram, from the old site

## Risks to watch

- **Globe on low-end phones.** 6,474 dots redrawn every frame. Fallback: pre-render the dots once per zoom level onto an offscreen canvas, or thin them out on small screens.
- **Canvas effects with View Transitions.** The dither and globe scripts must start on `astro:page-load` and clean up on `astro:before-swap`, or they'll run twice.
- **Old content is stale** (it calls you an "incoming" JPMorgan intern). Only copy from the mockups, which are current, not from the old components.
