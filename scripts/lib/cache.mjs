import { exists, readJson, resolveFromRoot, writeJson } from "./io.mjs";

// A key-value cache kept in one JSON file under data/cache/.
// Entries are written in batches, so an interrupted run loses at most `saveEvery`
// entries and the next run resumes from the rest.
export async function openCache(name, { saveEvery = 25 } = {}) {
  const file = resolveFromRoot("data/cache", `${name}.json`);
  const data = (await exists(file)) ? await readJson(file) : {};
  let unsaved = 0;
  let queue = Promise.resolve();

  const flush = () => {
    unsaved = 0;
    // Saves run one after another: parallel workers must not write the file at the same time.
    queue = queue.then(() => writeJson(file, Object.fromEntries(Object.entries(data).sort(([a], [b]) => a.localeCompare(b)))));
    return queue;
  };

  return {
    has: (key) => key in data,
    get: (key) => data[key] ?? null,
    async set(key, value) {
      data[key] = value;
      unsaved += 1;
      if (unsaved >= saveEvery) await flush();
    },
    async save() {
      if (unsaved > 0) await flush();
      await queue;
    },
  };
}
