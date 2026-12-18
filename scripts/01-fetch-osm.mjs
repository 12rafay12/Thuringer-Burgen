// Step 1: discover castles in Thuringia from OpenStreetMap (Overpass API).
// Output: data/cache/osm.json. Skipped when the file exists; pass --refresh to refetch.
import { request } from "./lib/http.mjs";
import { exists, hasFlag, resolveFromRoot, today, writeJson } from "./lib/io.mjs";

const OUTPUT = resolveFromRoot("data/cache/osm.json");

// Public Overpass instances, tried in order. This is a one-off pull; the site
// never calls Overpass itself.
const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const QUERY = `[out:json][timeout:120];
area["ISO3166-2"="DE-TH"][admin_level=4]->.a;
nwr["historic"="castle"](area.a);
out center tags;`;

if ((await exists(OUTPUT)) && !hasFlag("--refresh")) {
  console.log(`osm: ${OUTPUT} exists, skipping (use --refresh to refetch)`);
  process.exit(0);
}

let result = null;
for (const endpoint of ENDPOINTS) {
  try {
    console.log(`osm: querying ${endpoint}`);
    const response = await request(endpoint, {
      method: "POST",
      body: new URLSearchParams({ data: QUERY }),
      retries: 2,
      timeoutMs: 180_000,
    });
    const data = await response.json();
    if (!Array.isArray(data.elements)) throw new Error("response has no elements array");
    result = { endpoint, data };
    break;
  } catch (error) {
    console.warn(`osm: ${endpoint} failed: ${error.message}`);
  }
}

if (!result) {
  console.error("osm: every Overpass endpoint failed. Try again later.");
  process.exit(1);
}

await writeJson(OUTPUT, {
  meta: {
    source: "OpenStreetMap via the Overpass API",
    license: "Open Database License (ODbL) 1.0",
    licenseUrl: "https://opendatacommons.org/licenses/odbl/1-0/",
    attribution: "© OpenStreetMap contributors",
    retrievedAt: today(),
    endpoint: result.endpoint,
    osmDataTimestamp: result.data.osm3s?.timestamp_osm_base ?? null,
    query: QUERY,
    recordCount: result.data.elements.length,
    note: "Raw, unreviewed data. The castle_type tag is not used: types are derived in step 3.",
  },
  elements: result.data.elements,
});
console.log(`osm: saved ${result.data.elements.length} elements`);
