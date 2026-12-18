// Step 8: for every castle, finds the castles closest by road and writes them
// to data/nearby.json, which the castle page reads. Run: `npm run data:nearby`.
//
// Routing comes from the public OSRM demo server (OpenStreetMap road data,
// car profile). Only castle coordinates are sent. The demo server asks for
// light use, so the script sends one request per second.
//
// For each castle, the 15 nearest by straight line are the candidates. One
// request measures the road distance to all of them, and the shortest few are
// kept. The nearest by road is almost always among the nearest by air.
// Results are cached in data/cache/, so an interrupted run continues where it
// stopped, and a rerun only asks for castles that are new.
import { fetchJson, sleep } from "./lib/http.mjs";
import { exists, readJson, resolveFromRoot, writeJson } from "./lib/io.mjs";
import { haversineMeters } from "./lib/text.mjs";

const CANDIDATES = 15;
const KEEP = 4;
const PAUSE_MS = 1000;
const CACHE_FILE = resolveFromRoot("data", "cache", "road-distances.json");
const OUT_FILE = resolveFromRoot("data", "nearby.json");

const { castles } = await readJson(resolveFromRoot("data", "castles.json"));
// The same castles the site lists: coordinates and a name.
const places = castles.filter((c) => c.lat != null && c.lng != null && (c.name?.de || c.name?.en));

// A cached entry holds the road distance in metres from one castle to its candidates.
const cache = (await exists(CACHE_FILE)) ? await readJson(CACHE_FILE) : {};

function candidatesFor(place) {
  return places
    .filter((other) => other.slug !== place.slug)
    .map((other) => ({ slug: other.slug, air: haversineMeters(place.lat, place.lng, other.lat, other.lng) }))
    .sort((a, b) => a.air - b.air)
    .slice(0, CANDIDATES);
}

async function roadDistances(place, candidates) {
  const bySlug = new Map(places.map((p) => [p.slug, p]));
  const points = [place, ...candidates.map((c) => bySlug.get(c.slug))];
  const coordinates = points.map((p) => `${p.lng},${p.lat}`).join(";");
  const destinations = candidates.map((_, i) => i + 1).join(";");
  const url =
    `https://router.project-osrm.org/table/v1/driving/${coordinates}` +
    `?sources=0&destinations=${destinations}&annotations=distance`;
  const data = await fetchJson(url);
  if (data.code !== "Ok") throw new Error(`OSRM answered "${data.code}" for ${place.slug}`);
  return data.distances[0];
}

let done = 0;
for (const place of places) {
  done++;
  const candidates = candidatesFor(place);
  const cached = cache[place.slug];
  const stillValid = cached && candidates.every((c) => c.slug in cached);
  if (stillValid) continue;

  const metres = await roadDistances(place, candidates);
  cache[place.slug] = Object.fromEntries(candidates.map((c, i) => [c.slug, metres[i]]));
  await writeJson(CACHE_FILE, cache);
  console.log(`nearby: ${done}/${places.length} ${place.slug}`);
  await sleep(PAUSE_MS);
}

// null means OSRM found no road between the two points; those are skipped.
const nearby = {};
for (const place of places) {
  nearby[place.slug] = Object.entries(cache[place.slug])
    .filter(([, metres]) => metres != null)
    .sort((a, b) => a[1] - b[1])
    .slice(0, KEEP)
    .map(([slug, metres]) => ({ slug, km: Math.round(metres / 100) / 10 }));
}

await writeJson(OUT_FILE, {
  attribution: {
    source: "OpenStreetMap road network, routed with the public OSRM demo server (car profile)",
    license: "ODbL 1.0",
    text: "© OpenStreetMap contributors",
    url: "https://www.openstreetmap.org/copyright",
  },
  nearby,
});
console.log(`nearby: wrote data/nearby.json for ${places.length} castles`);
