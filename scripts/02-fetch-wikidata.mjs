// Step 2: castles in Thuringia from Wikidata, plus the Wikidata items that OSM
// links to but the query did not return. Output: data/cache/wikidata.json.
// Skipped when the file exists; pass --refresh to refetch.
import { fetchJson, request, sleep } from "./lib/http.mjs";
import { exists, hasFlag, readJson, resolveFromRoot, today, writeJson } from "./lib/io.mjs";
import { parseQid } from "./lib/text.mjs";

const OUTPUT = resolveFromRoot("data/cache/wikidata.json");
const OSM_INPUT = resolveFromRoot("data/cache/osm.json");

// The official service is tried first. It rate-limits hard during outages, so
// QLever, a public SPARQL mirror of Wikidata, is the fallback.
const ENDPOINTS = [
  { name: "Wikidata Query Service", url: "https://query.wikidata.org/sparql", method: "GET" },
  { name: "QLever (Wikidata mirror)", url: "https://qlever.dev/api/wikidata", method: "POST" },
];

const PREFIXES = `PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX schema: <http://schema.org/>
`;

// Instance of castle (Q23413) or any subclass, located anywhere inside Thuringia (Q1205).
const SCOPE = "?c wdt:P31/wdt:P279* wd:Q23413 . ?c wdt:P131+ wd:Q1205 .";

// One wide query times out, so the data is fetched in four narrower ones.
const QUERIES = {
  base: `SELECT DISTINCT ?c ?lde ?len ?dde ?den ?coord ?inception WHERE { ${SCOPE}
  OPTIONAL { ?c rdfs:label ?lde FILTER(lang(?lde)="de") }
  OPTIONAL { ?c rdfs:label ?len FILTER(lang(?len)="en") }
  OPTIONAL { ?c schema:description ?dde FILTER(lang(?dde)="de") }
  OPTIONAL { ?c schema:description ?den FILTER(lang(?den)="en") }
  OPTIONAL { ?c wdt:P625 ?coord }
  OPTIONAL { ?c wdt:P571 ?inception } }`,
  media: `SELECT DISTINCT ?c ?img ?cat ?site WHERE { ${SCOPE}
  OPTIONAL { ?c wdt:P18 ?img }
  OPTIONAL { ?c wdt:P373 ?cat }
  OPTIONAL { ?c wdt:P856 ?site } }`,
  wikipedia: `SELECT DISTINCT ?c ?dw ?ew WHERE { ${SCOPE}
  OPTIONAL { ?dw schema:about ?c ; schema:isPartOf <https://de.wikipedia.org/> }
  OPTIONAL { ?ew schema:about ?c ; schema:isPartOf <https://en.wikipedia.org/> } }`,
  relations: `SELECT DISTINCT ?c ?k ?v ?vde ?ven WHERE { ${SCOPE}
  { ?c wdt:P31 ?v . BIND("types" AS ?k) }
  UNION { ?c wdt:P131 ?v . BIND("locatedIn" AS ?k) }
  UNION { ?c wdt:P1435 ?v . BIND("heritage" AS ?k) }
  OPTIONAL { ?v rdfs:label ?vde FILTER(lang(?vde)="de") }
  OPTIONAL { ?v rdfs:label ?ven FILTER(lang(?ven)="en") } }`,
};

async function runQuery(endpoint, query) {
  const text = PREFIXES + query;
  const options = { accept: "application/sparql-results+json", retries: 1 };
  const response =
    endpoint.method === "GET"
      ? await request(`${endpoint.url}?${new URLSearchParams({ query: text })}`, options)
      : await request(endpoint.url, { ...options, method: "POST", body: new URLSearchParams({ query: text }) });
  return (await response.json()).results.bindings;
}

// All four queries must come from the same endpoint so the data is consistent.
async function runAllQueries() {
  for (const endpoint of ENDPOINTS) {
    try {
      console.log(`wikidata: using ${endpoint.name}`);
      const rows = {};
      for (const [name, query] of Object.entries(QUERIES)) {
        rows[name] = await runQuery(endpoint, query);
        console.log(`wikidata:   ${name}: ${rows[name].length} rows`);
      }
      return { endpoint, rows };
    } catch (error) {
      console.warn(`wikidata: ${endpoint.name} failed: ${error.message}`);
    }
  }
  throw new Error("every Wikidata endpoint failed");
}

