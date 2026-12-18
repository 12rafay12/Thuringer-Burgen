// Step 3: German and English Wikipedia summaries (REST API) for every castle
// that has an article. Output: data/cache/wikipedia.json, keyed "{castle key}.{lang}".
// Reruns only fetch what is missing; pass --refresh to refetch all.
import { openCache } from "./lib/cache.mjs";
import { fetchJson, HttpError, sleep } from "./lib/http.mjs";
import { hasFlag, mapPool, today } from "./lib/io.mjs";
import { loadMerged } from "./lib/merge.mjs";

const merged = await loadMerged();
const cache = await openCache("wikipedia");
const refresh = hasFlag("--refresh");
const LANGS = ["de", "en"];

async function fetchSummary(lang, title) {
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replaceAll(" ", "_"))}`;
  try {
    const page = await fetchJson(url);
    return {
      found: true,
      lang,
      title: page.title,
      pageType: page.type,
      description: page.description ?? null,
      extract: page.extract ?? null,
      pageUrl: page.content_urls?.desktop?.page ?? null,
      thumbnail: page.thumbnail ?? null,
      revision: page.revision ?? null,
      timestamp: page.timestamp ?? null,
      retrievedAt: today(),
    };
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return { found: false, lang, title, retrievedAt: today() };
    throw error;
  }
}

const jobs = merged.castles
  .flatMap((castle) => LANGS.map((lang) => ({ castle, lang, title: castle.wikipedia[lang] })))
  .filter((job) => job.title);

let fetched = 0;
let cached = 0;
let failed = 0;
await mapPool(jobs, 4, async ({ castle, lang, title }) => {
  const key = `${castle.key}.${lang}`;
  if (!refresh && cache.has(key)) {
    cached += 1;
    return;
  }
  try {
    await cache.set(key, await fetchSummary(lang, title));
    fetched += 1;
  } catch (error) {
    failed += 1;
    console.warn(`wikipedia: ${lang}:${title} failed: ${error.message}`);
  }
  await sleep(150);
});
await cache.save();

console.log(`wikipedia: ${jobs.length} articles | fetched ${fetched} | cached ${cached} | failed ${failed}`);
if (failed > 0) process.exitCode = 1;
