// Merges the OSM and Wikidata caches into one record per castle.
// Matching order: shared Wikidata QID first, then name plus distance.
// Anything ambiguous goes to the review lists instead of being guessed.
// Used by the Wikipedia, Commons and build steps; the result is never written to disk.
import { groupBy } from "./collections.mjs";
import { readJson, resolveFromRoot } from "./io.mjs";
import { haversineMeters, namesSimilar, parseQid, slugify } from "./text.mjs";

const MAX_DISTANCE_M = 200;

// Areas and relations describe the whole castle, nodes only a point.
const osmRank = (entry) => (entry.type === "node" ? 1 : 0) + (entry.name ? 0 : 2);
const sortOsm = (entries) => [...entries].sort((a, b) => osmRank(a) - osmRank(b) || a.id.localeCompare(b.id));

// --- Type and condition, derived from names, Wikidata classes and OSM tags -----

const SCHLOSS_NAME = /\b(schloss|wasserschloss|jagdschloss|stadtschloss|residenzschloss|schlösschen|schlossruine|palais)\b/i;
const EARTHWORK_NAME = /wallanlage|schanze|ringwall/i;
const FORTRESS_NAME = /\b(festung|zitadelle)\b/i;

function deriveShape(names, types, osmTags) {
  const classLabels = types.map((type) => (type.label.de ?? type.label.en ?? "").toLowerCase());
  const hasClass = (pattern) => classLabels.some((label) => pattern.test(label));
  const nameText = [names.de, names.en, ...osmTags.map((tags) => tags.name)].filter(Boolean).join(" ");

  let condition = "unknown";
  if (osmTags.some((tags) => tags.ruins === "yes") || hasClass(/ruine/) || /ruine|ruins/i.test(nameText)) {
    condition = "ruin";
  } else if (hasClass(/burgstall|burgstelle|wüstung/) || /burgstall|burgstelle/i.test(nameText)) {
    condition = "site";
  }

  let type = "burg";
  if (hasClass(/wallanlage|schanze|ringwall|motte/) || EARTHWORK_NAME.test(nameText)) type = "wallanlage";
  else if (hasClass(/festung|zitadelle/) || FORTRESS_NAME.test(nameText)) type = "festung";
  else if (hasClass(/schloss|palast|palais/) || SCHLOSS_NAME.test(nameText)) type = "schloss";
  return { type, condition };
}

// --- Records --------------------------------------------------------------------

const round6 = (number) => Math.round(number * 1e6) / 1e6;

function osmWikipediaTitle(entries, lang) {
  for (const entry of entries) {
    const match = /^(\w+):(.+)$/.exec(entry.tags.wikipedia ?? "");
    if (match && match[1] === lang) return match[2];
  }
  return null;
}

function buildRecord(group) {
  const wd = group.wikidata;
  const osm = sortOsm(group.osm);
  const primary = osm[0] ?? null;

  const names = {
    de: wd?.label.de ?? primary?.name ?? null,
    en: wd?.label.en ?? osm.find((entry) => entry.nameEn)?.nameEn ?? null,
  };

  let coordinates = null;
  const located = osm.find((entry) => entry.lat !== null);
  if (located) coordinates = { lat: round6(located.lat), lng: round6(located.lon), source: "osm" };
  else if (wd?.coordinates) coordinates = { lat: wd.coordinates.lat, lng: wd.coordinates.lon, source: "wikidata" };

  const osmWebsite = osm.map((entry) => entry.tags.website ?? entry.tags["contact:website"]).find(Boolean) ?? null;
  const types = wd?.types ?? [];
  const osmTags = osm.map((entry) => entry.tags);

  return {
    key: wd?.qid ?? primary.id,
    wikidataId: wd?.qid ?? null,
    osmIds: osm.map((entry) => entry.id),
    mergeBasis: group.basis,
    names,
    description: wd?.description ?? {},
    coordinates,
    ...deriveShape(names, types, osmTags),
    inception: wd?.inception ?? null,
    wikipedia: {
      de: wd?.wikipedia.de ?? osmWikipediaTitle(osm, "de"),
      en: wd?.wikipedia.en ?? osmWikipediaTitle(osm, "en"),
    },
    website: wd?.website[0] ?? osmWebsite,
    commonsCategory: wd?.commonsCategory ?? null,
    images: wd?.images ?? [],
    wikidataTypes: types,
    locatedIn: wd?.locatedIn ?? [],
    heritage: wd?.heritage ?? [],
    osmTags: primary ? { ruins: primary.tags.ruins ?? null, castleType: primary.tags.castle_type ?? null } : null,
  };
}

