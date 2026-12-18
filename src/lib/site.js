// The public origin comes from SITE_URL, which Next.js loads from .env.development
// (npm run dev) or .env.production (npm run build and npm start). It feeds
// metadataBase, canonical URLs, the sitemap, robots.txt and structured data.
// There is no fallback: a wrong origin in canonical URLs would be worse than a failed build.
if (!process.env.SITE_URL) {
  throw new Error("SITE_URL is not set. Add it to .env.development or .env.production (see .env.example).");
}

// new URL() rejects a value that is not a full origin, such as "example.org".
export const siteUrl = new URL(process.env.SITE_URL).origin;

// Open Graph locale codes for each route locale.
export const openGraphLocales = { de: "de_DE", en: "en_GB" };
