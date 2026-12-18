import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getMapCastles } from "@/lib/castles";
import { siteUrl } from "@/lib/site";

// Route keys from `pathnames` in routing.js: the fixed pages, then one page per castle.
const castlePages = getMapCastles(routing.defaultLocale).map(({ slug }) => ({
  pathname: "/castles/[slug]",
  params: { slug },
}));
const PAGES = ["/", "/map", ...castlePages];

// Every page in both languages, each entry listing its alternates. No
// `lastModified`: there is no real modification date to report.
export default function sitemap() {
  const absolute = (locale, href) => `${siteUrl}${getPathname({ locale, href })}`;

  return PAGES.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: absolute(locale, href),
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((other) => [other, absolute(other, href)]),
        ),
      },
    })),
  );
}
