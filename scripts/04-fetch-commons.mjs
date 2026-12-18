// Step 4: photos and their licence data from Wikimedia Commons.
// Per castle: the hero image from Wikidata (P18) plus up to GALLERY_SIZE more
// from the castle's Commons category. Output: data/cache/commons.json, keyed by castle key.
// Images are not downloaded: each entry holds the remote Commons URLs.
// Reruns only fetch what is missing; pass --refresh to refetch everything.
import { openCache } from "./lib/cache.mjs";
import { fetchJson, sleep } from "./lib/http.mjs";
import { hasFlag, today } from "./lib/io.mjs";
import { loadMerged } from "./lib/merge.mjs";
import { stripHtml } from "./lib/text.mjs";

const API = "https://commons.wikimedia.org/w/api.php";
const GALLERY_SIZE = 6;
const MIN_GALLERY_WIDTH = 1000;
// 1280 is one of the standard thumbnail widths Wikimedia serves from its cache.
const THUMB_WIDTH = 1280;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

const merged = await loadMerged();
const cache = await openCache("commons");
const refresh = hasFlag("--refresh");

const IMAGEINFO = {
  prop: "imageinfo",
  iiprop: "url|size|mime|extmetadata",
  iiurlwidth: String(THUMB_WIDTH),
  format: "json",
  formatversion: "2",
};

async function query(params) {
  const data = await fetchJson(`${API}?${new URLSearchParams({ action: "query", ...IMAGEINFO, ...params })}`);
  await sleep(250);
  return data;
}

// Reads the licence from Commons' extmetadata. Only CC0, public domain, CC BY
// and CC BY-SA count as "ok"; everything else is marked "check", not dropped.
function licenseStatus(meta) {
  const nonFree = String(meta.NonFree?.value ?? "").toLowerCase();
  if (nonFree === "true" || nonFree === "1") return "check";
  const shortName = meta.LicenseShortName?.value ?? "";
  return /^(cc0|public domain|pd\b|cc[ -]by(-sa)? \d)/i.test(shortName) ? "ok" : "check";
}

const ASSESSMENT_SCORES = [["featured", 3], ["quality", 2], ["valued", 1]];
function assessmentScore(assessments) {
  const text = assessments.join(" ").toLowerCase();
  return ASSESSMENT_SCORES.reduce((best, [word, score]) => (text.includes(word) ? Math.max(best, score) : best), 0);
}

function toFile(page) {
  const info = page.imageinfo?.[0];
  if (!info) return null;
  const meta = info.extmetadata ?? {};
  const artist = meta.Artist?.value ?? null;
  const assessments = (meta.Assessments?.value ?? "").split(",").map((entry) => entry.trim()).filter(Boolean);
  return {
    title: page.title,
    descriptionUrl: info.descriptionurl,
    url: info.url,
    thumbUrl: info.thumburl ?? null,
    thumbWidth: info.thumbwidth ?? null,
    thumbHeight: info.thumbheight ?? null,
    width: info.width,
    height: info.height,
    mime: info.mime,
    author: stripHtml(artist),
    authorUrl: /href="([^"]+)"/.exec(artist ?? "")?.[1] ?? null,
    license: {
      name: meta.LicenseShortName?.value ?? null,
      url: meta.LicenseUrl?.value ?? null,
      usageTerms: meta.UsageTerms?.value ?? null,
      attributionRequired: String(meta.AttributionRequired?.value ?? "").toLowerCase() === "true",
      nonFree: ["true", "1"].includes(String(meta.NonFree?.value ?? "").toLowerCase()),
      status: licenseStatus(meta),
    },
    description: stripHtml(meta.ImageDescription?.value),
    assessments,
  };
}

// Looks up files by title, following the normalization and redirect maps the API returns.
async function fetchFilesByTitle(titles) {
  const files = new Map();
  for (let start = 0; start < titles.length; start += 50) {
    const batch = titles.slice(start, start + 50);
    const data = await query({ titles: batch.join("|"), redirects: "1" });
    const chain = new Map();
    for (const entry of [...(data.query?.normalized ?? []), ...(data.query?.redirects ?? [])]) {
      chain.set(entry.from, entry.to);
    }
    const pages = new Map((data.query?.pages ?? []).map((page) => [page.title, page]));
    for (const title of batch) {
      let final = title;
      while (chain.has(final)) final = chain.get(final);
      const page = pages.get(final);
      files.set(title, page && !page.missing ? toFile(page) : null);
    }
  }
  return files;
}

async function fetchCategoryFiles(category) {
  const data = await query({
    generator: "categorymembers",
    gcmtitle: `Category:${category}`,
    gcmtype: "file",
    gcmlimit: "50",
  });
  return (data.query?.pages ?? []).map(toFile).filter(Boolean);
}

const toTitle = (file) => `File:${file.replaceAll("_", " ")}`;

// Pick the best photos: quality marks first, then resolution.
function pickGallery(files, excludeTitles) {
  return files
    .filter((file) => ALLOWED_MIME.has(file.mime) && file.width >= MIN_GALLERY_WIDTH && !excludeTitles.has(file.title))
    .sort((a, b) => assessmentScore(b.assessments) - assessmentScore(a.assessments) || b.width - a.width)
    .slice(0, GALLERY_SIZE);
}

const castles = merged.castles.filter((castle) => castle.images.length > 0 || castle.commonsCategory);

const pending = castles.filter((castle) => refresh || !cache.has(castle.key));
console.log(`commons: ${castles.length} castles with images | ${pending.length} to fetch | ${castles.length - pending.length} cached`);

// Hero files come from Wikidata (P18) and are looked up in batches of 50.
const heroTitles = [...new Set(pending.filter((castle) => castle.images[0]).map((castle) => toTitle(castle.images[0])))];
const heroFiles = await fetchFilesByTitle(heroTitles);

let saved = 0;
let failed = 0;
for (const castle of pending) {
  const hero = castle.images[0] ? (heroFiles.get(toTitle(castle.images[0])) ?? null) : null;
  let gallery = [];
  if (castle.commonsCategory) {
    try {
      gallery = pickGallery(await fetchCategoryFiles(castle.commonsCategory), new Set(hero ? [hero.title] : []));
    } catch (error) {
      // Not cached, so the next run retries this castle.
      failed += 1;
      console.warn(`commons: category "${castle.commonsCategory}" failed: ${error.message}`);
      continue;
    }
  }
  await cache.set(castle.key, { retrievedAt: today(), hero, gallery });
  saved += 1;
  if (saved % 25 === 0) console.log(`commons: ${saved}/${pending.length}`);
}

await cache.save();
console.log(`commons: saved ${saved} | failed ${failed}`);
if (failed > 0) process.exitCode = 1;
