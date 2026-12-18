import { useTranslations } from "next-intl";
import CastleListItem from "./CastleListItem";

export default function CastleList({ castles, onHover, onReset }) {
  const t = useTranslations("explorer");

  return (
    <div className="relative min-h-0 border-t border-line lg:col-start-1 lg:row-start-3 lg:overflow-y-auto lg:group-has-[details[open]]/explorer:max-h-112">
      {castles.length === 0 ? (
        <div className="px-5 py-8">
          <p className="font-display text-xl font-semibold">{t("noResultsTitle")}</p>
          <p className="mt-1 text-ink-muted">{t("noResultsHint")}</p>
          <button
            type="button"
            onClick={onReset}
            className="mt-4 h-11 rounded-control border border-line bg-surface px-4 font-medium hover:border-ink"
          >
            {t("resetFilters")}
          </button>
        </div>
      ) : (
        <ul id="castle-list" aria-label={t("listLabel")}>
          {castles.map((castle) => (
            <CastleListItem key={castle.slug} castle={castle} onHover={onHover} />
          ))}
        </ul>
      )}
    </div>
  );
}
