import { useTranslations } from "next-intl";
import HomeMap from "./HomeMap";
import LinkButton from "./LinkButton";
import MapLegend from "./MapLegend";
import Reveal from "./Reveal";
import RidgeDivider, { ridgeClearance } from "./RidgeDivider";

export default function HomeMapSection({ castles, boundary }) {
  const t = useTranslations("mapSection");

  return (
    <section aria-labelledby="map-title" className="relative bg-primary-50">
      <div className={`mx-auto grid max-w-7xl gap-8 px-5 pt-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center ${ridgeClearance}`}>
        <Reveal>
          <h2 id="map-title" className="font-display text-5xl leading-none font-semibold tracking-tight text-primary-800">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-md text-lg text-ink-muted">{t("text")}</p>
          <div className="mt-6">
            <MapLegend />
          </div>
          <LinkButton href="/map" variant="solid" className="mt-8">
            {t("cta")}
          </LinkButton>
        </Reveal>
        <Reveal
          delay={0.15}
          distance={48}
          className="h-[28rem] overflow-hidden rounded-panel border-4 border-surface shadow-frame lg:h-[36rem]"
        >
          <HomeMap castles={castles} boundary={boundary} />
        </Reveal>
      </div>
      <RidgeDivider back="fill-primary-700" front="fill-primary-900" />
    </section>
  );
}