const value = (row, key) => row[key]?.value ?? null;
const qidOf = (uri) => uri.slice(uri.lastIndexOf("/") + 1);
const round6 = (number) => Math.round(number * 1e6) / 1e6;

function emptyRecord(qid, via) {
  return {
    qid, via, label: {}, description: {}, coordinates: null, inception: null,
    types: [], locatedIn: [], heritage: [], images: [], commonsCategory: null,
    website: [], wikipedia: {},
  };
}

function recordsFromRows(rows) {
  const records = new Map();
  const get = (uri) => {
    const qid = qidOf(uri);
    if (!records.has(qid)) records.set(qid, emptyRecord(qid, "sparql"));
    return records.get(qid);
  };

  for (const row of rows.base) {
    const record = get(value(row, "c"));
    for (const [lang, labelKey, descKey] of [["de", "lde", "dde"], ["en", "len", "den"]]) {
      if (value(row, labelKey)) record.label[lang] = value(row, labelKey);
      if (value(row, descKey)) record.description[lang] = value(row, descKey);
    }
    const point = /POINT\(([-\d.eE]+) ([-\d.eE]+)\)/i.exec(value(row, "coord") ?? "");
    if (point && !record.coordinates) {
      record.coordinates = { lat: round6(Number(point[2])), lon: round6(Number(point[1])) };
    }
    record.inception ??= value(row, "inception");
  }
  for (const row of rows.media) {
    const record = get(value(row, "c"));
    const image = value(row, "img");
    if (image) {
      const file = decodeURIComponent(image.slice(image.lastIndexOf("/") + 1));
      if (!record.images.includes(file)) record.images.push(file);
    }
    record.commonsCategory ??= value(row, "cat");
    const site = value(row, "site");
    if (site && !record.website.includes(site)) record.website.push(site);
  }
  for (const row of rows.wikipedia) {
    const record = get(value(row, "c"));
    for (const [lang, key] of [["de", "dw"], ["en", "ew"]]) {
      const url = value(row, key);
      if (url && !record.wikipedia[lang]) {
        record.wikipedia[lang] = decodeURIComponent(url.slice(url.lastIndexOf("/wiki/") + 6)).replaceAll("_", " ");
      }
    }
  }
  for (const row of rows.relations) {
    const record = get(value(row, "c"));
    const label = {};
    if (value(row, "vde")) label.de = value(row, "vde");
    if (value(row, "ven")) label.en = value(row, "ven");
    const item = { qid: qidOf(value(row, "v")), label };
    const list = record[value(row, "k")];
    if (!list.some((existing) => existing.qid === item.qid)) list.push(item);
  }
  return records;
}

// --- Items that OSM links to but the query did not return (palaces typed
// --- "Schloss" and not as a castle, for example) ---------------------------

const API = "https://www.wikidata.org/w/api.php";

async function fetchEntities(ids, props, extra = {}) {
  const entities = {};
  const redirects = {};
  for (let start = 0; start < ids.length; start += 50) {
    const batch = ids.slice(start, start + 50);
    const params = new URLSearchParams({
      action: "wbgetentities", ids: batch.join("|"), props, languages: "de|en",
      format: "json", redirects: "yes", ...extra,
    });
    const data = await fetchJson(`${API}?${params}`);
    for (const [requested, entity] of Object.entries(data.entities ?? {})) {
      if (entity.missing !== undefined) continue;
      if (entity.redirects) redirects[entity.redirects.from] = entity.redirects.to;
      else if (entity.id !== requested) redirects[requested] = entity.id;
      entities[entity.id] = entity;
    }
    await sleep(200);
  }
  return { entities, redirects };
}

function claimValues(entity, property) {
  return (entity.claims?.[property] ?? [])
    .filter((claim) => claim.rank !== "deprecated" && claim.mainsnak?.datavalue)
    .map((claim) => claim.mainsnak.datavalue.value);
}

