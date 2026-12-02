import { getCollection, type CollectionKey } from 'astro:content';
import projectsRaw from '../content/projects.json';
import workRaw from '../content/work.json';
import storyRaw from '../content/story.json';
import hobbiesRaw from '../content/hobbies.json';

/* Content files are the source of truth for order: entries render in the order
   they are written, so reordering means moving lines in the JSON file. */
const order: Partial<Record<CollectionKey, string[]>> = {
  projects: projectsRaw.map((e) => e.id),
  work: workRaw.map((e) => e.id),
  story: storyRaw.map((e) => e.id),
  hobbies: hobbiesRaw.map((e) => e.id),
};

export async function ordered<C extends CollectionKey>(name: C) {
  const ids: string[] = order[name] ?? [];
  return (await getCollection(name)).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}
