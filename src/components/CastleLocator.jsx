import { useTranslations } from "next-intl";
import AsidePanel from "./AsidePanel";
import LinkButton from "./LinkButton";

// Thuringia's outline with one pulsing gold pin: where this castle is. Drawn
// on the server from `getHeroMap([castle])`, so it needs no map library.
export default function CastleLocator({ name, map }) {
  const t = useTranslations("castle");
  const pin = map.dots[0];

  return (
    <AsidePanel title={t("locator")} delay={0.1}>
      <svg
        viewBox={map.viewBox}
        role="img"
        aria-label={t("locatorLabel", { name })}
        className="h-auto w-full"
      >
        <path
          d={map.outline}
          className="fill-primary-100 stroke-primary-600"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx={pin.x} cy={pin.y} r="16" className="locator-pulse fill-secondary-600/50" />
        <circle cx={pin.x} cy={pin.y} r="11" className="fill-secondary-600 stroke-surface" strokeWidth="4" />
      </svg>
      <LinkButton href="/map" variant="outline" className="mt-5 w-full">
        {t("allOnMap")}
      </LinkButton>
    </AsidePanel>
  );
}
