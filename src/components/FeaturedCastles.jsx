import { useTranslations } from "next-intl";
import CastleCard from "./CastleCard";
import Reveal from "./Reveal";
import RidgeDivider, { ridgeClearance } from "./RidgeDivider";

export default function FeaturedCastles({ castles }) {
  const t = useTranslations("featured");

  return (
    <section
      id="featured"
      aria-labelledby="featured-title"
      className="on-dark relative scroll-mt-4 bg-primary-800 text-surface"
    >
      <div className={`mx-auto max-w-7xl px-5 pt-8 ${ridgeClearance}`}>
        <Reveal
          as="h2"
          id="featured-title"
          className="font-display text-5xl leading-none font-semibold tracking-tight text-balance"
        >
          {t("title")}
        </Reveal>
        <Reveal as="p" delay={0.1} className="mt-3 max-w-xl text-lg text-primary-200">
          {t("intro", { count: castles.length })}
        </Reveal>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {castles.map((castle, index) => (
            <Reveal
              as="li"
              key={castle.slug}
              delay={(index % 3) * 0.1}
              className={index === 0 ? "sm:col-span-2 lg:row-span-2" : ""}
            >
              <CastleCard castle={castle} featured={index === 0} priority={index === 0} />
            </Reveal>
          ))}
        </ul>
      </div>
      <RidgeDivider back="fill-primary-700" front="fill-primary-50" />
    </section>
  );
}
