import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import featured from "../../data/featured.json";
import index from "../../data/castles.json";
import nearby from "../../data/nearby.json";

// The only place that reads the castle dataset. It runs on the server, so the
// JSON never reaches a Client Component bundle. Callers get small plain objects.

// When a name or place exists in only one language, the other language is used.
// Castle names are proper names, so this is not a translation.
const OTHER_LOCALE = { de: "en", en: "de" };

function pickLocale(values, locale) {
  return values?.[locale] ?? values?.[OTHER_LOCALE[locale]] ?? null;
}

/**
 * Castles that can be placed on the map and listed: those with coordinates
 * and a name. Entries without either are left out of the main page; they stay
 * in the dataset.
 *
 * Only the light fields are returned, with names in the requested locale.
 * `photo` is the one cleared photo for the map's hover card. Its author and
 * licence are shown on the castle's own page.
 */
export function getMapCastles(locale) {
  return index.castles
    .filter((castle) => castle.lat != null && castle.lng != null)
    .map((castle) => ({ castle, name: pickLocale(castle.name, locale) }))
    .filter(({ name }) => name)
    .map(({ castle, name }) => ({
      slug: castle.slug,
      name,
      location: pickLocale(castle.location, locale),
      lat: castle.lat,
      lng: castle.lng,
      type: castle.type,
      condition: castle.condition,
      uses: castle.uses,
      photo: castle.photo && {
        src: withoutQuery(castle.photo.url),
        width: castle.photo.width,
        height: castle.photo.height,
      },
    }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}

function readCastleFile(slug) {
  const file = path.join(process.cwd(), "data", "castles", `${slug}.json`);
  return JSON.parse(readFileSync(file, "utf8"));
}

// Commons gives protocol-relative author links ("//commons...").
const absoluteUrl = (url) => (url?.startsWith("//") ? `https:${url}` : url);

// Image URLs from the dataset carry tracking parameters (?utm_...) that the
// image itself does not need.
const withoutQuery = (url) => url.split("?")[0];

// One photo with everything that must be shown beside it: the author and the licence.
function toImage(media, locale) {
  return {
    src: withoutQuery(media.thumbUrl),
    width: media.thumbWidth,
    height: media.thumbHeight,
    alt: media.alt?.[locale] ?? media.caption ?? "",
    credit: {
      author: media.author,
      authorUrl: absoluteUrl(media.authorUrl),
      license: media.license,
      licenseUrl: media.licenseUrl,
      sourceUrl: media.sourceUrl,
    },
  };
}

/**
 * The castles listed in data/featured.json, with a hero image and the credit
 * that must be shown beside it. A featured castle without a clearly licensed
 * hero image fails the build, so a bad entry is never published by accident.
 */
export function getFeaturedCastles(locale) {
  const byslug = new Map(getMapCastles(locale).map((castle) => [castle.slug, castle]));

  return featured.slugs.map((slug) => {
    const base = byslug.get(slug);
    const hero = readCastleFile(slug).media?.find((item) => item.role === "hero");
    if (!base) throw new Error(`Featured castle "${slug}" is not on the map list`);
    if (!hero || hero.licenseStatus !== "ok") {
      throw new Error(`Featured castle "${slug}" needs a hero image with licenseStatus "ok"`);
    }

    return { ...base, image: toImage(hero, locale) };
  });
}

/**
 * Everything the page of one castle shows, or null when the slug is unknown.
 * The slug is checked against the map list before a file is read, so a request
 * can never reach a file outside data/castles.
 *
 * Only photos with licenseStatus "ok" are used. The hero is the castle's hero
 * photo, or else its first usable photo; the rest form the gallery.
 */
export function getCastle(slug, locale) {
  const base = getMapCastles(locale).find((castle) => castle.slug === slug);
  if (!base) return null;

  const record = readCastleFile(slug);
  const text = record.translations[locale];
  const photos = (record.media ?? []).filter((item) => item.licenseStatus === "ok");
  const heroPhoto = photos.find((item) => item.role === "hero") ?? photos[0];

  return {
    ...base,
    description: text.description,
    summary: text.summary,
    // The source is shown beside the text, so it only matters when there is a text.
    source: text.summary ? text.source : null,
    inceptionYear: record.facts.inceptionYear,
    heritage: record.facts.heritage.map((entry) => pickLocale(entry, locale)).filter(Boolean),
    links: {
      website: record.links.website,
      wikipedia: pickLocale(record.links.wikipedia, locale),
      wikidata: record.links.wikidata,
      osm: record.links.osm,
      commons: record.links.commons,
    },
    hero: heroPhoto ? toImage(heroPhoto, locale) : null,
    gallery: photos.filter((item) => item !== heroPhoto).map((item) => toImage(item, locale)),
  };
}

/**
 * The castles closest to one castle by road, nearest first, with the driving
 * distance in km. The distances are precomputed in data/nearby.json
 * (see scripts/08-road-distances.mjs).
 */
export function getNearbyCastles(slug, locale) {
  const bySlug = new Map(getMapCastles(locale).map((castle) => [castle.slug, castle]));

  return (nearby.nearby[slug] ?? [])
    .filter((entry) => bySlug.has(entry.slug))
    .map((entry) => ({ ...bySlug.get(entry.slug), distanceKm: entry.km }));
}
