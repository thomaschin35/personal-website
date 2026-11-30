import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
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
    caption: z.string().optional(),
    link: z.object({ label: z.string(), url: z.url() }).optional(),
    featured: z.object({ role: z.string(), result: z.string() }).optional(),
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
  }),
});

export const collections = { projects, work, story };
