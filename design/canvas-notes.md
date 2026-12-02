# Design references

These files are not built into the site; the site is ported from them.

- Canvas: https://claude.ai/artifact/7RpTRCAD9VRjnZUwm572Dd ("Personal Website Redesign Mockups")
  - Board 23 `Dive.dc.html`: Home, Projects, Hobbies
  - Board 24 `Story.dc.html`: the globe page
- `dive.html` / `story.html`: standalone copies of those boards, merged with canvas edits up to version 1796049962-9f11 (2026-11-30)
- `dither.html`: the earlier dither study the portrait came from
- `story-globe-plan.md`: the Story behaviour spec and content
- `story-land-dots.json`: Natural Earth 110m land, sampled on a 1.3° equal-area grid (also served as `public/land-dots.json`)

To view a mockup locally: `python3 -m http.server -d design 8000`. Images the mockups reference (`headshot.jpg`, `proj/`, `hob/`) are in `src/assets/`.
