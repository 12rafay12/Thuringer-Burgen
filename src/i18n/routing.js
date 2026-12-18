import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["de", "en"],
  defaultLocale: "de",
  // Every locale, including the default one, gets its own URL prefix (/de, /en).
  // Separate URLs per language are what lets search engines index both.
  localePrefix: "always",
  // German is the default for everyone. Never pick a language from the browser's
  // Accept-Language header or a cookie: the bare `/` always redirects to `/de`.
  localeDetection: false,
  // hreflang alternates come from the Metadata API on every page, so the
  // proxy must not add a second, duplicate set as `Link` headers.
  alternateLinks: false,
  // Translated URL slugs. The keys are the internal route paths in src/app/[locale].
  pathnames: {
    "/": "/",
    "/map": { de: "/karte", en: "/map" },
    "/castles/[slug]": {
      de: "/burgen/[slug]",
      en: "/castles/[slug]",
    },
  },
});
