# thomaszchin.com

Thomas Chin's personal site: Home, Projects, My story (a scroll-driven globe) and Hobbies. Built with [Astro](https://astro.build), plain CSS and a few small canvas scripts.

## Run it

Needs Node 22.23.4 or newer (`.nvmrc` pins it; `nvm use` picks it up).

```bash
npm install
npm run dev        # http://localhost:4330
npm run build      # type-checks, then builds to dist/
npm test           # Playwright smoke tests against the built site
```

## Add or change content

Everything you'd normally update is a JSON file in `src/content/`. Entries show in the order they're written.

| To change | Edit | Images go in |
|---|---|---|
| A project | `projects.json` | `src/assets/projects/` |
| Work rows on Home | `work.json` | |
| A hobby, photo or video | `hobbies.json` | `src/assets/hobbies/` |
| A dive | `dives.json` | `src/assets/dives/` |
| A Story chapter or its photo | `story.json` | `src/assets/story/` |
| Contact links, the "Right now" line | `src/data/site.ts` | |

**Add a dive:**

```json
{ "id": "blue-hole-2026", "site": "Blue Hole", "place": "Dahab, Egypt", "date": "2026-03-14", "depth": 18, "time": 47, "image": "blue-hole.jpg" }
```

`image` is optional. Without it, the card shows only the log.

**Add a Story photo:** put the file in `src/assets/story/` and add `"photo": "lagos.jpg", "photoAlt": "…"` to that chapter in `story.json`. Without a photo, the card shows a dashed "Photo: City" box.

**Add a project screenshot:** put the file in `src/assets/projects/` and set `"image": "name.png"` on the project. Without an image, the preview shows a "Screenshot to come" placeholder. A project's `link` is optional too.

**Add a video:** add `{ "type": "video", "youtubeId": "…", "title": "…", "body": "…" }` to a section in `hobbies.json`. The thumbnail comes from YouTube.

**Give an entry a link:** add `"link": { "label": "Progress videos", "url": "https://…" }`. A link without a `url` stays hidden.

Photos can be any size. The build resizes them and converts them to modern formats.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds, runs the smoke tests and publishes to GitHub Pages. `public/CNAME` keeps the custom domain.

After changing the headshot, run `node scripts/og.mjs` to regenerate the link-preview image.

## Design references

`design/` holds the mockups the site was built from (see `design/canvas-notes.md`). It isn't part of the build.
