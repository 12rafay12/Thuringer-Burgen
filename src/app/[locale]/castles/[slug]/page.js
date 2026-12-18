import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import CastleFacts from "@/components/CastleFacts";
import CastleGallery from "@/components/CastleGallery";
import CastleHero from "@/components/CastleHero";
import CastleLinks from "@/components/CastleLinks";
import CastleLocator from "@/components/CastleLocator";
import JsonLd from "@/components/JsonLd";
import NearbyCastles from "@/components/NearbyCastles";
import Reveal from "@/components/Reveal";
import RidgeDivider, { ridgeClearance } from "@/components/RidgeDivider";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getHeroMap } from "@/lib/boundary";
import { describeKind } from "@/lib/castle-kind";
import { getCastle, getMapCastles, getNearbyCastles } from "@/lib/castles";
import { getValidLocale } from "@/lib/locale";
import { pageMetadata, truncateAtWord } from "@/lib/page-metadata";
import { siteUrl } from "@/lib/site";

const castleHref = (slug) => ({ pathname: "/castles/[slug]", params: { slug } });

// Everything on this page depends on the castle in the URL, so there is no shared
// shell to prefetch for all castles. The pages are built ahead of time instead,
// one per castle and language, and load as static files.
export const instant = false;

// One page per castle and language, built ahead of time. A slug that is not in
// the dataset is handled in the page itself (404).
export async function generateStaticParams() {
  const slugs = getMapCastles(routing.defaultLocale).map((castle) => castle.slug);
  return routing.locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }) {
  const locale = await getValidLocale(params);
  const castle = getCastle((await params).slug, locale);
  if (!castle) notFound();

  const t = await getTranslations({ locale, namespace: "castle" });
  const kind = describeKind(await getTranslations({ locale, namespace: "kinds" }), castle);
  const values = { name: castle.name, kind, location: castle.location };

  return pageMetadata({
    locale,
    href: castleHref(castle.slug),
    title: castle.location ? t("metaTitle", values) : t("metaTitleNoPlace", values),
    // The first part of the castle's own text; the fallback covers castles without one.
    description: castle.summary
      ? truncateAtWord(castle.summary, 158)
      : t("metaDescriptionFallback", values),
    image: castle.hero,
  });
}

export default async function CastlePage({ params }) {
  const locale = await getValidLocale(params);
  const castle = getCastle((await params).slug, locale);
  if (!castle) notFound();

  const t = await getTranslations({ locale });
  const crumbs = [
    { label: t("breadcrumb.home"), href: "/" },
    { label: t("map.breadcrumb"), href: "/map" },
    { label: castle.name },
  ];
  const pageUrl = `${siteUrl}${getPathname({ locale, href: castleHref(castle.slug) })}`;

  return (
    <main id="main">
      <CastleHero castle={castle} crumbs={crumbs} />

      <div className="relative">
        <div
          className={`mx-auto grid max-w-7xl gap-10 px-5 pt-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-14 ${ridgeClearance}`}
        >
          <div>
            <Reveal as="h2" className="font-display text-4xl leading-none font-semibold tracking-tight text-primary-800">
              {t("castle.about")}
            </Reveal>
            {castle.summary ? (
              <Reveal delay={0.1} className="mt-5 max-w-prose">
                <p className="text-lg leading-relaxed">{castle.summary}</p>
                <p className="mt-4 text-sm text-ink-muted">
                  {t.rich("castle.textSource", {
                    label: castle.source.label,
                    a: (chunks) => (
                      <a
                        href={castle.source.url}
                        className="underline decoration-line underline-offset-2 hover:text-ink"
                      >
                        {chunks}
                      </a>
                    ),
                  })}
                </p>
              </Reveal>
            ) : (
              <p className="mt-5 max-w-prose text-lg text-ink-muted">{t("castle.noText")}</p>
            )}
            <CastleGallery images={castle.gallery} />
          </div>

          <aside className="space-y-6">
            <CastleFacts castle={castle} />
            <CastleLocator name={castle.name} map={getHeroMap([castle], { width: 600 })} />
            <CastleLinks links={castle.links} />
          </aside>
        </div>
        <RidgeDivider back="fill-primary-700" front="fill-primary-800" />
      </div>

      <NearbyCastles castles={getNearbyCastles(castle.slug, locale)} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map((crumb, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: crumb.label,
                item: crumb.href ? `${siteUrl}${getPathname({ locale, href: crumb.href })}` : pageUrl,
              })),
            },
            {
              "@type": castle.type === "wallanlage" ? "LandmarksOrHistoricalBuildings" : "Castle",
              "@id": `${pageUrl}#castle`,
              name: castle.name,
              description: castle.summary ?? castle.description,
              url: pageUrl,
              inLanguage: locale,
              image: castle.hero?.src,
              geo: { "@type": "GeoCoordinates", latitude: castle.lat, longitude: castle.lng },
              address: {
                "@type": "PostalAddress",
                addressLocality: castle.location,
                addressRegion: "TH",
                addressCountry: "DE",
              },
              sameAs: [castle.links.wikipedia, castle.links.wikidata].filter(Boolean),
            },
          ],
        }}
      />
    </main>
  );
}
