# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Thomas Chin first: the site is mainly for its owner, a Georgia Tech computer science master's student. Other visitors are welcome, but no recruiter or audience goal drives it.

## Product Purpose

A personal website at www.thomaszchin.com that does two things:

- Feels like Thomas: expresses their personality and interests, whoever visits.
- Works as a living record: a place to keep adding photos, projects and milestones over time.

## Positioning

Range outside code. What a visitor should remember is the person beyond the CS degree: volleyball, piano, photography, music and flash mob dancing, hiking, and being an Eagle Scout.

## Operating Context

- Thomas maintains the site and adds to it over time.
- A static Astro site (Home, Projects, Story, Hobbies), published to GitHub Pages on a custom domain by the GitHub Actions workflow in `.github/workflows/deploy.yml` on every push to `main`.

## Capabilities and Constraints

- Codebase: Astro 7, plain CSS custom properties, small vanilla TypeScript scripts for the canvas effects. Content lives in JSON files under `src/content/`.
- Content that must survive any future version: interests and photos, experience timeline, projects, resume and contact links.
- Current site copy is out of date: it calls Thomas an incoming JPMorgan intern graduating in December 2025. Roles and dates since then are not yet recorded; do not invent them.

## Brand Commitments

- Name: Thomas Chin. Domain: www.thomaszchin.com.

## Evidence on Hand

- Bio and interest descriptions: `src/Components/AboutMe/AboutMe.js`
- Personal photos: `src/Images/AboutMe/`
- Experience timeline (JPMorgan Chase internships in 2024 and 2025, CS 2340 teaching assistant, President of GT International Ambassadors, UH Real-Time Systems Lab research): `src/Components/Timeline/Timeline.js`
- Projects (Midi2Genre, Flight DB Management System, Swim Times App, Flight Delay Predictor, Solar Sight, DQN SUMO Research): `src/Components/Projects/ProjectData.js` and `src/Components/Projects/projectPhotos/`
- Resume (predates the current status): `public/PDF/ThomasChinOfficialResume.pdf`
- Contact links (email, Instagram, LinkedIn, GitHub): `src/Components/ContactMe/ContactMe.js`
- Organization logos: `src/Images/Icon/`
- No testimonials, metrics or press exist; do not fabricate any.

## Product Principles

1. Personality before résumé: when the two compete, choose what feels like Thomas.
2. Life outside code gets real room, not a footnote.
3. Adding a photo, project or milestone should be easy.
4. Use only real content and real photos of Thomas's life.
5. Keep experience, projects, resume and contacts findable.
