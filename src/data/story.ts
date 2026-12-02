import { ordered } from './content';

/** Story chapters in route order, plus the running counters the globe shows. */
export async function getStory() {
  const chapters = (await ordered('story'))
    .map((c) => c.data);
  const seen = new Set<string>();
  let run = 0;
  const counters = chapters.map((c, i) => {
    seen.add(c.country);
    run += c.km;
    return { moves: i, countries: seen.size, km: Math.round(run / 100) * 100 };
  });
  return { chapters, counters };
}
