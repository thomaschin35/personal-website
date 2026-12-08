import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: file('src/content/projects.json'),
  schema: z.object({
    name: z.string(),
    short: z.string().optional(),
    tag: z.string(),
    featuredTag: z.string().optional(),
    description: z.string(),
    stack: z.string(),
    device: z.enum(['laptop', 'phone', 'window', 'shot']),
    image: z.string().optional(),
    /* A short muted loop in public/, shown in place of a screenshot; poster is its first frame. */
    video: z.string().optional(),
    poster: z.string().optional(),
    caption: z.string().optional(),
    link: z.object({ label: z.string(), url: z.url() }).optional(),
    featured: z.object({ role: z.string(), result: z.string() }).optional(),
    /* Year it was built, shown beside the tag. Leave out until known. */
    year: z.string().optional(),
    /* One line in Thomas's own words: why he built it, or what it taught him. */
    note: z.string().optional(),
    /* A Figma prototype share link: the laptop shows the screenshot and loads the live prototype on click. */
    figma: z.url().optional(),
    /* id of a case study in src/content/case-studies/; adds a "Read the case study" link. */
    caseStudy: z.string().optional(),
  }),
});

const work = defineCollection({
  loader: file('src/content/work.json'),
  schema: z.object({
    org: z.string(),
    url: z.url().optional(),
    role: z.string(),
    result: z.string(),
    years: z.string(),
  }),
});

const story = defineCollection({
  loader: file('src/content/story.json'),
  schema: z.object({
    code: z.string().length(3),
    city: z.string(),
    short: z.string(),
    lat: z.number(),
    lon: z.number(),
    country: z.string().length(2),
    km: z.number().int().nonnegative(),
    meta: z.string(),
    line: z.string(),
    photo: z.string().optional(),
    photoAlt: z.string().optional(),
  }),
});

const link = z.object({ label: z.string(), url: z.url().optional() });
const item = z.discriminatedUnion('type', [
  z.object({ type: z.literal('entry'), name: z.string(), meta: z.string(), now: z.boolean().optional(), body: z.string(), link: link.optional() }),
  z.object({ type: z.literal('photo'), image: z.string(), alt: z.string(), caption: z.string().optional() }),
  z.object({ type: z.literal('video'), youtubeId: z.string(), title: z.string().optional(), body: z.string() }),
  z.object({ type: z.literal('dives') }),
]);

const hobbies = defineCollection({
  loader: file('src/content/hobbies.json'),
  schema: z.object({ title: z.string(), items: z.array(item) }),
});

const dives = defineCollection({
  loader: file('src/content/dives.json'),
  schema: z.object({
    site: z.string(),
    place: z.string(),
    date: z.iso.date(),
    depth: z.number().positive().optional(),
    time: z.number().positive().optional(),
    image: z.string().optional(),
  }),
});

/* One folder per case study: index.md plus its images, so Markdown can use ./image.jpg. */
const caseStudies = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/case-studies', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: ({ image }) => z.object({
    title: z.string(),
    kicker: z.string(),
    dek: z.string(),
    /* Shown in the header's fact list, in this order. A value starting with "TODO" is flagged on the page. */
    facts: z.array(z.object({ label: z.string(), value: z.string() })),
    summary: z.object({ problem: z.string(), did: z.string(), outcome: z.string() }),
    figma: z.url().optional(),
    /* The prototype's screenshot, shown until the live Figma loads. */
    poster: image(),
    /* Drafts render in `npm run dev` only: no page and no link in the published site. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, work, story, hobbies, dives, caseStudies };
