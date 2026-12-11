// Loads built content (manifest, lessons, review bank) with caching.
const cache = new Map();
const base = new URL("../content/", import.meta.url);

async function getJSON(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(new URL(path, base), { cache: "no-cache" }).then((r) => {
      if (!r.ok) throw new Error(`Couldn't load ${path} (${r.status})`);
      return r.json();
    }));
  }
  return cache.get(path);
}

export const manifest = () => getJSON("manifest.json");
export const lesson = (id) => getJSON(`lessons/${id}.json`);
export const reviews = () => getJSON("reviews.json").catch(() => ({ cards: [] }));

export async function exercise(exId) {
  const lessonId = exId.split("/")[0];
  const l = await lesson(lessonId);
  return { lesson: l, ex: l.exercises[exId] };
}

/** Flat list of lessons in course order, each with its stage. */
export async function lessonList() {
  const m = await manifest();
  return m.stages.flatMap((s) => s.lessons.map((l) => ({ ...l, stage: s.n, stageTitle: s.title })));
}