// A name shared by several castles gives all of them a suffix (the municipality,
// then the Wikidata or OSM id), so no castle silently owns the bare name.
function assignSlugs(records) {
  const baseSlug = (record) => slugify(record.names.de ?? record.names.en ?? `castle-${record.key}`);
  const used = new Set();
  for (const [base, members] of groupBy(records, baseSlug)) {
    for (const record of members) {
      let slug = base;
      if (members.length > 1) {
        const place = record.locatedIn[0]?.label.de ?? record.locatedIn[0]?.label.en;
        slug = place ? `${base}-${slugify(place)}` : `${base}-${slugify(record.key)}`;
        if (used.has(slug)) slug = `${base}-${slugify(record.key)}`;
      }
      used.add(slug);
      record.slug = slug;
    }
  }
}

function findPossibleDuplicates(records) {
  const duplicates = [];
  const located = records.filter((record) => record.coordinates);
  for (let i = 0; i < located.length; i++) {
    for (let j = i + 1; j < located.length; j++) {
      const a = located[i];
      const b = located[j];
      const distance = haversineMeters(a.coordinates.lat, a.coordinates.lng, b.coordinates.lat, b.coordinates.lng);
      if (distance <= MAX_DISTANCE_M && namesSimilar(a.names.de ?? a.names.en, b.names.de ?? b.names.en)) {
        duplicates.push({ a: a.key, b: b.key, distanceMeters: Math.round(distance) });
      }
    }
  }
  return duplicates;
}

export function mergeSources(osmRaw, wikidataRaw) {
  const redirects = wikidataRaw.meta.redirects ?? {};
  const canonicalQid = (qid) => redirects[qid] ?? qid;

  const osmEntries = osmRaw.elements.map((element) => {
    const tags = element.tags ?? {};
    const qid = parseQid(tags.wikidata);
    return {
      id: `${element.type}/${element.id}`,
      type: element.type,
      tags,
      lat: element.lat ?? element.center?.lat ?? null,
      lon: element.lon ?? element.center?.lon ?? null,
      name: tags["name:de"] ?? tags.name ?? null,
      nameEn: tags["name:en"] ?? null,
      qid: qid ? canonicalQid(qid) : null,
    };
  });

  const groups = new Map(); // key -> { wikidata, osm: [], basis }
  for (const record of wikidataRaw.records) {
    groups.set(record.qid, { wikidata: record, osm: [], basis: "wikidata-only" });
  }

  const unmatched = [];
  for (const entry of osmEntries) {
    if (entry.qid && groups.has(entry.qid)) {
      const group = groups.get(entry.qid);
      group.osm.push(entry);
      group.basis = "qid";
    } else {
      unmatched.push(entry);
    }
  }

  const review = { ambiguousMatches: [], qidNotFound: [] };
  let matchedByNameAndDistance = 0;

  for (const entry of unmatched) {
    if (entry.qid) {
      // The OSM element names a Wikidata item that could not be fetched.
      review.qidNotFound.push({ osm: entry.id, qid: entry.qid });
    } else if (entry.lat !== null) {
      const candidates = [...groups.values()].filter((group) => {
        const point = group.wikidata?.coordinates;
        if (!point || group.basis === "qid") return false;
        const distance = haversineMeters(entry.lat, entry.lon, point.lat, point.lon);
        const wikidataName = group.wikidata.label.de ?? group.wikidata.label.en;
        return distance <= MAX_DISTANCE_M && namesSimilar(entry.name, wikidataName);
      });
      if (candidates.length === 1) {
        candidates[0].osm.push(entry);
        candidates[0].basis = "name+distance";
        matchedByNameAndDistance += 1;
        continue;
      }
      if (candidates.length > 1) {
        review.ambiguousMatches.push({
          osm: entry.id,
          name: entry.name,
          candidates: candidates.map((group) => group.wikidata.qid),
        });
      }
    }
    groups.set(entry.id, { wikidata: null, osm: [entry], basis: "osm-only" });
  }

  const castles = [...groups.values()].map(buildRecord);
  assignSlugs(castles);
  review.possibleDuplicates = findPossibleDuplicates(castles);
  castles.sort((a, b) => a.slug.localeCompare(b.slug));

  const count = (basis) => castles.filter((record) => record.mergeBasis === basis).length;
  return {
    counts: {
      total: castles.length,
      matchedByQid: count("qid"),
      matchedByNameAndDistance,
      wikidataOnly: count("wikidata-only"),
      osmOnly: count("osm-only"),
    },
    review,
    castles,
  };
}

export async function loadMerged() {
  const [osmRaw, wikidataRaw] = await Promise.all([
    readJson(resolveFromRoot("data/cache/osm.json")),
    readJson(resolveFromRoot("data/cache/wikidata.json")),
  ]);
  return mergeSources(osmRaw, wikidataRaw);
}
