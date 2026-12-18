import { useTranslations } from "next-intl";
import HeroConstellation from "./HeroConstellation";
import LinkButton from "./LinkButton";
import Parallax from "./Parallax";
import RidgeDivider, { ridgeClearance } from "./RidgeDivider";
import { buttonClasses } from "./buttonStyles";

export default function HomeHero({ total, map }) {
  const t = useTranslations("home");

  return (
    <section className="relative isolate overflow-hidden bg-ground">
      <div
        aria-hidden="true"
        className="absolute -top-40 -right-40 -z-10 size-200 bg-radial-[closest-side] from-primary-100 to-transparent"
      />
      <div className={`mx-auto grid max-w-7xl items-center gap-10 px-5 pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-16 ${ridgeClearance}`}>
        <div>
          <h1 className="animate-fade-up font-display text-6xl leading-[0.92] font-semibold tracking-tight text-balance text-primary-800 sm:text-7xl lg:text-8xl">
            {t("title")}
          </h1>
          <p className="animate-fade-up animation-delay-150 mt-6 max-w-md text-lg text-ink-muted">{t("intro", { total })}</p>
          <div className="animate-fade-up animation-delay-300 mt-8 flex flex-wrap gap-3">
            <LinkButton href="/map" variant="solid">
              {t("ctaMap")}
            </LinkButton>
            <a href="#featured" className={buttonClasses("outline")}>
              {t("ctaFeatured")}
            </a>
          </div>
        </div>
        <Parallax>
          <HeroConstellation {...map} className="h-auto w-full drop-shadow-map" />
        </Parallax>
      </div>
      <RidgeDivider
        castles
        front="fill-primary-800"
        className="animate-rise"
      />
    </section>
  );
}
