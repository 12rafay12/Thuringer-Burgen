// Step 5: import castles from the caches into data/castles/.
// Only castles that do not exist yet are written. A castle file that already
// exists is never touched, so hand edits and translations are safe. For existing
// castles the script only reports where the sources now differ from the file.
// Pass --dry-run to see what would be added without writing anything.
// Afterwards data/castles.json (the index) is regenerated from the castle files.
import { openCache } from "./lib/cache.mjs";
import { readCastleFiles, writeIndex } from "./lib/castle-index.mjs";
import { hasFlag, resolveFromRoot, today, writeJson } from "./lib/io.mjs";
import { loadMerged } from "./lib/merge.mjs";

const dryRun = hasFlag("--dry-run");
const merged = await loadMerged();
const wikipedia = await openCache("wikipedia");
const commons = await openCache("commons");

// --- Composing one castle from the sources --------------------------------------

function translation(castle, lang, page) {
  const usable = page?.found && page.pageType !== "disambiguation" && page.extract;
  const fallbackName = lang === "de" ? castle.names.en : castle.names.de;
  return {
    name: castle.names[lang] ?? fallbackName ?? null,
    description: castle.description[lang] ?? null,
    summary: usable ? page.extract : null,
    source: usable
      ? { label: "Wikipedia (CC BY-SA 4.0)", url: page.pageUrl, revision: page.revision, retrievedAt: page.retrievedAt }
      : null,
  };
}

function toMedia(file, role) {
  return {
    role,
    url: file.url,
    thumbUrl: file.thumbUrl,
    width: file.width,
    height: file.height,
    thumbWidth: file.thumbWidth,
    thumbHeight: file.thumbHeight,
    commonsTitle: file.title,
    sourceUrl: file.descriptionUrl,
    author: file.author,
    authorUrl: file.authorUrl,
    license: file.license.name,
    licenseUrl: file.license.url,
    licenseStatus: file.license.status,
    attributionRequired: file.license.attributionRequired,
    caption: file.description,
    // Meaningful alt text still has to be written per language.
    alt: { de: null, en: null },
  };
}

const inceptionYear = (value) => {
  const year = /^(\d{1,4})-/.exec(value ?? "");
  return year ? Number(year[1]) : null;
};

const duplicatesOf = new Map();
for (const { a, b } of merged.review.possibleDuplicates) {
  duplicatesOf.set(a, [...(duplicatesOf.get(a) ?? []), b]);
  duplicatesOf.set(b, [...(duplicatesOf.get(b) ?? []), a]);
}

function compose(castle) {
  const wikiDe = wikipedia.get(`${castle.key}.de`);
  const wikiEn = wikipedia.get(`${castle.key}.en`);
  const photos = commons.get(castle.key);

  const media = [];
  if (photos?.hero) media.push(toMedia(photos.hero, "hero"));
  for (const file of photos?.gallery ?? []) media.push(toMedia(file, "gallery"));

  const place = castle.locatedIn[0]?.label;
  return {
    slug: castle.slug,
    osmId: castle.osmIds[0] ?? null,
    wikidataId: castle.wikidataId,
    type: castle.type,
    condition: castle.condition,
    lat: castle.coordinates?.lat ?? null,
    lng: castle.coordinates?.lng ?? null,
    translations: { de: translation(castle, "de", wikiDe), en: translation(castle, "en", wikiEn) },
    media,
    facts: {
      inceptionYear: inceptionYear(castle.inception),
      location: place ? { de: place.de ?? place.en ?? null, en: place.en ?? place.de ?? null } : null,
      heritage: castle.heritage.map((item) => item.label),
    },
    links: {
      website: castle.website,
      wikipedia: { de: wikiDe?.found ? wikiDe.pageUrl : null, en: wikiEn?.found ? wikiEn.pageUrl : null },
      wikidata: castle.wikidataId ? `https://www.wikidata.org/wiki/${castle.wikidataId}` : null,
      osm: castle.osmIds[0] ? `https://www.openstreetmap.org/${castle.osmIds[0]}` : null,
      commons: castle.commonsCategory
        ? `https://commons.wikimedia.org/wiki/Category:${encodeURIComponent(castle.commonsCategory.replaceAll(" ", "_"))}`
        : null,
    },
    meta: {
      key: castle.key,
      osmIds: castle.osmIds,
      mergeBasis: castle.mergeBasis,
      lastSynced: today(),
      wikipediaDisambiguation: [wikiDe, wikiEn].some((page) => page?.pageType === "disambiguation"),
      possibleDuplicateOf: duplicatesOf.get(castle.key) ?? [],
    },
  };
}

// --- Compare with what exists ---------------------------------------------------

const existing = await readCastleFiles();
const existingByKey = new Map(existing.map((castle) => [castle.meta.key, castle]));
const usedSlugs = new Set(existing.map((castle) => castle.slug));

const added = [];
const differences = [];
const sameCoordinates = (a, b) => a.lat === b.lat && a.lng === b.lng;
const mediaUrls = (castle) => castle.media.map((file) => file.url).join("|");

for (const record of merged.castles) {
  const fresh = compose(record);
  const current = existingByKey.get(record.key);

  if (!current) {
    // A new castle never takes the slug of an existing one.
    if (usedSlugs.has(fresh.slug)) fresh.slug = `${fresh.slug}-${record.key.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    usedSlugs.add(fresh.slug);
    added.push(fresh);
    continue;
  }

  const changed = [];
  if (!sameCoordinates(fresh, current)) changed.push("coordinates");
  if (mediaUrls(fresh) !== mediaUrls(current)) changed.push("images");
  for (const lang of ["de", "en"]) {
    const revision = fresh.translations[lang].source?.revision;
    const currentRevision = current.translations[lang].source?.revision;
    if (currentRevision && revision && revision !== currentRevision) {
      changed.push(`${lang} Wikipedia text`);
    }
  }
  if (changed.length > 0) differences.push({ slug: current.slug, changed });
}

const sourceKeys = new Set(merged.castles.map((record) => record.key));
const notInSources = existing.filter((castle) => !sourceKeys.has(castle.meta.key)).map((castle) => castle.slug);

// --- Write ----------------------------------------------------------------------

if (!dryRun) {
  for (const castle of added) await writeJson(resolveFromRoot("data/castles", `${castle.slug}.json`), castle);
}

console.log(`import: ${merged.castles.length} castles in the sources | ${existing.length} already in data/castles/ | ${added.length} ${dryRun ? "would be added" : "added"}`);
for (const castle of added) console.log(`import:   + ${castle.slug}`);
if (differences.length > 0) {
  console.log(`import: ${differences.length} existing castles differ from the sources (not changed; your edits or newer source data):`);
  for (const { slug, changed } of differences) console.log(`import:   ~ ${slug}: ${changed.join(", ")}`);
}
if (notInSources.length > 0) console.log(`import: ${notInSources.length} castles are not in the sources any more (kept): ${notInSources.join(", ")}`);
const { ambiguousMatches, qidNotFound } = merged.review;
if (ambiguousMatches.length > 0 || qidNotFound.length > 0) {
  console.warn("import: unresolved matches", JSON.stringify({ ambiguousMatches, qidNotFound }));
}

if (dryRun) {
  console.log("import: dry run, nothing written");
} else {
  const { totals } = await writeIndex();
  console.log("import: index written to data/castles.json");
  console.log("import: totals", JSON.stringify(totals));
}
