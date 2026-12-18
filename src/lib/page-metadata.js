import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { openGraphLocales } from "./site";

/**
 * Metadata every page needs, in one place: the self-referencing canonical,
 * hreflang alternates for each language plus x-default, and Open Graph and
 * Twitter Card tags. `href` is the route key from `pathnames` in routing.js.
 */
export async function pageMetadata({ locale, href, title, description, image }) {
  const path = getPathname({ locale, href });
  const siteName = (await getTranslations({ locale, namespace: "metadata" }))("siteName");
  // Without an own image, the file-based opengraph-image of the app is used.
  const images = image ? [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] : undefined;

  return {
    // The full title already names the site, so the layout template is skipped.
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      languages: {
        ...Object.fromEntries(
          routing.locales.map((other) => [other, getPathname({ locale: other, href })]),
        ),
        "x-default": getPathname({ locale: routing.defaultLocale, href }),
      },
    },
    openGraph: {
      type: "website",
      siteName,
      title,
      description,
      url: path,
      locale: openGraphLocales[locale],
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => openGraphLocales[other]),
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Cuts a text to at most `max` characters, at a word end, with an ellipsis. */
export function truncateAtWord(text, max) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}
