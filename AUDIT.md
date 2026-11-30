# Personal Website — Repo Audit

_Audited 2026-11-27 · last commit `f73246c` (2025-05-15) · live at https://www.thomaszchin.com_

## TL;DR

- **It's a single-page Create React App** (React 18, Sass, MUI, tsParticles). There are 6 sections and no real routing. About 1,100 lines of hand-written JS/SCSS. CRA has been deprecated since Feb 2025.
- **The live site is ~45 MB, nearly all images.** The hero background alone is a **17.7 MB PNG** and one hobby photo is **12 MB**. This is the biggest user-facing problem by far.
- **Deployment is confusing.** The site is actually served from the `gh-pages` branch, pushed by `npm run deploy`. The GitHub Actions workflow in `.github/workflows/static.yml` is misconfigured and doesn't deploy the built site. The custom domain gets wiped on every deploy, which is why the history shows "Create CNAME" after each "Updates".
- **About half the dependencies are unused** (Bootstrap, Swiper, react-router, react-scroll, the old tsparticles v2, and others). `npm audit` reports 73 vulnerabilities, almost all from the `react-scripts` toolchain.
- **The content is stale.** It says "Incoming" JPMC intern for Summer 2025, "on track to graduate December 2025", and the resume PDF is from 2025. It also has a few typos and two descriptions where words run together.
- **No tests, no README beyond 3 lines, no formatter config.**

