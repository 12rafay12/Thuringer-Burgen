import { getTranslations } from "next-intl/server";
import FeaturedCastles from "@/components/FeaturedCastles";
import HomeHero from "@/components/HomeHero";
import HomeMapSection from "@/components/HomeMapSection";
import { getBoundaryGeometry, getHeroMap } from "@/lib/boundary";
import { getFeaturedCastles, getMapCastles } from "@/lib/castles";
import { getValidLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }) {
  const locale = await getValidLocale(params);
  const t = await getTranslations({ locale, namespace: "home" });

  return pageMetadata({
    locale,
    href: "/",
    title: t("metaTitle"),
    description: t("metaDescription", { total: getMapCastles(locale).length }),
  });
}

export default async function HomePage({ params }) {
  const locale = await getValidLocale(params);
  const castles = getMapCastles(locale);

  return (
    <main id="main">
      <HomeHero total={castles.length} map={getHeroMap(castles)} />
      <FeaturedCastles castles={getFeaturedCastles(locale)} />
      <HomeMapSection castles={castles} boundary={getBoundaryGeometry()} />
    </main>
  );
}
