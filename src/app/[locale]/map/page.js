import { getTranslations } from "next-intl/server";
import CastleExplorer from "@/components/CastleExplorer";
import JsonLd from "@/components/JsonLd";
import { getPathname } from "@/i18n/navigation";
import { getBoundaryGeometry } from "@/lib/boundary";
import { getMapCastles } from "@/lib/castles";
import { getValidLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/page-metadata";
import { siteUrl } from "@/lib/site";

export async function generateMetadata({ params }) {
  const locale = await getValidLocale(params);
  const t = await getTranslations({ locale, namespace: "map" });

  return pageMetadata({
    locale,
    href: "/map",
    title: t("metaTitle"),
    description: t("metaDescription", { total: getMapCastles(locale).length }),
  });
}

export default async function MapPage({ params }) {
  const locale = await getValidLocale(params);
  const t = await getTranslations({ locale, namespace: "map" });
  const crumbs = await getTranslations({ locale, namespace: "breadcrumb" });
  const castles = getMapCastles(locale);

  return (
    <main id="main">
      <CastleExplorer
        castles={castles}
        boundary={getBoundaryGeometry()}
        intro={
          <>
            <h1 className="font-display text-4xl leading-none font-semibold tracking-tight text-balance text-primary-800">
              {t("title")}
            </h1>
            <p className="mt-3 max-w-prose text-ink-muted">
              {t("intro", { total: castles.length })}
            </p>
          </>
        }
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: crumbs("home"),
              item: `${siteUrl}${getPathname({ locale, href: "/" })}`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: t("breadcrumb"),
              item: `${siteUrl}${getPathname({ locale, href: "/map" })}`,
            },
          ],
        }}
      />
    </main>
  );
}
