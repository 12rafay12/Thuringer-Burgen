const GERMAN_TRANSLITERATION = {
  ä: "ae", ö: "oe", ü: "ue", ß: "ss", Ä: "ae", Ö: "oe", Ü: "ue",
};

// "Burg Königstein (Taunus)" -> "burg-koenigstein-taunus"
export function slugify(text) {
  return text
    .replace(/[äöüßÄÖÜ]/g, (char) => GERMAN_TRANSLITERATION[char])
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Words that appear in many castle names and say nothing about which castle it is.
const GENERIC_WORDS = new Set([
  "burg", "schloss", "ruine", "burgruine", "schlossruine", "burgstall", "burgstelle",
  "wasserburg", "wasserschloss", "jagdschloss", "stadtschloss", "veste", "festung",
  "castle", "palace", "ruins", "der", "die", "das", "von", "bei", "am", "an", "zu",
  "zur", "zum", "alte", "alter", "altes", "old",
]);

function nameTokens(name) {
  const withoutQualifier = name.replace(/\([^)]*\)/g, " ");
  return new Set(
    slugify(withoutQualifier)
      .split("-")
      .filter((token) => token && !GENERIC_WORDS.has(token)),
  );
}

// True when two castle names share at least half of their distinctive words.
// Names made only of generic words ("Alte Burg") are never similar.
export function namesSimilar(a, b) {
  if (!a || !b) return false;
  const tokensA = nameTokens(a);
  const tokensB = nameTokens(b);
  if (tokensA.size === 0 || tokensB.size === 0) return false;
  const shared = [...tokensA].filter((token) => tokensB.has(token)).length;
  return shared / Math.min(tokensA.size, tokensB.size) >= 0.5;
}

export function haversineMeters(lat1, lon1, lat2, lon2) {
  const toRad = (degrees) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 6_371_000 * 2 * Math.asin(Math.sqrt(a));
}

export function parseQid(value) {
  const match = /Q\d+/.exec(value ?? "");
  return match ? match[0] : null;
}

const HTML_ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#039;": "'", "&#39;": "'", "&nbsp;": " " };

export function stripHtml(html) {
  if (!html) return null;
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:amp|lt|gt|quot|nbsp|#0?39);/g, (entity) => HTML_ENTITIES[entity])
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
  return text || null;
}
