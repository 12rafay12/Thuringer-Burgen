// Builds data/castles.json (the light index for the map and lists) from the
// castle files in data/castles/. The castle files are the source of truth; the
// index is derived from them and can be regenerated at any time.
import { readdir } from "node:fs/promises";
import { countBy } from "./collections.mjs";
import { readJson, resolveFromRoot, today, writeJson } from "./io.mjs";

const ATTRIBUTION = [
  { source: "OpenStreetMap", license: "ODbL 1.0", text: "© OpenStreetMap contributors", url: "https://www.openstreetmap.org/copyright" },
  { source: "Wikidata", license: "CC0 1.0", url: "https://www.wikidata.org" },
  { source: "Wikipedia", license: "CC BY-SA 4.0", note: "Per text: see translations.*.source in the castle file" },
  { source: "Wikimedia Commons", license: "Per file", note: "Author and licence of each image are in media[] of the castle file. Licences are recorded but not yet reviewed." },
];

// The photo shown on the map: the hero photo, or else the first photo, among
// those whose licence is cleared.
function pickPhoto(castle) {
  const usable = castle.media.filter((item) => item.licenseStatus === "ok");
  const photo = usable.find((item) => item.role === "hero") ?? usable[0];
  if (!photo) return null;
  return {
    url: photo.thumbUrl,
    width: photo.thumbWidth,
    height: photo.thumbHeight,
  };
}

function toIndexEntry(castle) {
  return {
    slug: castle.slug,
    type: castle.type,
    condition: castle.condition,
    lat: castle.lat,
    lng: castle.lng,
    name: { de: castle.translations.de.name, en: castle.translations.en.name },
    location: castle.facts.location ?? null,
    photo: pickPhoto(castle),
    uses: (castle.facts.uses ?? []).map((use) => use.kind),
    hasText: { de: Boolean(castle.translations.de.summary), en: Boolean(castle.translations.en.summary) },
  };
}

export async function readCastleFiles() {
  const dir = resolveFromRoot("data/castles");
  const files = (await readdir(dir)).filter((file) => file.endsWith(".json")).sort();
  const castles = [];
  for (const file of files) {
    const castle = await readJson(resolveFromRoot("data/castles", file));
    if (`${castle.slug}.json` !== file) throw new Error(`data/castles/${file}: the slug "${castle.slug}" does not match the file name`);
    castles.push(castle);
  }
  castles.sort((a, b) => a.slug.localeCompare(b.slug));
  const keys = castles.map((castle) => castle.meta.key);
  const duplicateKeys = keys.filter((key, index) => keys.indexOf(key) !== index);
  if (duplicateKeys.length > 0) throw new Error(`duplicate castle keys: ${[...new Set(duplicateKeys)].join(", ")}`);
  return castles;
}

export async function writeIndex() {
  const castles = await readCastleFiles();
  const entries = castles.map(toIndexEntry);
  await writeJson(resolveFromRoot("data/castles.json"), {
    meta: { schemaVersion: 1, generatedAt: today(), count: entries.length, attribution: ATTRIBUTION },
    castles: entries,
  });
  return {
    totals: {
      castles: castles.length,
      withCoordinates: castles.filter((castle) => castle.lat !== null).length,
      withGermanText: entries.filter((entry) => entry.hasText.de).length,
      withEnglishText: entries.filter((entry) => entry.hasText.en).length,
      withImage: castles.filter((castle) => castle.media.length > 0).length,
      byType: countBy(castles, (castle) => castle.type),
      byCondition: countBy(castles, (castle) => castle.condition),
    },
  };
}