async function recordsFromOsmLinks(knownQids) {
  if (!(await exists(OSM_INPUT))) {
    console.warn("wikidata: data/cache/osm.json not found, skipping OSM-linked items");
    return { records: [], redirects: {}, missing: [] };
  }
  const osm = await readJson(OSM_INPUT);
  const wanted = [...new Set(osm.elements.map((el) => parseQid(el.tags?.wikidata)).filter(Boolean))].filter(
    (qid) => !knownQids.has(qid),
  );
  if (wanted.length === 0) return { records: [], redirects: {}, missing: [] };

  const { entities, redirects } = await fetchEntities(wanted, "labels|descriptions|claims|sitelinks", {
    sitefilter: "dewiki|enwiki",
  });
  const resolved = new Set(Object.keys(entities));
  const missing = wanted.filter((qid) => !resolved.has(qid) && !redirects[qid]);

  const relationIds = new Set();
  for (const entity of Object.values(entities)) {
    for (const property of ["P31", "P131", "P1435"]) {
      for (const target of claimValues(entity, property)) relationIds.add(target.id);
    }
  }
  const relationLabels = (await fetchEntities([...relationIds], "labels")).entities;
  const labelOf = (id) => {
    const labels = relationLabels[id]?.labels ?? {};
    return Object.fromEntries(["de", "en"].filter((lang) => labels[lang]).map((lang) => [lang, labels[lang].value]));
  };

  const records = [];
  for (const entity of Object.values(entities)) {
    if (knownQids.has(entity.id)) continue;
    const record = emptyRecord(entity.id, "osm-qid");
    for (const lang of ["de", "en"]) {
      if (entity.labels?.[lang]) record.label[lang] = entity.labels[lang].value;
      if (entity.descriptions?.[lang]) record.description[lang] = entity.descriptions[lang].value;
      const sitelink = entity.sitelinks?.[`${lang}wiki`];
      if (sitelink) record.wikipedia[lang] = sitelink.title;
    }
    const [coordinate] = claimValues(entity, "P625");
    if (coordinate) record.coordinates = { lat: round6(coordinate.latitude), lon: round6(coordinate.longitude) };
    const [inception] = claimValues(entity, "P571");
    if (inception) record.inception = inception.time.replace(/^\+/, "");
    record.images = claimValues(entity, "P18");
    record.commonsCategory = claimValues(entity, "P373")[0] ?? null;
    record.website = claimValues(entity, "P856");
    for (const [property, field] of [["P31", "types"], ["P131", "locatedIn"], ["P1435", "heritage"]]) {
      record[field] = claimValues(entity, property).map((target) => ({ qid: target.id, label: labelOf(target.id) }));
    }
    records.push(record);
  }
  return { records, redirects, missing };
}

if ((await exists(OUTPUT)) && !hasFlag("--refresh")) {
  console.log(`wikidata: ${OUTPUT} exists, skipping (use --refresh to refetch)`);
  process.exit(0);
}

const { endpoint, rows } = await runAllQueries();
const sparqlRecords = recordsFromRows(rows);
const extra = await recordsFromOsmLinks(new Set(sparqlRecords.keys()));
console.log(`wikidata: ${sparqlRecords.size} from SPARQL, ${extra.records.length} more from OSM links`);

const records = [...sparqlRecords.values(), ...extra.records].sort((a, b) =>
  (a.label.de ?? a.label.en ?? a.qid).localeCompare(b.label.de ?? b.label.en ?? b.qid, "de"),
);

await writeJson(OUTPUT, {
  meta: {
    source: "Wikidata",
    sourceUrl: "https://www.wikidata.org",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    retrievedAt: today(),
    endpoint: endpoint.url,
    endpointName: endpoint.name,
    endpointNote:
      endpoint.method === "POST"
        ? "QLever is a public SPARQL mirror of Wikidata and may lag the live site by some days."
        : null,
    scope:
      "Instances of castle (Q23413) or any subclass, located in Thuringia (Q1205) at any depth (via='sparql'), plus items that OpenStreetMap links to through its wikidata tag but the query did not return (via='osm-qid').",
    recordCount: records.length,
    redirects: extra.redirects,
    osmQidsNotFound: extra.missing,
    queries: Object.fromEntries(Object.entries(QUERIES).map(([name, query]) => [name, PREFIXES + query])),
    notes: [
      "Raw, unreviewed data.",
      "images holds Wikimedia Commons file names; read each file's licence on Commons before use.",
    ],
  },
  records,
});
console.log(`wikidata: saved ${records.length} records`);