**Recommendation for the redesign:** start fresh rather than refactor. Keep the *content* (bio, experience, projects, photos, resume) and drop the code. Details are in [Redesign recommendations](#redesign-recommendations).

---

## 1. What's in the repo

```
.github/workflows/static.yml   GitHub Actions Pages workflow (broken, see §4)
CNAME                          www.thomaszchin.com (has no effect where it is, see §4)
README.md                      3 lines
package.json / lock            CRA 5 + 20 deps
public/
  index.html                   CRA template + Font Awesome kit + Ionicons scripts
  manifest.json, robots.txt
  tc.ico, tc.svg               favicon
  PDF/ThomasChinOfficialResume.pdf
src/
  index.js, App.js, index.scss
  Components/
    Navbar/       sticky nav + mobile hamburger
    Welcome/      hero: "Hey, I'm THOMAS CHIN" over background.png
    AboutMe/      photo, bio, resume button, interest icons → modal, skill badges
    Background/   tsParticles starfield (fullscreen, rendered from AboutMe)
    Timeline/     experience timeline (hard-coded JSX)
    Projects/     MUI cards from ProjectData.js + projectPhotos/*.png
    ContactMe/    footer with 4 social icons
  Images/        photos, interest icons, company logos, background.png
```

**Page order (App.js):** Navbar → Welcome → AboutMe (+ particles) → Timeline → Projects → ContactMe.

**Git history:** 29 commits from May 2023 to May 2025, in three bursts (summer 2023 build, May 2024 photo slider, May 2025 revamp). Commit messages are mostly "small changes" or "changes to yaml part 3", so the history isn't useful as documentation. The `.git` folder is **65 MB** because of large images committed (and some later deleted).

---

## 2. Performance (highest impact)

Measured from a clean `npm ci && npm run build` (the output is byte-identical to what's live: `main.e5fd8fd0.js`).

| Asset | Size | Dimensions | Displayed at |
|---|---|---|---|
| `Images/background.png` (hero) | **17.7 MB** | 4032×3024 | full-screen behind a 50–60% black overlay |
| `AboutMe/personal-photo-photography.jpg` | **12.2 MB** | 4000×6000 | 50% of a 500 px modal |
| `AboutMe/personal-photo.jpg` (headshot) | 3.6 MB | 4009×4000 | ~65% of half the page |
| `AboutMe/personal-photo-flashmob.JPG` | 2.9 MB | 2048×1365 | modal |
| `projectPhotos/Solar Sight.png` | 2.9 MB | 2013×1038 | 350×200 card |
| `projectPhotos/Flight DB Management System.png` | 1.4 MB | 2446×1578 | 350×200 card |
| **Total build** | **~45 MB** | | |
| JS bundle | 507 KB (147 KB gzip) | | for a static one-pager |

Other performance issues:
- **Every image is imported eagerly**, so all modal photos download on page load even though most visitors never open a modal. No `loading="lazy"`, no responsive `srcset`, no WebP/AVIF.
- **The full-screen particle canvas** (100 particles, links, hover repulse, 90 fps cap) runs behind the whole page all the time, and `Background.js:24` `console.log`s the container in production.
- **Third-party scripts block rendering in `<head>`:** the Font Awesome kit (used for only 4 icons) and **Ionicons, which isn't used anywhere** (`public/index.html:32-33`).
- **16 skill badges are hot-linked** from shields.io / demolab.com, which means 16 extra external requests and a dependency on those services staying up.
- `background-attachment: fixed` on the hero is janky or ignored on iOS.

---

## 3. Dependencies

### Unused (safe to delete today)
| Package | Notes |
|---|---|
| `bootstrap`, `react-bootstrap` | never imported |
| `swiper` | left over from the 2024 "photo slider", which was later removed |
| `react-router-dom` | `<BrowserRouter>` wraps the app but there are no routes |
| `react-scroll` | never imported; scrolling uses `scrollIntoView` |
| `react-tsparticles` (v2) | deprecated; the code uses `@tsparticles/react` v3, so both are installed |
| `react-type-animation` | never imported |
| `@mui/icons-material` | never imported |
| `web-vitals` | the `reportWebVitals` call is commented out |
| `@testing-library/*` | there are no tests |

**Actually used:** `react`, `react-dom`, `react-scripts`, `sass`, `@mui/material` (+ its `@emotion/*` peers, only for `Card`, `Stack`, `Box`, `SvgIcon`), `@tsparticles/react` + `@tsparticles/slim`, `react-awesome-reveal` (two fades on the hero), and `gh-pages`.

### Health
- **`react-scripts` 5.0.1 / CRA is deprecated.** It's the source of most of the 73 `npm audit` findings (5 critical, 38 high). Nearly all are in the build toolchain, not the shipped code, but they won't get fixed upstream.
- Major versions behind: React 18 → 19, MUI 5 → 9, react-router 6 → 7, tsparticles 3 → 4.
- Sass: every partial uses `@import "../../index.scss"`, which is deprecated and will be removed in Dart Sass 3.0. It also re-emits the global `html`/`body`/`.center` rules once per component.
- **The local `node_modules` is broken.** `npm run build` fails with `Cannot find module 'postcss-initial'`. A fresh `npm ci` builds fine.

---

## 4. Build and deployment

**How it actually works today:**
1. `npm run deploy` → `predeploy` builds → `gh-pages -d build` force-pushes `build/` to the `gh-pages` branch.
2. GitHub Pages serves the `gh-pages` branch at `www.thomaszchin.com`.

**Problems:**
- **The CNAME gets wiped on every deploy.** `CNAME` lives at the repo root, not in `public/`, so it never ends up in `build/`. Each `gh-pages` push removes the custom domain, and it has to be re-added in GitHub settings. The `gh-pages` history shows this exact pattern (`Updates` → `Create CNAME`, three times). **Fix:** move `CNAME` into `public/`.
- **`.github/workflows/static.yml` doesn't deploy the site.** It:
  - never runs `npm ci` / `npm run build`
  - uploads the *entire repo source* (`path: "."`)
  - uses `actions/upload-artifact@v4` instead of `actions/upload-pages-artifact`, which `deploy-pages` needs, so it most likely fails on every push to `main`
  - uses old action versions (`configure-pages@v3`, `setup-node@v3`, `deploy-pages@v2`) and has a step literally named "Deploy to GitHub Pages Yes"

  The "change to yaml part 1/2/3" commits were attempts to fix this. (I couldn't confirm the run status because `gh` isn't authenticated on this machine.)
- `package.json` `homepage` is `https://thomaszchin.com`, but the canonical domain (per CNAME) is `www.`. This is harmless at root, but inconsistent.
- Two deploy mechanisms is one too many. Pick GitHub Actions *or* the `gh-pages` branch.

---

## 5. Code quality and bugs

### Real bugs
| Where | Issue |
|---|---|
| `Projects/ProjectData.js:4-5` | String concat is missing a space: renders "…songs using**bag** of words" |
| `Projects/ProjectData.js:44-45` | Same: "Real Time Systems Lab Research**developing**…" |
| `Navbar/Navbar.js:41-45` + `Navbar.scss:55-65` | The hamburger "X" animation never fires. The CSS targets `.hamburger.open .bar`, but JS puts `open` on each `.bar`, not on `.hamburger` |
| `Navbar/Navbar.js:31` | Nav items are `<a>` with no `href`, so they aren't keyboard-focusable (also an eslint warning in the build) |
| `AboutMe/AboutMe.js:136` | `class=` instead of `className=` (React warning) |
| `Projects/Projects.js:87` | `.map()` without a `key` prop |
| `Projects/Projects.js:36` | `ProjectFolder` is defined *inside* `Projects`, so React remounts every card on each render |
| `AboutMe.scss:181` | Modal close button turns `#000` on hover, on a `#222` background, so it becomes invisible |
| `ContactMe.scss:105` | Tooltip uses the `'nunito'` font, which is never loaded |
| `Timeline.scss:156` | `animation: moveline` references keyframes that are commented out |
| `Projects.scss:28,78`, `AboutMe.scss:272` | Invalid CSS (`position: top`, `position: center`) |
| `Navbar.scss` | `width: 100%` + `padding: 2rem` without `box-sizing` makes the nav overflow; it's hidden by `overflow-x: hidden` on `<html>` |

### Code smells
- **The same IntersectionObserver fade-in logic is copy-pasted** in AboutMe, Projects and Timeline. Each one queries *all* `.fade-in` elements globally, so elements get observed twice.
- **DOM manipulation instead of React state:** `classList.add/remove`, `document.querySelectorAll`, creating `<a>` elements to trigger downloads. There's also a dead effect in AboutMe (lines 70–80) that removes an `active` class nothing ever adds.
- **The `.button` styles are duplicated** in both `AboutMe.scss` and `Timeline.scss`.
- **Content is mixed into markup.** Experience is ~130 lines of hard-coded JSX, and interests and skill badges are hard-coded in AboutMe. Only projects use a data file, and its `color` field is never used.
- **Inconsistent approach:** Sass modules, global class names (`.container`, `.header`, `.box`, `.card`, which collide easily), MUI `sx`, and inline `style` all in the same file.
- **Lots of commented-out code** in nearly every SCSS file.
- `import { React, ... } from "react"`: `React` isn't a named export. It only works because of the automatic JSX runtime.
- Dynamic `require(\`./projectPhotos/${projectName}.png\`)` ties image filenames (with spaces) to display names.
- Each component's `pointer-events: none/auto` juggling exists only so the particle canvas behind can receive hover. It's fragile.

---

## 6. Accessibility

- Nav links and the hamburger aren't keyboard-operable (`<a>` without `href`, clickable `<div>`).
- Interest icons are clickable `<div>`s, so they can't be reached by keyboard.
- The modal has no focus trap, no `Esc` to close, and no `role="dialog"` / `aria-modal`.
- Project cards are clickable `<Card>`s with `window.open`, not links, so they don't support keyboard, middle-click or "open in new tab".
- `uh_logo` has `alt=''`, while other logos have alt text, which is inconsistent.
- Contact icons have no accessible name (the tooltip text is visually hidden until hover).
- The particle animation keeps moving even when the user has reduced motion turned on (`motion.reduce` is configured but particle movement still runs, and the fade/slide transitions ignore `prefers-reduced-motion`).
- Contrast: some timeline text sits on very dark cards with colored borders, and the hero text sits on a photo. Worth checking with a contrast tool in the redesign.

---

## 7. SEO and metadata

- `<meta name="description">` is still the CRA default: *"Web site created using create-react-app"*.
- No Open Graph / Twitter card tags, so links shared on LinkedIn, iMessage and Slack get no preview image.
- No `sitemap.xml`, no canonical link, no structured data (`Person` schema).
- It's client-side rendered only, so crawlers and link-preview bots see an empty `<div id="root">`.
- `manifest.json` names the site "Thomas Web App", and its only icon is a 64 px `.ico` (no 192/512 PNGs).

---

## 8. Content (needs updating regardless of design)

**Stale as of Nov 2026:**
- Bio: "on track to graduate with my B.S… in December 2025 and will continue… for a Masters."
- Experience: "**Incoming** Software Engineering Intern at JPMorgan Chase… **Plan to** work with…" (Summer 2025). It's still worded as future tense.
- Title: "BS.MS Computer Science @ Georgia Tech".
- Resume PDF (`public/PDF/ThomasChinOfficialResume.pdf`) is from May 2025.
- Newest project is from Fall 2024 (Midi2Genre).
- Interests copy: "now playing casually on Intramural teams at Georgia Tech", "Currently exploring the trails near Georgia Tech".

**Typos:** "learing" (piano), "especailly" (music), "Sckit-Learn" (Midi2Genre), "boyscout" → "Boy Scout", "a automated" (JPMC 2024), "Whether its" → "it's" (bio).

**Other:**
- Instagram link carries an `igshid` tracking parameter.
- Unused photos in the repo: `personal-photo-cfg.JPG`, `-gtia.JPG`, `-japan.jpg`, `-marathon.JPG`, `ml_icon.png` (~10 MB together). These may be useful for the redesign.
- `tc.svg` exists in both `public/` and `src/Images/Icon/`.
- The particle config credits `maquino96/personalwebsite`, and the button/contact styles credit Uiverse and CodePen. Good to keep in mind if any of it carries over.

### Content inventory (to carry into the redesign)
| Section | Items |
|---|---|
| Experience | JPMC SWE Intern (2025, AWM Tech/AI), GT CS 2340 TA (Spring 2025), President of International Ambassadors at GT (2024–25), JPMC SWE Intern (2024, Cloud Markets/CIB), UH Real-Time Systems Lab research intern (2023) |
| Projects | Midi2Genre, Flight DB Management System, Swim Times App, Flight Delay Predictor, Solar Sight, DQN SUMO Research |
| Interests | Volleyball, Piano, Photography, Music/FlashMob, Hiking/Eagle Scout |
| Skills | JS, AWS, React, HTML, CSS, Java, Go, C, Azure, MongoDB, MySQL, Matplotlib, NumPy, Pandas, Figma, Docker. Notably **Python is missing** even though most projects use it |
| Contact | Email, Instagram, LinkedIn, GitHub |

---

## 9. Tooling and repo hygiene

- No tests (the testing-library deps are installed, but there are no test files).
- No Prettier/ESLint config beyond CRA defaults, no `.editorconfig`, no `.nvmrc` / `engines` field.
- README is 3 lines with no setup or deploy instructions.
- No TypeScript.
- `.DS_Store` is correctly gitignored but present on disk.

---

## Redesign recommendations

A content site this size doesn't need a client-side React SPA. Suggested direction:

1. **Framework:** **Astro** (or Next.js static export if you want to stay in React). Astro ships zero JS by default, renders real HTML for SEO and link previews, has built-in image optimization (`<Image>` → resized WebP/AVIF + lazy loading), and deploys to GitHub Pages with an official Action.
2. **Content as data:** put experience, projects and interests in Markdown/JSON content collections, so updating the site means editing text, not JSX.
3. **Images:** resize everything to ≤2× its display size and convert to WebP/AVIF. The hero should be <300 KB. Target: **total page weight under 1 MB** (it's 45 MB now).
4. **Styling:** pick one approach (Tailwind, or plain CSS with custom properties). Drop MUI, Bootstrap and the duplicated SCSS.
5. **Icons:** inline SVGs (e.g., Simple Icons / Lucide) instead of the Font Awesome kit, Ionicons and hot-linked badges.
6. **Motion:** if you keep a particle or ambient effect, scope it to the hero, pause it off-screen, and turn it off under `prefers-reduced-motion`.
7. **Deploy:** one GitHub Actions workflow (build → `upload-pages-artifact` → `deploy-pages`), with `CNAME` in the public folder. Then delete the `gh-pages` branch and the `gh-pages` dependency.
8. **Basics checklist:** real meta description, OG image, favicon set, sitemap, semantic HTML (`<nav>`, `<button>`, `<a href>`), keyboard-accessible everything, a Lighthouse score of 95+ across the board.
9. **Repo:** a new README with setup and deploy steps, `.nvmrc`, and Prettier. Consider starting on a fresh branch so the old site stays deployable until the new one is ready.

### Quick wins if you want the current site to limp along meanwhile
- Move `CNAME` → `public/CNAME`.
- Compress `background.png` and `personal-photo-photography.jpg` (this saves ~29 MB).
- Fix the two run-together project descriptions and the "Incoming" JPMC wording.
- Delete or disable `static.yml`.
